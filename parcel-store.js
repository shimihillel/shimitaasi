// One local journal, independent of task snapshots and their revision history.
// Pending deletions hold only the remote version. The undo copy is in memory.
window.ParcelStore = (() => {
  'use strict';
  const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
  const event = () => window.dispatchEvent(new Event('parcels-changed'));
  let db, rows = new Map(), ready = false, error = '', busy = false, timer;
  let firstRead = false, client, sessionId, queue = Promise.resolve(), generation = 0;
  const owner = () => ShimiStore.read().owner;
  const linked = () => sessionId && sessionId === owner();
  const list = () => [...rows.values()].map(r => r.payload).filter(Boolean);
  function validDay(value) {
    return typeof value==='string' && /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
  }
  function validate(items) {
    if (!Array.isArray(items)) throw Error('Invalid package list');
    const ids = new Set();
    for (const p of items) {
      if (!p || !uuid.test(p.id) || ids.has(p.id) || p.status !== 'open' ||
          !['store','item','date','createdAt'].every(k => typeof p[k] === 'string' && p[k].trim()) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(p.date) || !Number.isFinite(Date.parse(p.date)) ||
          !Number.isFinite(p.amount) || p.amount < 0 ||
          (p.categories != null && (!Array.isArray(p.categories) || p.categories.some(k=>typeof k!=='string'))) ||
          ['tracking','note','category','pickup_point','pickup_code','carrier'].some(k=>p[k]!=null && typeof p[k]!=='string') ||
          (p.promised_date!=null && !validDay(p.promised_date)) ||
          (p.imageData && (typeof p.imageData!=='string' || !/^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(p.imageData))) ||
          new Blob([JSON.stringify(p)]).size>2800000) throw Error('Invalid package');
      ids.add(p.id);
    }
    return items;
  }
  function open() {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('shimi-taasi-parcels',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('orders');
      req.onerror=req.onblocked=()=>reject(Error('Unavailable'));
      req.onsuccess=()=>{
        db=req.result;
        const read=db.transaction('orders').objectStore('orders').get('journal');
        read.onsuccess=()=>resolve(read.result);
        read.onerror=()=>reject(read.error);
      };
    });
  }
  function save(next) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('orders','readwrite');
      tx.objectStore('orders').put({owner:owner(),rows:[...next.values()]},'journal');
      tx.oncomplete=()=>resolve();
      tx.onabort=()=>reject(tx.error);
    });
  }
  // The single-editor lock in bootstrap.js spans the life of the tab.
  const started=open().then(saved=>{
    if (saved?.owner && saved.owner!==owner()) throw Error('Account mismatch');
    rows=new Map((saved?.rows||[]).map(r=>[r.id,r]));
    validate(list()); ready=true; event();
  }).catch(()=>{error='לא ניתן לפתוח את החבילות במכשיר הזה. נסי לפתוח מחדש.'; event();});
  function change(edit,local=true) {
    const run=queue.then(async()=>{
      await started;
      if (!ready) throw Error('Storage unavailable');
      const next=new Map(rows);
      if(edit(next)===false) return;
      await save(next);
      rows=next;
      event();
      if(local) schedule(300);
    });
    queue=run.catch(()=>{});
    return run;
  }
  function put(p,previous=null) {
    validate([p]);
    return change(next=>{
      const current=next.get(p.id);
      if((current?.payload||null)!==previous) throw Error('Changed elsewhere');
      next.set(p.id,{id:p.id,payload:p,base:current?.base||null,version:crypto.randomUUID(),dirty:true});
    });
  }
  function remove(p) {
    return change(next=>{
      const row=next.get(p.id);
      if(row?.payload!==p) throw Error('Changed elsewhere');
      next.set(p.id,{...row,payload:null,dirty:true,arrived:true,version:crypto.randomUUID()});
    });
  }
  function restore(items,replace) {
    validate(items);
    return change(next=>{
      const keep=new Set(items.map(p=>p.id));
      if(replace) for(const [id,row] of next) {
        if(!keep.has(id)) next.set(id,{...row,payload:null,dirty:true,arrived:false,version:crypto.randomUUID()});
      }
      for(const p of items) {
        const old=next.get(p.id);
        if(!replace && old) continue;
        next.set(p.id,{id:p.id,payload:p,base:old?.base||null,version:crypto.randomUUID(),dirty:true});
      }
    });
  }
  const table = () => client.from('shimi_parcels');
  function schedule(ms=0) { clearTimeout(timer);timer=setTimeout(sync,ms); }
  async function read(query) {
    const {error,data}=await query;
    if(error || !Array.isArray(data)) throw error||Error('Read failed');
    return data;
  }
  async function sync() {
    await started;
    if(!ready||!linked()||!navigator.onLine) return;
    if(busy) {schedule(1000);return;}
    busy=true;
    const run=generation, uid=sessionId;
    const check=()=>{if(run!==generation||!linked()) throw Error('Account changed');};
    try {
      // Use keyset pagination so a truncated response never looks like a deletion.
      const remote=new Map();
      let cursor;
      do {
        check();
        let q=table().select('id,version').eq('user_id',uid).order('id').limit(500);
        const page=await read(cursor?q.gt('id',cursor):q);
        page.forEach(r=>remote.set(r.id,r.version));
        cursor=page.length===500?page.at(-1).id:null;
      } while(cursor);
      check();
      const before=new Map(rows), fetchIds=[], changed=new Map();
      for(const [id,row] of before) {
        const version=remote.get(id)||null;
        if(!row.dirty) {
          if(!version) changed.set(id,null);
          else if(version!==row.base) fetchIds.push(id);
        } else if(version===row.version || (!version&&!row.payload)) {
          changed.set(id,row.payload?{...row,dirty:false,base:version}:null);
        } else if(version!==row.base) {
          if(version) fetchIds.push(id);
          else changed.set(id,{...row,conflict:true,other:null});
        } else {
          check();
          const {payload}=row, data={id,user_id:uid,payload,version:row.version};
          // An arrival and a backup replacement both remove a row. Keep the
          // intent in the offline journal and send the same version guard.
          const arrival=version && !payload && row.arrived;
          const q=arrival ? client.rpc('shimi_arrive_parcel',{p_id:id,p_version:version}) :
            (!version?table().insert(data):
              (payload?table().update({payload,version:row.version}):table().delete())
                .eq('user_id',uid).eq('id',id).eq('version',version)).select('id');
          const result=await read(q);
          if(!result.length){schedule(500);continue;}
          changed.set(id,payload?{...row,base:row.version,dirty:false}:null);
        }
      }
      for(const id of remote.keys()) if(!before.has(id)) fetchIds.push(id);
      while(fetchIds.length) {
        check();
        const batch=await read(table().select('id,version,payload').eq('user_id',uid).in('id',fetchIds.splice(0,10)));
        validate(batch.map(r=>r.payload));
        for(const {id,version,payload} of batch) {
          const old=before.get(id), fresh={id,base:version,version,payload,dirty:false};
          changed.set(id,old?.dirty && !ShimiMerge.equal(old.payload,payload)
            ? {...old,conflict:true,other:fresh} : fresh);
        }
      }
      check();
      if(changed.size) await change(next=>{
        check();
        for(const [id,row] of changed) {
          const now=next.get(id), old=before.get(id);
          if(now!==old) {
            // A local edit/undo raced a successful network write.
            if(now?.dirty && old?.dirty && (!row||row.base===old.version))
              next.set(id,{...now,base:row?.base||null});
            schedule(250); continue;
          }
          if(row) next.set(id,row); else next.delete(id);
        }
      },false);
      if(!firstRead||error){firstRead=true;error='';event();}
    } catch(e) {
      if(run===generation){error='סנכרון החבילות ממתין. ננסה שוב כשהחיבור יתחדש.';event();}
    } finally {busy=false;}
  }
  function resolve(row,local) {
    return change(next=>{
      if(next.get(row.id)!==row) throw Error('Conflict changed');
      const chosen=local?{...row,base:row.other?.base||null,conflict:false,other:null}:row.other;
      if(chosen) next.set(row.id,chosen);else next.delete(row.id);
    });
  }
  function status() {
    if(error)return error;
    if(!ready)return 'טוענת חבילות…';
    if(!linked())return 'החבילות נשמרות במכשיר הזה בלבד';
    if(!navigator.onLine)return 'ללא אינטרנט · השינויים נשמרים במכשיר';
    if(!firstRead&&!rows.size)return 'טוענת חבילות מהחשבון…';
    if([...rows.values()].some(r=>r.dirty))return 'השינויים נשמרו במכשיר וממתינים לסנכרון';
    return '';
  }
  window.addEventListener('online',()=>{event();schedule();});
  window.addEventListener('offline',event);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  setInterval(()=>{if(!document.hidden)schedule();},15000);
  return {list,put,remove,restore,validate,started,status,resolve,
    get ready(){return ready;}, get conflict(){return [...rows.values()].find(r=>r.conflict);},
    connect(api,id){client=api;if(sessionId!==id){generation++;firstRead=false;sessionId=id;if(ready)error='';event();}schedule();},
    refresh:()=>schedule()
  };
})();
