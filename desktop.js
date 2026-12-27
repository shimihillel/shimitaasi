// Desktop presentation only. All writes go through the existing app and sync store.
(() => {
  'use strict';
  const host = document.createElement('div');
  host.id = 'desktop';
  host.hidden = true;
  const root = host.attachShadow({mode:'open'});
  const $ = id => root.getElementById(id);
  root.innerHTML = `
<div class="frame">
<aside>
<div class="logo">
<svg viewBox="0 0 60 61"><g transform="rotate(5 30 30)" stroke="#2d2937" stroke-linejoin="round"><rect x="8" y="11" width="43" height="44" rx="9" fill="#2d2937" stroke-width="3"/><rect x="5" y="8" width="43" height="44" rx="9" fill="#fff2a1" stroke-width="2.5"/><path d="m15 29 8 7 15-18" stroke-width="6.5" stroke-linecap="round" fill="none"/><path d="M15 43h22" stroke-width="2.5" stroke-linecap="round"/></g><path d="M50 1q1 8 9 9-8 1-9 9-2-8-9-9 7-2 9-9Z" fill="#c9ecd5" stroke="#2d2937" stroke-width="2.1" stroke-linejoin="round"/></svg>
<div><b>שימי, תעשי</b><small>דבר אחד בכל פעם.</small></div>
</div>
<nav aria-label="רשימות" id="nav"></nav>
<section class="mini"><div class="mhead"><button id="monthTitle" title="פתיחת היומן המלא"></button><div class="line"><button class="arrow" data-m="-1" aria-label="חודש קודם" data-i="right"></button><button class="arrow" data-m="1" aria-label="חודש הבא" data-i="left"></button></div></div><div class="month" id="month"></div></section>
<div class="aspace"></div>
<button id="deskHistory" title="אורי טיפל בזה" aria-label="אורי טיפל בזה" hidden><span data-i="clock"></span><span>אורי טיפל בזה</span></button>
<div class="foot">
  <button id="cloud" title="חיבור וסנכרון"><span data-i="cloud"></span><span id="status"></span></button>
  <button id="backup" title="גיבוי ושחזור" aria-label="גיבוי ושחזור" data-i="backup"></button>
</div>
</aside>
<main>
<header class="top"><div><div class="title"><h1><span id="title">השבוע שלי</span><svg class="brush" viewBox="0 0 200 20" preserveAspectRatio="none"><path fill="#d8c4fa" d="M2 7 190 1l-1 3 10 2-3 8L5 19l2-3-7-2Z"/></svg></h1>
<svg class="heart" viewBox="0 0 55 50" fill="none" stroke="#423650" stroke-linejoin="round" stroke-linecap="round"><path d="M31 43C17 36 3 27 5 17 6 7 20 7 25 19 25 7 37 1 43 10 49 19 40 31 31 43Z" fill="#eedffd" stroke-width="2.6"/><path d="m10 5-2-4M3 10l-3-2M48 25l5 1m-7 4 4 3" stroke-width="2.2"/></svg></div>
<div class="datebar"><button data-w="-1" class="arrow" aria-label="שבוע קודם" data-i="right"></button><bdi id="range"></bdi><button class="arrow" data-w="1" aria-label="שבוע הבא" data-i="left"></button><button class="today" id="today">היום</button></div></div>
<div class="tools">
<button id="calendarToggle" aria-controls="planner"><span data-i="cal"></span>יומן בלבד</button>
<button class="add" id="add"><span data-i="plus"></span><span id="addLabel">עוד מטלה</span></button><button class="search" id="search" aria-label="חיפוש" data-i="search"></button></div></header>
<section id="planner" aria-label="היומן שלי" hidden></section>
<section id="week" class="week" aria-label="השבוע שלי"></section>
<div class="bottom">
<section class="list"><div class="between listhead"><h2 id="heading"></h2><button class="notebook-tool" id="deskTool"></button><button class="quiet" id="order"></button></div>
<p id="sortHelp" hidden>גררי מטלה למקום הרצוי או השתמשי בחיצים. מטלות נעוצות יישארו במקומן.</p><section id="activeRanges" aria-label="עכשיו קורה" hidden></section><div id="items"></div><button id="doneToggle" class="doneToggle"></button><div id="done"></div><button class="quiet" id="clear" hidden>לנקות את כל מה שהושלם</button>
<section id="later" aria-labelledby="laterTitle" hidden>
<div class="between listhead"><h3 id="laterTitle">תזכורות להמשך</h3><button class="quiet" id="laterOrder" aria-controls="laterItems"></button></div>
<div id="laterItems"></div></section></section>
<div class="notes">
<section class="note">
<svg class="flash" viewBox="0 0 68 55" fill="none" stroke="#38303a" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M38 5Q36 24 20 27q17 0 19 20 2-18 18-21Q40 24 38 5Z" fill="#fffcef"/><path d="M15 3q-1 9-10 11 9 1 10 10 1-9 9-10-8-2-9-11Z" fill="#d8c4f8"/><path d="m54 37 6 4m-12 1 2 7M29 9l-3-5"/></svg>
<h3 id="focusTitle">מה עכשיו?</h3><p id="focusTask"></p><div class="spread"><time id="focusTime"></time><button id="finish" class="finish"><span data-i="check"></span>סיימתי</button></div></section>
<section class="progress"><div class="spread"><h3>הקצב שלך</h3><b id="score"></b></div><div class="meter"><div id="fill"></div></div><p id="hint"></p></section>
<svg class="sketch" viewBox="0 0 310 174" fill="none" stroke="#383143" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
<ellipse cx="158" cy="148" rx="132" ry="12" fill="#eee9e3" stroke="none"/>
<g transform="rotate(-4 176 123)"><path d="m82 99 128-20 67 39 1 14-136 24-64-40Z" fill="#cab3ef"/><path d="m80 102 130-20 65 35-134 24Z" fill="#e5d7f9"/><path d="m141 141 134-24v11l-134 24Z" fill="#fffdf6"/><path d="m149 144 117-21" stroke="#aa9cb7" stroke-width="1.3"/><path d="m160 140 18-3v22l-9-4-9 7Z" fill="#f8d779"/><path d="m84 87 118-19 57 30 1 13-123 22-54-31Z" fill="#abdbbd"/><path d="m83 86 120-20 56 32-122 22Z" fill="#d6efdd"/><path d="m137 120 122-22v10l-122 22Z" fill="#fffdf6"/><path d="m143 124 110-20" stroke="#b1a3b7" stroke-width="1.3"/><path d="m159 91 34-6 13 6-33 6Z" fill="#fffdf5" stroke-width="1.5"/><path d="M102 85q-2-14-10-10t2 12m20-4q-1-14-9-10t1 12m22-4q-2-14-10-10t2 12m20-4q-2-14-10-10t2 12m20-4q-1-14-9-10t2 12m20-4q-1-14-9-10t2 12m20-4q-1-14-9-10t2 12m20-4q-2-14-9-10t2 12" stroke-width="2.4"/></g>
<path d="M44 82C6 63 5 117 47 116" fill="#fff1af" stroke-width="3"/><path d="M44 92c-24-14-23 13 2 14" fill="#fcfbf7" stroke-width="2.5"/>
<path d="M37 71q3 65 17 68c16 8 50 8 61-5q9-17 9-63Z" fill="#fff1af" stroke-width="3.2"/><ellipse cx="80.5" cy="71" rx="43.5" ry="12.8" fill="#fffdf3"/><path d="M44 76q33-17 73-1-33 16-73 1Z" fill="#995d43" stroke-width="1.8"/><path d="M64 104q-6 0-6-6m6 6q5 0 6-6m23 4q-6 0-6-6m6 6q5 0 6-6m-29 16q9 10 19-1"/><path d="m52 111 8 1m40-2 8-2" stroke="#efae84" stroke-width="5"/><path d="M65 47c-12-15 13-18 2-33m16 35c-12-13 22-26 6-43m12 41c-5-8 11-13 6-22" stroke-width="2.4"/>
<g transform="rotate(-33 224 58)"><path d="M157 49h117v13H157l-19-7Z" fill="#ffe785"/><path d="m157 49-19 6 19 7 3-7Z" fill="#fce3c6"/><path d="m139 55 7-2v5Z" fill="#383143"/><path d="M268 49h13q9 6 0 13h-13Z" fill="#efa7ac"/><path d="M262 49h7v13h-7Z" fill="#fff"/><path d="M160 55h101" stroke-width="1.4"/></g>
<path d="M147 48c-30-13-17-30-5-17 7-19 24-7 5 17Z" fill="#ecb2c2" stroke-width="2.4"/><path d="M286 64q-2 12-13 14 11 0 13 14 2-14 12-15-10-2-12-13ZM19 42q-1 9-10 10 9 2 10 10 2-8 9-10-8-1-9-10Z" fill="#ffe381" stroke-width="2.3"/><path d="m208 28 3-13m6 18 11-10m-27 10-6-9m96 95 7-4m-6 12 11 1" stroke-width="2.4"/>
</svg>
</div></div>
</main></div>
<dialog id="find" aria-label="חיפוש במחברת"><div class="spread"><h2>חיפוש במחברת</h2><button class="close" aria-label="סגירה">×</button></div><br><input autocomplete="off" aria-label="חיפוש במחברת" id="query" placeholder="מה לחפש?"><div class="results" id="results"></div></dialog>
<dialog id="agenda" aria-labelledby="agendaDate"><div class="spread"><h2 id="agendaDate"></h2><button class="close" id="closeAgenda" aria-label="סגירה">×</button></div>
<div id="agendaItems" class="results"></div><button class="add" id="agendaAdd"><span data-i="plus"></span>עוד מטלה ליום הזה</button></dialog>
`;
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = 'desktop.css?v=34.0';
  const shell = document.querySelector('.app-shell');
  const wide = matchMedia('(min-width: 1024px), (min-width: 800px) and (hover: hover) and (pointer: fine)');
const icons={
backup:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
list:'M9 5h12M9 12h12M9 19h12M2 5l1.4 1.5L6 3.5M2 12l1.4 1.5L6 10.5M2 19l1.4 1.5L6 17.5',
cart:'M2 3h3l3 13h11l3-10H6M10 20a1 1 0 1 0 0 .1m9-.1a1 1 0 1 0 0 .1',
repeat:'M3 11V8a3 3 0 0 1 3-3h14m-4-4 4 4-4 4M21 13v3a3 3 0 0 1-3 3H4m4 4-4-4 4-4',
cal:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1',
star:'m12 2 3.1 6.5 7.1 1-5.1 5 .9 7.1-6-3.4-6.3 3.4 1.2-7.1-5.1-5 7.1-1Z',
clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
right:'m9 5 7 7-7 7',left:'m15 5-7 7 7 7',down:'m5 9 7 7 7-7',up:'m5 15 7-7 7 7',plus:'M12 4v16M4 12h16',check:'m4 12 5 5L20 6',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
cloud:'M6 19a5 5 0 0 1-1-9.9A7 7 0 0 1 18.5 9 5.1 5.1 0 0 1 18 19H6Zm3-6 2 2 5-5',
info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 11v5m0-9v.5',
sort:'M7 3v18m-4-4 4 4 4-4M17 21V3l-4 4m4-4 4 4',
grip:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1'
};
const icon=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'" '+(n==='grip'?'style="stroke-width:3.5"':'')+'/></svg>';
const circle='<svg viewBox="0 0 46 43"><path d="M32 5C16-1 2 10 3 24c2 19 34 21 39 3C47 8 29 1 16 6" fill="none" stroke="#775199" stroke-width="2.1" stroke-linecap="round"/></svg>';
const sprig='<svg class="doodle" viewBox="0 0 70 42" stroke="#796985" stroke-width="1.8" fill="none" stroke-linecap="round"><path d="M7 34Q30 33 53 7M27 29q-18 1-15-15 10 0 15 15zm5-3q7-9 20-1-6 8-20 1zm4-5Q29 10 37 5q7 8-1 16zm10-6Q47 3 60 3q-1 8-14 12Z" fill="#cfead9"/></svg>';

  root.querySelectorAll('[data-i]').forEach(el => el.innerHTML = icon(el.dataset.i));

  const months = 'ינואר פברואר מרץ אפריל מאי יוני יולי אוגוסט ספטמבר אוקטובר נובמבר דצמבר'.split(' ');
  const menus = ['לעשות','לקנות','קבועות','מסומנות בכוכב','יומן שבועי'];
  const glyphs = ['list','cart','repeat','star','cal'];
  const colors = ['#ae8cd9','#77b999','#e5b956','#e3999c'];
  const esc = x => String(x ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const marker = '<svg class="brush" viewBox="0 0 180 12" preserveAspectRatio="none"><path fill="#ffef9f" d="M1 4 177 0l3 8-177 4Z"/></svg>';
  const dayName = key => weekdayLabels[dateFromKey(key).getDay()];
  const addDays = (key, n) => {
    const d = dateFromKey(key);
    d.setDate(d.getDate() + n);
    return keyFromDate(d);
  };
  const monthName = d => months[d.getMonth()] + ' ' + d.getFullYear();
  const firstOfWeek = key => addDays(key, -dateFromKey(key).getDay());
  let today = todayKey(), selected = today, calendar = dateFromKey(today);
  let view = isShoppingMode() ? 1 : 0, expanded = false, sorting = false;
  let dragging = null, lastData = '', visibleOpen = [], reminders = [];
  let returnTo = null, monthly = true;
  const main = root.querySelector('main');
  const parcels=document.createElement('section');
  parcels.hidden=true;
  main.append(parcels);
  window.Packages?.mount(parcels,false);
  const periods = document.createElement('div');
  periods.id='periods';
  periods.hidden=true;
  periods.innerHTML='<button data-period="month">חודש</button><button data-period="week">שבוע</button>';
  $('today').after(periods);
  $('range').setAttribute('aria-live','polite');
  const active = () => wide.matches && !host.hidden;
  const findItem = (id,kind) => currentItems(kind).find(t => t.id === id);
  const pendingFor = key => tasks.filter(t => !t.done && belongs(t,key));

  // Unscheduled and overdue tasks stay with today. A range has only one
  // underlying record even when it occurs in more than one calendar cell.
  function belongs(t,key) {
    if (t.done) return t.doneAt === key;
    if (t.waiting_for) return key===today ? isTaskVisibleNow(t) : t.follow_up_date===key && key>today;
    if (isRangeTask(t)) return isDateInTaskRange(key,t);
    if (key === today) return belongsToToday(t);
    return t.scheduleMode !== 'now' && t.scheduleDate === key;
  }
  function weekItems(first) {
    const week = Array.from({length:7}, (_,k) => addDays(first,k));
    const seen = new Set(), list = [];
    for (const key of week) {
      for (const task of tasks) {
        if (seen.has(task.id) || !belongs(task,key)) continue;
        seen.add(task.id);
        list.push(task);
      }
    }
    return list;
  }
  function goTo(key, nextView = 0) {
    selected = key;
    calendar = dateFromKey(key);
    view = nextView;
    expanded = sorting = false;
    if (activeList==='packages'||isShoppingMode() !== (view === 1)) switchList(view === 1 ? 'shopping' : 'tasks');
    render();
    window.scrollTo(0,0);
  }
  function monthGrid(calendar) {
    const first = keyFromDate(new Date(calendar.getFullYear(),calendar.getMonth(),1,12));
    const start = firstOfWeek(first);
    const next = keyFromDate(new Date(calendar.getFullYear(),calendar.getMonth()+1,1,12));
    const days = Math.ceil(daysBetweenKeys(start,next)/7)*7;
    return {start,days};
  }
  function renderMonth() {
    const {start,days}=monthGrid(calendar);
    $('monthTitle').textContent = monthName(calendar);
    $('month').innerHTML = [...'אבגדהוש'].map(x=>'<span>'+x+'</span>').join('') +
      Array.from({length:days},(_,k)=>{
        const key = addDays(start,k), d = dateFromKey(key);
        const style = key===selected ? 'selected ' : d.getMonth()!==calendar.getMonth() ? 'fade ' : '';
        return '<button data-day="'+key+'" aria-label="'+formatCalendarDate(key)+'" class="'+style+
          (pendingFor(key).length?'busy':'')+'">'+d.getDate()+'</button>';
      }).join('');
  }
  function renderRange(first) {
    const a = dateFromKey(first), b = dateFromKey(addDays(first,6));
    $('range').innerHTML = a.getMonth()===b.getMonth()
      ? '<bdi dir="ltr">'+a.getDate()+'–'+b.getDate()+'</bdi> ב'+monthName(b)
      : a.getDate()+' ב'+months[a.getMonth()]+(a.getFullYear()!==b.getFullYear()?' '+a.getFullYear():'')+' – '+b.getDate()+' ב'+monthName(b);
  }
  function renderWeek(first, ranges) {
    renderRange(first);
    $('week').innerHTML = weekdayLabels.map((name,k)=>{
      const key = addDays(first,k);
      // The selected day's preview follows the same pins and manual order
      // as the task list, even if a recurring task was just regenerated.
      const rows = view===0 && selected===key ? visibleOpen.concat(ranges) : pendingFor(key);
      const more = rows.length-2;
      const events = rows.slice(0,2).map(t=>{
        const color = t.onHead ? 2 : t.recurringId ? 1 : isRangeTask(t) ? 3 : t.scheduleTime ? 0 : 1;
        return '<div class="event" draggable="true" title="'+esc(t.text)+'" data-task="'+esc(t.id)+
          '"><i style="--color:'+colors[color]+'"></i><span>'+esc(t.text)+'</span></div>';
      }).join('');
      return '<div role="button" tabindex="0" class="day '+(selected===key?'chosen':'')+
        '" data-day="'+key+'" aria-pressed="'+(key===selected)+'"><div class="dayhead"><span>'+name+
        '</span><strong>'+dateFromKey(key).getDate()+(key===today?circle:'')+'</strong></div>'+events+
        (more>0?'<span class="other">ועוד '+(more===1?'אחת':more)+'</span>':!rows.length?
          (k===6?sprig:'<div class="free">יום פנוי</div>'):'')+'</div>';
    }).join('');
  }
  function setPlanner(open, restore=true) {
    if (open===!!returnTo) return;
    if (open) {
      returnTo={selected,calendar,view,sorting,expanded};
      monthly=true;
      calendar=dateFromKey(selected);
      view=0;
      expanded=sorting=false;
    } else {
      if ($('agenda').open) $('agenda').close();
      if (restore) ({selected,calendar,view,sorting,expanded}=returnTo);
      returnTo=null;
    }
    main.classList.toggle('calendarOnly',open);
    $('planner').hidden=!open;
    $('week').hidden=root.querySelector('.bottom').hidden=open;
    $('periods').hidden=!open;
    $('title').textContent=open?'היומן שלי':'השבוע שלי';
    $('calendarToggle').innerHTML=open?icon('right')+'חזרה לתצוגה הרגילה':icon('cal')+'יומן בלבד';
    if (isShoppingMode()!==(view===1)) switchList(view===1?'shopping':'tasks');
    render();
    window.scrollTo(0,0);
  }
  $('calendarToggle').onclick=()=>setPlanner(!returnTo);
  function stepPeriod(delta) {
    if (!returnTo || !monthly) return goTo(addDays(selected,7*delta),view===4?4:0);
    const d=dateFromKey(selected);
    const last=new Date(d.getFullYear(),d.getMonth()+delta+1,0,12);
    last.setDate(Math.min(last.getDate(),d.getDate()));
    goTo(keyFromDate(last));
  }
  function scheduled(key) {
    return pendingFor(key).sort((a,b)=>(a.scheduleTime||'99').localeCompare(b.scheduleTime||'99'));
  }
  function chip(t,detail=false) {
    const tone=t.onHead?'gold':t.recurringId?'mint':isRangeTask(t)?'rose':t.scheduleTime?'violet':'mint';
    const label=(t.scheduleTime?t.scheduleTime+' · ':'')+t.text;
    return '<button class="chip '+tone+'" data-task="'+esc(t.id)+'" draggable="'+!detail+'" title="'+esc(label)+'">'+
      (t.scheduleTime?'<bdi dir="ltr">'+esc(t.scheduleTime)+'</bdi>':'')+
      '<span>'+esc(t.text)+'</span></button>';
  }
  function renderAgenda() {
    $('agendaDate').textContent=formatCalendarDate(selected);
    $('agendaItems').innerHTML=scheduled(selected).map(t=>chip(t,true)).join('')||'<p>אין משימות ליום הזה.</p>';
  }
  function renderPlanner(first) {
    const date=dateFromKey(selected);
    const {start,days}=monthly?monthGrid(date):{start:first,days:7};
    if (monthly) $('range').textContent=monthName(date);
    else renderRange(first);
    $('periods').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(monthly===(b.dataset.period==='month'))));
    const grid=$('planner');
    grid.classList.toggle('fullWeek',!monthly);
    grid.classList.toggle('sixWeeks',days===42);
    grid.style.setProperty('--weeks',days/7);
    grid.innerHTML=weekdayLabels.map(name=>'<div class="weekday">'+name+'</div>').join('')+
      Array.from({length:days},(_,k)=>{
        const key=addDays(start,k), d=dateFromKey(key), rows=scheduled(key);
        const off=monthly&&d.getMonth()!==date.getMonth();
        const limit=monthly?2:rows.length;
        const more=rows.length-limit;
        return '<div class="cell'+(key===selected?' picked':'')+(off?' outside':'')+'" data-day="'+key+'">'+
          '<button class="dateNumber" data-agenda="'+key+'" aria-label="'+esc(formatCalendarDate(key))+'"'+
          (key===today?' aria-current="date"':'')+'><strong>'+d.getDate()+(key===today?circle:'')+'</strong>'+icon('plus')+'</button>'+
          rows.slice(0,limit).map(t=>chip(t)).join('')+
          (more>0?'<button class="more" data-agenda="'+key+'">ועוד '+(more===1?'אחת':more)+'</button>':'')+'</div>';
      }).join('');
    if ($('agenda').open) renderAgenda();
  }
  function describe(t) {
    if (t.waiting_for) return 'מעקב';
    if (isRangeTask(t)) return formatDateRange(t);
    if (isShoppingMode()) return '';
    if (view===4 || view===3) return formatCalendarDate(t.scheduleDate || t.doneAt || today,false);
    if (getCountdownLabel(t) && selected===today) return getCountdownLabel(t);
    if (t.scheduleMode==='exact' && t.scheduleDate<today && selected===today && !t.done)
      return formatCalendarDate(t.scheduleDate,false);
    return '';
  }
  function meta(t,kind) {
    if (view===3 && kind==='shopping') return icon('cart')+'לקנות';
    return (t.recurringId?icon('repeat'):'') + esc(describe(t)) +
      (t.scheduleTime?icon('clock')+'<bdi>'+esc(t.scheduleTime)+'</bdi>':'');
  }
  function row(t, index, list, kind=activeList) {
    const id = esc(t.id);
    const button = (attr, label, content, cls, disabled=false) =>
      '<button class="'+cls+'" '+attr+'="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+
      (disabled?' disabled':'')+'>'+content+'</button>';
    const handles = sorting && list ? '<span class="drag">'+icon('grip')+'</span><span class="shift">'+
      button('data-up','העלאה',icon('up'),'up',!canSwap(list,index,index-1))+
      button('data-down','הורדה',icon('down'),'down',!canSwap(list,index,index+1))+'</span>':'';
    const draggable=!t.done && kind===activeList;
    const inferred=kind==='shopping' && t.store_auto && t.store;
    return '<div class="row '+(t.done?'done':'')+'" data-item="'+id+'" data-kind="'+kind+'" draggable="'+draggable+'">'+handles+
      button('data-check',t.done?'ביטול סימון':kind==='shopping'?'סמני שנקנה':'סמני שבוצע',t.done?icon('check'):'','box')+
      button('data-edit',t.text+(inferred?' · חנות מהזיכרון':''),'<span>'+esc(t.text)+(inferred?ShoppingPlaces.badge:'')+(t.onHead&&!t.done?marker:'')+'</span>','text')+
      '<time title="'+esc(formatTaskMeta(t))+'">'+meta(t,kind)+'</time>'+
      (t.done?'':button('data-star',t.onHead?'הסרת הכוכב':'סימון בכוכב',icon('star'),'star '+(t.onHead?'on':'')))+'</div>';
  }
  function rangeCard(task) {
    const progress = getRangeProgress(task);
    if (!progress) return '';
    const {current,total,percent} = progress;
    const days = 'יום '+current+' מתוך '+total;
    return '<article class="active-range"><div class="spread"><strong>עכשיו קורה</strong><span>'+days+'</span></div>'+
      row(task)+
      '<div class="range-progress-wrap" role="progressbar" aria-label="'+esc(task.text)+'" '+
      'aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+current+'" aria-valuetext="'+days+'">'+
      '<span class="range-progress-bar" style="width:'+percent+'%"></span></div></article>';
  }
  function render() {
    if (!wide.matches || dragging) return;
    const now = todayKey();
    if (now!==today && selected===today) { selected=now; calendar=dateFromKey(now); }
    today=now;
    if (isShoppingMode()) view=1;
    else if (view===1) view=0;
    const first=firstOfWeek(selected);
    const dayTasks=tasks.filter(t=>belongs(t,selected));
    const starred=tasks.filter(t=>t.onHead&&!t.done&&(!t.waiting_for||isTaskVisibleNow(t)));
    const shoppingStars=shoppingItems.filter(t=>t.onHead&&!t.done);
    const all=[dayTasks,shoppingItems,recurringTasks,starred.concat(shoppingStars),weekItems(first)];
    const items=all[view];
    const completed=items.filter(t=>t.done);
    const done=view===1 ? ShoppingPlaces.sorted(completed) : completed;
    const ranges=view===0 && selected===today ? getActiveRangeTasks() : [];
    const open=items.filter(t=>!t.done);
    // Only the active list participates in task ordering and calendar drops.
    visibleOpen=view===4 ? open : sortOpenItems(view===3 ? starred : open.filter(t=>!ranges.includes(t)));
    const extraShopping=view===3 ? shoppingStars : [];
    reminders=view===0&&selected===today ? tasks.filter(t=>!t.done&&getCountdownLabel(t)) : [];
    $('nav').innerHTML=menus.map((label,i)=>'<button data-nav="'+i+'" title="'+label+'" aria-label="'+label+
      '" class="'+(!returnTo&&view===i?'active':'')+'">'+icon(glyphs[i])+'<span>'+label+'</span>'+
      (i===4?'':'<small>'+all[i].filter(t=>!t.done).length+'</small>')+'</button>').join('');
    const showing=activeList==='packages';
    if(window.Packages) {
      const button=document.createElement('button');
      button.dataset.nav='packages';
      button.setAttribute('aria-label','חבילות');
      button.innerHTML=Packages.icon+'<span>חבילות</span><small>'+ParcelStore.list().filter(p=>!p.arrived_on).length+'</small>';
      $('nav').children[1].after(button);
      if(showing){$('nav').querySelector('.active')?.classList.remove('active');button.className='active';}
    }
    renderMonth();
    main.classList.toggle('show-parcels',showing);
    parcels.hidden=!showing;
    if(showing){Packages.paint();return;}
    root.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-label',
      (returnTo&&monthly?'חודש':'שבוע')+(b.dataset.w==='1'?' הבא':' קודם')));
    if (returnTo) {
      $('addLabel').textContent='עוד מטלה';
      renderPlanner(first);
      if ($('find').open) search();
      return;
    }
    renderWeek(first,ranges);
    $('heading').textContent=view===0 ? (selected===today?'המשימות להיום':selected===tomorrowKey()?
      'המשימות למחר':'משימות ליום '+dayName(selected)) : ['','רשימת קניות','','מסומנות בכוכב','כל השבוע'][view];
    $('addLabel').textContent=view===1?'צריך לקנות':'עוד מטלה';
    Notebook.tools($('deskTool'),view===1);
    $('deskTool').hidden=view>1;
    $('order').hidden=view===4||!visibleOpen.length;
    $('laterOrder').hidden=reminders.length<2;
    if ($('order').hidden && $('laterOrder').hidden) sorting=false;
    $('order').innerHTML=$('laterOrder').innerHTML=icon(sorting?'check':'sort')+(sorting?'סיימתי לסדר':'סדרי לי');
    $('sortHelp').hidden=!sorting||!visibleOpen.length;
    $('sortHelp').textContent=view===1 ? 'גררי פריטים בתוך אותו מקום קנייה או השתמשי בחיצים.' :
      'גררי מטלה למקום הרצוי או השתמשי בחיצים. מטלות נעוצות יישארו במקומן.';
    $('activeRanges').hidden=!ranges.length;
    $('activeRanges').innerHTML=ranges.map(rangeCard).join('');
    $('items').innerHTML=visibleOpen.map((t,i)=>row(t,i,visibleOpen)).join('')+
      extraShopping.map(t=>row(t,null,null,'shopping')).join('')||
      (ranges.length?'':'<p class="empty">'+(view===3?'כאן יופיעו משימות ופריטי קניות שתסמני בכוכב.':done.length?'הכל מסומן!':'אין משימות כאן כרגע.')+'</p>');
    if(view===1) ShoppingPlaces.headings($('items'),visibleOpen,!sorting);
    $('doneToggle').hidden=!done.length;
    $('doneToggle').innerHTML=icon(expanded?'up':'down')+(view===1?'נקנו':'הושלמו')+' ('+done.length+')';
    $('doneToggle').setAttribute('aria-expanded',String(expanded));
    $('done').innerHTML=expanded?done.map(t=>row(t)).join(''):'';
    if(view===1 && expanded) ShoppingPlaces.headings($('done'),done,false);
    $('clear').hidden=!(expanded&&done.length&&(view===1||view===0&&selected===today));
    $('later').hidden=!reminders.length;
    $('laterItems').innerHTML=reminders.map((t,i)=>row(t,i,reminders.length>1?reminders:null)).join('');
    for (const button of root.querySelectorAll('.row[data-kind="shopping"] .text[data-edit]')) {
      const item=shoppingItems.find(i=>i.id===button.dataset.edit);
      if(item)Notebook.preview(item,button);
    }
    const byId = new Map(tasks.map(task=>[task.id,task]));
    for (const button of root.querySelectorAll('.row[data-kind="tasks"] .text[data-edit]')) {
      const task = byId.get(button.dataset.edit);
      if (task) TaskDetails.preview(task,button);
    }
    const next=visibleOpen.find(t=>t.onHead)||visibleOpen[0]||extraShopping[0]||ranges[0];
    const nextKind=extraShopping.length && !visibleOpen.length ? 'shopping' : activeList;
    root.querySelector('.note').dataset.kind=nextKind;
    $('focusTitle').textContent=nextKind==='shopping'?'מה לקנות?':'מה עכשיו?';
    $('focusTask').textContent=next?.text||'אפשר לנוח קצת.';
    if(next) $('focusTask').dataset.edit=next.id;
    else delete $('focusTask').dataset.edit;
    $('focusTime').innerHTML=next?meta(next,nextKind):'';
    $('finish').hidden=!next;
    if(next) $('finish').dataset.check=next.id;
    // Match the phone's daily count. Early completions remain accessible
    // in the completed section without increasing today's planned total.
    const counted=view===0 && selected===today ? items.filter(belongsToToday) : items;
    const finished=counted.filter(t=>t.done).length;
    const remaining=counted.length-finished;
    $('score').textContent=finished+' מתוך '+counted.length;
    $('fill').style.width=(counted.length?100*finished/counted.length:0)+'%';
    $('hint').textContent=!counted.length?'דבר אחד בכל פעם.':!remaining?'זהו, הכל מסומן!':
      remaining===1?'נשארה רק אחת.':finished?'כבר התחלת, וזה הכי קשה.':'מתחילות עם דבר אחד קטן.';
    if ($('find').open) search();
  }


  function search() {
    const q=$('query').value.trim().toLocaleLowerCase();
    const matches = (list,kind) => list.filter(t=>t.text.toLocaleLowerCase().includes(q)||
      (kind==='tasks' && typeof t.description==='string' && t.description.toLocaleLowerCase().includes(q))||
      (kind==='shop' && ShoppingPlaces.name(t).toLocaleLowerCase().includes(q))).map(t=>{
      const info=kind==='shop'?(ShoppingPlaces.name(t)||'לקנות'):kind==='rec'?'קבועות':formatCalendarDate(t.scheduleDate||t.doneAt||today,false);
      return '<button data-found="'+esc(t.id)+'" data-kind="'+kind+'">'+esc(t.text)+'<small>'+esc(info)+'</small></button>';
    }).join('');
    $('results').innerHTML=matches(tasks,'tasks')+matches(shoppingItems,'shop')+matches(recurringTasks,'rec')||'אין תוצאות';
  }
  function showResult(d) {
    const list=d.kind==='rec'?recurringTasks:d.kind==='shop'?shoppingItems:tasks;
    const t=list.find(t=>t.id===d.found);
    if(!t) return search();
    $('find').close();
    if(d.kind==='rec') { openRecurringForm('edit',t); return; }
    if(d.kind==='shop'&&returnTo) setPlanner(false,false);
    goTo(t.done?t.doneAt||today:t.scheduleDate||today,d.kind==='shop'?1:0);
    openViewTaskDialog(t);
  }
  $('search').onclick=()=>{
    $('query').value='';search();$('find').showModal();$('query').focus();
  };
  $('query').oninput=search;
  root.querySelector('.close').onclick=()=>$('find').close();
  $('today').onclick=()=>goTo(todayKey());
  $('closeAgenda').onclick=()=>$('agenda').close();
  $('agendaAdd').onclick=()=>{ $('agenda').close(); $('add').click(); };
  $('agenda').onclose=()=>{
    if(returnTo&&!document.querySelector('dialog[open]'))
      $('planner').querySelector('[data-agenda="'+selected+'"]')?.focus({preventScroll:true});
  };
  $('backup').onclick=openBackupDialog;
  if(window.ShimiActivity) {
    $('deskHistory').hidden=false;
    $('deskHistory').onclick=ShimiActivity.open;
  }
  $('cloud').onclick=()=>document.getElementById('syncButton').click();
  $('monthTitle').onclick=()=>{
    if(returnTo) {monthly=true;goTo(keyFromDate(calendar));return;}
    calendarCursor = new Date(calendar.getFullYear(),calendar.getMonth(),1);
    selectedCalendarDate = selected;
    futureViewMode = 'calendar';
    openFutureDialog();
  };
  $('order').onclick=$('laterOrder').onclick=event=>{
    // Adding controls to long daily lists can push the reminders below the fold.
    const button=event.currentTarget;
    const top=button.getBoundingClientRect().top;
    sorting=!sorting;
    render();
    if(button===$('laterOrder')) window.scrollBy(0,button.getBoundingClientRect().top-top);
  };
  $('doneToggle').onclick=()=>{expanded=!expanded;render()};
  $('clear').onclick=clearDoneItems;
  $('add').onclick=()=>{
    if(view===3) goTo(today);
    openTaskDialog('add');
    if(!isShoppingMode()&&selected!==today)
      setSelectedSchedule({scheduleMode:'exact',scheduleDate:selected,scheduleRevealDays:0});
  };
  function canSwap(list,i,j) {
    const a=list[i],b=list[j];
    return view!==4&&!!a&&!!b&&getTaskOrderGroup(a)===getTaskOrderGroup(b);
  }
  // Only permute the slots of the source list. A drop across sections is a no-op.
  function reorder(list,from,to) {
    if(!canSwap(list,from,to)||from===to) return;
    const peers = view===1 ? list.filter(t=>getTaskOrderGroup(t)===getTaskOrderGroup(list[from])) : list;
    to=peers.indexOf(list[to]);
    from=peers.indexOf(list[from]);
    const ids = peers.map(t=>t.id);
    const slots=new Set(ids);
    const items=currentItems(), records = new Map(items.map(t=>[t.id,t]));
    if(ids.some(id=>!records.has(id))) return;
    ids.splice(to,0,ids.splice(from,1)[0]);
    let n=0;
    setCurrentItems(items.map(t=>slots.has(t.id)?records.get(ids[n++]):t));
    renderTasks();
  }
  root.addEventListener('click',event=>{
    const el=event.target.closest('button,[data-day],[data-edit]');
    if(!el) return;
    const d=el.dataset;
    if(d.period) {monthly=d.period==='month';render();return;}
    if(d.task) {
      const t=tasks.find(task=>task.id===d.task);
      if($('agenda').open) $('agenda').close();
      if(t) openViewTaskDialog(t);
      return;
    }
    if(d.agenda||el.matches('.cell')) {
      selected=d.agenda||d.day;
      calendar=dateFromKey(selected);
      render();
      $('planner').querySelector('[data-agenda="'+selected+'"]')?.focus({preventScroll:true});
      renderAgenda();
      $('agenda').showModal();
      return;
    }
    if(d.day) goTo(d.day);
    if(d.nav==='packages') {
      if(returnTo) setPlanner(false,false);
      switchList('packages');render();window.scrollTo(0,0);return;
    }
    if(d.nav!==undefined) {
      if(d.nav==='2') openRecurringDialog();
      else {
        if(returnTo) setPlanner(false,false);
        goTo(selected,Number(d.nav));
      }
    }
    if(d.w) stepPeriod(Number(d.w));
    if(d.m) {
      if(returnTo) {monthly=true;stepPeriod(Number(d.m));return;}
      calendar=new Date(calendar.getFullYear(),calendar.getMonth()+Number(d.m),1,12);
      renderMonth();
    }
    if(d.check||d.star||d.edit) {
      const kind=el.closest('[data-kind]').dataset.kind;
      const item=findItem(d.check||d.star||d.edit,kind);
      if(!item) return;
      if(d.check) toggleDone(item.id,kind);
      else if(d.star) setHeadTask(item.id,true,kind);
      else openViewTaskDialog(item,kind);
      return;
    }
    if(d.found) showResult(d);
    if(d.up||d.down) {
      const section=el.closest('#laterItems') || $('items');
      const list=section===$('laterItems')?reminders:visibleOpen;
      const i=list.findIndex(t=>t.id===(d.up||d.down));
      reorder(list,i,i+(d.up?-1:1));
      const moved=Array.from(section.children).find(r=>r.dataset.item===(d.up||d.down));
      const next=moved?.querySelector(d.up?'.up':'.down');
      (next?.disabled?moved.querySelector('.shift button:enabled'):next)?.focus();
    }
  });
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&returnTo&&!root.querySelector('dialog[open]')&&!document.querySelector('dialog[open]')){
      setPlanner(false);$('calendarToggle').focus();
    }
  });
  root.addEventListener('keydown',event=>{
    if(event.target.matches('.day')&&['Enter',' '].includes(event.key)){
      event.preventDefault();goTo(event.target.dataset.day);
    }
  });
  // Do not reconstruct the list mid-drag. Work on the latest record by ID,
  // retaining its clock, advance notice and the length of a multi-day task.
  function moveDay(id,key,source) {
    const t=tasks.find(t=>t.id===id);
    if(!t||t.done||source===key) return;
    const mode=isRangeTask(t)?'range':t.scheduleMode==='from'?'from':'exact';
    const end=mode==='range'?addDays(key,daysBetweenKeys(t.scheduleDate,t.scheduleEndDate)):null;
    if(end&&end<today) {showToast('בחרי טווח שמסתיים היום או בהמשך.');return;}
    // Calendar cells contain tasks even while the shopping list is selected.
    if (isShoppingMode()) goTo(key);
    updateTask(id,t.text,{mode,date:key,endDate:end,time:t.scheduleTime,revealDays:t.scheduleRevealDays});
    showToast('המטלה עברה ליום '+dayName(key)+' · '+formatCalendarDate(key,false));
  }
  function cleanTargets() {
    root.querySelectorAll('.over,.drop,.dropAfter').forEach(el=>el.classList.remove('over','drop','dropAfter'));
  }
  function finishDrag(){
    dragging=null;cleanTargets();root.querySelector('.dragging')?.classList.remove('dragging');
    refresh();
  }
  root.addEventListener('dragstart',e=>{
    const item=e.target.closest('[data-item],[data-task]');
    if(!item||item.draggable!==true) return;
    const id=item.dataset.task||item.dataset.item;
    const day=item.closest('[data-day]')?.dataset.day;
    const t=day?tasks.find(t=>t.id===id):findItem(id);
    if(!t||t.done){e.preventDefault();return;}
    dragging={id,day:day||((view===0&&belongs(t,selected))?selected:t.scheduleDate||today),
      shopping:!day&&isShoppingMode(),fromWeek:!!day,later:!!item.closest('#laterItems')};
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('text/plain',id);
    item.classList.add('dragging');
  });
  root.addEventListener('dragover',e=>{
    if(!dragging) return;
    cleanTargets();
    const dest=e.target.closest('[data-day],.row');
    if(!dest) return;
    if(dest.dataset.day && !dragging.shopping) dest.classList.add('over');
    else if(dest.dataset.item && dest.dataset.kind===activeList && !dragging.fromWeek){
      const list=dragging.later?reminders:visibleOpen;
      const from=list.findIndex(t=>t.id===dragging.id);
      const to=list.findIndex(t=>t.id===dest.dataset.item);
      if(!canSwap(list,from,to)||from===to) return;
      dest.classList.add(from<to?'dropAfter':'drop');
    } else return;
    e.preventDefault();
  });
  root.addEventListener('drop',e=>{
    if(!dragging) return;
    e.preventDefault();
    const dest=e.target.closest('[data-day],.row');
    const drag=dragging;
    finishDrag();
    if(!dest) return;
    if(dest.dataset.day && !drag.shopping) moveDay(drag.id,dest.dataset.day,drag.day);
    else if(dest.dataset.item && dest.dataset.kind===activeList && !drag.fromWeek) {
      const list=drag.later?reminders:visibleOpen;
      reorder(list,list.findIndex(t=>t.id===drag.id),list.findIndex(t=>t.id===dest.dataset.item));
    }
  });
  root.addEventListener('dragend',finishDrag);

  function syncStatus(){
    const label=document.getElementById('syncLabel').textContent;
    $('status').textContent=label;
    $('cloud').setAttribute('aria-label','חיבור וסנכרון · '+label);
    $('cloud').dataset.state=document.getElementById('syncStrip').dataset.state||'';
  }
  function refresh(){
    if(!active()||dragging) return;
    const state=JSON.stringify([todayKey(),activeList,tasks,shoppingItems,recurringTasks,Notebook.saved()]);
    if(state===lastData) return;
    lastData=state;
    render();
  }
  function layout(){
    if(!wide.matches){
      if($('find').open) $('find').close();
      if(returnTo) setPlanner(false);
      host.hidden=true;shell.hidden=false;dragging=null;window.Packages?.paint();
      return;
    }
    render();syncStatus();
    shell.hidden=true;host.hidden=false;
  }
  sheet.onload=()=>{
    layout();
    wide.addEventListener('change',layout);
    window.addEventListener('shimi-rendered',refresh);
    window.addEventListener('parcels-changed',()=>{
      const count=root.querySelector('[data-nav="packages"] small');
      if(count)count.textContent=ParcelStore.list().filter(p=>!p.arrived_on).length;
    });
    new MutationObserver(syncStatus).observe(document.getElementById('syncStrip'),
      {subtree:true,childList:true,attributes:true,characterData:true});
  };
  root.prepend(sheet);
  shell.after(host);
})();
