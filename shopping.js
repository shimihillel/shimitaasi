// Shopping places are optional item metadata. Grouping never writes to the list.
const ShoppingPlaces = (() => {
  const name = item => typeof item?.store === 'string' ? item.store.trim() : '';
  const key = place => place.toLowerCase().replace(/[־‐‑–]/g, '-').replace(/\s+/g, ' ');
  const group = item => key(name(item));
  const order = new Intl.Collator('he', {numeric:true});
  const itemKey = text => text.trim().replace(/\s+/g,' ').replace(/[A-Z]/g,c=>c.toLowerCase());
  const seeds = [['מטליות מיקרופייבר','סטוק'],['מברשת לאסלה','סטוק'],
    ['משחה לרון','סופר־פארם'],['פלקסיטול','סופר־פארם']];
  const cacheKey = () => 'shimi-store-memory-v1:'+(ShimiStore.read().owner||'local');
  const labels=new Map();
  let memory = new Map(seeds), loadedRevision, generation=0;
  try {
    for (const [k,v,title] of JSON.parse(localStorage.getItem(cacheKey())||'[]'))
      if (typeof k==='string' && typeof v==='string') {memory.set(k,v);labels.set(k,title||k);}
  } catch { /* The optional offline cache can be rebuilt on sync. */ }
  function cache() {
    try { localStorage.setItem(cacheKey(),JSON.stringify([...memory].map(([k,v])=>[k,v,labels.get(k)||k]))); }
    catch { /* Never interrupt a list save if the suggestion cache is full. */ }
  }
  function learn(before,after) {
    const old = new Map(before.map(i=>[i.id,i]));
    let changed=false;
    for (const item of after) {
      const prev=old.get(item.id), place=name(item);
      if (!place || (prev && prev.text===item.text && name(prev)===place &&
        prev.store_auto===item.store_auto && (!item.done || prev.done))) continue;
      memory.set(itemKey(item.text),place);labels.set(itemKey(item.text),item.text);
      changed=true;
    }
    if (changed) { generation++; cache(); }
  }
  async function syncMemory(client,owner,revision,active) {
    if (loadedRevision===revision) return;
    const run=++generation, next=new Map(seeds);
    try {
      let cursor;
      do {
        let q=client.from('item_store_memory').select('name_key,name_display,store').eq('user_id',owner)
          .order('name_key').limit(500);
        const {data,error}=await (cursor?q.gt('name_key',cursor):q);
        if (error || !Array.isArray(data) || run!==generation || !active()) return;
        for (const row of data) { next.set(row.name_key,row.store);labels.set(row.name_key,row.name_display||row.name_key); }
        cursor=data.length===500?data.at(-1).name_key:null;
      } while(cursor);
      memory=next; loadedRevision=revision; cache();
      add.suggest();
    } catch { /* Use local suggestions and retry at the next successful sync. */ }
  }
  const badge = '<small class="store-auto" title="הצעה אוטומטית · אפשר לשנות בעריכה">חנות מהזיכרון</small>';

  function sorted(items) {
    const groups = new Map();
    for (const item of items) {
      const id = group(item);
      if (!groups.has(id)) groups.set(id, {id, starred:[], rest:[]});
      const bucket = groups.get(id);
      (item.onHead && !item.done ? bucket.starred : bucket.rest).push(item);
    }
    return [...groups.values()].sort((a,b) =>
      Number(!!b.starred.length) - Number(!!a.starred.length) ||
      Number(!a.id) - Number(!b.id) || order.compare(a.id,b.id)
    ).flatMap(bucket => bucket.starred.concat(bucket.rest));
  }

  // Both layouts keep rows as direct children for keyboard and pointer sorting.
  function headings(container, items, canAdd) {
    const rows = [...container.children];
    for (let i=0; i<items.length;) {
      const place = name(items[i]), id = group(items[i]);
      let end = i+1;
      while (end < items.length && group(items[end]) === id) end++;
      const head = document.createElement('div');
      head.className = 'store-heading' + (place ? '' : ' unassigned');
      const title = document.createElement('h3');
      const label = document.createElement('bdi');
      label.textContent = place || 'ללא מקום קנייה';
      const count = document.createElement('small');
      count.textContent = String(end-i);
      title.append(label, count);
      head.append(title,document.createElement('span'));
      if (canAdd) {
        const add = document.createElement('button');
        add.type = 'button';
        add.textContent = '+';
        add.title = place ? 'הוספת פריט ל' + place : 'הוספת פריט ללא מקום קנייה';
        add.setAttribute('aria-label', add.title);
        add.addEventListener('click', () => openTaskDialog('add', null, place));
        head.append(add);
      }
      rows[i].before(head);
      i = end;
    }
  }

  function field(id) {
    const box = document.getElementById(id);
    const input = box.querySelector('input');
    const choices = box.querySelector('.store-choices');
    const clear = box.querySelector('.store-clear');
    const hint = box.querySelector('label span');
    hint.setAttribute('aria-live','polite');
    let manual=false, auto=false, creating=false, groupPlace='';
    function refresh() {
      hint.textContent = auto ? 'מהזיכרון · אפשר לשנות' : 'לא חובה';
      hint.classList.toggle('suggested',auto);
      const selected = key(input.value.trim());
      clear.hidden = !input.value;
      for (const button of choices.children)
        button.setAttribute('aria-pressed', String(key(button.textContent) === selected));
      const invalid = /[<>\u0000-\u001f\u007f-\u009f]/.test(input.value) || [...input.value.trim()].length > 80;
      input.setCustomValidity(invalid ? 'כתבי שם עד 80 תווים, בלי תווי בקרה או סוגריים משולשים.' : '');
    }
    function choose() { manual=true; auto=false; refresh(); }
    input.addEventListener('input', choose);
    clear.onclick = () => { input.value = ''; choose(); input.focus(); };
    function suggest() {
      if (!creating || manual) return;
      const text=document.getElementById('taskInput').value.trim();
      input.value = text.includes('\n') ? '' : memory.get(itemKey(text))||'';
      auto=!!input.value;
      refresh();
    }
    function assignment(text) {
      if (manual) return {store:input.value.trim()||null};
      const store=memory.get(itemKey(text));
      return store ? {store,store_auto:true} : {};
    }
    function resetEntry() {
      // Keep a deliberately selected group while adding several products.
      input.value=groupPlace;
      manual=!!groupPlace; auto=false; refresh();
    }
    function show(visible, value='', item=null) {
      creating=visible && id==='addStore' && !item;
      groupPlace=creating ? value : '';
      manual=!!value;
      auto=!!(item?.store_auto && value);
      box.hidden = !visible;
      input.disabled = !visible;
      input.value = input.defaultValue = visible ? value : '';
      choices.replaceChildren();
      if (visible) {
        const names = new Map();
        for (const place of [...shoppingItems.map(name),'סופר־פארם','סטוק'])
          if (place && !names.has(key(place))) names.set(key(place),place);
        for (const place of names.values()) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = place;
          button.onclick = () => {
            input.value = key(input.value.trim()) === key(place) ? '' : place;
            choose();
          };
          choices.append(button);
        }
      }
      refresh();
    }
    return {show,input,suggest,assignment,resetEntry};
  }

  function withStore(item, place) {
    const next = {...item};
    delete next.store_auto;
    if (place) next.store = place;
    else delete next.store;
    return next;
  }

  const add=field('addStore');
  function remember(p) {
    if(!p.store)return;
    labels.set(p.id,p.text);memory.set(p.id,p.store);generation++;cache();
  }
  const library=()=>[...memory].map(([id,store])=>({id,store,text:labels.get(id)||id}));
  return {itemKey,library,remember,name,group,sorted,headings,withStore,add,edit:field('editStore'),learn,syncMemory,badge};
})();
