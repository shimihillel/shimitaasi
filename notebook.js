// Shared notebook controls for the mobile list and desktop shadow root.
const Notebook = (() => {
  const key = ShoppingPlaces.itemKey;
  const day = value => value ? String(value).split('-').reverse().join('.') : '';
  const safeURL = value => {
    try { const url=new URL(value); return /^https?:$/.test(url.protocol) ? url.href : ''; }
    catch { return ''; }
  };
  function el(tag,cls,text) {
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!=null)node.textContent=text;
    return node;
  }
  function button(text,action,cls='') {
    const b=el('button',cls,text);
    b.type='button'; b.onclick=action;
    return b;
  }
  function link(value,title) {
    const a=el('a','nb-link',title);
    a.href=safeURL(value);a.target='_blank';a.rel='noopener noreferrer';
    a.hidden=!safeURL(value);
    return a;
  }
  function dialog(id,title) {
    const d=el('dialog','nb-dialog');
    d.id=id;d.setAttribute('aria-label',title);
    const header=el('header');
    const exit=button('×',()=>d.close(),'nb-close');
    exit.setAttribute('aria-label','סגירה');
    header.append(el('h2','',title),exit);
    d.append(header);document.body.append(d);
    return d;
  }
  const waiting=dialog('waitingList','מחכה ל…');
  const catalog=dialog('productList','ספריית המוצרים');
  const editor=dialog('productEdit','פרטי המוצר');
  const waitingItems=()=>tasks.filter(t=>t.waiting_for && !t.done).sort((a,b)=>
    (a.follow_up_date||'9999').localeCompare(b.follow_up_date||'9999'));
  function tools(b,shopping) {
    const n=waitingItems().length;
    b.textContent=shopping?'ספריית מוצרים':'מחכה ל…'+(n?'  ·  '+n:'');
    b.onclick=shopping?showCatalog:showWaiting;
  }
  function showWaiting() {
    waiting.querySelector('section')?.remove();
    const list=el('section','nb-list'), all=waitingItems();
    if(!all.length)list.append(el('p','nb-muted','מחכה לתשובה או לאישור? אפשר לפתוח מעקב כאן או מתוך משימה קיימת.'));
    for(const t of all) {
      const card=el('article','nb-card');
      const info=button('',()=>{
        const current=tasks.find(x=>x.id===t.id);
        waiting.close();
        if(current)openViewTaskDialog(current,'tasks');
      },'nb-info');
      info.append(el('strong','',t.text),el('span','','מחכה ל'+t.waiting_for+(t.waiting_since?' מ־'+day(t.waiting_since):'')));
      if(t.waiting_update)info.append(el('span','nb-muted',t.waiting_update));
      const due=t.follow_up_date && t.follow_up_date<=todayKey();
      info.append(el('b',due?'nb-due':'',t.follow_up_date?
        (due?'הגיע הזמן לבדוק · ':'מעקב ב־')+day(t.follow_up_date):'ללא מועד מעקב'));
      card.append(info);
      const actions=el('div','nb-actions');
      if(safeURL(t.waiting_url))actions.append(link(t.waiting_url,'לשיחה'));
      actions.append(button('הושלם',()=>{
        if(tasks.find(x=>x.id===t.id&&!x.done&&x.waiting_for))toggleDone(t.id,'tasks');
        showWaiting();
      },'nb-soft'));
      card.append(actions);list.append(card);
    }
    list.append(button('＋ מעקב חדש',()=>{
      waiting.close();openTaskDialog('add');
      document.querySelector('#taskDialog .nb-wait').open=true;
    },'nb-main'));
    waiting.append(list);
    if(!waiting.open)waiting.showModal();
  }
  function followup(root) {
    const box=el('details','nb-wait');
    box.innerHTML='<summary>מחכה ל…</summary><div class="nb-form">'+
      '<label>למי או למה אני מחכה?<input name="waiting_for" maxlength="2000" placeholder="למשל, תשובה מהחנות"></label>'+
      '<div class="nb-pair"><label>ממתי<input type="date" name="waiting_since" max="9999-12-31"></label>'+
      '<label>מתי לבדוק?<input type="date" name="follow_up_date" max="9999-12-31"></label></div>'+
      '<label>עדכון אחרון<input name="waiting_update" maxlength="2000"></label>'+
      '<label>קישור למייל או להודעה<input name="waiting_url" maxlength="2000" type="url" dir="ltr" placeholder="https://"></label>'+
      '<div class="nb-actions"></div><small>המשימה תחזור לרשימה ביום המעקב. בלי תאריך היא תישאר כאן עד שתסיימי את המעקב.</small></div>';
    root.after(box);
    const fields=[...box.querySelectorAll('input')], [who,since,,,url]=fields;
    const visit=link('','פתיחת הקישור');
    url.oninput=()=>{visit.hidden=!safeURL(url.value);visit.href=safeURL(url.value);url.setCustomValidity('');};
    const clear=button('סיום ההמתנה',()=>{
      for(const f of fields){ f.value=''; f.setCustomValidity(''); }
      url.oninput();box.open=false;
    },'nb-soft');
    box.querySelector('.nb-actions').append(visit,clear);
    for(const f of fields)f.addEventListener('input',()=>who.setCustomValidity(''));
    who.oninput=()=>{who.setCustomValidity('');if(who.value.trim()&&!since.value)since.value=todayKey();};
    let original;
    function changes() {
      if(box.hidden)return {};
      const patch={};
      for(const f of fields) {
        const v=who.value.trim()?f.value.trim():'';
        if(v!==f.defaultValue)patch[f.name]=v||null;
      }
      if(patch.waiting_for===null) {
        for(const f of fields)patch[f.name]=null;
        if(original?.scheduleMode==='range' && original.scheduleEndDate<todayKey())
          Object.assign(patch,{scheduleMode:'now',scheduleDate:null,scheduleEndDate:null});
      }
      return patch;
    }
    return {
      changes,
      show(active,task) {
        original=task;
        box.hidden=!active;box.open=!!(active&&task?.waiting_for);
        fields.forEach(f=>{
          f.disabled=!active;
          f.defaultValue=f.value=active?task?.[f.name]||'':'';
          f.setCustomValidity('');
        });
        url.oninput();
      },
      ready(current) {
        if(box.hidden)return true;
        if(!who.value.trim() && !who.defaultValue && fields.some(f=>f.value.trim())) {
          box.open=true;who.setCustomValidity('כתבי למי או למה את מחכה.');who.reportValidity();return false;
        }
        if(url.value && !safeURL(url.value))url.setCustomValidity('הדביקי קישור שמתחיל ב־https:// או ב־http://');
        if(who.value.trim()&&!since.value)since.value=todayKey();
        for(const f of fields)if(!f.checkValidity()){box.open=true;f.reportValidity();return false;}
        const patch=changes();
        if(current && fields.some(f=>Object.hasOwn(patch,f.name) && (current[f.name]||'')!==f.defaultValue &&
            (current[f.name]||'')!==(patch[f.name]||'')))
          return confirm('פרטי המעקב השתנו במכשיר אחר. לשמור את השינויים שלך במקומם?');
        return true;
      }
    };
  }

  // Saved product metadata uses the existing revision and photo journal.
  const saved=()=>ShimiStore.read().data.products||[];
  function products() {
    const map=new Map(ShoppingPlaces.library().map(p=>[p.id,p]));
    for(const item of shoppingItems) {
      const id=key(item.text);
      if(id&&!map.has(id)&&new TextEncoder().encode(id).length<=2600)
        map.set(id,{id,text:item.text,store:item.store||null});
    }
    for(const p of saved())map.set(p.id,{...map.get(p.id),...p});
    return [...map.values()];
  }
  function purchases(before,after) {
    const prev=new Map(before.map(t=>[t.id,t])), list=saved();
    let changed=false;
    for(const item of after) {
      const old=prev.get(item.id), id=key(item.text);
      if(!id || new TextEncoder().encode(id).length>2600)continue;
      if(old && old.text===item.text && old.done===item.done && old.store===item.store)continue;
      if(old?.done && key(old.text)!==id) {
        const last=list.find(p=>p.id===key(old.text));
        if(last?.purchases) {delete last.purchases[item.id];changed=true;}
      }
      let p=list.find(x=>x.id===id);
      if(!p && !item.done)continue;
      if(!p){p={id};list.push(p);}
      p.text=item.text;
      if(item.store && (!old||old.text!==item.text||old.store!==item.store||item.done))p.store=item.store;
      p.purchases={...p.purchases};
      if(item.done && item.doneAt)p.purchases={...p.purchases,[item.id]:item.doneAt};
      else delete p.purchases[item.id];
      changed=true;
    }
    if(changed)ShimiStore.save('products',list);
  }
  function summary(p) {
    return [p.brand,p.quantity,typeof p.last_price==='number'?'₪'+p.last_price:null].filter(Boolean).join(' · ');
  }
  let byId;
  for(const ev of ['shimi-local-save','shimi-data-changed'])window.addEventListener(ev,()=>{byId=null;});
  function preview(item,node) {
    if(!byId)byId=new Map(saved().map(p=>[p.id,p]));
    const p=byId.get(key(item.text));
    if(p)TaskDetails.preview({description:summary(p),imageId:p.imageId},node);
  }
  function history(p) {
    const dates=[...new Set(Object.values(p.purchases||{}))].filter(x=>typeof x==='string' && dateFromKey(x)).sort();
    if(!dates.length)return '';
    let text='נקנה לאחרונה ב־'+day(dates.at(-1));
    if(dates.length>=3) {
      const interval=Math.round(daysBetweenKeys(dates[0],dates.at(-1))/(dates.length-1));
      const next=dateFromKey(dates.at(-1));next.setDate(next.getDate()+interval);
      text+=' · בערך כל '+interval+' ימים · קנייה משוערת ב־'+day(keyFromDate(next));
    }
    return text;
  }
  const search=el('input','nb-search');
  search.type='search'; search.placeholder='חיפוש לפי מוצר, מותג או חנות';
  search.setAttribute('aria-label',search.placeholder);
  const shelf=el('section','nb-list');
  const bar=el('div','nb-bar');
  bar.append(search,button('＋ מוצר',()=>editProduct(null),'nb-soft'));
  catalog.append(bar,shelf);
  function showCatalog() {
    search.value='';paint();catalog.showModal();catalog.scrollTop=0;
  }
  search.oninput=paint;
  function paint() {
    const q=key(search.value);
    const items=products().filter(p=>key([p.text,p.store,p.brand].join(' ')).includes(q))
      .sort((a,b)=>a.text.localeCompare(b.text,'he'));
    shelf.replaceChildren();
    for(const p of items) {
      const card=el('article','nb-card');
      if(p.imageId)card.append(TaskDetails.photo(p.imageId));
      const info=button('',()=>editProduct(p),'nb-info');
      info.append(el('strong','',p.text));
      const desc=[p.store,summary(p)].filter(Boolean).join(' · ');
      if(desc)info.append(el('span','',desc));
      const h=history(p);
      if(h)info.append(el('span','nb-muted',h));
      info.append(el('b','','עריכת מוצר'));
      card.append(info);
      const actions=el('div','nb-actions');
      const add=button('＋ לרשימה',()=>{
        if(!isShoppingMode())return;
        if(!shoppingItems.some(i=>!i.done&&key(i.text)===p.id)) {
          createTask(p.text,null,null,{assignment:p.store?{store:p.store,store_auto:true}:{}});
        }
        paint();
      },'nb-soft');
      if(shoppingItems.some(i=>!i.done && key(i.text)===p.id)){add.disabled=true;add.textContent='ברשימה ✓';}
      actions.append(add);
      if(safeURL(p.product_url))actions.append(link(p.product_url,'להזמנה'));
      card.append(actions);shelf.append(card);
    }
    if(!items.length)shelf.append(el('p','nb-muted','לא נמצא מוצר. אפשר להוסיף אותו מכאן.'));
  }
  function editProduct(p) {
    const initial=saved().find(x=>x.id===p?.id);
    editor.querySelector('form')?.remove();
    const form=el('form','nb-form');
    form.innerHTML='<label>שם המוצר<input name="text" required maxlength="850"></label>'+
      '<div class="nb-pair"><label>מותג<input name="brand" maxlength="2000"></label><label>חנות<input name="store" maxlength="80"></label></div>'+
      '<div class="nb-pair"><label>כמות<input name="quantity" maxlength="2000" placeholder="למשל, 2 חבילות"></label>'+
      '<label>מחיר אחרון בש״ח<input name="last_price" type="number" min="0" max="999999999" step=".01" inputmode="decimal"></label></div>'+
      '<label>קישור להזמנה<input name="product_url" type="url" dir="ltr" maxlength="2000"></label>'+
      '<div class="nb-actions"><span></span><input hidden type="file" accept="image/*"></div>'+
      '<small class="nb-muted"></small><div role="alert"></div><button type="submit" class="nb-main">שמירת מוצר</button>';
    editor.append(form);
    const fields=[...form.querySelectorAll('[name]')], [title,,store]=fields;
    for(const f of fields)f.value=p?.[f.name]??'';
    title.readOnly=!!p;
    store.required=!!p?.store;
    const dates=[...new Set(Object.values(p?.purchases||{}))].sort().reverse();
    form.querySelector('small').textContent=dates.length?'תאריכי קנייה · '+dates.map(day).join(' · '):'';
    let image=p?.imageId||null;
    const alert=form.querySelector('[role=alert]'), save=form.querySelector('[type=submit]');
    const file=form.querySelector('[type=file]'), spot=form.querySelector('span');
    const select=button('',()=>file.click(),'nb-soft');
    const remove=button('הסרה',()=>{image=null;paintPhoto();},'nb-soft');
    file.after(select,remove);
    function paintPhoto() {
      spot.replaceChildren(...(image?[TaskDetails.photo(image)]:[]));
      remove.hidden=!image;
      select.textContent=image?'החלפת תמונה':'הוספת תמונה';
    }
    file.onchange=async()=>{
      if(!file.files[0])return;
      alert.textContent=''; save.disabled=select.disabled=remove.disabled=true;
      try {image=await TaskImages.compress(file.files[0]);paintPhoto();}
      catch { alert.textContent='התמונה לא נשמרה. נסי קובץ אחר.'; }
      finally { file.value='';save.disabled=select.disabled=remove.disabled=false; }
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const id=key(title.value), list=saved(), current=list.find(x=>x.id===id);
      if(!id || new TextEncoder().encode(id).length>2600){alert.textContent='בדקי את שם המוצר.';return;}
      if(!p && products().some(x=>x.id===id)){alert.textContent='המוצר כבר קיים. אפשר לערוך אותו בספרייה.';return;}
      if(!ShimiMerge.equal(initial,current)){alert.textContent='המוצר השתנה. פתחי אותו שוב לפני העריכה.';return;}
      const next={...p,id,imageId:image};
      for(const f of fields)next[f.name]=f.value.trim()||null;
      if((store.required&&!next.store)||/[<>]/.test(store.value)){alert.textContent='כתבי שם חנות תקין.';return;}
      if(next.product_url&&!safeURL(next.product_url)){alert.textContent='הדביקי קישור מלא למוצר.';return;}
      if(next.last_price!==null)next.last_price=Number(next.last_price);
      try {
        ShimiStore.save('products',[next,...list.filter(x=>x.id!==id)]);
        ShoppingPlaces.remember(next);
      } catch {alert.textContent='לא הצלחנו לשמור. בדקי שיש מקום במכשיר.';return;}
      editor.close();search.value='';paint();renderTasks();
    };
    paintPhoto();editor.showModal();editor.scrollTop=0;
  }
  window.addEventListener('shimi-data-changed',()=>{
    if(waiting.open)showWaiting();
    if(catalog.open)paint();
  });
  function editItem(item) {
    if(!item)return;
    const p=products().find(x=>x.id===key(item.text));
    if(p)editProduct(p);
  }
  return {editItem,tools,followup,products,purchases,saved,preview,open:()=>waiting.open||catalog.open||editor.open};
})();
