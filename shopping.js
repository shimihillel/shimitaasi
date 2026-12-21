// Shopping places are optional item metadata. Grouping never writes to the list.
const ShoppingPlaces = (() => {
  const name = item => typeof item?.store === 'string' ? item.store.trim() : '';
  const key = place => place.toLowerCase().replace(/[־‐‑–]/g, '-').replace(/\s+/g, ' ');
  const group = item => key(name(item));
  const order = new Intl.Collator('he', {numeric:true});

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
    function refresh() {
      const selected = key(input.value.trim());
      clear.hidden = !input.value;
      for (const button of choices.children)
        button.setAttribute('aria-pressed', String(key(button.textContent) === selected));
      const invalid = /[<>\u0000-\u001f\u007f-\u009f]/.test(input.value) || [...input.value.trim()].length > 80;
      input.setCustomValidity(invalid ? 'כתבי שם עד 80 תווים, בלי תווי בקרה או סוגריים משולשים.' : '');
    }
    input.addEventListener('input', refresh);
    clear.onclick = () => { input.value = ''; refresh(); input.focus(); };
    function show(visible, value='') {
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
            refresh();
          };
          choices.append(button);
        }
      }
      refresh();
    }
    return {show, input};
  }

  function withStore(item, place) {
    const next = {...item};
    if (place) next.store = place;
    else delete next.store;
    return next;
  }

  return {name, group, sorted, headings, withStore, add:field('addStore'), edit:field('editStore')};
})();
