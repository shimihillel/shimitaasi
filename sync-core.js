/* Pure three-way reconciliation. A missing item is a deletion only if it existed
   in the last acknowledged cloud snapshot. First connection is always additive. */
(function (root) {
  'use strict';
  const lists = ['tasks', 'shoppingItems', 'recurringTasks'];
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
      if (!Array.isArray(data[name])) throw new Error('Invalid list: ' + name);
      const ids = new Set();
      for (const item of data[name]) {
        if (!item || typeof item.id !== 'string' || !item.id || typeof item.text !== 'string' || ids.has(item.id)) {
          throw new Error('Invalid or duplicate item: ' + name);
        }
        ids.add(item.id);
      }
    }
    if (!data.suggestions || typeof data.suggestions !== 'object' || Array.isArray(data.suggestions)) throw new Error('Invalid suggestions');
    return data;
  }
  function merge(base, local, remote) {
    validate(base); validate(local); validate(remote);
    const data = empty(), conflicts = [];
    for (const name of lists) {
      const b = new Map(base[name].map(x => [x.id, x]));
      const l = new Map(local[name].map(x => [x.id, x]));
      const r = new Map(remote[name].map(x => [x.id, x]));
      // Preserve the remote order unless this device explicitly changed order.
      const order = equal(base[name].map(x => x.id), local[name].map(x => x.id)) ? remote[name] : local[name];
      const ids = [...new Set([...order, ...remote[name], ...local[name], ...base[name]].map(x => x.id))];
      for (const id of ids) {
        const before = b.get(id), here = l.get(id), there = r.get(id);
        let item;
        if (equal(here, there)) item = here;
        else if (equal(here, before)) item = there;
        else if (equal(there, before)) item = here;
        else if (!here || !there) {
          // An edit made offline survives a concurrent deletion.
          item = here || there;
          conflicts.push({ list: name, id, reason: 'delete-edit', local: clone(here), remote: clone(there) });
        } else {
          item = {};
          for (const field of new Set([...Object.keys(before || {}), ...Object.keys(here), ...Object.keys(there)])) {
            let value;
            if (equal(here[field], there[field])) value = here[field];
            else if (equal(here[field], before?.[field])) value = there[field];
            else if (equal(there[field], before?.[field])) value = here[field];
            else {
              value = here[field];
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
