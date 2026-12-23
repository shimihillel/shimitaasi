window.Packages = (function(){
  'use strict';
  const paths={"backup":"M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4","list":"M9 5h12M9 12h12M9 19h12M2 5l1.4 1.5L6 3.5M2 12l1.4 1.5L6 10.5M2 19l1.4 1.5L6 17.5","cart":"M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 0 0 .1m9-.1a1 1 0 1 0 0 .1","repeat":"M3 11V8a3 3 0 0 1 3-3h14m-4-4 4 4-4 4M21 13v3a3 3 0 0 1-3 3H4m4 4-4-4 4-4","cal":"M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1","star":"m12 2 3.1 6.5 7.1 1-5.1 5 .9 7.1-6-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1Z","clock":"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2","right":"m9 5 7 7-7 7","left":"m15 5-7 7 7 7","down":"m5 9 7 7 7-7","up":"m5 15 7-7 7 7","plus":"M12 4v16M4 12h16","check":"m4 12 5 5L20 6","search":"M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5","cloud":"M6 19a5 5 0 0 1-1-9.9A7 7 0 0 1 18.5 9 5.1 5.1 0 0 1 18 19H6Zm3-6 2 2 5-5","info":"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5","sort":"M7 3v18m-4-4 4 4 4-4M17 21V3l-4 4m4-4 4 4","grip":"M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1"};
paths.filter='M3 5h18l-7 8v6l-4 2v-8Z'
paths.box='M12 2 2.8 7v10L12 22l9.2-5V7ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5v4'
paths.bell='M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 20q2 3 4 0M12 1v2'
paths.pen='m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4'
paths.pin='M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
paths.copy='M9 9h12v12H9zM15 6V3H3v12h3'
const ic=n=>`<svg class="ic" viewBox="0 0 24 24"><path d="${paths[n]}"/></svg>`
const box=`<svg viewBox="0 0 80 76" width="65" fill="none" stroke="#3b3047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="40" cy="66" rx="31" ry="5" fill="#523e6619" stroke="none"/><g transform="rotate(-7 39 39)"><path fill="#fff1a4" d="m13 23 25-11 28 11-25 12Z"/><path fill="#ffdf8f" d="m13 23 28 12v31L13 52Z"/><path fill="#fff4bd" d="M41 35 66 23v30L41 66Z"/><path fill="#cdb1f3" d="m23 18 8-3 27 11v13l-4-1-4 5V31Z"/><path d="m19 46 10 5m-10-10 6 3"/></g><path fill="#ffffff" d="M63 2q-1 10-9 11 8 1 9 10 1-9 10-10-9-1-10-11ZM9 3q0 6-6 7 6 1 6 7 1-6 7-7-6-1-7-7Z"/></svg>`
const flash=`<svg class="flash" viewBox="0 0 68 55" fill="none" stroke="#38303a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M38 5Q36 24 20 27q17 0 19 20 2-18 18-21Q40 24 38 5Z" fill="#fffcef"/><path d="M15 3q-1 9-10 11 9 1 10 10 1-9 9-10-8-2-9-11Z" fill="#d8c4f8"/><path d="m54 37 6 4m-12 1 2 7M29 9l-3-5"/></svg>`;
const heading=`<div class="title"><h1><span>איפה זה?!</span><svg class="brush" viewBox="0 0 200 20" preserveAspectRatio="none"><path fill="#d8c4fa" d="M2 7 190 1l-1 3 10 2-3 8L5 19l2-3-7-2Z"/></svg></h1>
<svg class="heart" viewBox="0 0 55 50" fill="none" stroke="#423650" stroke-linejoin="round" stroke-linecap="round"><path d="M31 43C17 36 3 27 5 17 6 7 20 7 25 19 25 7 37 1 43 10 49 19 40 31 31 43Z" fill="#eedffd" stroke-width="2.6"/><path d="m10 5-2-4M3 10l-3-2M48 25l5 1m-7 4 4 3" stroke-width="2.2"/></svg></div>
`;
  const S=ParcelStore, $=id=>document.getElementById(id);
  const types={clothes:'בגדים',shoes:'נעליים ותיקים',kids:'ילדים',home:'בית',beauty:'טיפוח',gifts:'מתנות',gadgets:'חשמל וגאדג׳טים',jewelry:'תכשיטים',stuff:'שטויות חשובות',other:'אחר'};
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const cats=p=>p?.categories?.length?p.categories:[p?.category||'other'];
  const label=c=>Object.hasOwn(types,c)?types[c]:types.other;
  const money=n=>`<bdi dir="ltr">₪${n.toLocaleString('en-US',{maximumFractionDigits:2})}</bdi>`;
  const date=p=>p.date.split('-').reverse().join('.');
  const age=p=>{
    if(p.arrived_on)return 'הגיעה ב־'+date({date:p.arrived_on});
    const days=(Date.parse(todayKey())-Date.parse(p.date))/86400000;
    return days===0?'הזמנת היום':days===1?'הזמנת אתמול':days===2?'הזמנת לפני יומיים':days>0?`הזמנת לפני ${days} ימים`:date(p);
  };
  const visual=p=>p.imageData?`<img alt="תמונת ההזמנה" src="${esc(p.imageData)}">`:box;
  const get=id=>S.list().find(p=>p.id===id);
  const views=[];
  const stages={open:'פתוחות',transit:'בדרך',pickup:'לאיסוף',late:'באיחור',archive:'הגיעו',credit:'ממתינה לזיכוי'};
  let stage='open';
  function matches(p,s) {
    if(s==='archive')return !!p.arrived_on;
    if(s==='credit')return p.arrived_on && p.return_status==='returned';
    if(p.arrived_on)return false;
    if(s==='open')return true;
    if(s==='late')return !!late(p);
    const collecting=!!(p.pickup_point || p.pickup_code);
    return s==='pickup'?collecting:!collecting&&!late(p);
  }
  function returns(p) {
    if(p.return_status==='refunded')return '<span class="return-label paid">הזיכוי התקבל</span>';
    if(p.return_status==='returned')return '<span class="return-label">הוחזרה · ממתינה לזיכוי</span>';
    if(!p.return_deadline)return '';
    const days=daysBetweenKeys(todayKey(),p.return_deadline);
    const title=days<0?'מועד ההחזרה עבר':days===0?'יום אחרון להחזרה':'החזרה עד '+date({date:p.return_deadline});
    return '<span class="return-label'+(days<=7?' urgent':'')+'">'+title+'</span>';
  }
  function navigation(p) {
    if(!p.pickup_point||p.arrived_on)return '';
    const q=encodeURIComponent(p.pickup_point);
    return '<div class="pickup-nav">ניווט לאיסוף'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.waze.com/ul?q='+q+'&amp;navigate=yes">Waze</a>'+
      '<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query='+q+'">Google Maps</a></div>';
  }
  let selected, query='', filter='', order='newest';
  const modes={newest:'חדש קודם',oldest:'ישן קודם',high:'סכום גבוה',low:'סכום נמוך',store:'לפי חנות'};
  const options=obj=>Object.entries(obj).map(([key,value])=>`<option value="${key}">${value}</option>`).join('');
  function results(all) {
    const field=([a,b])=>a.localeCompare(b,'he');
    const chronological=(a,b)=>field([a.arrived_on||a.date,b.arrived_on||b.date])||field([a.createdAt,b.createdAt]);
    const sort={newest:(a,b)=>chronological(b,a),oldest:chronological,high:(a,b)=>b.amount-a.amount,low:(a,b)=>a.amount-b.amount,store:(a,b)=>field([a.store,b.store])};
    return all.filter(p=>(!filter||cats(p).includes(filter))&&
      [p.item,p.store,p.tracking,p.note,p.pickup_point,p.pickup_code,p.carrier,p.promised_date,p.arrived_on,p.return_deadline,...cats(p).map(label)].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort(sort[order]);
  }
  function pickup(p) {
    if(!p.pickup_point && !p.pickup_code)return '';
    return `<div class="pickup" data-id="${p.id}">
      <span>${ic('pin')}<bdi>${esc(p.pickup_point||'קוד איסוף')}</bdi></span>
      ${p.pickup_code?`<button type="button" data-action="pickup" title="העתקת קוד האיסוף" aria-label="העתקת קוד האיסוף ${esc(p.pickup_code)}"><code dir="ltr">${esc(p.pickup_code)}</code>${ic('copy')}</button>`:''}
    </div>`;
  }
  function late(p) {
    return !p.arrived_on && p.promised_date && p.promised_date<todayKey()
      ? '<span class="late">באיחור</span>' : '';
  }
  function card(p,mobile) {
    const color=({kids:'#f1ebfd',shoes:'#f8e5e9',home:'#def2ed',beauty:'#fbe7dc'})[p.category];
    const line=p.arrived_on?'':pickup(p);
    return `<div class="parcel ${!mobile&&p.id===selected?'chosen':''}${line?' has-pickup':''}">
      <div class="photo" style="background:${typeof color==='string'&&color.startsWith('#')?color:'#f4ecfd'}">${visual(p)}</div>
      <div class="summary"><button data-pick="${p.id}" aria-label="פרטים על ${esc(p.store)} ${esc(p.item)}"><strong dir="auto">${esc(p.store)}</strong></button><div dir="auto">${esc(p.item)}</div>${late(p)}${returns(p)}${mobile?`<small>${age(p)}</small>`:''}</div>
      ${mobile?'':`<div class="ago">${age(p)}<small>${date(p)}</small></div>`}
      <div class="value">${money(p.amount)}${mobile&&!p.arrived_on?`<button class="done" data-arrive="${p.id}" aria-label="החבילה מ${esc(p.store)} הגיעה">${ic('check')}הגיעה</button>`:''}</div>${mobile?'':ic('left')}${line}</div>`;
  }
  function detail(p,mobile=false) {
    return `<section class="detail" data-id="${p.id}">
    <div class="between"><h2>פרטי החבילה</h2><button data-action="edit">${ic('pen')}עריכה</button></div>
    <div class="note">${flash}<h3><bdi>${esc(p.store)}</bdi></h3><p dir="auto">${esc(p.item)}</p>
    ${p.imageData?`<button class="big" data-action="zoom" aria-label="הגדלת התמונה">${visual(p)}</button>`:''}
    <div class="spread"><time>${ic('cal')}${date(p)}</time><strong>${money(p.amount)}</strong></div></div>
    ${pickup(p)}${navigation(p)}
    <div class="info">
    ${p.arrived_on?`<div class="spread">הגיעה בתאריך<time>${date({date:p.arrived_on})}</time></div>`:''}
    ${p.return_deadline?`<div class="spread">החזרה עד<time>${date({date:p.return_deadline})}</time></div>`:''}
    ${p.return_status||p.return_deadline<=todayKey()&&p.return_deadline?returns(p):''}
    ${p.carrier?`<div class="spread">חברת שליחויות<bdi>${esc(p.carrier)}</bdi></div>`:''}
    ${p.promised_date?`<div class="spread">מסירה מובטחת ${late(p)}<time datetime="${p.promised_date}">${p.promised_date.split('-').reverse().join('.')}</time></div>`:''}
    <div class="spread">קטגוריות<div>${cats(p).map(c=>`<b>${label(c)}</b>`).join(' ')}</div></div>
    <div class="spread">מספר מעקב${p.tracking?`<button data-action="copy" title="העתקה"><bdi dir="ltr">${esc(p.tracking)}</bdi> ⧉</button>`:`<button data-action="edit">${ic('plus')}הוספה</button>`}</div>
    ${p.note?`<p class="pnote" dir="auto">${esc(p.note)}</p>`:''}</div>
    ${p.arrived_on ? `<div class="return-tools">
       ${!p.return_status?'<button class="done" data-action="returned">החזרתי לחנות</button>':
         p.return_status==='returned'?'<button class="done" data-action="refunded">קיבלתי זיכוי</button>':''}
       <button class="remind" data-action="reverse">${!p.return_status?'החזרה לחבילות הפתוחות':p.return_status==='returned'?'ביטול סימון החזרה':'ביטול סימון זיכוי'}</button>
    </div>`:`<button class="done" data-arrive="${p.id}">${ic('check')}החבילה הגיעה</button>`}
    <button class="remind" data-action="remind">${ic('bell')}להוסיף תזכורת למשימות</button></section>`;
  }
  function mount(el,mobile) {
    el.classList.add('parcels',mobile?'phone':'wide');
    el.innerHTML=`${mobile?`<div class="splash">${box}<div><strong>איפה זה?!</strong><div class="p-count"></div></div><span class="p-sum"></span></div>`:
      `<header class="top"><div>${heading}<div class="sub"><span class="p-count"></span> <span class="p-sum"></span></div></div><button class="add" data-action="new">${ic('plus')}עוד חבילה</button></header>`}
    <div class="p-status" role="status"></div><div class="p-conflict"></div>
    <div class="split"><section><div role="group" class="p-stages" aria-label="מצב החבילה"></div><div class="filters"><label class="find">${ic('search')}<input type="search" aria-label="חיפוש חבילות" placeholder="${mobile?'חנות, פריט או מס׳ מעקב':'חיפוש לפי חנות, פריט או מספר מעקב'}"></label>
    <label class="category"><select aria-label="קטגוריה"><option value="">כל הקטגוריות</option>${options(types)}</select>${ic(mobile?'filter':'down')}</label>
    <label class="ordering">${ic('sort')}<select aria-label="מיון">${options(modes)}</select></label></div>
    <div class="p-results"></div></section><div class="p-detail"></div></div>
    ${mobile?'<button class="add-button" data-action="new"><span>＋</span><strong>עוד חבילה</strong></button>':''}`;
    const find=s=>el.querySelector(s);
    find('input').oninput=e=>{query=e.target.value;paint();};
    find('.category select').onchange=e=>{filter=e.target.value;paint();};
    find('.ordering select').onchange=e=>{order=e.target.value;paint();};
    el.addEventListener('click',click);
    views.push({el,mobile,find});
    paint();
  }
  function paint() {
    const entries=S.list(), all=entries.filter(p=>matches(p,stage)), group=results(all);
    if(!group.some(p=>p.id===selected)) selected=group[0]?.id;
    const sum=all.reduce((s,p)=>s+Math.round(p.amount*100),0)/100;
    for(const {el,mobile,find} of views) {
      if(el.hidden||activeList!=='packages'||(mobile&&document.querySelector('.app-shell').hidden)) continue;
      find('.p-stages').innerHTML=Object.entries(stages).map(([s,title])=>{
        const n=entries.filter(p=>matches(p,s)).length;
        if(s==='credit'&&!n&&stage!==s)return '';
        return `<button data-stage="${s}" aria-pressed="${stage===s}">${title} <b>${n}</b></button>`;
      }).join('');
      find('input').value=query;
      find('.category select').value=filter;
      find('.category').classList.toggle('filtered',!!filter);
      find('.ordering select').value=order;
      find('.p-count').textContent=(all.length===1?'חבילה אחת':`${all.length} חבילות`)+(stage==='archive'?' בארכיון':stage==='credit'?' במעקב זיכוי':' פתוחות');
      find('.p-sum').innerHTML=money(sum);
      find('.p-status').textContent=S.status();
      const c=S.conflict;
      const desc=p=>p?`${esc(p.store)} · ${esc(p.item)} · ${money(p.amount)} ${esc(p.tracking)} ${esc(p.note)} ${[p.pickup_point,p.pickup_code,p.carrier,p.promised_date,p.arrived_on?'הגיעה ב־'+p.arrived_on:'',p.return_deadline,p.return_status==='returned'?'ממתינה לזיכוי':p.return_status==='refunded'?'קיבלת זיכוי':''].filter(Boolean).map(esc).join(' · ')}`:'נמחקה';
      find('.p-conflict').innerHTML=c?`החבילה השתנתה גם במכשיר אחר. איזו גרסה לשמור?
        <button data-action="here">כאן · ${desc(c.payload)}</button><button data-action="there">במכשיר השני · ${desc(c.other?.payload)}</button>`:'';
      find('[data-action=new]').disabled=!S.ready;
      find('.p-results').innerHTML=group.map(p=>card(p,mobile)).join('')||(!S.ready||S.status().startsWith('טוענת')?'':`<div class="p-empty">${box}${all.length?'לא מצאתי חבילה מתאימה.<button data-action="reset">ניקוי החיפוש והסינון</button>':(stage==='archive'?'כאן יישמרו חבילות שתסמני שהגיעו.':'אין כרגע חבילות בקבוצה הזאת.')}</div>`);
      const info=find('.p-detail');
      if(!mobile) {
        if(info.dataset.selected!==selected)info.scrollTop=0;
        info.dataset.selected=selected||'';
        info.innerHTML=selected?detail(get(selected)):'';
      }
    }
  }
  function dialog(id) {
    const node=document.createElement('dialog');
    node.className='parcel-dialog parcels';node.id=id;
    document.body.append(node);
    node.addEventListener('click',click);
    return node;
  }
  const sheet=dialog('parcelSheet'),editor=dialog('parcelEditor'),zoom=dialog('parcelZoom');
  const close='<button type="button" class="px" data-action="close" aria-label="סגירה">×</button>';
  const notices=document.createElement('div');
  notices.className='parcel-notices'; notices.setAttribute('role','status');document.body.append(notices);
  function notice(text,undo) {
    const n=document.createElement('div');n.textContent=text;
    if(undo) {
      const b=document.createElement('button');b.textContent='ביטול';
      b.onclick=async()=>{try{b.disabled=true;await undo();n.remove();}catch{alert('לא הצלחנו לבטל. בדקי אם החבילה כבר ברשימה.');}};
      n.append(b);
    }
    notices.append(n);setTimeout(()=>n.remove(),undo?7000:3000);
  }
  function reset(){query='';filter='';order='newest';}
  async function click(e) {
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.dataset.stage){stage=btn.dataset.stage;reset();paint();e.currentTarget.querySelector('[data-stage='+stage+']')?.focus({preventScroll:true});return;}
    const {pick,arrive,action}=btn.dataset;
    const p=get(pick||arrive||btn.closest('[data-id]')?.dataset.id);
    try {
      if(action==='close')return btn.closest('dialog').close();
      if(action==='new')return edit();
      if(action==='reset'){reset();return paint();}
      if(action==='here'||action==='there')return await S.resolve(S.conflict,action==='here');
      if(!p)return;
      if(pick) {
        selected=p.id;
        if(btn.closest('.phone')){
          sheet.innerHTML=close+detail(p,true);
          sheet.showModal();sheet.scrollTop=0;
        }else{
          paint();
          views.find(v=>!v.mobile)?.find(`[data-pick="${selected}"]`)?.focus({preventScroll:true});
        }
      }
      if(arrive || ['returned','refunded','reverse'].includes(action)) {
        if(arrive && p.arrived_on)return;
        btn.disabled=true;
        const next={...p,updatedAt:new Date().toISOString()};
        if(arrive)next.arrived_on=todayKey();
        else if(action!=='reverse')next.return_status=action;
        else if(p.return_status)next.return_status=p.return_status==='refunded'?'returned':null;
        else next.arrived_on=null;
        await S.put(next,p); sheet.close();
        notice(arrive?'החבילה נשמרה בארכיון ״הגיעו״':action==='returned'?'נוסף למעקב זיכוי':'החבילה עודכנה',
          ()=>S.put({...p,arrived_on:p.arrived_on||null,return_status:p.return_status||null},next));
      }
      if(action==='edit'){sheet.close();edit(p);}
      if(action==='zoom'){zoom.innerHTML=close+visual(p);zoom.showModal();}
      if(action==='pickup'){
        const code=btn.querySelector('code');
        try {
          await navigator.clipboard.writeText(code.textContent);
          const feedback=btn.parentElement.querySelector('[role=status]')||document.createElement('span');
          feedback.setAttribute('role','status');feedback.textContent='הועתק ✓';
          btn.parentElement.append(feedback);setTimeout(()=>feedback.remove(),1500);
        } catch {
          window.getSelection().selectAllChildren(code);
        }
      }
      if(action==='copy'){await navigator.clipboard.writeText(p.tracking);btn.textContent='הועתק ✓';setTimeout(()=>{btn.textContent=p.tracking+' ⧉';},1500);}
      if(action==='remind'){
        sheet.close();
        openTaskDialog('add');
        taskInput.value=p.return_status==='returned'?`לבדוק זיכוי מ${p.store} – ${p.item}`:`לבדוק מה עם החבילה מ${p.store} – ${p.item}`;
        updateCharCount();
      }
    }catch{btn.disabled=false;alert('לא הצלחנו להשלים את הפעולה. בדקי שוב את פרטי החבילה.');}
  }
  async function photo(file) {
    const img=new Image(), url=URL.createObjectURL(file);
    try {
      img.src=url;await img.decode();
      const canvas=document.createElement('canvas'), factor=Math.min(1,1600/Math.max(img.width,img.height));
      canvas.width=Math.max(1,Math.round(img.width*factor));canvas.height=Math.max(1,Math.round(img.height*factor));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.83);
    } finally {URL.revokeObjectURL(url);}
  }
  function edit(p=null,shop=null) {
    let image=p?.imageData||'';
    editor.innerHTML=`${close}<form id="parcelForm"><h2>${p?'עריכת חבילה':'עוד חבילה'}</h2>
      <div class="p-scroll">
      <label>חנות<input name="store" required maxlength="150" value="${esc(p?.store)}" placeholder="איפה הזמנת?"></label>
      <label>מה הזמנת?<textarea name="item" required rows="2" maxlength="1000">${esc(p?.item||shop?.text)}</textarea></label>
      <div class="p-fields"><label>תאריך הזמנה<input name="date" type="date" required value="${p?.date||todayKey()}"></label>
      <label>סכום בש״ח<input name="amount" required type="number" inputmode="decimal" min="0" step="0.01" value="${p?.amount??''}"></label></div>
      <fieldset><legend>קטגוריות · אפשר לבחור כמה</legend>${Object.entries(types).map(([k,v])=>`<label><input type="checkbox" name="category" value="${k}" ${p&&cats(p).includes(k)?'checked':''}><span>${v}</span></label>`).join('')}</fieldset>
      <label>מספר מעקב<input name="tracking" dir="ltr" value="${esc(p?.tracking)}" placeholder="לא חובה"></label>
      <fieldset class="delivery"><legend>פרטי מסירה ואיסוף · לא חובה</legend>
        <div class="p-fields"><label>תאריך מסירה מובטח<input name="promised_date" type="date" max="9999-12-31" value="${esc(p?.promised_date)}"></label>
        <label>חברת שליחויות<input name="carrier" dir="auto" value="${esc(p?.carrier)}"></label></div>
        <label>נקודת איסוף<input name="pickup_point" dir="auto" value="${esc(p?.pickup_point)}"></label>
        <label>קוד איסוף<input name="pickup_code" dir="ltr" autocomplete="off" spellcheck="false" value="${esc(p?.pickup_code)}"></label>
      </fieldset>
      <label>מועד אחרון להחזרה או לביטול<input type="date" max="9999-12-31" name="return_deadline" value="${esc(p?.return_deadline)}"></label>
      <label>הערות<textarea name="note" rows="2">${esc(p?.note)}</textarea></label>
      <div class="p-files"><label class="upload">בחירת תמונה<input type="file" accept="image/*"></label><span></span><button type="button">הסרת תמונה</button></div>
      </div><div class="p-error" role="alert"></div>
      <button class="save-button" type="submit">${shop?'שמירה וסימון כנקנה':'שמירת החבילה'}</button></form>`;
    const form=$('parcelForm'), save=form.querySelector('[type=submit]'), err=form.querySelector('.p-error');
    const file=form.querySelector('[type=file]'), del=form.querySelector('.p-files button');
    function preview(){
      form.querySelector('.p-files span').innerHTML=image?visual({imageData:image}):'';
      del.hidden=!image;
    }
    preview();
    del.onclick=()=>{image='';file.value='';preview();};
    file.onchange=async()=>{
      if(!file.files.length)return;
      save.disabled=file.disabled=del.disabled=true;err.textContent='';
      try{image=await photo(file.files[0]);preview();}
      catch{err.textContent='התמונה לא נקראה. נסי קובץ אחר.';}
      finally{save.disabled=file.disabled=del.disabled=false;}
    };
    form.onsubmit=async e=>{
      e.preventDefault();
      const fd=new FormData(form), val=k=>String(fd.get(k)||'').trim();
      if(!val('store')||!val('item')){err.textContent='צריך למלא חנות ופריט.';return;}
      save.disabled=true;
      const now=new Date().toISOString(),id=p?.id||crypto.randomUUID(),categories=fd.getAll('category');
      if(!categories.length)categories.push('other');
      const record={id,arrived_on:p?.arrived_on||null,return_status:p?.return_status||null,return_deadline:val('return_deadline')||null,createdAt:p?.createdAt||now,updatedAt:now,status:'open',date:val('date'),store:val('store'),item:val('item'),
        pickup_point:val('pickup_point')||null,pickup_code:val('pickup_code')||null,
        carrier:val('carrier')||null,promised_date:val('promised_date')||null,
        amount:Number(val('amount')),tracking:val('tracking'),note:val('note'),category:categories[0],categories,imageData:image};
      try{await S.put(record,p);}
      catch{save.disabled=false;err.textContent='לא נשמר. בדקי אם החבילה השתנתה במכשיר אחר או נסי תמונה קטנה יותר.';return;}
      editor.close();reset();stage=record.arrived_on?'archive':'open';selected=id;
      if(shop) {
        if(shoppingItems.some(t=>t.id===shop.id&&!t.done))toggleDone(shop.id,'shopping');
        notice('נוסף לחבילות');
      } else {paint();window.scrollTo(0,0);}
    };
    editor.showModal();editor.scrollTop=0;
  }
  const tab=$('packagesTab');
  tab.innerHTML=ic('box')+'חבילות';tab.hidden=false;
  tab.onclick=()=>switchList('packages');
  mount($('packagesMobile'),true);
  $('toPackage').onclick=()=>{
    const id=viewingTaskId;
    if (closeViewTaskDialog() === false) return;
    const shop=shoppingItems.find(t=>t.id===id);
    if(shop)edit(null,shop);
  };
  window.addEventListener('parcels-changed',()=>{
    paint();
    if(sheet.open){
      const p=get(sheet.querySelector('[data-id]')?.dataset.id);
      if(p)sheet.innerHTML=close+detail(p,true);else sheet.close();
    }
  });
  window.addEventListener('shimi-rendered',()=>{if(activeList==='packages')paint();});
  return {mount,paint,icon:ic('box')};
})();
