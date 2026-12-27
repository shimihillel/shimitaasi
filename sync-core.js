/* Pure three-way reconciliation. A missing item is a deletion only if it existed
   in the last acknowledged cloud snapshot. First connection is always additive. */
(function (root) {
  'use strict';
  const lists = ['tasks', 'shoppingItems', 'recurringTasks', 'products'];
  const clone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  // JSONB may reorder object keys. Only the order of array entries matters.
  function equal(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) || Array.isArray(b)) {
      return Array.isArray(a) && Array.isArray(b) && a.length === b.length &&
        a.every((item, i) => equal(item, b[i]));
    }
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length &&
      keys.every(k => Object.prototype.hasOwnProperty.call(b, k) && equal(a[k], b[k]));
  }
  const empty = () => ({ tasks: [], shoppingItems: [], recurringTasks: [], suggestions: {} });
  function validate(data) {
    if (!data || typeof data !== 'object') throw new Error('Invalid snapshot');
    for (const name of lists) {
      if (name === 'products' && !Object.hasOwn(data,name)) continue;
      if (!Array.isArray(data[name])) throw new Error('Invalid list: ' + name);
      const ids = new Set();
      for (const item of data[name]) {
        if (!item || typeof item.id !== 'string' || !item.id || typeof item.text !== 'string' || ids.has(item.id)) {
          throw new Error('Invalid or duplicate item: ' + name);
        }
        if (name === 'products' && (item.id !== item.text.trim().replace(/\s+/g,' ').replace(/[A-Z]/g,c=>c.toLowerCase()) ||
            !item.id || new TextEncoder().encode(item.id).length>2600 ||
            (item.purchases!==undefined && (!item.purchases || typeof item.purchases!=='object' || Array.isArray(item.purchases)))))
          throw Error('Invalid product');
        ids.add(item.id);
      }
    }
    if (!data.suggestions || typeof data.suggestions !== 'object' || Array.isArray(data.suggestions)) throw new Error('Invalid suggestions');
    return data;
  }
  // Both devices can create today's occurrence before either has seen it in
  // the shared snapshot. Only accept the exact open -> completed transition.
  function newCompletion(a, b) {
    const [open, done] = a.done ? [b, a] : [a, b];
    if (open.done !== false || open.doneAt !== null || done.done !== true ||
        !open.recurringId || !/^\d{4}-\d{2}-\d{2}$/.test(open.createdAt) ||
        open.id !== `recurring-${open.recurringId}-${open.createdAt}`) return null;
    return equal({ ...open, done: true, doneAt: open.createdAt }, done) ? done : null;
  }
  function validDay(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  // Only the generation watermark advanced. A title, schedule, pin change
  // or biweekly reset must still go through normal conflict handling.
  function generatedOnly(before, rule) {
    if (!before || !validDay(rule.lastGeneratedAt)) return false;
    const prior = before.lastGeneratedAt;
    return (prior == null || (validDay(prior) && prior < rule.lastGeneratedAt)) &&
      equal({ ...before, lastGeneratedAt:rule.lastGeneratedAt }, rule);
  }
  function hasOccurrence(tasks, rule) {
    const day = rule.lastGeneratedAt;
    return tasks.some(t => t.recurringId === rule.id && t.createdAt === day &&
      t.id === `recurring-${rule.id}-${day}`);
  }
  // Startup prepends generated occurrences in reverse rule order. New
  // one-off tasks have no previous position and are inserted independently.
  function startupOrder(base, local, previous) {
    const comparable = local.tasks.filter(t => previous.has(t.id) || t.recurringId);
    const added = comparable.filter(t => !previous.has(t.id));
    const day = added[0]?.createdAt;
    if (!added.every(t => t.done === false && t.createdAt === day)) return false;
    const ids = new Set(added.map(t => t.id));
    const generated = !added.length ? [] : local.recurringTasks.map(rule => `recurring-${rule.id}-${day}`)
      .filter(id => ids.has(id)).reverse();
    const kept = new Set(comparable.map(t => t.id));
    const existing = base.tasks.map(t => t.id).filter(id => kept.has(id));
    return equal([...generated, ...existing], [...kept]);
  }
  // Compare relative positions. Creating, deleting, completing or reopening
  // a task can change array indexes without moving any of its peers.
  function reordered(previous, next) {
    const stable = new Set();
    for (const [id, old] of previous) {
      if (next.has(id) && !!old.done === !!next.get(id).done) stable.add(id);
    }
    return !equal([...stable], [...next.keys()].filter(id => stable.has(id)));
  }
  // Keep the selected sequence intact. Insert tasks unique to the other
  // device after their preceding shared task, including new tasks at the top.
  function combineOrder(primary, other) {
    const after = new Map();
    let anchor = null;
    for (const id of other.keys()) {
      if (primary.has(id)) anchor = id;
      else {
        if (!after.has(anchor)) after.set(anchor, []);
        after.get(anchor).push(id);
      }
    }
    const ids = after.get(null) || [];
    for (const id of primary.keys()) {
      ids.push(id);
      if (after.has(id)) ids.push(...after.get(id));
    }
    return ids;
  }
  function merge(base, local, remote, {preferRemoteFields = false, preferLocalOrder = false} = {}) {
    validate(base); validate(local); validate(remote);
    const data = empty(), conflicts = [];
    if (base.products || local.products || remote.products) {
      data.products = [];
      base = {products:[],...base};
      local = {products:[],...local};
      remote = {products:[],...remote};
    }
    for (const name of lists) {
      if (name==='products' && !data.products) continue;
      const b = new Map(base[name].map(x => [x.id, x]));
      const l = new Map(local[name].map(x => [x.id, x]));
      const r = new Map(remote[name].map(x => [x.id, x]));
      const completions = new Map();
      let ids;
      if (name === 'tasks') {
        for (const task of local.tasks) {
          if (b.has(task.id) || !r.has(task.id)) continue;
          const completed = newCompletion(task, r.get(task.id));
          if (!completed) continue;
          completions.set(task.id, completed);
        }
        // A new cloud arrangement wins over a stale list, including on the
        // first pull. Only a drag made after submission is known to be newer.
        const useRemote = !b.size || startupOrder(base, local, b) ||
          (reordered(b, r) && !(preferLocalOrder && reordered(b, l)));
        ids = useRemote ? combineOrder(r, l) : combineOrder(l, r);
      } else {
        const useRemote = equal([...b.keys()], [...l.keys()]);
        ids = [...new Set(useRemote ? [...r.keys(), ...l.keys()] : [...l.keys(), ...r.keys()])];
      }
      for (const id of ids) {
        const before = b.get(id), here = l.get(id), there = r.get(id);
        let item;
        if (completions.has(id)) item = completions.get(id);
        else if (equal(here, there)) item = here;
        else if (equal(here, before)) item = there;
        else if (equal(there, before)) item = here;
        else if (!here || !there) {
          // An automatic occurrence does not undo an explicit rule deletion.
          // Its task (including completion) is reconciled separately above.
          if (name === 'recurringTasks' && generatedOnly(before, here || there) &&
              hasOccurrence(here ? local.tasks : remote.tasks, here || there)) continue;
          // An edit made offline survives a concurrent deletion.
          item = here || there;
          conflicts.push({ list: name, id, reason: 'delete-edit', local: clone(here), remote: clone(there) });
        } else if (name === 'recurringTasks' && generatedOnly(before, here) && generatedOnly(before, there)) {
          item = here.lastGeneratedAt > there.lastGeneratedAt ? here : there;
        } else {
          item = {};
          for (const field of new Set([...Object.keys(before || {}), ...Object.keys(here), ...Object.keys(there)])) {
            let value;
            if (name==='products' && field==='purchases') {
              // Each completion has its own shopping item ID. Merge unrelated
              // purchases and reversals without replacing the whole history.
              value = {...there.purchases};
              const prev=before?.purchases||{}, mine=here.purchases||{};
              for(const key of new Set([...Object.keys(prev),...Object.keys(mine)])) {
                if(prev[key]===mine[key])continue;
                if(Object.hasOwn(mine,key))Object.defineProperty(value,key,{value:mine[key],enumerable:true,configurable:true,writable:true});
                else delete value[key];
              }
            }
            else if (equal(here[field], there[field])) value = here[field];
            else if (equal(here[field], before?.[field])) value = there[field];
            else if (equal(there[field], before?.[field])) value = here[field];
            else {
              value = preferRemoteFields ? there[field] : here[field];
              conflicts.push({ list: name, id, field, reason: 'both-edited', local: clone(here), remote: clone(there) });
            }
            if (value !== undefined) Object.defineProperty(item, field, { value: clone(value), enumerable: true, writable: true, configurable: true });
          }
        }
        if (item) data[name].push(clone(item));
      }
    }
    for (const key of new Set([...Object.keys(local.suggestions), ...Object.keys(remote.suggestions)])) {
      Object.defineProperty(data.suggestions, key, { value: Math.max(Number(local.suggestions[key]) || 0, Number(remote.suggestions[key]) || 0), enumerable: true });
    }
    return { data, conflicts };
  }
  root.ShimiMerge = { empty, clone, equal, validate, merge, lists };
  if (typeof module === 'object') module.exports = root.ShimiMerge;
})(typeof window === 'object' ? window : globalThis);
