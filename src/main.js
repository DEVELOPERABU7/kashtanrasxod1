import './style.css';

const STORE = 'kashtan_rasxod_final_v2';
const SETTINGS = 'kashtan_settings_v2';
const todayISO = () => new Date().toISOString().slice(0,10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,8);
const uzDate = (date = new Date()) => date.toLocaleDateString('uz-UZ',{weekday:'long',day:'numeric',month:'long'});
const format = (n, currency='UZS') => {
  const num = Number(n || 0);
  if(currency === 'USD') return '$' + num.toLocaleString('en-US',{maximumFractionDigits:2});
  return Math.round(num).toLocaleString('ru-RU').replaceAll(',', ' ');
};
const parseNumber = (v) => Number(String(v||'').replace(/[^0-9.]/g,'')) || 0;
const icon = (name) => ({
  down:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 4v14m0 0 6-6m-6 6-6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 20V6m0 0 6 6m-6-6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none"><path d="M5 7h12a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7.5A3.5 3.5 0 0 1 5.5 4H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M16 13h5m-3 0h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 10.8 12 3l9 7.8v8.4a1.8 1.8 0 0 1-1.8 1.8h-4.1v-6.2H8.9V21H4.8A1.8 1.8 0 0 1 3 19.2v-8.4z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none"><path d="M5 20V10m7 10V4m7 16v-7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  user:'<svg viewBox="0 0 24 24" fill="none"><path d="M20 21a8 8 0 0 0-16 0" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" stroke-width="2"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none"><path d="m21 21-4.2-4.2M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  export:'<svg viewBox="0 0 24 24" fill="none"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
}[name]||'');

let records = JSON.parse(localStorage.getItem(STORE) || '[]');
let settings = JSON.parse(localStorage.getItem(SETTINGS) || '{"viewCurrency":"UZS","rate":12600}');
let page = 'home';
let formType = 'out';
let editingId = null;

function save(){ localStorage.setItem(STORE, JSON.stringify(records)); localStorage.setItem(SETTINGS, JSON.stringify(settings)); }
function toast(t){ const el=document.querySelector('.toast'); el.textContent=t; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),1700); }
function toUZS(r){ return r.currency === 'USD' ? Number(r.amount) * Number(r.rate || settings.rate) : Number(r.amount); }
function viewAmount(uzs){ return settings.viewCurrency === 'USD' ? uzs / Number(settings.rate || 1) : uzs; }
function filtered(date=todayISO()){ return records.filter(r=>r.date===date); }
function sum(type, arr=records){ return arr.filter(r=>r.type===type).reduce((a,r)=>a+toUZS(r),0); }
function sums(arr=records){ const kirim=sum('in',arr), rasxod=sum('out',arr); return {kirim, rasxod, qoldiq:kirim-rasxod}; }
function catName(c){ return ({worker:'Ishchi',material:'Material',transport:'Transport',office:'Ofis',other:'Boshqa',income:'Kirim'})[c] || c; }
function subName(c){ return ({worker:'Ish haqi',material:'Qurilish materiallari',transport:'Yo‘l / yoqilg‘i',office:'Ofis xarajati',other:'Mayda xarajatlar',income:'Kirim'})[c] || ''; }
function moneyLine(uzs){ const c=settings.viewCurrency; return format(viewAmount(uzs), c) + (c==='UZS' ? ' so‘m' : ''); }

function appShell(){
  document.querySelector('#app').innerHTML = `
  <main class="app">
    <header class="top">
      <div class="brand"><img src="/kashtan-logo.png" alt="Kashtan"><div><div class="brand-title">kashtan</div><div class="brand-sub">high gloss panel</div></div></div>
      <button class="round-btn" id="settingsBtn" aria-label="Sozlama">${icon('user')}</button>
    </header>
    <div class="content" id="content"></div>
    <nav class="tabbar">
      <button class="tab" data-page="home">${icon('home')}<span>Bosh sahifa</span></button>
      <button class="tab" data-page="add">${icon('plus')}<span>Qo‘shish</span></button>
      <button class="tab" data-page="report">${icon('chart')}<span>Hisobot</span></button>
      <button class="tab" data-page="history">${icon('clock')}<span>Tarix</span></button>
    </nav>
    <div class="toast"></div>
    <div class="modal" id="modal"><div class="sheet"><div class="sheet-head"><h3 id="modalTitle">Qo‘shish</h3><button class="close" id="closeModal">×</button></div><div id="modalBody"></div></div></div>
  </main>`;
  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{ page=b.dataset.page; render(); });
  document.querySelector('#settingsBtn').onclick=()=>openSettings();
  document.querySelector('#closeModal').onclick=closeModal;
  document.querySelector('#modal').onclick=(e)=>{ if(e.target.id==='modal') closeModal(); };
}

function render(){
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active', b.dataset.page===page));
  if(page==='home') home();
  if(page==='add') addPage();
  if(page==='report') reportPage();
  if(page==='history') historyPage();
}

function home(){
  const today = filtered();
  const sToday = sums(today), all = sums(records);
  const latest = [...records].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,5);
  document.querySelector('#content').innerHTML = `
  <section class="hero">
    <div><h1>Kunlik Rasxod</h1><div class="date">${uzDate()}</div></div>
    <div class="seg"><button class="${settings.viewCurrency==='UZS'?'active':''}" data-c="UZS">So‘m</button><button class="${settings.viewCurrency==='USD'?'active':''}" data-c="USD">$</button></div>
  </section>
  <section class="grid">
    <div class="card stat in"><div class="ico">${icon('down')}</div><div class="label">Bugungi kirim</div><div class="money">${format(viewAmount(sToday.kirim),settings.viewCurrency)}<small>${settings.viewCurrency==='UZS'?'so‘m':''}</small></div></div>
    <div class="card stat out"><div class="ico">${icon('up')}</div><div class="label">Bugungi rasxod</div><div class="money">${format(viewAmount(sToday.rasxod),settings.viewCurrency)}<small>${settings.viewCurrency==='UZS'?'so‘m':''}</small></div></div>
  </section>
  <section class="card wide gold"><div class="ico">${icon('wallet')}</div><div><div class="label">Umumiy qoldiq</div><div class="money">${format(viewAmount(all.qoldiq),settings.viewCurrency)}<small>${settings.viewCurrency==='UZS'?'so‘m':''}</small></div></div></section>
  <div class="actions"><button class="main-btn" id="quickAdd"><span>+</span>Kirim / Rasxod qo‘shish</button><button class="small-btn" id="quickExport" title="Excel">${icon('export')}</button></div>
  <div class="section"><h2>So‘nggi yozuvlar</h2><button class="link" id="allHistory">Barchasini ko‘rish ›</button></div>
  <div class="list">${latest.length?latest.map(itemHTML).join(''):'<div class="empty">Hali yozuv yo‘q. Birinchi kirim yoki rasxodni qo‘shing.</div>'}</div>`;
  document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{ settings.viewCurrency=b.dataset.c; save(); render(); });
  document.querySelector('#quickAdd').onclick=()=>{ page='add'; render(); };
  document.querySelector('#quickExport').onclick=exportCSV;
  document.querySelector('#allHistory').onclick=()=>{ page='history'; render(); };
  bindItems();
}
function itemHTML(r){
  const uzs=toUZS(r), sign=r.type==='in'?'+':'-';
  return `<div class="item ${r.type}" data-id="${r.id}"><div class="item-ico">${icon(r.type==='in'?'down':'up')}</div><div><div class="item-title">${catName(r.category)}</div><div class="item-sub">${r.note || subName(r.category)}</div></div><div class="right"><div class="pill">${r.type==='in'?'KIRIM':'RASXOD'}</div><div class="item-amount">${sign}${moneyLine(Math.abs(uzs))}</div><div class="time">${r.date} · ${r.time}</div></div></div>`;
}
function bindItems(){ document.querySelectorAll('.item').forEach(el=>el.onclick=()=>openEdit(el.dataset.id)); }

function addPage(){
  document.querySelector('#content').innerHTML = `
    <section class="hero"><div><h1>Qo‘shish</h1><div class="date">Kirim yoki rasxod kiriting</div></div></section>
    <section class="card form-card">${formHTML()}</section>`;
  bindForm();
}
function formHTML(r=null){
  const now = new Date(); const val = r || {type:formType,date:todayISO(),time:now.toTimeString().slice(0,5),currency:settings.viewCurrency,rate:settings.rate,category:'worker',amount:'',note:''};
  formType = val.type || formType;
  return `<div class="type-row"><button class="type-btn in ${formType==='in'?'active':''}" data-type="in">Kirim</button><button class="type-btn out ${formType==='out'?'active':''}" data-type="out">Rasxod</button></div>
    <div class="filters"><label class="field"><span>Sana</span><input class="input" id="fDate" type="date" value="${val.date}"></label><label class="field"><span>Vaqt</span><input class="input" id="fTime" type="time" value="${val.time}"></label></div>
    <div class="filters"><label class="field"><span>Valyuta</span><select class="select" id="fCurrency"><option value="UZS" ${val.currency==='UZS'?'selected':''}>So‘m</option><option value="USD" ${val.currency==='USD'?'selected':''}>Dollar $</option></select></label><label class="field"><span>Dollar kursi</span><input class="input" id="fRate" inputmode="decimal" value="${val.rate || settings.rate}"></label></div>
    <label class="field"><span>Bo‘lim</span><select class="select" id="fCat"><option value="worker" ${val.category==='worker'?'selected':''}>Ishchi</option><option value="material" ${val.category==='material'?'selected':''}>Material</option><option value="transport" ${val.category==='transport'?'selected':''}>Transport</option><option value="office" ${val.category==='office'?'selected':''}>Ofis</option><option value="other" ${val.category==='other'?'selected':''}>Boshqa</option><option value="income" ${val.category==='income'?'selected':''}>Kirim</option></select></label>
    <label class="field"><span>Summa</span><input class="input" id="fAmount" inputmode="decimal" placeholder="Masalan: 150000" value="${val.amount || ''}"></label>
    <label class="field"><span>Izoh</span><textarea class="textarea" id="fNote" placeholder="Kimga yoki nimaga ketdi?">${val.note || ''}</textarea></label>
    <button class="submit" id="saveRecord">Saqlash</button>`;
}
function bindForm(){
  document.querySelectorAll('.type-btn').forEach(b=>b.onclick=()=>{ formType=b.dataset.type; addPage(); });
  document.querySelector('#saveRecord').onclick=saveRecord;
}
function getForm(){
  const amount=parseNumber(document.querySelector('#fAmount').value); if(!amount){toast('Summa kiriting'); return null;}
  const rate=parseNumber(document.querySelector('#fRate').value) || settings.rate;
  settings.rate=rate;
  return {id:editingId || uid(), type:formType, date:document.querySelector('#fDate').value || todayISO(), time:document.querySelector('#fTime').value || '00:00', currency:document.querySelector('#fCurrency').value, rate, category:document.querySelector('#fCat').value, amount, note:document.querySelector('#fNote').value.trim(), createdAt:new Date().toISOString()};
}
function saveRecord(){
  const r=getForm(); if(!r) return;
  if(editingId){ records=records.map(x=>x.id===editingId?r:x); editingId=null; closeModal(); toast('Yozuv yangilandi'); }
  else { records.push(r); toast('Saqlandi'); page='home'; }
  save(); render();
}

function historyPage(){
  const month = document.querySelector('#hMonth')?.value || new Date().toISOString().slice(0,7);
  const q = (document.querySelector('#hSearch')?.value || '').toLowerCase();
  let list = records.filter(r=>r.date.startsWith(month));
  if(q) list=list.filter(r=>(catName(r.category)+' '+r.note+' '+r.amount).toLowerCase().includes(q));
  list.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
  document.querySelector('#content').innerHTML = `
  <section class="hero"><div><h1>Tarix</h1><div class="date">Barcha yozuvlar</div></div><button class="round-btn" id="exportBtn">${icon('export')}</button></section>
  <div class="filters"><label class="field"><span>Oy</span><input class="input" type="month" id="hMonth" value="${month}"></label><label class="field"><span>Qidiruv</span><input class="input" id="hSearch" placeholder="Ishchi, material..." value="${q}"></label></div>
  <div class="list">${list.length?list.map(itemHTML).join(''):'<div class="empty">Bu oyda yozuv yo‘q</div>'}</div>`;
  document.querySelector('#hMonth').onchange=historyPage;
  document.querySelector('#hSearch').oninput=historyPage;
  document.querySelector('#exportBtn').onclick=exportCSV;
  bindItems();
}
function reportPage(){
  const month = document.querySelector('#rMonth')?.value || new Date().toISOString().slice(0,7);
  const list = records.filter(r=>r.date.startsWith(month));
  const s=sums(list);
  const cats=['worker','material','transport','office','other','income'];
  const byCat=cats.map(c=>({c, val:list.filter(r=>r.category===c && r.type==='out').reduce((a,r)=>a+toUZS(r),0)})).filter(x=>x.val>0).sort((a,b)=>b.val-a.val);
  const max=Math.max(...byCat.map(x=>x.val),1);
  document.querySelector('#content').innerHTML = `
  <section class="hero"><div><h1>Hisobot</h1><div class="date">Oylik kirim va rasxod</div></div></section>
  <label class="field" style="margin-bottom:14px"><span>Oy tanlash</span><input class="input" type="month" id="rMonth" value="${month}"></label>
  <div class="report-grid"><div class="card mini"><span>Kirim</span><b style="color:var(--green)">${moneyLine(s.kirim)}</b></div><div class="card mini"><span>Rasxod</span><b style="color:var(--red)">${moneyLine(s.rasxod)}</b></div></div>
  <div class="card mini" style="margin-bottom:12px"><span>Qoldiq</span><b>${moneyLine(s.qoldiq)}</b></div>
  <div class="section"><h2>Rasxod bo‘limlari</h2></div>
  <div class="card bars">${byCat.length?byCat.map(x=>`<div class="bar-row"><b>${catName(x.c)}</b><div class="track"><div class="fill" style="width:${Math.max(3,x.val/max*100)}%"></div></div><span>${moneyLine(x.val)}</span></div>`).join(''):'<div class="empty">Bu oyda rasxod yo‘q</div>'}</div>`;
  document.querySelector('#rMonth').onchange=reportPage;
}
function openEdit(id){
  const r=records.find(x=>x.id===id); if(!r) return;
  editingId=id; formType=r.type; openModal('Yozuvni tahrirlash', `<section class="form-card">${formHTML(r)}<div class="row-actions"><button class="submit muted-btn" id="dupBtn">Nusxa olish</button><button class="submit danger" id="delBtn">O‘chirish</button></div></section>`);
  bindForm();
  document.querySelector('#delBtn').onclick=()=>{ records=records.filter(x=>x.id!==id); editingId=null; save(); closeModal(); render(); toast('O‘chirildi'); };
  document.querySelector('#dupBtn').onclick=()=>{ const n={...r,id:uid(),date:todayISO(),time:new Date().toTimeString().slice(0,5)}; records.push(n); save(); closeModal(); render(); toast('Nusxa qo‘shildi'); };
}
function openModal(title, html){ document.querySelector('#modalTitle').textContent=title; document.querySelector('#modalBody').innerHTML=html; document.querySelector('#modal').classList.add('show'); }
function closeModal(){ document.querySelector('#modal').classList.remove('show'); editingId=null; }
function openSettings(){
  openModal('Sozlama', `<div class="form-card">
    <label class="field"><span>Dollar kursi</span><input class="input" id="setRate" inputmode="decimal" value="${settings.rate}"></label>
    <button class="submit" id="saveSet">Saqlash</button>
    <button class="submit muted-btn" id="backupBtn">JSON backup olish</button>
    <label class="submit muted-btn" style="display:grid;place-items:center">Backup import qilish<input id="importFile" type="file" accept="application/json" class="hidden"></label>
    <button class="submit danger" id="clearBtn">Hamma yozuvni tozalash</button>
  </div>`);
  document.querySelector('#saveSet').onclick=()=>{settings.rate=parseNumber(document.querySelector('#setRate').value)||settings.rate; save(); closeModal(); render(); toast('Sozlandi');};
  document.querySelector('#backupBtn').onclick=backupJSON;
  document.querySelector('#importFile').onchange=importJSON;
  document.querySelector('#clearBtn').onclick=()=>{ if(confirm('Hamma yozuv o‘chsinmi?')){records=[];save();closeModal();render();toast('Tozalandi');} };
}
function exportCSV(){
  const rows=[['Sana','Vaqt','Tur','Bo‘lim','Summa','Valyuta','Kurs','So‘mda','Izoh']];
  records.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).forEach(r=>rows.push([r.date,r.time,r.type==='in'?'Kirim':'Rasxod',catName(r.category),r.amount,r.currency,r.rate,toUZS(r),r.note||'']));
  const csv='\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\n');
  download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'kashtan-rasxod-excel.csv');
  toast('Excel fayl yuklandi');
}
function backupJSON(){ download(new Blob([JSON.stringify({records,settings},null,2)],{type:'application/json'}),'kashtan-backup.json'); }
function importJSON(e){
  const file=e.target.files[0]; if(!file) return;
  const fr=new FileReader(); fr.onload=()=>{ try{ const d=JSON.parse(fr.result); records=Array.isArray(d)?d:(d.records||[]); settings={...settings,...(d.settings||{})}; save(); closeModal(); render(); toast('Backup yuklandi'); } catch { toast('Backup xato'); } }; fr.readAsText(file);
}
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); URL.revokeObjectURL(a.href); }

appShell();
render();
if('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
