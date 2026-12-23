// The owner opens this on demand. No activity data is mirrored into browser
// storage or sent to the v2 API. Closing or changing accounts drops the view.
window.ShimiActivity = (() => {
  const dialog=document.createElement('dialog');
  dialog.className='nb-dialog';
  dialog.id='oriHistory';
  dialog.setAttribute('aria-labelledby','oriHeading');
  dialog.innerHTML='<header><div><h2 id="oriHeading">אורי טיפל בזה</h2>'+
    '<small>פעולות מ־21 הימים האחרונים</small></div>'+
    '<button type="button" class="nb-close" aria-label="סגירה">×</button></header>'+
    '<div class="history-message" role="status" tabindex="-1"></div>'+
    '<section aria-label="פעולות לפי תאריך"></section>'+
    '<button class="nb-soft more" type="button" hidden>פעולות קודמות</button>';
  document.body.append(dialog);
  const list=dialog.querySelector('section'), message=dialog.querySelector('[role=status]');
  const more=dialog.querySelector('.more'), exit=dialog.querySelector('.nb-close');
  const categories={task:'משימה',shopping:'קניות',recurring:'משימה קבועה',package:'חבילה'};
  const actions={
    create_task:'הוסיף משימה', update_task:'עדכן משימה',delete_task:'מחק משימה',
    set_task_image:'שמר תמונה למשימה',delete_task_image:'הסיר תמונה ממשימה',
    create_package:'הוסיף חבילה',update_package:'עדכן חבילה',set_package_image:'שמר תמונה לחבילה',
    mark_package_arrived:'העביר חבילה לארכיון',delete_package:'מחק חבילה',
    create_shopping_item:'הוסיף לרשימת הקניות',update_shopping_item:'עדכן פריט קניות',
    delete_shopping_item:'מחק פריט קניות',create_recurring_task:'הוסיף משימה קבועה',
    delete_recurring_task:'מחק משימה קבועה',update_recurring_task:'עדכן משימה קבועה'
  };
  function verb(e) {
    if(e.action==='complete_task')return e.after?.done?'סימן שבוצע':'פתח משימה מחדש';
    if(e.action==='complete_shopping_item')return e.after?.done?'סימן שנקנה':'החזיר לקניות';
    if(e.action==='set_recurring_task_enabled')return e.after?.enabled?'הפעיל משימה קבועה':'השהה משימה קבועה';
    return actions[e.action]||categories[e.entity];
  }
  const labels={
    text:'שם',store:'חנות',item:'פריט',date:'הזמנה',amount:'סכום',tracking:'מספר מעקב',note:'הערה',
    pickup_point:'נקודת איסוף',pickup_code:'קוד איסוף',carrier:'משלוח',promised_date:'מסירה',
    arrived_on:'הגיעה',return_deadline:'מועד החזרה',return_status:'מצב החזרה',
    description:'תיאור',waiting_for:'מחכה ל…',waiting_since:'ממתי',waiting_update:'עדכון',waiting_url:'קישור',
    follow_up_date:'תאריך מעקב',scheduleDate:'תאריך',scheduleEndDate:'עד',scheduleTime:'שעה',
    scheduleMode:'תזמון',scheduleRevealDays:'הקדמה בימים',brand:'מותג',quantity:'כמות',last_price:'מחיר',
    product_url:'קישור למוצר',onHead:'כוכב',done:'הושלם',enabled:'פעילה',frequency:'תדירות',pinSlot:'נעיצה',
    weekday:'יום',monthDay:'יום בחודש',weekdays:'ימים',categories:'קטגוריות',category:'קטגוריה'
  };
  const values={returned:'ממתינה לזיכוי',refunded:'התקבל זיכוי',now:'היום',from:'החל מתאריך',range:'טווח',
    exact:'תאריך מסוים',daily:'כל יום',weekly:'פעם בשבוע',biweekly:'כל שבועיים',monthly:'פעם בחודש',
    multiweekly:'מספר ימים בשבוע',clothes:'בגדים',shoes:'נעליים ותיקים',kids:'ילדים',home:'בית',
    beauty:'טיפוח',gifts:'מתנות',gadgets:'חשמל וגאדג׳טים',jewelry:'תכשיטים',stuff:'שטויות חשובות',other:'אחר'};
  const reasons={changed:'הפריט או פרט קשור השתנו מאז. השינוי החדש נשמר.',
    expired:'חלון השחזור הסתיים.',past:'הפריט כבר מחוץ לטווח שמוצג באפליקציה.',
    revision:'הרשימה התעדכנה מאז שפתחת את היומן. בדקי שוב את הפרטים לפני ביטול.',
    restored:'הפעולה בוטלה',pending:'יש שינויים שטרם הסתנכרנו. נסי שוב אחרי הסנכרון.',
    offline:'כדי לראות את היומן ולבטל פעולה צריך חיבור לאינטרנט.',
    account:'כדי לצפות ביומן התחברי לחשבון המסונכרן שלך.'};
  const node=(tag,cls='',text='')=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
  };
  const button=(title,cls,handler)=>{
    const b=node('button',cls,title);b.type='button';b.onclick=handler;return b;
  };
  const time=new Intl.DateTimeFormat('he-IL',{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  const stamp=s=>time.format(new Date(s));
  const name=p=>p?.text || [p?.store,p?.item].filter(Boolean).join(' · ');
  function format(k,v) {
    if(v==null||v==='')return '—';
    if(typeof v==='boolean')return v?'כן':'לא';
    if(Array.isArray(v))return v.map(x=>format(k,x)).join(', ');
    if(k==='amount'||k==='last_price')return '₪'+v;
    if(['scheduleMode','frequency','category','categories','return_status'].includes(k)&&Object.hasOwn(values,v))return values[v];
    if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v.split('-').reverse().join('.');
    return String(v);
  }
  let connection,run=0,offset=null,working=false,timer;
  function clear() {
    ++run;clearTimeout(timer);offset=null;
    list.replaceChildren();message.replaceChildren();more.hidden=true;
    exit.disabled=more.disabled=working=false;
  }
  function close(){clear();dialog.close();}
  exit.onclick=close;
  dialog.oncancel=e=>{if(working)e.preventDefault();};
  dialog.onclose=()=>{if(!dialog.open)clear();};
  window.addEventListener('pagehide',close);
  function status(text,retry=false) {
    message.replaceChildren();
    if(text)message.append(node('span','',text));
    if(retry)message.append(button('רענון היומן','nb-soft',()=>load()));
  }
  function details(e,box) {
    const before=e.before,after=e.after;
    const body=node('div','history-detail');
    box.append(body);
    const title=node('div','history-id','מזהה הפריט ');
    title.append(node('bdi','',e.entity_id));body.append(title);
    if(e.restored_id && e.restored_id!==e.entity_id) {
      const fresh=node('div','history-id','המזהה החדש ');
      fresh.append(node('bdi','',e.restored_id));body.append(fresh);
    }
    const diff=node('div','history-diff');
    const add=(a,b,c)=>diff.append(node('span','',a),node('bdi','',b),node('bdi','',c));
    const fields=Object.keys(labels).filter(k=>{
      const a=before?.[k],b=after?.[k];
      if(k==='category'&&(before?.categories||after?.categories))return false;
      if(!before||!after)return (a??b)!=null && (a??b)!=='' && (a??b)!==false && (a??b)!=='now';
      return JSON.stringify(a??null)!==JSON.stringify(b??null);
    });
    if(fields.length) {
      add('שדה','לפני','אחרי');
      for(const k of fields)add(labels[k],format(k,before?.[k]),format(k,after?.[k]));
      body.append(diff);
    }
    if(e.fields.includes('has_image'))body.append(node('p','','הפעולה כוללת שינוי בתמונה.'));
    if(e.effects>1)body.append(node('p','','ביטול הפעולה יחול גם על המשימות הקשורות ששונו יחד איתה.'));
    if(e.state!=='ready') {
      body.append(node('p','activity-note',reasons[e.state]||reasons.changed));
      return;
    }
    const remove=!before, recreate=!after;
    const titleText=remove?'ביטול ההוספה':recreate?'שחזור הפריט':'ביטול השינוי';
    const hint=remove?'הפריט שאורי הוסיף יוסר מהרשימה.':recreate?
      'הפריט שנמחק ישוחזר עם מזהה חדש.':fields.length?'הפריט יחזור למצב שמופיע בעמודה ״לפני״.':'הפריט יחזור למצב שלפני הפעולה.';
    const confirm=node('div','history-confirm');
    const start=button(titleText,'nb-soft undo',()=>{
      if(working)return;
      confirm.hidden=false;start.hidden=true;cancel.focus();
    });
    const cancel=button('להשאיר כמו שעכשיו','nb-soft',()=>{confirm.hidden=true;start.hidden=false;start.focus();});
    const submit=button(remove?'כן, להסיר':recreate?'כן, לשחזר':'כן, לבטל','nb-main apply',()=>restore(e,body));
    confirm.hidden=true;confirm.append(node('p','',hint),submit,cancel);
    body.append(node('small','nb-muted','אפשר לבטל עד '+stamp(e.expires_at)),start,confirm);
  }
  function append(e,revision) {
    e.revision=revision;
    const item=node('details','history-entry '+e.entity);
    item.dataset.expiry=String(Date.parse(e.expires_at));
    const summary=node('summary'), info=node('div','history-heading');
    info.append(node('b','',verb(e)),node('time','',stamp(e.at)));
    summary.append(info,node('strong','',name(e.after)||name(e.before)||categories[e.entity]));
    if(e.state!=='ready')summary.append(node('small',e.state==='restored'?'reverted':'locked',
      e.state==='restored'?'בוטל':e.state==='changed'?'השתנה מאז':'אין אפשרות לשחזר'));
    item.append(summary);list.append(item);
    item.ontoggle=()=>{
      if(item.open && item.childElementCount===1)details(e,item);
      else if(!item.open)item.querySelector('.history-detail')?.remove();
    };
  }
  function expire() {
    clearTimeout(timer);
    let next=Infinity;
    for(const item of list.children) {
      const left=Number(item.dataset.expiry)-Date.now();
      if(left<=0)item.remove();else next=Math.min(next,left);
    }
    if(Number.isFinite(next))timer=setTimeout(expire,Math.min(next+10,60000));
  }
  async function load(older=false,feedback='') {
    if(working)return;
    const token=++run;
    if(!older){list.replaceChildren();offset=null;dialog.scrollTop=0;}
    status(feedback||'טוענת את הפעולות…');more.hidden=true;
    if(!navigator.onLine)return status(reasons.offline,true);
    if(!connection.owner())return status(reasons.account);
    try {
      const {data,error}=await connection.read(offset);
      if(token!==run)return;
      if(error||!Array.isArray(data?.entries))throw Error();
      for(const e of data.entries)append(e,data.revision);
      offset=data.entries.at(-1)?.seq;
      more.hidden=!data.has_more;
      expire();
      status(feedback||(!list.children.length?'כאן יופיעו פעולות חדשות של אורי מרגע הפעלת היומן.':''));
    } catch {if(token===run)status((feedback?feedback+' ':'')+'לא הצלחתי לטעון את היומן. נסי שוב בעוד רגע.',true);}
  }
  async function restore(e,body) {
    if(working)return;
    const token=++run;
    working=exit.disabled=true;more.disabled=true;
    const note=node('p','activity-note','בודקת שהפריט לא השתנה…');
    body.querySelector('.history-confirm').replaceChildren(note);
    try {
      const result=await connection.restore(e);
      if(token!==run)return;
      working=exit.disabled=more.disabled=false;
      if(!result?.ok) {
        note.textContent=reasons[result?.error]||'לא התקבל אישור. רענני את היומן כדי לבדוק מה נשמר.';
        if(note.isConnected)note.after(button('רענון היומן','nb-soft',()=>load()));
        else {status(note.textContent,true);message.focus();}
        return;
      }
      await load(false,result.id && result.id!==e.entity_id?'הפריט שוחזר עם מזהה חדש.':'הפעולה בוטלה.');
      if(dialog.open)message.focus();
    } catch {
      if(token!==run)return;
      working=exit.disabled=more.disabled=false;
      status('החיבור נקטע. רענני את היומן כדי לראות אם הפעולה בוטלה.',true);
      message.focus();
    }
  }
  more.onclick=()=>load(true);
  function open(){
    if(dialog.open||!connection)return;
    dialog.showModal();load();
  }
  function connect(c) {
    connection=c;
    for(const id of ['oriButton','backupHistory']) {
      const b=document.getElementById(id);
      b.hidden=false;b.onclick=()=>{document.getElementById('backupDialog').close();open();};
    }
  }
  return {connect,open,close};
})();
