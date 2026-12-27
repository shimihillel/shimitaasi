/* Local data protection runs BEFORE app.js. The immutable migration backup is
   created before old completed tasks can be pruned by the existing app. */
(function () {
  'use strict';
  const M = ShimiMerge;
  const keys = { tasks: 'shimi-taasi-tasks-v1', shoppingItems: 'shimi-taasi-shopping-v1', recurringTasks: 'shimi-taasi-recurring-v1', suggestions: 'shimi-taasi-suggestions-v1' };
  const STATE = 'shimi-taasi-sync-v1', BACKUP = 'shimi-taasi-before-sync-v31';
  let observed, ready = false;
  function legacy() {
    const data = M.empty();
    for (const [name, key] of Object.entries(keys)) {
      const raw = localStorage.getItem(key);
      if (raw !== null) data[name] = JSON.parse(raw);
    }
    return M.validate(data);
  }
  function read() {
    const state = JSON.parse(localStorage.getItem(STATE));
    if (!state || state.version !== 1) throw new Error('Invalid sync state');
    M.validate(state.data); M.validate(state.base);
    return state;
  }
  function mirror(data) {
    for (const [name, key] of Object.entries(keys)) localStorage.setItem(key, JSON.stringify(data[name]));
  }
  function commit(state) {
    M.validate(state.data);
    // One authoritative write: interruption during legacy mirrors is recoverable.
    localStorage.setItem(STATE, JSON.stringify(state));
    mirror(state.data);
    observed = M.clone(state.data);
  }
  function keepConflicts(state, entries) {
    for (const conflict of entries) {
      if (!state.conflicts.some(x => M.equal(x, conflict))) state.conflicts.push(conflict);
    }
  }
  function notify() { window.dispatchEvent(new Event('shimi-data-changed')); }
  function save(name, value) {
    const state = read();
    const local = M.clone(observed);
    local[name] = M.clone(value);
    const merged = M.merge(observed, local, state.data);
    keepConflicts(state, merged.conflicts);
    state.data = merged.data;
    commit(state);
    window.dispatchEvent(new Event('shimi-local-save'));
    return M.clone(state.data[name]);
  }
  function accept(cloud, submitted, owner) {
    M.validate(cloud.data);
    const state = read();
    if (state.owner && state.owner !== owner) throw new Error('Account mismatch');
    // Changes made while the HTTP request was running remain local and pending.
    const result = M.merge(submitted, state.data, cloud.data, {preferLocalOrder:true});
    keepConflicts(state, result.conflicts);
    state.owner = owner;
    state.base = M.clone(cloud.data);
    state.revision = cloud.revision;
    state.data = result.data;
    state.lastSync = new Date().toISOString();
    commit(state); notify();
  }
  function resolve(cloud, submitted, chosen, owner) {
    const state = read();
    if (state.owner !== owner) throw new Error('Account mismatch');
    const result = M.merge(submitted, state.data, chosen, {preferLocalOrder:true});
    keepConflicts(state, result.conflicts);
    state.data = result.data; state.base = M.clone(cloud.data); state.revision = cloud.revision;
    commit(state); notify();
  }
  function bind(owner) {
    const state = read();
    if (state.owner && state.owner !== owner) throw new Error('Account mismatch');
    state.owner = owner;
    commit(state);
  }
  function recordConflicts(entries) {
    if (!entries.length) return;
    const state = read(); keepConflicts(state, entries); commit(state);
  }
  function refresh() { const s = read(); observed = M.clone(s.data); return M.clone(s.data); }
  function download(data, name) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  try {
    if (!localStorage.getItem(BACKUP)) {
      const raw = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if ([...Object.values(keys), 'shimi-taasi-achievement-v1', 'shimi-taasi-hair-wash-prompt-v1'].includes(key)) raw[key] = localStorage.getItem(key);
      }
      const data = legacy();
      localStorage.setItem(BACKUP, JSON.stringify({ app: 'shimi-taasi', version: 31, exportedAt: new Date().toISOString(), ...data, raw }));
    }
    if (!localStorage.getItem(STATE)) {
      commit({ version: 1, owner: null, base: M.empty(), data: legacy(), revision: 0, conflicts: [], lastSync: null });
    } else {
      const state = read(); mirror(state.data); observed = M.clone(state.data);
    }
    ready = true;
  } catch (error) {
    queueMicrotask(() => {
      document.querySelector('.app-shell').hidden = true;
      const p = document.createElement('p');
      p.style.cssText = 'padding:32px;font:20px sans-serif;direction:rtl';
      p.textContent = 'לא הצלחנו להכין עותק בטוח של הנתונים. האפליקציה נעצרה כדי לשמור על המשימות. אין למחוק נתוני אתר. פני לעזרה.';
      document.body.append(p);
    });
  }
  window.ShimiStore = { get ready() { return ready; }, keys, read, save, accept, bind, refresh, recordConflicts, resolve,
    downloadOriginal() { download(JSON.parse(localStorage.getItem(BACKUP)), 'shimi-before-sync.json'); },
    async downloadRecovery() {
      const s = read();
      const taskImages = await TaskImages.collect([...s.data.tasks,...(s.data.products||[]),...s.conflicts.flatMap(c=>[c.local,c.remote])]);
      download({ taskImages, includesArchive:true, app: 'shimi-taasi', version: 31, exportedAt: new Date().toISOString(), ...s.data, packages: window.ParcelStore?.ready ? ParcelStore.list() : undefined, conflicts: s.conflicts }, 'shimi-sync-recovery.json'); }
  };
  window.addEventListener('storage', event => { if (event.key === STATE && ready) { refresh(); notify(); } });
})();
