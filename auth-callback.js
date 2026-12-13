/* A sign-in email may open a second tab while the original editor holds the
   data lock. This tab only completes auth; it never loads or rewrites tasks. */
(function () {
  document.querySelector('.app-shell').hidden = true;
  const card = document.createElement('section');
  card.style.cssText = 'direction:rtl;max-width:440px;margin:15vh auto;padding:24px;font:20px sans-serif;line-height:1.7';
  const title = document.createElement('h2'), text = document.createElement('p');
  title.textContent = 'מתחברת למחברת…'; card.append(title,text); document.body.append(card);
  const failed = new URLSearchParams(location.hash.slice(1)).has('error_description');
  if (failed) {
    history.replaceState(null, '', location.pathname + location.search);
    title.textContent = 'קישור הכניסה כבר נוצל או שפג תוקפו';
    text.textContent = 'חזרי לחלון המחברת ובקשי קישור חדש.'; return;
  }
  const cfg = window.SHIMI_SYNC_CONFIG;
  const auth = supabase.createClient(cfg.url, cfg.publishableKey, { auth: { storageKey: 'shimi-taasi-auth-v1', detectSessionInUrl: true } }).auth;
  auth.onAuthStateChange((_event, session) => {
    if (!session) return;
    title.textContent = 'התחברת בהצלחה';
    text.textContent = 'חזרי לחלון המחברת שכבר פתוח כדי להמשיך. אפשר לסגור את החלון הזה.';
  });
  auth.getSession().then(({error}) => {
    if (error) { title.textContent = 'לא הצלחנו להשלים את הכניסה'; text.textContent = 'חזרי למחברת ובקשי קישור חדש.'; }
  });
})();
