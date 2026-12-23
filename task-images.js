// Only immutable IDs travel in the document. Keep bytes out of localStorage,
// including its three-way merge base, history, and legacy task mirror.
const TaskImages = (() => {
  const table = 'shimi_task_images';
  const validId = id => typeof id === 'string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
  let db, client, user;
  const pending = new Map();
  function database() {
    if (!db) db = new Promise((resolve, reject) => {
      const req = indexedDB.open('shimi-task-images-v1', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('images');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch(error => { db = null; throw error; });
    return db;
  }
  async function local(mode, action) {
    const connection = await database();
    return new Promise((resolve,reject) => {
      const tx = connection.transaction('images', mode);
      const req = action(tx.objectStore('images'));
      tx.oncomplete = () => resolve(req?.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  function check(data) {
    if (typeof data !== 'string' || data.length > 1398127 ||
        !/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(data) ||
        atob(data.split(',')[1]).length > 1048576) throw Error('Invalid photo');
    return data;
  }
  async function put(data) {
    const id = crypto.randomUUID();
    await local('readwrite', store => store.add(check(data),id));
    return id;
  }
  async function fetchImage(id) {
    if (!validId(id)) throw Error('Invalid reference');
    const cached = await local('readonly', store => store.get(id));
    if (cached) return cached;
    const owner = user;
    if (!owner || owner !== ShimiStore.read().owner) throw Error('Offline');
    const {data,error} = await client.from(table).select('image_data').eq('user_id',owner).eq('id',id).maybeSingle();
    if (error || !data || user !== owner) throw Error('Photo unavailable');
    const value = check(data.image_data);
    await local('readwrite', store => store.put(value,id)).catch(() => {});
    return value;
  }
  function get(id) {
    if (!pending.has(id)) pending.set(id,fetchImage(id).finally(() => pending.delete(id)));
    return pending.get(id);
  }
  async function compress(file) {
    const url = URL.createObjectURL(file), img = new Image();
    try {
      img.src = url;
      await img.decode();
      const canvas = document.createElement('canvas');
      const scale = Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
      canvas.width = Math.max(1,Math.round(img.naturalWidth*scale));
      canvas.height = Math.max(1,Math.round(img.naturalHeight*scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      for (const quality of [.87,.77,.65,.5]) {
        const result = canvas.toDataURL('image/jpeg',quality);
        if (result.length < 1398127) return await put(result);
      }
      throw Error('Too large');
    } finally { URL.revokeObjectURL(url); }
  }
  function refs(tasks) { return new Set(tasks.map(t=>t?.imageId).filter(Boolean)); }
  async function collect(tasks, known=[]) {
    const images = {}, existing = refs(known);
    for (const id of refs(tasks)) if (!existing.has(id)) images[id] = await get(id);
    return images;
  }
  async function restore(tasks, images) {
    const ids = new Map();
    for (const id of refs(tasks)) {
      if (!validId(id) || !images || !Object.hasOwn(images,id)) throw Error('Incomplete backup');
      const img = new Image();
      img.src = check(images[id]);
      await img.decode();
      if (img.naturalWidth*img.naturalHeight > 24000000) throw Error('Invalid image');
      ids.set(id,await put(img.src));
    }
    for (const task of tasks) if (task.imageId) task.imageId = ids.get(task.imageId);
  }
  // Keep originals needed to resolve conflicts. Never collect an unsaved draft.
  async function cleanup() {
    if (!db) return;
    await local('readwrite', store => {
      const req = store.getAllKeys();
      req.onsuccess = () => {
        if (document.querySelector('#taskDialog[open], #viewTaskDialog[open], #backupDialog[open], #productEdit[open]')) return;
        const s = ShimiStore.read();
        const keep = refs([...s.data.tasks,...s.base.tasks,...(s.data.products||[]),...(s.base.products||[]),...s.conflicts.flatMap(c=>[c.local,c.remote])]);
        for (const id of req.result) if (!keep.has(id)) store.delete(id);
      };
    });
  }
  let timer;
  function scheduleCleanup() {
    clearTimeout(timer);
    timer = setTimeout(()=>cleanup().catch(()=>{}),2000);
  }
  for (const event of ['shimi-data-changed','shimi-local-save']) window.addEventListener(event,scheduleCleanup);
  for (const dialog of document.querySelectorAll('#taskDialog,#viewTaskDialog,#backupDialog')) dialog.addEventListener('close',scheduleCleanup);
  return {get,compress,collect,restore,connect(sdk,owner) {client=sdk;user=owner;}};
})();
