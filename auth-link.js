/* Parse only links issued for this app's Supabase project. Never navigate to a
   pasted URL, and never log or persist the pasted credential. */
(function (root) {
  function parse(raw, projectUrl) {
    const url = new URL(raw.trim()), project = new URL(projectUrl);
    if (url.protocol !== 'https:' || url.origin !== project.origin || url.pathname !== '/auth/v1/verify' || url.username || url.password) throw new Error('Invalid sign-in link');
    const token = url.searchParams.get('token') || url.searchParams.get('token_hash');
    const type = url.searchParams.get('type');
    if (!token || !/^[a-zA-Z0-9_-]{20,200}$/.test(token) || !['signup', 'magiclink', 'email'].includes(type)) throw new Error('Invalid sign-in token');
    return { token_hash: token, type };
  }
  root.ShimiAuthLink = { parse };
  if (typeof module === 'object') module.exports = root.ShimiAuthLink;
})(typeof window === 'object' ? window : globalThis);
