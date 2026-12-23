/* Keep one editor per browser storage area. Separate devices remain independent.
   This prevents two tabs from concurrently writing the local migration journal. */
(async function () {
  const load = src => new Promise((resolve, reject) => {
    const script = document.createElement('script'); script.src = src; script.onload = resolve; script.onerror = reject; document.body.append(script);
  });
  const start = async () => {
    for (const src of ['auth-link.js?v=31', 'sync-core.js?v=33.9', 'sync-store.js?v=33.9', 'progress.js?v=30.4', 'shopping.js?v=33.9', 'task-images.js?v=33.9', 'notebook.js?v=33.9', 'task-details.js?v=33.9', 'app.js?v=33.9', 'calendar-swipe.js?v=27.1', 'reorder.js?v=33.3', 'sync-config.js?v=31', 'vendor/supabase.js?v=2.120.0']) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script'); script.src = src;
        script.onload = resolve; script.onerror = reject; document.body.append(script);
      });
      if (window.ShimiStore && !ShimiStore.ready) return;
    }
    // Keep authentication and tasks available even if a parcel asset fails.
    try {
      await load('parcel-store.js?v=33.9');
      await load('packages.js?v=33.9');
    } catch { document.getElementById('packagesTab').hidden = true; }
    // A history asset failure must not interfere with the main sync.
    try { await load('activity.js?v=34.0'); } catch { /* optional owner panel */ }
    await load('sync.js?v=34.0');
    // A desktop asset failure must never block the original notebook.
    const wide = matchMedia('(min-width: 1024px), (min-width: 800px) and (hover: hover) and (pointer: fine)');
    const desktop = () => {
      if (!wide.matches) return;
      wide.removeEventListener('change', desktop);
      load('desktop.js?v=34.0').catch(() => {});
    };
    wide.addEventListener('change', desktop);
    desktop();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  };
  const notice = text => {
    document.querySelector('.app-shell').hidden = true;
    const card = document.createElement('section');
    card.style.cssText = 'direction:rtl;max-width:440px;margin:15vh auto;padding:24px;font:20px sans-serif;line-height:1.7';
    const p = document.createElement('p'); p.textContent = text;
    const button = document.createElement('button'); button.textContent = 'ניסיון נוסף'; button.onclick = () => location.reload();
    card.append(p, button); document.body.append(card);
  };
  try {
    if (navigator.locks) {
      await navigator.locks.request('shimi-editor-v31', { ifAvailable: true }, async lock => {
        if (!lock) {
          if (/(?:access_token|error_description)=/.test(location.hash)) {
            await load('sync-config.js?v=31'); await load('vendor/supabase.js?v=2.120.0'); await load('auth-callback.js?v=31');
          } else notice('המחברת כבר פתוחה בחלון אחר במחשב הזה. המשיכי שם, או סגרי אותו ולחצי על ניסיון נוסף.');
          return;
        }
        await start();
        await new Promise(() => {}); // Released automatically when the document closes.
      });
    } else {
      notice('כדי לשמור על המשימות בזמן הסנכרון, פתחי את האפליקציה בגרסה עדכנית של Safari או Chrome. הנתונים הקיימים לא שונו.');
    }
  } catch { notice('לא הצלחנו לטעון את האפליקציה. הנתונים נשארו במכשיר. בדקי את החיבור ונסי שוב.'); }
})();
