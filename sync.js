(function () {
  'use strict';
  if (!ShimiStore.ready) return;
  const M = ShimiMerge, S = ShimiStore, config = window.SHIMI_SYNC_CONFIG;
  const $ = id => document.getElementById(id);
  let client, user, timer, busy = false, pendingConflict = null, backupDownloaded = false;
  let generation = 0;
  const arrivedFromEmail = /(?:access_token|error_description)=/.test(location.hash);
  function status(text, kind = '') {
    $('syncLabel').textContent = text;
    $('syncStrip').dataset.state = kind;
  }
  function message(text) { $('syncMessage').textContent = text; }
  function details() {
    const state = S.read();
    $('syncAccount').textContent = user?.email || '';
    $('syncUsername').value = user?.email || '';
    $('syncLogin').hidden = !!user || !config?.enabled;
    $('syncConnected').hidden = !user;
    $('syncActivate').hidden = !user || !!state.owner;
    $('syncNow').hidden = !state.owner;
    const d = state.data;
    $('syncCounts').textContent = `${d.tasks.length} משימות · ${d.shoppingItems.length} קניות · ${d.recurringTasks.length} קבועות · ${window.ParcelStore?.list().length || 0} חבילות במכשיר הזה`;
  }
  function schedule(delay = 1200) { clearTimeout(timer); timer = setTimeout(synchronize, delay); }
  async function remoteSnapshot() {
    const { data, error } = await client.from('shimi_documents').select('revision,data').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    const cloud = data || { revision: 0, data: M.empty() };
    if (!Number.isSafeInteger(cloud.revision) || cloud.revision < 0) throw new Error('Invalid revision');
    M.validate(cloud.data);
    return cloud;
  }
  async function work() {
    const run = generation, owner = user.id;
    for (let attempt = 0; attempt < 5; attempt++) {
      const cloud = await remoteSnapshot();
      if (run !== generation || user?.id !== owner) return;
      const state = S.read();
      if (state.owner !== owner) return;
      const submitted = M.clone(state.data);
      const result = M.merge(state.base, submitted, cloud.data);
      if (result.conflicts.length) {
        S.recordConflicts(result.conflicts);
        pendingConflict = { cloud, submitted, merged: result.data, owner, conflicts: result.conflicts };
        $('syncConflict').hidden = false;
        $('syncConflictText').textContent = 'אותה משימה השתנתה בשני מכשירים. שתי הגרסאות נשמרו בעותק השחזור. בחרי איזו גרסה להציג כשיש הבדל; משימות אחרות יישמרו.';
        const versions = $('syncConflictVersions'); versions.replaceChildren();
        const seen = new Set();
        const describe = item => !item ? 'נמחקה' : [item.text, item.store, item.brand, item.quantity, item.last_price, item.waiting_for, item.follow_up_date, item.waiting_update, item.description, item.imageId ? 'עם תמונה' : '', item.done ? 'בוצעה' : 'לביצוע', item.scheduleDate, item.scheduleTime].filter(Boolean).join(' · ');
        for (const conflict of result.conflicts) {
          const key = conflict.list + ':' + conflict.id;
          if (seen.has(key)) continue; seen.add(key);
          const item = document.createElement('p');
          item.textContent = 'במכשיר הזה: ' + describe(conflict.local) + '\nבמכשיר השני: ' + describe(conflict.remote);
          item.style.whiteSpace = 'pre-line'; versions.append(item);
          for (const [label,t] of [['במכשיר הזה',conflict.local],['במכשיר השני',conflict.remote]]) {
            if (t?.imageId) versions.append(label,TaskDetails.photo(t.imageId));
          }
        }
        status('נדרשת בחירה לפני סנכרון', 'error');
        return;
      }
      if (M.equal(result.data, cloud.data) && cloud.revision > 0) {
        S.accept(cloud, submitted, owner);
      } else {
        const images = await TaskImages.collect([...result.data.tasks,...(result.data.products||[])],[...cloud.data.tasks,...(cloud.data.products||[])]);
        if (run !== generation || user?.id !== owner) return;
        const args = {expected_revision:cloud.revision,next_data:result.data};
        const {data,error} = Object.keys(images).length
          ? await client.rpc('shimi_commit_images',{...args,images})
          : await client.rpc('shimi_commit',args);
        if (error) throw error;
        if (run !== generation || user?.id !== owner) return;
        if (!data?.ok) continue; // A different device won the revision race: reread and rebase.
        S.accept(data, submitted, owner);
      }
      const current = S.read();
      if (!M.equal(current.data, current.base)) { schedule(50); status('שומרת שינויים…'); }
      else {
        status('מסונכרן', 'ok'); message('כל השינויים נשמרו בענן.');
        void ShoppingPlaces.syncMemory(client,owner,current.revision,()=>run===generation && user?.id===owner);
      }
      details(); return;
    }
    status('ממתינה לעדכונים מהמכשיר השני'); schedule(2500);
  }
  async function synchronize() {
    if (!client || !user || busy || pendingConflict) return;
    const state = S.read();
    if (!state.owner) return;
    if (state.owner !== user.id) { status('יש להתחבר לחשבון המקורי', 'error'); return; }
    if (!navigator.onLine) { status('ללא אינטרנט · נשמר במכשיר'); return; }
    busy = true; status('מסנכרנת…');
    try {
      if (!navigator.locks) throw new Error('Browser locks unavailable');
      await navigator.locks.request('shimi-sync-network', work);
    } catch (error) {
      status('נשמר במכשיר · הסנכרון ממתין', 'error');
      message('לא הצלחנו לסנכרן כרגע. המשימות נשארות במכשיר וננסה שוב כשיהיה חיבור.');
    } finally { busy = false; }
  }
  function resolveConflict(preferRemote) {
    if (!pendingConflict || busy) return;
    const p = pendingConflict;
    // Choosing a conflicting field must not reverse the source of task order.
    const result = preferRemote
      ? M.merge(S.read().base, p.submitted, p.cloud.data, {preferRemoteFields:true})
      : { data: p.merged };
    // Save all conflicting originals before establishing a new merge baseline.
    S.resolve(p.cloud, p.submitted, result.data, p.owner);
    pendingConflict = null; $('syncConflict').hidden = true; schedule(0);
  }
  $('syncButton').addEventListener('click', () => { details(); $('syncDialog').showModal(); });
  $('closeSyncButton').addEventListener('click', () => $('syncDialog').close());
  $('syncOriginalBackup').addEventListener('click', () => { S.downloadOriginal(); backupDownloaded = true; message('עותק הגיבוי נשלח להורדה. שמרי אותו לפני החיבור הראשון.'); });
  $('syncRecoveryBackup').addEventListener('click', () => S.downloadRecovery().catch(() =>
    message('לא הצלחנו להוריד את כל התמונות לגיבוי. בדקי את החיבור ונסי שוב.')));
  $('syncKeepLocal').addEventListener('click', () => resolveConflict(false));
  $('syncKeepRemote').addEventListener('click', () => resolveConflict(true));
  $('syncActivate').addEventListener('click', () => {
    if (!backupDownloaded) { message('לפני החיבור הראשון, לחצי על ״הורדת הגיבוי המקורי״ ושמרי את הקובץ.'); return; }
    S.bind(user.id); window.ParcelStore?.refresh(); details(); schedule(0);
  });
  $('syncNow').addEventListener('click', () => {synchronize();window.ParcelStore?.refresh();});
  function clearPasswords() {
    $('syncPassword').value = '';
    $('syncPasswordForm').reset();
    $('syncPasswordSetup').open = false;
    $('syncPasswordMessage').textContent = '';
  }
  $('syncDialog').addEventListener('close', clearPasswords);
  $('syncPasswordForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (!client || !user) return;
    const result = $('syncPasswordMessage'), button = $('syncSavePassword');
    const password = $('syncNewPassword').value;
    if (password.length < 12 || password !== $('syncRepeatPassword').value) {
      result.textContent = 'הקלידי את אותה סיסמה בשני השדות, לפחות 12 תווים.';
      return;
    }
    button.disabled = true;
    result.textContent = 'שומרת…';
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) throw error;
      result.textContent = 'הסיסמה נשמרה. עכשיו אפשר להיכנס בטלפון עם אותה כתובת מייל וסיסמה.';
    } catch (error) {
      result.textContent = error?.code === 'weak_password' ? 'בחרי סיסמה חזקה יותר ונסי שוב.'
        : 'שמירת הסיסמה לא הצליחה. בדקי את החיבור ונסי שוב.';
    } finally { $('syncPasswordForm').reset(); button.disabled = false; }
  });
  $('syncEmailForm').addEventListener('submit', async event => {
    event.preventDefault(); if (!client) return;
    const button = $('syncSendCode'), login = $('syncPasswordLogin');
    if (button.disabled || login.disabled) return;
    button.disabled = login.disabled = true;
    if (event.submitter !== button) {
      try {
        if (!$('syncPassword').value) { message('הקלידי את הסיסמה שבחרת באפליקציה או בקשי קישור כניסה.'); return; }
        const { error } = await client.auth.signInWithPassword({ email: $('syncEmail').value.trim(), password: $('syncPassword').value });
        if (error) throw error;
        message('התחברת. בחיבור הראשון הורידי גיבוי ואז הפעילי את הסנכרון.');
      } catch { message('לא הצלחנו להתחבר. בדקי את כתובת המייל ואת הסיסמה של האפליקציה.'); }
      finally { $('syncPassword').value = ''; button.disabled = login.disabled = false; }
      return;
    }
    $('syncPassword').value = '';
    try {
      const { error } = await client.auth.signInWithOtp({ email: $('syncEmail').value.trim(), options: { shouldCreateUser: true, emailRedirectTo: 'https://shimihillel.github.io/shimitaasi/' } });
      if (error) throw error;
      $('syncPaste').open = true;
      message('שלחנו מייל. העתיקי את הקישור בלי לפתוח אותו והדביקי אותו כאן.');
    } catch (error) {
      message(error?.code === 'over_email_send_rate_limit'
        ? 'הגענו למגבלת שליחת המיילים לשעה זו. אם יש לך קישור שעדיין לא נפתח, הדביקי אותו כאן. אחרת נסי שוב בעוד שעה.'
        : 'לא הצלחנו לשלוח קישור. בדקי את הכתובת ונסי שוב בעוד דקה.');
    }
    finally { button.disabled = login.disabled = false; }
  });
  $('syncCodeForm').addEventListener('submit', async event => {
    event.preventDefault(); if (!client) return;
    const button = $('syncVerify'); button.disabled = true;
    try {
      const credential = ShimiAuthLink.parse($('syncCode').value, config.url);
      $('syncCode').value = '';
      const { error } = await client.auth.verifyOtp(credential);
      if (error) throw error;
      $('syncCode').value = ''; message('התחברת. בחיבור הראשון הורידי גיבוי ואז הפעילי את הסנכרון.');
    } catch { message('הקישור לא התקבל, כבר נוצל או שפג תוקפו. העתיקי את קישור הכניסה מהמייל האחרון, או בקשי קישור חדש.'); }
    finally { button.disabled = false; }
  });
  $('syncSignOut').addEventListener('click', async () => {
    generation++; clearTimeout(timer); pendingConflict = null; $('syncConflict').hidden = true;
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) { message('היציאה לא הושלמה. נסי שוב.'); return; }
    message('יצאת מהחשבון. הנתונים נשארו במכשיר; הסנכרון יחזור לאחר כניסה לאותו חשבון.');
  });
  window.ShimiActivity?.connect({
    owner:()=>user?.id && user.id===S.read().owner,
    read:before_seq=>client.rpc('shimi_activity',{before_seq}),
    async restore(entry) {
      if(!navigator.onLine)return {error:'offline'};
      const owner=user?.id, run=generation;
      if(!owner||S.read().owner!==owner)return {error:'account'};
      if(busy||pendingConflict)return {error:'pending'};
      const local=S.read();
      if(!M.equal(local.data,local.base))return {error:'pending'};
      if(entry.entity==='package' && (!window.ParcelStore?.ready || ParcelStore.conflict || ParcelStore.status()))
        return {error:'pending'};
      busy=true;
      try {
        const {data,error}=await client.rpc('shimi_restore_change',{aid:entry.audit_id,expected_revision:entry.revision});
        if(run!==generation||user?.id!==owner)return {error:'account'};
        if(error)throw error;
        return data;
      } finally {
        busy=false;
        if(run===generation){schedule(0);window.ParcelStore?.refresh();}
      }
    }
  });
  details();
  if (!config?.enabled || !config.url || !config.publishableKey) {
    status('שמירה במכשיר'); $('syncLogin').hidden = true;
    message('הסנכרון בהכנה. אפשר להמשיך להשתמש באפליקציה ולהוריד גיבוי.'); return;
  }
  if (!window.supabase) { status('שמירה במכשיר · חיבור הענן לא נטען', 'error'); return; }
  client = supabase.createClient(config.url, config.publishableKey, { auth: { storageKey: 'shimi-taasi-auth-v1', detectSessionInUrl: true } });
  client.auth.onAuthStateChange((_event, session) => {
    // Do not await another auth call inside Supabase's auth callback.
    if (user?.id !== session?.user?.id) { generation++; window.ShimiActivity?.close(); clearPasswords(); }
    user = session?.user || null;
    TaskImages.connect(client,user?.id);
    window.ParcelStore?.connect(client,user?.id);
    setTimeout(() => {
      details();
      if (arrivedFromEmail && user && !$('syncDialog').open) $('syncDialog').showModal();
      if (!user) status('שמירה במכשיר · לא מחובר');
      else if (S.read().owner && S.read().owner !== user.id) {
        status('יש להתחבר לחשבון המקורי', 'error');
        message('הנתונים במכשיר שייכים לחשבון אחר. לא הועברו נתונים בין החשבונות.');
      } else if (S.read().owner) schedule(0);
      else status('מחובר · ממתין להפעלת הסנכרון');
    }, 0);
  });
  window.addEventListener('shimi-local-save', () => { if (user && S.read().owner) { status('נשמר במכשיר · ממתין לסנכרון'); schedule(); } });
  window.addEventListener('online', () => schedule(0));
  window.addEventListener('offline', () => status('ללא אינטרנט · נשמר במכשיר'));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(0); });
  setInterval(() => { if (!document.hidden) synchronize(); }, 15000);
})();
