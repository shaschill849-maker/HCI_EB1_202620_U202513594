(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => 'S/ ' + n.toLocaleString('es-PE');

/* ---------- Datos ---------- */
const PRODUCTS = [
 {id:1,name:'Laptop Ultrabook Pro 14"',img:'assets/fotoLaptop.png',alt:'Laptop ultrabook plateada abierta sobre un escritorio',cat:'Computación',price:3299,ship:0,days:3,war:24,ret:'30 días sin costo',rating:4.9,ver:true,hoy:false},
 {id:2,name:'Audífonos con cancelación de ruido',img:'assets/audifonosInalambricos.jpg',alt:'Audífonos inalámbricos negros con almohadillas acolchadas',cat:'Audio',price:459,ship:15,days:0,war:12,ret:'15 días con empaque original',rating:4.7,ver:true,hoy:true},
 {id:3,name:'Monitor curvo 4K 32"',img:'assets/monitorCurvo.jpg',alt:'Monitor curvo de 32 pulgadas mostrando un escritorio de trabajo',cat:'Monitores',price:1899,ship:49,days:4,war:36,ret:'10 días, producto sin uso',rating:4.8,ver:false,hoy:false}
];
const total = p => p.price + p.ship;
const state = {cmp:[], sel:PRODUCTS[0], prio:'price', hideRec:false, step:1, paying:false};

/* ---------- Navegación ---------- */
function show(v){
 ['v1','v2','v3'].forEach(id => $('#'+id).classList.toggle('hide', id !== v));
 $$('nav button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === v));
 window.scrollTo(0,0);
}
$$('nav button').forEach(b => b.addEventListener('click', () => show(b.dataset.v)));
$('#lite').addEventListener('change', e => document.body.classList.toggle('light', e.target.checked));

/* ---------- Vista 1 ---------- */
const priceBlock = p => `<div class="price"><span>Precio base</span><span>${money(p.price)}</span><span>Envío</span><span>${p.ship ? money(p.ship) : 'Gratis'}</span><span class="tot">Costo total final</span><span class="tot">${money(total(p))}</span></div>`;
function card(p, rec){
 return `<article class="card">
  <img src="${p.img}" alt="${esc(p.alt)}" loading="lazy">
  <div>${p.ver ? '<span class="badge ok">Vendedor Verificado</span>' : ''}<span class="badge">Promoción Real Verificada</span></div>
  <h3>${esc(p.name)}</h3>
  ${rec ? `<div class="why">¿Por qué se recomienda?: ${rec}</div>` : ''}
  ${priceBlock(p)}
  <p>Garantía: ${p.war} meses<br>Devolución: ${esc(p.ret)}<br>Entrega: ${p.days === 0 ? 'hoy' : p.days + ' días'} · ${p.rating}★ verificadas</p>
  <div class="row"><button class="btn" data-cmp="${p.id}">Comparar</button><button class="btn cta" data-buy="${p.id}">Comprar rápido</button></div>
 </article>`;
}
function filtered(){
 const q = $('#q').value.trim().toLowerCase(), c = $('#cat').value;
 return PRODUCTS.filter(p => (!q || p.name.toLowerCase().includes(q)) && (!c || p.cat === c) && (!$('#fHoy').checked || p.hoy) && (!$('#fVer').checked || p.ver));
}
function renderCatalog(){
 const list = filtered();
 $('#catalog').innerHTML = list.length ? list.map(p => card(p)).join('') : '<p>No hay productos con esos filtros. Prueba quitando alguno.</p>';
}
const REASON = {price:'Mejor costo total con envío', speed:'Entrega más rápida', warranty:'Mayor garantía incluida'};
function renderRec(){
 $('#recBox').classList.toggle('hide', state.hideRec);
 $('#btnShow').classList.toggle('hide', !state.hideRec);
 if (state.hideRec) return;
 const key = {price:p => total(p), speed:p => p.days, warranty:p => -p.war}[state.prio];
 const top = [...PRODUCTS].sort((a,b) => key(a) - key(b)).slice(0,2);
 $('#recList').innerHTML = top.map(p => card(p, `${REASON[state.prio]} + ${p.rating}★ verificadas`)).join('');
}
function renderCmp(){
 const t = $('#cmp'), l = state.cmp;
 $('#cmpEmpty').classList.toggle('hide', l.length > 0);
 t.classList.toggle('hide', !l.length);
 if (!l.length) return;
 const row = (lbl, f) => `<tr><th scope="row">${lbl}</th>${l.map(p => `<td>${f(p)}</td>`).join('')}</tr>`;
 t.innerHTML = `<tr><th></th>${l.map(p => `<th scope="col">${esc(p.name)}<br><button class="btn" data-cmp="${p.id}">Quitar</button></th>`).join('')}</tr>`
  + row('Precio base', p => money(p.price)) + row('Envío', p => p.ship ? money(p.ship) : 'Gratis')
  + row('Costo total final', p => '<strong>' + money(total(p)) + '</strong>') + row('Garantía', p => p.war + ' meses')
  + row('Devolución', p => esc(p.ret)) + row('Entrega', p => p.days ? p.days + ' días' : 'Hoy') + row('Calificación', p => p.rating + '★');
}
document.addEventListener('click', e => {
 const c = e.target.closest('[data-cmp]'), b = e.target.closest('[data-buy]');
 if (c){
  const p = PRODUCTS.find(x => x.id == c.dataset.cmp), i = state.cmp.indexOf(p);
  i >= 0 ? state.cmp.splice(i,1) : state.cmp.push(p);
  renderCmp();
 }
 if (b){ state.sel = PRODUCTS.find(x => x.id == b.dataset.buy); resetWizard(); show('v2'); }
});
['q','cat','fHoy','fVer'].forEach(id => $('#'+id).addEventListener('input', renderCatalog));
$('#btnCrit').addEventListener('click', () => $('#crit').classList.toggle('hide'));
$('#prio').addEventListener('change', e => { state.prio = e.target.value; renderRec(); });
$('#btnHide').addEventListener('click', () => { state.hideRec = true; renderRec(); });
$('#btnShow').addEventListener('click', () => { state.hideRec = false; renderRec(); });

/* ---------- Vista 2 ---------- */
function renderProd(){
 const p = state.sel;
 $('#prodBox').innerHTML = `<img src="${p.img}" alt="${esc(p.alt)}" style="width:120px;height:120px"><div><strong>${esc(p.name)}</strong><br>Total final: ${money(total(p))}</div>`;
 $('#sum').innerHTML = `<span>${esc(p.name)}</span><span>${money(p.price)}</span><span>Envío</span><span>${p.ship ? money(p.ship) : 'Gratis'}</span><span class="tot">Total a pagar</span><span class="tot">${money(total(p))}</span>`;
}
function goStep(n){
 state.step = n;
 ['s1','s2','s3'].forEach((id,i) => $('#'+id).classList.toggle('hide', i+1 !== n));
 $('#stepLbl').textContent = `Paso ${n} de 3`;
 $('#pfill').style.width = (n*33.4) + '%';
 $('#pbar').setAttribute('aria-valuenow', n);
 $('#back').classList.toggle('hide', n === 1);
 $('#next').classList.toggle('hide', n === 3);
 if (n === 3) $('#final').innerHTML = `${esc(state.sel.name)}<br>Entrega en: <strong>${esc($('#addr').value || 'Dirección sin completar')}</strong><br>Pago: <strong>${esc($('input[name=pay]:checked').value)}</strong> · Total: <strong>${money(total(state.sel))}</strong>`;
}
function resetWizard(){
 state.paying = false;
 $('#wizard').classList.remove('hide'); $('#ok').classList.add('hide');
 const b = $('#pay'); b.disabled = false; b.textContent = 'Confirmar y Pagar';
 renderProd(); goStep(1);
}
$('#next').addEventListener('click', () => {
 if (state.step === 1 && !$('#addr').value.trim()){ $('#addr').focus(); $('#addr').placeholder = 'Escribe tu dirección para continuar'; return; }
 goStep(state.step + 1);
});
$('#back').addEventListener('click', () => goStep(state.step - 1));
$('#voice').addEventListener('click', () => {
 $('#addr').value = 'Av. Larco 1234, Miraflores, Lima';
 const m = $('#voiceMsg'); m.classList.remove('hide');
 m.textContent = 'Escuché: "Entregar en Av. Larco 1234, Miraflores". Es un ejemplo: puedes corregirlo en el Paso 1.';
 goStep(1);
});
$('#pay').addEventListener('click', e => {
 if (state.paying) return;
 state.paying = true; e.target.disabled = true; e.target.textContent = 'Procesando pago seguro...';
 setTimeout(() => {
  const d = new Date(); d.setDate(d.getDate() + Math.max(state.sel.days, 1));
  $('#code').textContent = 'MC-' + Math.floor(100000 + Math.random()*900000);
  $('#eta').textContent = d.toLocaleDateString('es-PE', {weekday:'long', day:'numeric', month:'long'});
  $('#wizard').classList.add('hide'); $('#ok').classList.remove('hide');
  $('#retBox').classList.add('hide'); $('#retDone').classList.add('hide');
  window.scrollTo(0,0);
 }, 1500);
});
$('#btnRet').addEventListener('click', () => $('#retBox').classList.toggle('hide'));
$('#sendRet').addEventListener('click', () => {
 const r = $('#retDone'); r.classList.remove('hide');
 r.textContent = `Solicitud enviada (${$('input[name=why]:checked').value}). Te escribiremos en 24 horas con los pasos del reembolso.`;
 $('#retBox').classList.add('hide');
});

/* ---------- Vista 3 ---------- */
$$('.ob').forEach(c => c.addEventListener('change', () => $('#obCount').textContent = $$('.ob:checked').length));
const IA = [
 [/caf[eé]|t[eé]|cacao/i, 'Alimentos y bebidas', 'Producto artesanal de origen peruano, empacado al momento del pedido. Indica peso, origen y fecha de tostado.'],
 [/polo|camisa|zapat|ropa/i, 'Moda', 'Prenda cómoda y resistente. Indica tallas disponibles, material y cuidados de lavado.'],
 [/audif|cable|cargador|laptop|mouse/i, 'Tecnología', 'Accesorio compatible con los dispositivos más usados. Indica modelo, garantía e incluye en la caja.']
];
$('#aiBtn').addEventListener('click', () => {
 const n = $('#pName').value.trim();
 if (!n){ $('#pName').focus(); return; }
 const m = IA.find(x => x[0].test(n)) || [0, 'General', `${n}: describe materiales, medidas y para quién es ideal.`];
 $('#pCat').value = m[1]; $('#pDesc').value = m[2];
 $('#draft').classList.remove('hide'); $('#pubMsg').classList.add('hide');
});
const orders = [
 {id:'P-2041', who:'Rosa M.', item:'Café orgánico 500 g', urgent:true, sent:false},
 {id:'P-2042', who:'Luis T.', item:'Café orgánico 250 g', urgent:false, sent:false}
];
let stock = [{name:'Café orgánico 500 g', img:'assets/download.jpg', alt:'Bolsa de café orgánico de un emprendedor local', n:2},{name:'Café orgánico 250 g', img:'assets/download.jpg', alt:'Bolsa pequeña de café orgánico', n:8}];
function renderOrders(){
 $('#orders').innerHTML = orders.map((o,i) => `<div class="item"><div><strong>${o.id}</strong> · ${esc(o.who)}<br>${esc(o.item)}<br>${o.sent ? '<span class="badge ok">Despachado</span>' : o.urgent ? '<span class="badge alert">Urgente: Despachar hoy</span>' : '<span class="badge">Pendiente</span>'}</div>${o.sent ? '' : `<button class="btn cta" data-ship="${i}">Marcar como despachado</button>`}</div>`).join('');
}
function renderStock(){
 $('#stock').innerHTML = stock.map((s,i) => `<div class="item ${s.n < 3 ? 'low' : ''}"><div class="row"><img src="${s.img}" alt="${esc(s.alt)}" style="width:56px;height:56px"><div><strong>${esc(s.name)}</strong>${s.n < 3 ? '<br><span class="badge alert">Stock bajo: quedan menos de 3</span>' : ''}</div></div><div class="qty"><button class="btn" data-st="${i}" data-d="-1" aria-label="Quitar una unidad">−</button><span aria-live="polite">${s.n}</span><button class="btn" data-st="${i}" data-d="1" aria-label="Agregar una unidad">+</button></div></div>`).join('');
}
$('#pubBtn').addEventListener('click', () => {
 stock.push({name:$('#pName').value.trim(), img:'cafeOrganicoEmprendedor.png', alt:'Foto del producto publicado: ' + $('#pName').value.trim(), n:5});
 renderStock();
 const m = $('#pubMsg'); m.classList.remove('hide'); m.textContent = 'Publicado: ' + $('#pName').value.trim();
 $('#draft').classList.add('hide'); $('#pName').value = '';
});
document.addEventListener('click', e => {
 const s = e.target.closest('[data-ship]'), t = e.target.closest('[data-st]');
 if (s){ orders[s.dataset.ship].sent = true; renderOrders(); }
 if (t){ const it = stock[t.dataset.st]; it.n = Math.max(0, it.n + Number(t.dataset.d)); renderStock(); }
});

/* ---------- Init ---------- */
renderCatalog(); renderRec(); renderCmp(); renderProd(); goStep(1); renderOrders(); renderStock();
})();