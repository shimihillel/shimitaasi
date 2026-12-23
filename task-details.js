const TaskDetails = (() => {
  const viewer = document.getElementById('taskPhotoViewer');
  const full = viewer.querySelector('img');
  viewer.querySelector('button').onclick = () => viewer.close();
  viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
  viewer.onclose = () => full.removeAttribute('src');
  function zoom(src) {
    full.src = src;
    viewer.showModal();
  }
  function photo(id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'task-thumb';
    button.setAttribute('aria-label','הגדלת תמונת המשימה');
    const img = new Image();
    img.alt = 'תמונת המשימה';
    img.draggable = false;
    const load = async () => {
      button.disabled = true;
      button.textContent = '…';
      try {
        img.src = await TaskImages.get(id);
        await img.decode();
        button.replaceChildren(img);
        button.onclick = e => { e.stopPropagation(); zoom(img.src); };
        button.setAttribute('aria-label','הגדלת תמונת המשימה');
      } catch {
        button.textContent = '↻';
        button.setAttribute('aria-label','טעינה חוזרת של תמונת המשימה');
        button.onclick = e => { e.stopPropagation(); load(); };
      } finally { button.disabled = false; }
    };
    load();
    return button;
  }
  function field(title, id) {
    const root = document.createElement('section');
    root.className = 'task-details';
    root.hidden = true;
    root.innerHTML = `
      <div class="detail-tools">
        <label for="${id}">תיאור</label>
        <input hidden type="file" accept="image/*">
        <button type="button" class="choose">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-4 3 2 4-5 5 5"/>
          </svg><span></span>
        </button>
        <button type="button" class="remove">הסרת תמונה</button>
      </div>
      <textarea id="${id}" rows="2" placeholder="כל מה שכדאי לזכור…" dir="rtl"></textarea>
      <div class="task-picture"></div>
      <div role="status"></div>`;
    title.after(root);
    const waiting=Notebook.followup(root);
    const note = root.querySelector('textarea'), input = root.querySelector('input');
    const choose = root.querySelector('.choose'), remove = root.querySelector('.remove');
    const picture = root.querySelector('.task-picture'), status = root.querySelector('[role=status]');
    let image, original, generation = 0;
    function paint() {
      choose.querySelector('span').textContent = image ? 'החלפת תמונה' : 'הוספת תמונה';
      remove.hidden = !image;
      picture.replaceChildren(...(image ? [photo(image)] : []));
    }
    function fit() {
      if (root.hidden) return;
      title.style.height = 'auto';
      title.style.height = Math.max(68,title.scrollHeight+3)+'px';
      note.style.height = 'auto';
      note.style.height = (note.scrollHeight+3)+'px';
    }
    note.oninput = fit;
    title.addEventListener('input',fit);
    choose.onclick = () => input.click();
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      const run = ++generation;
      input.value = '';
      choose.disabled = remove.disabled = true;
      status.textContent = 'מכינה את התמונה…';
      try {
        const id = await TaskImages.compress(file);
        if (run !== generation) return;
        image = id;
        paint();
        status.textContent = '';
      } catch {
        if (run === generation) status.textContent = 'התמונה לא נשמרה. נסי תמונה אחרת או בדקי שיש מקום במכשיר.';
      } finally { if (run === generation) choose.disabled = remove.disabled = false; }
    };
    remove.onclick = () => {
      if (!confirm('להסיר את התמונה מהמשימה?')) return;
      image = null;
      status.textContent = '';
      paint();
      choose.focus();
    };
    return {
      show(active,task) {
        generation++;
        root.hidden = !active;
        waiting.show(active,task);
        title.classList.toggle('short-task-title',active);
        title.style.height = '';
        title.rows = active ? 1 : (id==='taskDescription' ? 3 : 5);
        input.value = status.textContent = '';
        choose.disabled = remove.disabled = false;
        note.defaultValue = note.value = active && typeof task?.description === 'string' ? task.description : '';
        original = image = active ? task?.imageId || null : null;
        paint();
        requestAnimationFrame(() => {
          fit();
          note.scrollTop = 0;
          title.scrollTop = 0;
        });
      },
      ready(current) {
        if (root.hidden) return true;
        if (!waiting.ready(current)) return false;
        if (choose.disabled) { status.textContent = 'התמונה עדיין בטעינה. חכי רגע ושמרי שוב.'; return false; }
        const p = this.changes();
        if (current && (('imageId' in p && (current.imageId||null) !== original && current.imageId !== image) ||
            ('description' in p && (current.description||'') !== note.defaultValue && (current.description||'') !== note.value))) {
          return confirm('התיאור או התמונה השתנו במכשיר אחר. לשמור את השינויים שלך במקומם?');
        }
        return true;
      },
      changes() {
        const patch = waiting.changes();
        if (!root.hidden && note.value !== note.defaultValue) patch.description = note.value || null;
        if (!root.hidden && image !== original) patch.imageId = image;
        return patch;
      }
    };
  }
  function preview(task,button) {
    const text = task.waiting_for ? 'מחכה ל'+task.waiting_for+(task.follow_up_date?' · '+formatCalendarDate(task.follow_up_date,false):'') :
      typeof task.description === 'string' && task.description.trim();
    if (!text && !task.imageId) return;
    const wrap = document.createElement('div');
    wrap.className = 'task-summary';
    button.before(wrap);
    if (task.imageId) wrap.append(photo(task.imageId));
    const copy = document.createElement('div');
    wrap.append(copy);
    copy.append(button);
    if (text) {
      const line = document.createElement('button');
      line.type = 'button';
      line.className = 'task-excerpt';
      line.textContent = text.split(/\r?\n/,1)[0];
      line.onclick = e => { e.stopPropagation(); button.click(); };
      copy.append(line);
    }
  }
  return {add:field(document.getElementById('taskInput'),'taskDescription'),
    view:field(document.getElementById('viewTaskText'),'viewTaskDescription'),
    preview,photo,viewer};
})();
