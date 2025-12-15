// PHILIP BUDGET BUILDER - app logic (mobile-first, Windows-like UI)
// Author: generated for you
(function(){
  const defaultIncome = 10000;
  const storageKey = 'philip-budget-v1';

  const defaultCategories = [
    { id: id(), name: 'Rent', percent: 25 },
    { id: id(), name: 'Food', percent: 20 },
    { id: id(), name: 'Utilities', percent: 5 },
    { id: id(), name: 'Transportation', percent: 5 },
    { id: id(), name: 'Savings', percent: 20 },
    { id: id(), name: 'Debt / Loans', percent: 10 },
    { id: id(), name: 'Entertainment', percent: 5 },
    { id: id(), name: 'Misc', percent: 5 }
  ];

  // State
  let income = defaultIncome;
  let categories = [];

  // Elements
  const incomeEl = document.getElementById('income');
  const suggestBtn = document.getElementById('suggest');
  const categoriesList = document.getElementById('categoriesList');
  const totalAllocatedEl = document.getElementById('totalAllocated');
  const remainingEl = document.getElementById('remaining');
  const addCategoryBtn = document.getElementById('addCategory');
  const resetBtn = document.getElementById('reset');
  const saveBtn = document.getElementById('saveBtn');
  const exportCsvBtn = document.getElementById('exportCsv');
  const copySummaryBtn = document.getElementById('copySummary');

  // Init
  loadState();
  render();

  // Events
  incomeEl.addEventListener('input', onIncomeChange);
  suggestBtn.addEventListener('click', () => { categories = applySuggested(defaultCategories); render(); });
  addCategoryBtn.addEventListener('click', addCategory);
  resetBtn.addEventListener('click', () => { categories = applySuggested(defaultCategories); income = defaultIncome; incomeEl.value = income; saveState(); render(); });
  saveBtn.addEventListener('click', () => { saveState(); flash('Saved'); });
  exportCsvBtn.addEventListener('click', exportCsv);
  copySummaryBtn.addEventListener('click', copySummary);

  // Setup initial input
  incomeEl.value = income;

  // Utilities
  function id(){ return 'c_' + Math.random().toString(36).slice(2,9); }
  function fmt(v){ 
    try {
      return new Intl.NumberFormat('en-PH', { style:'currency', currency:'PHP', maximumFractionDigits: 0 }).format(Math.round(v));
    } catch(e) {
      return '₱' + Math.round(v).toLocaleString();
    }
  }

  function clampPercent(p){
    if (isNaN(p) || !isFinite(p)) return 0;
    return Math.max(0, Math.min(100, Math.round(p)));
  }

  function loadState(){
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw){
        const parsed = JSON.parse(raw);
        income = parsed.income ?? defaultIncome;
        categories = parsed.categories ?? applySuggested(defaultCategories);
      } else {
        income = defaultIncome;
        categories = applySuggested(defaultCategories);
      }
    } catch(e){
      income = defaultIncome;
      categories = applySuggested(defaultCategories);
    }
    incomeEl.value = income;
  }

  function saveState(){
    const data = { income, categories };
    localStorage.setItem(storageKey, JSON.stringify(data));
  }

  function applySuggested(list){
    // Accept array of category templates (with percent). Normalize to ensure sum 100.
    const copy = list.map(c => ({ id: c.id || id(), name: c.name, percent: clampPercent(c.percent || 0) }));
    // Normalize to 100 if sum != 100
    let sum = copy.reduce((s,c) => s + c.percent, 0);
    if (sum === 0){
      // equally distribute
      const equally = Math.floor(100 / copy.length);
      copy.forEach((c,i) => c.percent = equally + (i === 0 ? (100 - equally * copy.length) : 0));
    } else if (sum !== 100) {
      // scale proportionally
      copy.forEach(c => c.percent = Math.round((c.percent / sum) * 100));
      // fix rounding
      let newSum = copy.reduce((s,c) => s + c.percent, 0);
      if (newSum !== 100) {
        copy[0].percent += (100 - newSum);
      }
    }
    return copy;
  }

  function render(){
    // Set income input if missing
    incomeEl.value = income;

    // Render categories
    categoriesList.innerHTML = '';
    categories.forEach(cat => {
      const el = document.createElement('div');
      el.className = 'category';
      el.dataset.id = cat.id;

      // Calculate amount
      const amount = Math.round((cat.percent / 100) * income);

      el.innerHTML = `
        <div class="cat-left">
          <div class="cat-name">
            <input type="text" class="cat-title" value="${escapeHtml(cat.name)}" aria-label="Category name">
          </div>
          <input type="range" class="range" min="0" max="100" value="${cat.percent}">
        </div>
        <div class="cat-controls">
          <div class="percent-input">
            <input type="number" class="percent-num" min="0" max="100" value="${cat.percent}" aria-label="Percent">
            <div class="label">%</div>
          </div>
          <div class="cat-amount" aria-live="polite">${fmt(amount)}</div>
          <div class="cat-actions">
            <button class="btn small edit-amount">Edit ₱</button>
            <button class="btn small remove">Remove</button>
          </div>
        </div>
      `;

      // Attach events
      const range = el.querySelector('.range');
      const percentNum = el.querySelector('.percent-num');
      const titleInput = el.querySelector('.cat-title');
      const editAmountBtn = el.querySelector('.edit-amount');
      const removeBtn = el.querySelector('.remove');
      const amountDisplay = el.querySelector('.cat-amount');

      range.addEventListener('input', (e) => {
        const p = clampPercent(Number(e.target.value));
        updateCategoryPercent(cat.id, p);
      });
      percentNum.addEventListener('input', (e) => {
        const p = clampPercent(Number(e.target.value));
        updateCategoryPercent(cat.id, p);
      });
      titleInput.addEventListener('input', (e) => {
        updateCategoryName(cat.id, e.target.value);
      });

      editAmountBtn.addEventListener('click', () => {
        const currentAmount = Math.round((cat.percent/100)*income);
        const raw = prompt('Enter amount for "' + cat.name + '" (₱)', currentAmount);
        if (raw !== null){
          const v = parseInt(raw.toString().replace(/[^\d-]/g, ''), 10) || 0;
          updateCategoryAmount(cat.id, v);
        }
      });

      removeBtn.addEventListener('click', () => {
        if (confirm('Remove category "' + cat.name + '"?')) {
          categories = categories.filter(c => c.id !== cat.id);
          // normalize to 100 by scaling remaining categories
          categories = applySuggested(categories.map(c => ({ name: c.name, percent: c.percent, id: c.id })));
          saveState();
          render();
        }
      });

      categoriesList.appendChild(el);
    });

    updateTotalsAndDisplay();
  }

  function updateCategoryName(id, newName){
    const c = categories.find(x => x.id === id);
    if (!c) return;
    c.name = newName.trim() || 'Untitled';
    saveState();
  }

  function updateCategoryPercent(id, percent){
    percent = clampPercent(percent);
    const c = categories.find(x => x.id === id);
    if (!c) return;
    // Set this category's percent; adjust others proportionally to keep sum 100
    const others = categories.filter(x => x.id !== id);
    const remainingPct = 100 - percent;
    if (others.length === 0){
      c.percent = 100;
    } else {
      const othersSum = others.reduce((s,x) => s + x.percent, 0);
      if (othersSum === 0) {
        // split remaining evenly
        others.forEach((o,i) => o.percent = Math.floor(remainingPct / others.length) + (i === 0 ? (remainingPct - Math.floor(remainingPct / others.length) * others.length) : 0));
      } else {
        others.forEach(o => o.percent = Math.round((o.percent / othersSum) * remainingPct));
        // fix rounding drift
        let newSum = percent + others.reduce((s,x) => s + x.percent, 0);
        if (newSum !== 100) {
          const diff = 100 - newSum;
          // apply diff to first other (or self if none)
          if (others.length) others[0].percent += diff;
          else c.percent += diff;
        }
      }
      c.percent = percent;
    }
    saveState();
    render();
  }

  function updateCategoryAmount(id, amount){
    amount = Math.max(0, Math.round(amount));
    const p = income === 0 ? 0 : Math.round((amount / income) * 100);
    updateCategoryPercent(id, clampPercent(p));
  }

  function updateTotalsAndDisplay(){
    const allocated = categories.reduce((s,c) => s + Math.round((c.percent/100)*income), 0);
    const percentSum = categories.reduce((s,c) => s + c.percent, 0);
    const remaining = Math.round(income - allocated);

    totalAllocatedEl.textContent = fmt(allocated) + ` · ${percentSum}%`;
    remainingEl.textContent = fmt(remaining);

    // Update amounts per category display and percent inputs
    const nodes = Array.from(categoriesList.querySelectorAll('.category'));
    nodes.forEach(node => {
      const id = node.dataset.id;
      const cat = categories.find(c => c.id === id);
      if (!cat) return;
      const amount = Math.round((cat.percent/100) * income);
      const percentInput = node.querySelector('.percent-num');
      const range = node.querySelector('.range');
      const amountDisplay = node.querySelector('.cat-amount');
      const titleInput = node.querySelector('.cat-title');

      if (percentInput && percentInput !== document.activeElement) percentInput.value = cat.percent;
      if (range && range !== document.activeElement) range.value = cat.percent;
      if (amountDisplay) amountDisplay.textContent = fmt(amount);
      if (titleInput && titleInput !== document.activeElement) titleInput.value = cat.name;
    });
  }

  function onIncomeChange(e){
    const v = Number(e.target.value || 0);
    income = Math.max(0, Math.round(v));
    saveState();
    render();
  }

  function addCategory(){
    const name = prompt('Name for new category', 'New Category');
    if (!name) return;
    categories.push({ id: id(), name: name.trim(), percent: 0 });
    // redistribute percentages evenly
    categories = applySuggested(categories.map(c => ({ id: c.id, name: c.name, percent: c.percent })));
    saveState();
    render();
  }

  function exportCsv(){
    const header = ['Category','Percent','Amount'];
    const rows = categories.map(c => {
      const amt = Math.round((c.percent/100)*income);
      return [c.name, c.percent + '%', amt];
    });
    const csv = [header, ...rows].map(r => r.map(col => `"${String(col).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'philip-budget.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flash('CSV exported');
  }

  function copySummary(){
    let txt = `PHILIP BUDGET BUILDER — Monthly Income ${fmt(income)}\n\n`;
    categories.forEach(c => {
      const amt = Math.round((c.percent/100)*income);
      txt += `${c.name}: ${c.percent}% — ${fmt(amt)}\n`;
    });
    const allocated = categories.reduce((s,c) => s + Math.round((c.percent/100)*income), 0);
    txt += `\nAllocated: ${fmt(allocated)}   Remaining: ${fmt(income - allocated)}\n`;
    navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt).then(()=>flash('Summary copied')) : (prompt('Copy summary (Ctrl+C):', txt));
  }

  function flash(msg){
    const el = document.createElement('div');
    el.textContent = msg;
    el.style.position = 'fixed';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.bottom = '24px';
    el.style.background = 'rgba(17,17,17,0.9)';
    el.style.color = 'white';
    el.style.padding = '8px 12px';
    el.style.borderRadius = '8px';
    el.style.zIndex = 9999;
    document.body.appendChild(el);
    setTimeout(()=> el.style.opacity = '0.01', 1400);
    setTimeout(()=> el.remove(), 1800);
  }

  function escapeHtml(str){
    return String(str).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  }

})();