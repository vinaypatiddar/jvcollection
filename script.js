// ═══════════════════════════════════════════════════
//  RIYA'S BOUTIQUE v4 — script.js
//  Buyer Auth | Order Tracking | Admin Orders
// ═══════════════════════════════════════════════════

// ─── STATE ───────────────────────────────────────
let cart       = JSON.parse(ls('rb_cart')       || '[]');
let products   = JSON.parse(ls('rb_products')   || 'null') || defaultProducts();
let settings   = JSON.parse(ls('rb_settings')   || '{}');
let categories = JSON.parse(ls('rb_categories') || 'null') || defaultCategories();
let orders     = JSON.parse(ls('rb_orders')     || '[]');
let buyers     = JSON.parse(ls('rb_buyers')     || '[]');
let theme      = JSON.parse(ls('rb_theme')      || 'null') || defaultTheme();
let currentUser = JSON.parse(sessionStorage.getItem('rb_user') || 'null');

let currentModal=null, selectedSize='', modalQty=1;
let pendingImage=null, editingId=null, currentPayMethod='upi', currentFilter='all';
let adminOrderFilter='all';

function ls(k,v){ if(v!==undefined){localStorage.setItem(k,v);return v;} return localStorage.getItem(k); }

// ─── DEFAULTS ────────────────────────────────────
function defaultProducts(){
  return [
    {id:1,name:'Floral Anarkali Kurti',category:'kurta',price:849,original:1299,desc:'Beautiful floral print, pure cotton. Casual & festive wear. Machine wash.',sizes:['S','M','L','XL'],badge:'new',emoji:'👗',image:'',stock:15},
    {id:2,name:'Banarasi Silk Saree',category:'saree',price:2499,original:3500,desc:'Pure Banarasi silk, gold zari work. Includes blouse piece. Wedding wear.',sizes:['Free Size'],badge:'hot',emoji:'🥻',image:'',stock:5},
    {id:3,name:'Designer Lehenga Choli',category:'lehenga',price:3999,original:6000,desc:'Heavy embroidery net fabric. Includes choli & dupatta. Wedding functions.',sizes:['S','M','L','XL'],badge:'',emoji:'💃',image:'',stock:8},
    {id:4,name:'Cotton Palazzo Set',category:'western',price:699,original:999,desc:'Comfortable palazzo + matching top. Everyday casual. Machine washable.',sizes:['S','M','L','XL','XXL'],badge:'sale',emoji:'👚',image:'',stock:20},
    {id:5,name:'Embroidered Patiala Suit',category:'suit',price:1299,original:1800,desc:'Punjabi Patiala salwar with embroidered kameez & dupatta.',sizes:['S','M','L','XL'],badge:'new',emoji:'🌸',image:'',stock:12},
    {id:6,name:'Georgette Wrap Dress',category:'western',price:1199,original:1699,desc:'Elegant georgette wrap dress. Perfect for parties & outings.',sizes:['S','M','L'],badge:'',emoji:'🎀',image:'',stock:7},
  ];
}
function defaultCategories(){
  return [
    {id:'all',label:'All Items',icon:'🛍️',value:'all'},
    {id:'new',label:'New Arrivals',icon:'✨',value:'new'},
    {id:'kurta',label:'Kurtas',icon:'👗',value:'kurta'},
    {id:'saree',label:'Sarees',icon:'🥻',value:'saree'},
    {id:'lehenga',label:'Lehengas',icon:'💃',value:'lehenga'},
    {id:'western',label:'Western',icon:'👚',value:'western'},
    {id:'suit',label:'Suits',icon:'🌸',value:'suit'},
    {id:'sale',label:'Sale 🔥',icon:'🏷️',value:'sale'},
  ];
}
function defaultTheme(){
  return {primary:'#c9626a',accent:'#c4972a',dark:'#1a1118',light:'#fdf8f9',font:'cormorant'};
}

// ─── THEME ────────────────────────────────────────
const themePresets=[
  {name:'Rose',primary:'#c9626a',accent:'#c4972a',dark:'#1a1118',light:'#fdf8f9',font:'cormorant'},
  {name:'Emerald',primary:'#2e7d32',accent:'#f9a825',dark:'#1b2e1c',light:'#f5fdf5',font:'cormorant'},
  {name:'Royal Blue',primary:'#1565c0',accent:'#ffa726',dark:'#0d1b2e',light:'#f5f8ff',font:'playfair'},
  {name:'Plum',primary:'#6a1b9a',accent:'#f06292',dark:'#1a0a2e',light:'#fdf5ff',font:'cormorant'},
  {name:'Terracotta',primary:'#bf5700',accent:'#388e3c',dark:'#1c1008',light:'#fdf8f3',font:'merriweather'},
  {name:'Blush Pink',primary:'#e91e8c',accent:'#ffb300',dark:'#2d0a1a',light:'#fff5fa',font:'cormorant'},
  {name:'Midnight',primary:'#e8b86d',accent:'#b0bec5',dark:'#0d0d1a',light:'#f5f5ff',font:'playfair'},
  {name:'Teal',primary:'#00838f',accent:'#ff7043',dark:'#002b2e',light:'#f0fffe',font:'cormorant'},
];
const fontData=[
  {key:'cormorant',display:'Cormorant Garamond',body:'DM Sans',fonts:'Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500'},
  {key:'playfair',display:'Playfair Display',body:'Source Sans 3',fonts:'Playfair+Display:ital,wght@0,400;0,700;1,400&family=Source+Sans+3:wght@300;400;600'},
  {key:'merriweather',display:'Merriweather',body:'Lato',fonts:'Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Lato:wght@300;400;700'},
  {key:'libre',display:'Libre Baskerville',body:'Nunito Sans',fonts:'Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Nunito+Sans:wght@300;400;600'},
];
function applyTheme(t){
  const r=document.documentElement.style;
  r.setProperty('--primary',t.primary);
  r.setProperty('--primary-dark',adjColor(t.primary,-20));
  r.setProperty('--primary-light',hexRgba(t.primary,.12));
  r.setProperty('--accent',t.accent);
  r.setProperty('--dark',t.dark);
  r.setProperty('--dark2',adjColor(t.dark,30));
  r.setProperty('--nav-bg',t.dark);
  r.setProperty('--hero-bg',`linear-gradient(135deg,${t.dark} 0%,${adjColor(t.dark,30)} 60%,${adjColor(t.dark,55)} 100%)`);
  r.setProperty('--light',t.light);
  r.setProperty('--border',hexRgba(t.primary,.25));
  const fd=fontData.find(f=>f.key===t.font)||fontData[0];
  r.setProperty('--font-display',`'${fd.display}',serif`);
  r.setProperty('--font-body',`'${fd.body}',sans-serif`);
  loadFont(fd.fonts);
}
function loadFont(fonts){
  const old=document.querySelector('link[data-cf]');if(old)old.remove();
  const l=document.createElement('link');l.rel='stylesheet';l.setAttribute('data-cf','1');
  l.href=`https://fonts.googleapis.com/css2?family=${fonts}&display=swap`;
  document.head.appendChild(l);
}
function adjColor(hex,amt){
  const n=parseInt(hex.replace('#',''),16);
  const r=Math.min(255,Math.max(0,((n>>16)&255)+amt));
  const g=Math.min(255,Math.max(0,((n>>8)&255)+amt));
  const b=Math.min(255,Math.max(0,(n&255)+amt));
  return '#'+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');
}
function hexRgba(hex,op){
  const n=parseInt(hex.replace('#',''),16);
  return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${op})`;
}
function liveColor(key,val){theme[key]=val;applyTheme(theme);}
function saveTheme(){ls('rb_theme',JSON.stringify(theme));showToast('Theme saved! ✅');renderThemeUI();}

// ─── SETTINGS ────────────────────────────────────
function applySettings(){
  const name=settings.shopName||"Riya's Boutique";
  document.title=settings.seoTitle||name;
  const parts=name.split("'s ");
  const html=parts.length>1?`${parts[0]}'s <span>${parts[1]}</span>`:name;
  ['navBrand','footerBrand'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=html;});
  const wa=settings.whatsapp||'';
  const waUrl=wa?`https://wa.me/${wa}?text=${encodeURIComponent('Hi! I want to order from '+name)}`:'#';
  ['waFloat','waFooter'].forEach(id=>{const el=document.getElementById(id);if(el)el.href=waUrl;});
  const uid=document.getElementById('upiIdDisplay');
  if(uid&&settings.upiId)uid.textContent=settings.upiId;
  const ann=document.getElementById('announceBar');
  if(ann){if(settings.announceText)ann.textContent=settings.announceText;ann.classList.toggle('hidden',settings.togAnnounce===false);}
  const waf=document.getElementById('waFloat');if(waf)waf.classList.toggle('hidden',settings.togWA===false);
  const codToggle=document.getElementById('toggleCod');if(codToggle)codToggle.style.display=settings.togCod===false?'none':'flex';
  const fc=document.getElementById('footerCopy');if(fc)fc.textContent=`© ${new Date().getFullYear()} ${name}. All rights reserved.`;
  if(settings.seoDesc){const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',settings.seoDesc);}
  updateNavUser();
}

// ─── PAGES ───────────────────────────────────────
function showPage(page){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el=document.getElementById(page+'Page');
  if(el)el.classList.add('active');
  window.scrollTo(0,0);
  if(page==='checkout')renderOrderSummary();
  if(page==='account')renderAccountPage();
}
function toggleDrawer(){document.getElementById('navDrawer').classList.toggle('open');}

// ═══════════════════════════════════════════════════
// BUYER AUTH
// ═══════════════════════════════════════════════════
function updateNavUser(){
  const btn=document.getElementById('userNavBtn');
  if(!btn)return;
  if(currentUser){
    btn.innerHTML=`👤 ${currentUser.name.split(' ')[0]}`;
    btn.classList.add('logged-in');
    btn.onclick=()=>showPage('account');
  } else {
    btn.innerHTML=`🔑 Sign In`;
    btn.classList.remove('logged-in');
    btn.onclick=()=>showPage('auth');
  }
}

function showAuthTab(tab){
  document.querySelectorAll('.auth-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.auth-form').forEach(f=>f.style.display='none');
  document.querySelector(`.auth-tab[data-tab="${tab}"]`).classList.add('active');
  document.getElementById('auth'+tab.charAt(0).toUpperCase()+tab.slice(1)).style.display='block';
}

function registerBuyer(){
  const name=document.getElementById('regName').value.trim();
  const email=document.getElementById('regEmail').value.trim().toLowerCase();
  const phone=document.getElementById('regPhone').value.trim();
  const pass=document.getElementById('regPass').value;
  if(!name||!email||!phone||!pass){showToast('Please fill all fields!');return;}
  if(pass.length<6){showToast('Password must be at least 6 characters!');return;}
  if(buyers.find(b=>b.email===email)){showToast('Account already exists with this email!');return;}
  const buyer={id:'B'+Date.now(),name,email,phone,pass:btoa(pass),joined:new Date().toLocaleDateString('en-IN'),orders:[]};
  buyers.push(buyer);
  ls('rb_buyers',JSON.stringify(buyers));
  currentUser={id:buyer.id,name:buyer.name,email:buyer.email,phone:buyer.phone};
  sessionStorage.setItem('rb_user',JSON.stringify(currentUser));
  showToast(`Welcome, ${name}! 🎉`);
  updateNavUser();showPage('shop');
}

function loginBuyer(){
  const email=document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass=document.getElementById('loginPass').value;
  if(!email||!pass){showToast('Enter email and password!');return;}
  const buyer=buyers.find(b=>b.email===email&&b.pass===btoa(pass));
  if(!buyer){showToast('Invalid email or password!');return;}
  currentUser={id:buyer.id,name:buyer.name,email:buyer.email,phone:buyer.phone};
  sessionStorage.setItem('rb_user',JSON.stringify(currentUser));
  showToast(`Welcome back, ${buyer.name}! 👋`);
  updateNavUser();showPage('shop');
}

function logoutBuyer(){
  currentUser=null;
  sessionStorage.removeItem('rb_user');
  showToast('Logged out successfully.');
  updateNavUser();showPage('shop');
}

// ═══════════════════════════════════════════════════
// ACCOUNT PAGE
// ═══════════════════════════════════════════════════
function renderAccountPage(){
  if(!currentUser){showPage('auth');return;}
  const buyer=buyers.find(b=>b.id===currentUser.id);
  const el=document.getElementById('accountAvatar');
  if(el)el.textContent=currentUser.name.charAt(0).toUpperCase();
  const an=document.getElementById('accountName');if(an)an.textContent=currentUser.name;
  const ae=document.getElementById('accountEmail');if(ae)ae.textContent=currentUser.email;
  // prefill profile
  ['profileName','profileEmail','profilePhone'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    if(id==='profileName')el.value=currentUser.name;
    if(id==='profileEmail')el.value=currentUser.email;
    if(id==='profilePhone')el.value=currentUser.phone||'';
  });
  renderMyOrders();
}

function switchAccountTab(tab,btn){
  document.querySelectorAll('.account-tab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('.account-section').forEach(s=>s.classList.remove('active'));
  document.getElementById('acc'+tab.charAt(0).toUpperCase()+tab.slice(1)).classList.add('active');
}

function saveProfile(){
  const name=document.getElementById('profileName').value.trim();
  const phone=document.getElementById('profilePhone').value.trim();
  const newPass=document.getElementById('profileNewPass').value;
  const idx=buyers.findIndex(b=>b.id===currentUser.id);
  if(idx>-1){
    buyers[idx].name=name||buyers[idx].name;
    buyers[idx].phone=phone||buyers[idx].phone;
    if(newPass&&newPass.length>=6)buyers[idx].pass=btoa(newPass);
    ls('rb_buyers',JSON.stringify(buyers));
    currentUser.name=buyers[idx].name;currentUser.phone=buyers[idx].phone;
    sessionStorage.setItem('rb_user',JSON.stringify(currentUser));
    updateNavUser();renderAccountPage();
    showToast('Profile updated! ✅');
  }
}

function renderMyOrders(){
  const myOrders=orders.filter(o=>o.buyerId===currentUser.id);
  const el=document.getElementById('myOrdersList');if(!el)return;
  if(!myOrders.length){el.innerHTML='<p style="color:#bbb;text-align:center;padding:3rem">No orders yet. <a onclick="showPage(\'shop\')" style="color:var(--primary);cursor:pointer">Start shopping!</a></p>';return;}
  el.innerHTML=myOrders.map(o=>orderCardHTML(o,false)).join('');
}

function orderCardHTML(o,isAdmin){
  const statusClass={
    pending:'status-pending',confirmed:'status-confirmed',packed:'status-packed',
    shipped:'status-shipped',delivered:'status-delivered',cancelled:'status-cancelled'
  }[o.status]||'status-pending';
  const statusLabel={
    pending:'⏳ Pending',confirmed:'✅ Confirmed',packed:'📦 Packed',
    shipped:'🚚 Shipped',delivered:'🎉 Delivered',cancelled:'❌ Cancelled'
  }[o.status]||'⏳ Pending';
  const cur=settings.currency||'₹';
  const itemsPreview=(o.items||[]).slice(0,3).map(i=>`<span class="order-item-chip">${i.name} (${i.size})</span>`).join('')+((o.items||[]).length>3?`<span class="order-item-chip">+${o.items.length-3} more</span>`:'');
  return `<div class="order-card">
    <div class="order-card-header">
      <div><div class="order-id">#${o.id}</div><div class="order-date">${o.date}</div></div>
      <span class="order-status-badge ${statusClass}">${statusLabel}</span>
    </div>
    <div class="order-card-body">
      <div class="order-items-preview">${itemsPreview}</div>
      <div class="order-meta-row">
        <div class="order-meta-item"><strong>${o.payment==='upi'?'📱 UPI':'🏠 COD'}</strong>Payment</div>
        <div class="order-meta-item"><strong>${o.city||'—'}</strong>City</div>
        ${isAdmin?`<div class="order-meta-item"><strong>${o.buyerName||'Guest'}</strong>Buyer</div>`:''}
      </div>
      <div class="order-total-row">
        <div><span class="order-total-label">Order Total</span><span class="order-total-val" style="display:block">${cur}${(o.total||0).toLocaleString()}</span></div>
        <button class="view-order-btn" onclick="${isAdmin?`openAdminOrderDetail('${o.id}')`:`openOrderTracking('${o.id}')`}">View Details →</button>
      </div>
    </div>
  </div>`;
}

// ─── ORDER TRACKING MODAL (Buyer) ─────────────────
function openOrderTracking(orderId){
  const o=orders.find(x=>x.id===orderId);if(!o)return;
  const cur=settings.currency||'₹';
  const steps=[
    {key:'pending',   icon:'📋',label:'Order Placed',     sub:'Your order has been received'},
    {key:'confirmed', icon:'✅',label:'Order Confirmed',  sub:'Seller confirmed your order'},
    {key:'packed',    icon:'📦',label:'Order Packed',     sub:'Your items are packed & ready'},
    {key:'shipped',   icon:'🚚',label:'Out for Delivery', sub:'Order is on its way to you'},
    {key:'delivered', icon:'🎉',label:'Delivered',        sub:'Order delivered successfully'},
  ];
  const statusOrder=['pending','confirmed','packed','shipped','delivered'];
  const curIdx=statusOrder.indexOf(o.status);

  const trackHTML=steps.map((s,i)=>{
    const done=i<curIdx; const active=i===curIdx;
    return `<div class="tracking-step">
      <div class="tracking-dot ${done?'done':active?'active':''}">${done?'✓':s.icon}</div>
      <div class="tracking-info" style="padding-top:.15rem">
        <div class="tracking-title" style="${done||active?'color:var(--text)':'color:#bbb'}">${s.label}</div>
        <div class="tracking-sub">${s.sub}</div>
        ${active&&o.statusNote?`<div class="tracking-time">${o.statusNote}</div>`:''}
        ${done&&o.statusHistory&&o.statusHistory[s.key]?`<div class="tracking-time">✓ ${o.statusHistory[s.key]}</div>`:''}
      </div>
    </div>`;
  }).join('');

  const itemRows=(o.items||[]).map(i=>`<tr><td>${i.name}</td><td>${i.size}</td><td>${i.qty}</td><td>${cur}${(i.price*i.qty).toLocaleString()}</td></tr>`).join('');
  document.getElementById('trackingModalBody').innerHTML=`
    <div style="padding:1.5rem 2rem 2rem">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.2rem;flex-wrap:wrap;gap:.5rem">
        <div>
          <div style="font-family:var(--font-display);font-size:1.6rem">Order #${o.id}</div>
          <div style="font-size:.78rem;color:#999">${o.date} · ${o.payment==='upi'?'📱 UPI':'🏠 COD'}</div>
        </div>
        <span class="order-status-badge ${({pending:'status-pending',confirmed:'status-confirmed',packed:'status-packed',shipped:'status-shipped',delivered:'status-delivered',cancelled:'status-cancelled'})[o.status]||'status-pending'}">${o.status||'pending'}</span>
      </div>
      <div style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:.6rem">📍 Delivery Address</div>
      <div style="background:var(--light);border-radius:10px;padding:.8rem 1rem;font-size:.85rem;margin-bottom:1.2rem;line-height:1.7">
        ${o.buyerName||'—'}<br>${o.address||'—'}, ${o.city||'—'}, ${o.state||'—'} – ${o.pin||'—'}<br>📞 ${o.mobile||'—'}
      </div>
      <div style="font-family:var(--font-display);font-size:1.1rem;margin-bottom:.6rem">📦 Order Tracking</div>
      <div class="tracking-timeline">${trackHTML}</div>
      ${o.status!=='cancelled'?`<div style="font-family:var(--font-display);font-size:1.1rem;margin:.8rem 0 .6rem">🛍️ Items Ordered</div>
      <table class="order-items-table"><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead><tbody>${itemRows}</tbody></table>
      <div style="text-align:right;font-size:1rem;font-weight:700;color:var(--primary)">Total: ${cur}${(o.total||0).toLocaleString()}</div>`:''}
    </div>`;
  document.getElementById('trackingModal').classList.add('show');
}

// ═══════════════════════════════════════════════════
// CATEGORIES & PRODUCTS
// ═══════════════════════════════════════════════════
function getCatCount(val){
  if(val==='all')return products.length;
  if(val==='new')return products.filter(p=>p.badge==='new').length;
  if(val==='sale')return products.filter(p=>p.badge==='sale').length;
  return products.filter(p=>p.category===val).length;
}
function renderCategoryGrid(active='all'){
  const el=document.getElementById('categoryGrid');if(!el)return;
  el.innerHTML=categories.map(c=>`<div class="cat-card ${active===c.value?'active':''}" onclick="selectCategory('${c.value}')">
    <div class="cat-icon">${c.icon}</div><div class="cat-label">${c.label}</div>
    <div class="cat-count">${getCatCount(c.value)} items</div></div>`).join('');
}
function selectCategory(val){
  document.querySelectorAll('.cat-card').forEach(c=>{c.classList.toggle('active',c.getAttribute('onclick').includes(`'${val}'`));});
  document.querySelectorAll('.filter-btn').forEach(b=>{b.classList.toggle('active',b.dataset.val===val);});
  const titles={all:'All Products',new:'New Arrivals',kurta:'Kurtas',saree:'Sarees',lehenga:'Lehengas',western:'Western Wear',suit:'Suits',sale:'Sale Items'};
  const st=document.getElementById('sectionTitle');if(st)st.textContent=titles[val]||'Products';
  currentFilter=val;
  const f=val==='all'?products:val==='new'?products.filter(p=>p.badge==='new'):val==='sale'?products.filter(p=>p.badge==='sale'):products.filter(p=>p.category===val);
  renderProducts(f);
  const ss=document.querySelector('.shop-section');if(ss)ss.scrollIntoView({behavior:'smooth',block:'start'});
}
function filterProducts(cat,btn){
  if(btn){document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');}
  selectCategory(cat);
}
function renderProducts(list=products){
  const grid=document.getElementById('productGrid');if(!grid)return;
  if(!list.length){grid.innerHTML='<p style="color:#aaa;grid-column:1/-1;text-align:center;padding:3rem">No products found 😔</p>';return;}
  const cur=settings.currency||'₹';
  grid.innerHTML=list.map(p=>{
    const disc=p.original&&p.original>p.price?Math.round((1-p.price/p.original)*100):0;
    return `<div class="product-card" onclick="openModal(${p.id})">
      <div class="product-img">
        ${p.image?`<img src="${p.image}" alt="${p.name}" loading="lazy">`:`<span class="emoji-ph">${p.emoji||'👗'}</span>`}
        ${p.badge?`<span class="badge badge-${p.badge}">${p.badge==='new'?'New':p.badge==='sale'?'Sale':'Hot'}</span>`:''}
      </div>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-spec">${p.desc.substring(0,55)}…</div>
        <div class="product-price">${cur}${p.price.toLocaleString()} ${p.original?`<span class="orig">${cur}${p.original.toLocaleString()}</span>`:''}${disc?`<span class="discount-pct">${disc}% off</span>`:''}</div>
        <div class="card-actions">
          <button class="btn-cart" onclick="event.stopPropagation();quickAdd(${p.id})">Add to Cart</button>
          <button class="btn-wish" onclick="event.stopPropagation();toggleWish(this)">♡</button>
        </div>
      </div></div>`;
  }).join('');
}
function searchProducts(q){
  if(!q.trim()){renderProducts();return;}
  const lq=q.toLowerCase();
  renderProducts(products.filter(p=>p.name.toLowerCase().includes(lq)||p.desc.toLowerCase().includes(lq)||p.category.toLowerCase().includes(lq)));
}
function sortProducts(val){
  let list=[...products];
  if(currentFilter!=='all')list=currentFilter==='new'?list.filter(p=>p.badge==='new'):currentFilter==='sale'?list.filter(p=>p.badge==='sale'):list.filter(p=>p.category===currentFilter);
  if(val==='price_asc')list.sort((a,b)=>a.price-b.price);
  if(val==='price_desc')list.sort((a,b)=>b.price-a.price);
  if(val==='newest')list.sort((a,b)=>b.id-a.id);
  renderProducts(list);
}
function toggleWish(btn){btn.classList.toggle('wishlisted');btn.textContent=btn.classList.contains('wishlisted')?'❤️':'♡';showToast(btn.classList.contains('wishlisted')?'Saved ❤️':'Removed from wishlist');}

// ─── MODAL ───────────────────────────────────────
function openModal(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  currentModal=p;selectedSize='';modalQty=1;
  document.getElementById('modalImg').innerHTML=p.image?`<img src="${p.image}" alt="${p.name}">`:`<span style="font-size:7rem;opacity:.3">${p.emoji||'👗'}</span>`;
  document.getElementById('modalName').textContent=p.name;
  const cur=settings.currency||'₹';
  const disc=p.original&&p.original>p.price?Math.round((1-p.price/p.original)*100):0;
  document.getElementById('modalPrice').innerHTML=`${cur}${p.price.toLocaleString()}`+(p.original?` <span style="text-decoration:line-through;color:#bbb;font-size:1rem">${cur}${p.original.toLocaleString()}</span>`:'')+( disc?` <span style="background:var(--primary-light);color:var(--primary);font-size:.78rem;padding:.08rem .42rem;border-radius:5px">${disc}% off</span>`:'');
  document.getElementById('modalDesc').textContent=p.desc;
  document.getElementById('modalBadge').innerHTML=p.badge?`<span class="badge badge-${p.badge}" style="position:static;display:inline-block;margin-bottom:.45rem">${p.badge}</span>`:'';
  document.getElementById('modalQty').textContent=1;
  document.getElementById('modalSizes').innerHTML=(p.sizes||['Free Size']).map(s=>`<button class="size-btn" onclick="selectSize(this,'${s}')">${s}</button>`).join('');
  document.getElementById('productModal').classList.add('show');
}
function closeModal(){document.getElementById('productModal').classList.remove('show');}
function selectSize(btn,size){document.querySelectorAll('.size-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');selectedSize=size;}
function changeQty(d){modalQty=Math.max(1,modalQty+d);document.getElementById('modalQty').textContent=modalQty;}
function addToCartFromModal(){
  if(!currentModal)return;
  if(currentModal.sizes.length>1&&currentModal.sizes[0]!=='Free Size'&&!selectedSize){showToast('Please select a size!');return;}
  addToCart(currentModal,selectedSize||currentModal.sizes[0],modalQty);closeModal();
}
function quickAdd(id){const p=products.find(x=>x.id===id);if(!p)return;addToCart(p,p.sizes[0],1);}

// ─── CART ────────────────────────────────────────
function addToCart(product,size,qty){
  const ex=cart.find(i=>i.id===product.id&&i.size===size);
  if(ex)ex.qty+=qty;else cart.push({...product,size,qty});
  saveCart();updateCartUI();showToast(`${product.name} added! 🛍️`);
}
function removeFromCart(idx){cart.splice(idx,1);saveCart();updateCartUI();}
function saveCart(){ls('rb_cart',JSON.stringify(cart));}
function toggleCart(){document.getElementById('cartSidebar').classList.toggle('open');document.getElementById('cartOverlay').classList.toggle('show');}
function updateCartUI(){
  const count=cart.reduce((a,i)=>a+i.qty,0);
  document.getElementById('cartCount').textContent=count;
  const total=cart.reduce((a,i)=>a+i.price*i.qty,0);
  const cur=settings.currency||'₹';
  document.getElementById('cartTotal').textContent=`${cur}${total.toLocaleString()}`;
  const c=document.getElementById('cartItems');
  if(!cart.length){c.innerHTML='<p style="text-align:center;color:#bbb;margin-top:3rem;font-size:.86rem">Your cart is empty 🛍️</p>';return;}
  c.innerHTML=cart.map((item,idx)=>`<div class="cart-item">
    <div class="cart-item-thumb">${item.image?`<img src="${item.image}">`:(item.emoji||'👗')}</div>
    <div class="cart-item-info">
      <div class="cart-item-name">${item.name}</div>
      <div class="cart-item-meta">Size: ${item.size} · Qty: ${item.qty}</div>
      <div class="cart-item-price">${cur}${(item.price*item.qty).toLocaleString()}</div>
    </div>
    <button class="cart-item-remove" onclick="removeFromCart(${idx})">🗑</button>
  </div>`).join('');
}

// ─── CHECKOUT ────────────────────────────────────
function goToCheckout(){if(!cart.length){showToast('Cart is empty!');return;}toggleCart();showPage('checkout');}
function prefillCheckout(){
  if(!currentUser)return;
  const buyer=buyers.find(b=>b.id===currentUser.id);
  if(!buyer)return;
  const parts=buyer.name.split(' ');
  const fn=document.getElementById('fname');const ln=document.getElementById('lname');
  const mob=document.getElementById('mobile');
  if(fn)fn.value=parts[0]||'';
  if(ln)ln.value=parts.slice(1).join(' ')||'';
  if(mob)mob.value=buyer.phone||'';
  const notice=document.getElementById('autofillNotice');
  if(notice)notice.style.display='block';
}
function renderOrderSummary(){
  const subtotal=cart.reduce((a,i)=>a+i.price*i.qty,0);
  const freeAbove=parseInt(settings.freeDelivery||999);
  const deliveryCharge=subtotal>=freeAbove?0:parseInt(settings.deliveryCharge||60);
  const total=subtotal+deliveryCharge;
  const cur=settings.currency||'₹';
  const el=document.getElementById('orderSummaryItems');
  if(el)el.innerHTML=cart.map(i=>`<div class="summary-item"><span>${i.name} ×${i.qty}</span><span>${cur}${(i.price*i.qty).toLocaleString()}</span></div>`).join('');
  ['summarySubtotal','summaryTotal','upiAmountDisplay','upiAmountSmall','codAmountDisplay'].forEach(id=>{
    const e=document.getElementById(id);if(!e)return;
    if(id==='summarySubtotal')e.textContent=`${cur}${subtotal.toLocaleString()}`;
    else if(id==='summaryTotal')e.textContent=`${cur}${total.toLocaleString()}`;
    else if(id==='upiAmountDisplay')e.textContent=`${cur}${total.toLocaleString()}`;
    else if(id==='upiAmountSmall')e.textContent=total.toLocaleString();
    else if(id==='codAmountDisplay')e.textContent=total.toLocaleString();
  });
  const sd=document.getElementById('summaryDelivery');
  if(sd){sd.textContent=deliveryCharge===0?'FREE':`${cur}${deliveryCharge}`;sd.style.color=deliveryCharge===0?'green':'inherit';}
  renderUpiApps(total);generateQR(total);
  prefillCheckout();
}
function selectPayment(el,method){
  currentPayMethod=method;
  document.querySelectorAll('.pay-toggle').forEach(t=>t.classList.remove('active'));el.classList.add('active');
  document.getElementById('checkUpi').style.opacity=method==='upi'?'1':'0';
  document.getElementById('checkCod').style.opacity=method==='cod'?'1':'0';
  document.getElementById('upiSection').style.display=method==='upi'?'block':'none';
  document.getElementById('codSection').style.display=method==='cod'?'block':'none';
}
function renderUpiApps(amount){
  const upiId=settings.upiId||'yourname@upi';
  const name=encodeURIComponent(settings.shopName||'Boutique');
  const note=encodeURIComponent('Order Payment');
  const apps=[
    {name:'PhonePe',logo:'🟣',bg:'#5f259f20',scheme:`phonepe://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`,fb:'https://phon.pe'},
    {name:'GPay',logo:'🔵',bg:'#1a73e820',scheme:`tez://upi/pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`,fb:'https://pay.google.com'},
    {name:'Paytm',logo:'🔷',bg:'#00b9f120',scheme:`paytmmp://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`,fb:'https://paytm.com'},
    {name:'BHIM',logo:'🇮🇳',bg:'#f57f1720',scheme:`upi://pay?pa=${upiId}&pn=${name}&am=${amount}&cu=INR&tn=${note}`,fb:'https://www.bhimupi.org.in'},
  ];
  const el=document.getElementById('upiAppsGrid');if(!el)return;
  el.innerHTML=apps.map(a=>`<a class="upi-app-btn" href="${a.scheme}" onclick="handleUpiClick(event,'${a.scheme}','${a.fb}')">
    <div class="upi-app-logo" style="background:${a.bg}">${a.logo}</div>
    <div class="upi-app-name">${a.name}</div></a>`).join('');
}
function handleUpiClick(e,scheme,fb){e.preventDefault();const t=Date.now();window.location.href=scheme;setTimeout(()=>{if(Date.now()-t<2000)window.open(fb,'_blank');},1500);}
function copyUpiId(){
  const id=document.getElementById('upiIdDisplay').textContent;
  navigator.clipboard.writeText(id).then(()=>showToast('UPI ID copied! 📋')).catch(()=>{const t=document.createElement('textarea');t.value=id;document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);showToast('UPI ID copied! 📋');});
}
function generateQR(amount){
  const upiId=settings.upiId||'yourname@upi';
  const name=settings.shopName||'Boutique';
  const upiStr=`upi://pay?pa=${upiId}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR&tn=OrderPayment`;
  const canvas=document.getElementById('qrCanvas');if(!canvas)return;
  const ctx=canvas.getContext('2d');const s=150;
  const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>ctx.drawImage(img,0,0,s,s);
  img.onerror=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,s,s);ctx.fillStyle='#c9626a';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('Scan to Pay',s/2,s/2);};
  img.src=`https://api.qrserver.com/v1/create-qr-code/?size=${s}x${s}&data=${encodeURIComponent(upiStr)}&bgcolor=ffffff&color=1a1118&margin=4`;
}
function placeOrder(){
  const fname=document.getElementById('fname').value.trim();
  const mobile=document.getElementById('mobile').value.trim();
  const address=document.getElementById('address').value.trim();
  const city=document.getElementById('city').value.trim();
  const pin=document.getElementById('pin').value.trim();
  if(!fname||!mobile||!address||!city||!pin){showToast('Please fill all delivery details!');return;}
  const subtotal=cart.reduce((a,i)=>a+i.price*i.qty,0);
  const freeAbove=parseInt(settings.freeDelivery||999);
  const delivery=subtotal>=freeAbove?0:parseInt(settings.deliveryCharge||60);
  const total=subtotal+delivery;
  const cur=settings.currency||'₹';
  const lname=document.getElementById('lname').value;
  const state=document.getElementById('state').value;
  const email=document.getElementById('email').value;
  const notes=document.getElementById('orderNotes').value;
  const orderId='RB'+Date.now().toString().slice(-6);
  const now=new Date();
  const order={
    id:orderId,
    buyerId:currentUser?currentUser.id:null,
    buyerName:fname+' '+lname,
    email,mobile,address,city,state,pin,
    items:cart.map(i=>({id:i.id,name:i.name,size:i.size,qty:i.qty,price:i.price,image:i.image,emoji:i.emoji})),
    subtotal,delivery,total,
    payment:currentPayMethod,
    status:'pending',
    statusHistory:{pending:now.toLocaleString('en-IN')},
    statusNote:'',notes,
    date:now.toLocaleDateString('en-IN'),
    time:now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),
  };
  orders.unshift(order);
  ls('rb_orders',JSON.stringify(orders));
  // link order to buyer
  if(currentUser){
    const bIdx=buyers.findIndex(b=>b.id===currentUser.id);
    if(bIdx>-1){buyers[bIdx].orders=buyers[bIdx].orders||[];buyers[bIdx].orders.push(orderId);ls('rb_buyers',JSON.stringify(buyers));}
  }
  // WhatsApp notify
  const wa=settings.whatsapp||'';
  if(wa){
    const itemsTxt=cart.map(i=>`${i.name} (${i.size}) x${i.qty} = ${cur}${i.price*i.qty}`).join('\n');
    const msg=`🛍️ NEW ORDER – ${orderId}\n\nCustomer: ${fname} ${lname}\nPhone: ${mobile}\nEmail: ${email||'N/A'}\nAddress: ${address}, ${city}, ${state} – ${pin}\n${notes?`Notes: ${notes}\n`:''}\nItems:\n${itemsTxt}\n\nDelivery: ${delivery===0?'FREE':cur+delivery}\nTotal: ${cur}${total}\nPayment: ${currentPayMethod==='upi'?'📱 UPI':'🏠 COD'}\n\nThank you! 🙏`;
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, '_blank');
  }
  document.getElementById('orderId').textContent=orderId;
  cart=[];saveCart();updateCartUI();showPage('success');
}

// ═══════════════════════════════════════════════════
// ADMIN PANEL
// ═══════════════════════════════════════════════════
function openAdmin(){
  document.getElementById('adminOverlay').classList.add('show');
  document.getElementById('adminContent').style.display='none';
  document.getElementById('adminLogin').style.display='block';
  document.getElementById('adminPass').value='';
}
function closeAdmin(){document.getElementById('adminOverlay').classList.remove('show');}
function checkAdminLogin(){
  const pass=document.getElementById('adminPass').value;
  const correct=settings.adminPass||'admin123';
  if(pass===correct){
    document.getElementById('adminLogin').style.display='none';
    document.getElementById('adminContent').style.display='block';
    renderAdminList();rebuildCategorySelect();
  } else showToast('Wrong password! ❌');
}
function switchTab(tab,btn){
  document.querySelectorAll('.admin-tab').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
  document.querySelectorAll('.admin-section').forEach(s=>s.classList.remove('active'));
  document.getElementById('admin'+tab.charAt(0).toUpperCase()+tab.slice(1)).classList.add('active');
  if(tab==='manage')renderAdminList();
  if(tab==='orders')renderAdminOrders();
  if(tab==='buyers')renderAdminBuyers();
  if(tab==='categories')renderAdminCategories();
  if(tab==='theme')renderThemeUI();
  if(tab==='store')loadStoreSettings();
  if(tab==='stats')renderStats();
  if(tab==='seo')loadSeoSettings();
}

// ── PRODUCT ADMIN ──
function handleImageUpload(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{pendingImage=ev.target.result;const p=document.getElementById('imgPreview');p.src=pendingImage;p.style.display='block';document.getElementById('uploadText').textContent='✅ Photo ready';};r.readAsDataURL(f);}
function saveProduct(){
  const name=document.getElementById('adminName').value.trim();
  const price=parseInt(document.getElementById('adminPrice').value);
  if(!name||!price){showToast('Name and price are required!');return;}
  const prod={id:editingId||Date.now(),name,category:document.getElementById('adminCat').value,price,original:parseInt(document.getElementById('adminOriginal').value)||0,desc:document.getElementById('adminDesc').value,sizes:document.getElementById('adminSizes').value.split(',').map(s=>s.trim()).filter(Boolean)||['Free Size'],badge:document.getElementById('adminBadge').value,stock:parseInt(document.getElementById('adminStock').value)||10,image:pendingImage||(editingId?(products.find(p=>p.id===editingId)||{}).image||'':''),emoji:'👗'};
  if(editingId){const i=products.findIndex(p=>p.id===editingId);if(i>-1)products[i]=prod;editingId=null;document.getElementById('saveProductBtn').textContent='✅ Save Product';}
  else products.unshift(prod);
  ls('rb_products',JSON.stringify(products));renderProducts();renderCategoryGrid(currentFilter);resetProductForm();showToast('Product saved! ✅');
}
function resetProductForm(){['adminName','adminPrice','adminOriginal','adminDesc','adminSizes','adminStock'].forEach(id=>document.getElementById(id).value='');document.getElementById('adminBadge').value='';document.getElementById('imgPreview').style.display='none';document.getElementById('uploadText').textContent='📷 Click to upload product photo';pendingImage=null;editingId=null;}
function renderAdminList(q=''){
  const el=document.getElementById('adminProductList');if(!el)return;
  const list=q?products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())):products;
  if(!list.length){el.innerHTML='<p style="color:#aaa;text-align:center;padding:2rem">No products yet</p>';return;}
  el.innerHTML=list.map(p=>`<div class="admin-product-item">
    <div class="admin-thumb">${p.image?`<img src="${p.image}">`:(p.emoji||'👗')}</div>
    <div class="admin-item-info"><strong>${p.name}</strong><span>₹${p.price} · ${p.category}${p.stock?' · Stock: '+p.stock:''}</span></div>
    <button class="admin-edit-btn" onclick="editProduct(${p.id})">Edit</button>
    <button class="admin-del-btn" onclick="deleteProduct(${p.id})">🗑</button>
  </div>`).join('');
}
function deleteProduct(id){if(!confirm('Delete this product?'))return;products=products.filter(p=>p.id!==id);ls('rb_products',JSON.stringify(products));renderProducts();renderAdminList();renderCategoryGrid(currentFilter);showToast('Deleted.');}
function editProduct(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  editingId=id;
  document.getElementById('adminName').value=p.name;document.getElementById('adminCat').value=p.category;document.getElementById('adminPrice').value=p.price;document.getElementById('adminOriginal').value=p.original||'';document.getElementById('adminDesc').value=p.desc;document.getElementById('adminSizes').value=(p.sizes||[]).join(', ');document.getElementById('adminBadge').value=p.badge||'';document.getElementById('adminStock').value=p.stock||'';
  if(p.image){pendingImage=p.image;document.getElementById('imgPreview').src=p.image;document.getElementById('imgPreview').style.display='block';document.getElementById('uploadText').textContent='✅ Current photo';}
  document.getElementById('saveProductBtn').textContent='✏️ Update Product';
  switchTab('add',document.querySelector('.admin-tab'));showToast('Editing: '+p.name);
}

// ══ ADMIN ORDERS ══════════════════════════════════
function renderAdminOrders(filter){
  if(filter)adminOrderFilter=filter;
  document.querySelectorAll('.order-filter-btn').forEach(b=>b.classList.toggle('active',b.dataset.status===adminOrderFilter));
  const el=document.getElementById('adminOrdersList');if(!el)return;
  const list=adminOrderFilter==='all'?orders:orders.filter(o=>o.status===adminOrderFilter);
  if(!list.length){el.innerHTML='<p style="color:#aaa;text-align:center;padding:2rem">No orders found.</p>';return;}
  const cur=settings.currency||'₹';
  const statusLabel={pending:'⏳ Pending',confirmed:'✅ Confirmed',packed:'📦 Packed',shipped:'🚚 Shipped',delivered:'🎉 Delivered',cancelled:'❌ Cancelled'};
  const statusClass={pending:'status-pending',confirmed:'status-confirmed',packed:'status-packed',shipped:'status-shipped',delivered:'status-delivered',cancelled:'status-cancelled'};
  el.innerHTML=list.map(o=>`
  <div class="admin-order-card">
    <div class="admin-order-header" onclick="toggleOrderExpand('${o.id}')">
      <div>
        <div class="admin-order-id">#${o.id}</div>
        <div class="admin-order-meta">${o.date} ${o.time||''} · ${o.buyerName} · ${o.mobile}</div>
      </div>
      <div style="display:flex;align-items:center;gap:.6rem;flex-wrap:wrap">
        <span class="order-status-badge ${statusClass[o.status]||'status-pending'}">${statusLabel[o.status]||'⏳ Pending'}</span>
        <span class="admin-order-total">${cur}${(o.total||0).toLocaleString()}</span>
        <span style="color:#999;font-size:.8rem">▼</span>
      </div>
    </div>
    <div class="admin-order-body hidden" id="orderBody_${o.id}">
      ${o.notes?`<div class="order-note-box">📝 Customer Note: ${o.notes}</div>`:''}
      <div class="buyer-info-grid">
        <div class="buyer-info-item"><div class="buyer-info-label">👤 Customer</div><div class="buyer-info-value">${o.buyerName}</div></div>
        <div class="buyer-info-item"><div class="buyer-info-label">📞 Mobile</div><div class="buyer-info-value"><a href="tel:${o.mobile}" style="color:var(--primary)">${o.mobile}</a></div></div>
        <div class="buyer-info-item"><div class="buyer-info-label">📧 Email</div><div class="buyer-info-value">${o.email||'N/A'}</div></div>
        <div class="buyer-info-item"><div class="buyer-info-label">💳 Payment</div><div class="buyer-info-value">${o.payment==='upi'?'📱 UPI':'🏠 Cash on Delivery'}</div></div>
        <div class="buyer-info-item" style="grid-column:1/-1"><div class="buyer-info-label">📍 Delivery Address</div><div class="buyer-info-value">${o.address}, ${o.city}, ${o.state} – ${o.pin}</div></div>
      </div>
      <table class="order-items-table">
        <thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead>
        <tbody>${(o.items||[]).map(i=>`<tr><td>${i.name}</td><td>${i.size}</td><td>${i.qty}</td><td>${cur}${(i.price*i.qty).toLocaleString()}</td></tr>`).join('')}</tbody>
      </table>
      <div style="text-align:right;margin-bottom:.6rem">
        <div style="font-size:.78rem;color:#999">Subtotal: ${cur}${(o.subtotal||0).toLocaleString()} · Delivery: ${o.delivery===0?'FREE':cur+(o.delivery||0)} · <strong style="color:var(--primary)">Total: ${cur}${(o.total||0).toLocaleString()}</strong></div>
      </div>
      <div class="status-update-row">
        <select class="status-select" id="statusSel_${o.id}">
          <option value="pending"   ${o.status==='pending'?'selected':''}>⏳ Pending</option>
          <option value="confirmed" ${o.status==='confirmed'?'selected':''}>✅ Confirmed</option>
          <option value="packed"    ${o.status==='packed'?'selected':''}>📦 Packed</option>
          <option value="shipped"   ${o.status==='shipped'?'selected':''}>🚚 Shipped</option>
          <option value="delivered" ${o.status==='delivered'?'selected':''}>🎉 Delivered</option>
          <option value="cancelled" ${o.status==='cancelled'?'selected':''}>❌ Cancelled</option>
        </select>
        <button class="update-status-btn" onclick="updateOrderStatus('${o.id}')">Update Status</button>
        <button class="notify-wa-btn" onclick="notifyBuyerWA('${o.id}')">💬 WhatsApp</button>
        <button class="print-order-btn" onclick="printOrder('${o.id}')">🖨️ Print</button>
      </div>
    </div>
  </div>`).join('');
}

function toggleOrderExpand(id){
  const body=document.getElementById('orderBody_'+id);if(!body)return;
  body.classList.toggle('hidden');
}

function updateOrderStatus(orderId){
  const sel=document.getElementById('statusSel_'+orderId);if(!sel)return;
  const newStatus=sel.value;
  const idx=orders.findIndex(o=>o.id===orderId);if(idx<0)return;
  orders[idx].status=newStatus;
  orders[idx].statusHistory=orders[idx].statusHistory||{};
  orders[idx].statusHistory[newStatus]=new Date().toLocaleString('en-IN');
  ls('rb_orders',JSON.stringify(orders));
  renderAdminOrders();
  showToast(`Order ${orderId} → ${newStatus} ✅`);
}

function notifyBuyerWA(orderId){
  const o=orders.find(x=>x.id===orderId);if(!o||!o.mobile)return;
  const statusMsg={
    confirmed:'✅ Your order has been CONFIRMED! We will pack it soon.',
    packed:'📦 Your order has been PACKED and is ready for dispatch!',
    shipped:'🚚 Great news! Your order is OUT FOR DELIVERY. Please be available.',
    delivered:'🎉 Your order has been DELIVERED! Thank you for shopping with us.',
    cancelled:'❌ Unfortunately your order has been CANCELLED. Please contact us for more info.'
  }[o.status]||`Your order status has been updated to: ${o.status}`;
  const msg=`Hi ${o.buyerName}! 👋\n\nOrder #${o.id} Update:\n${statusMsg}\n\nFor any queries, please reply to this message.\n\nThank you for shopping with ${settings.shopName||"Riya's Boutique"} 🛍️`;
  window.open(`https://wa.me/${o.mobile}?text=${encodeURIComponent(msg)}`, '_blank');
}

function printOrder(orderId){
  const o=orders.find(x=>x.id===orderId);if(!o)return;
  const cur=settings.currency||'₹';
  const win=window.open('','_blank');
  win.document.write(`<!DOCTYPE html><html><head><title>Order #${o.id}</title>
  <style>body{font-family:sans-serif;padding:2rem;max-width:600px;margin:0 auto;}h1{font-size:1.4rem;}table{width:100%;border-collapse:collapse;margin:1rem 0;}th,td{border:1px solid #ddd;padding:.5rem .8rem;text-align:left;font-size:.88rem;}th{background:#f5f5f5;}.total{font-size:1.1rem;font-weight:bold;text-align:right;margin-top:.5rem;}</style>
  </head><body>
  <h1>🛍️ ${settings.shopName||"Riya's Boutique"} — Order Invoice</h1>
  <p><strong>Order ID:</strong> #${o.id} &nbsp; <strong>Date:</strong> ${o.date} ${o.time||''}</p>
  <h3>Customer Details</h3>
  <p>${o.buyerName}<br>📞 ${o.mobile}<br>📧 ${o.email||'N/A'}<br>📍 ${o.address}, ${o.city}, ${o.state} – ${o.pin}</p>
  <h3>Order Items</h3>
  <table><thead><tr><th>Product</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead>
  <tbody>${(o.items||[]).map(i=>`<tr><td>${i.name}</td><td>${i.size}</td><td>${i.qty}</td><td>${cur}${(i.price*i.qty).toLocaleString()}</td></tr>`).join('')}</tbody></table>
  <p class="total">Delivery: ${o.delivery===0?'FREE':cur+(o.delivery||0)} | Total: ${cur}${(o.total||0).toLocaleString()}</p>
  <p><strong>Payment:</strong> ${o.payment==='upi'?'UPI':'Cash on Delivery'} | <strong>Status:</strong> ${o.status}</p>
  ${o.notes?`<p><strong>Notes:</strong> ${o.notes}</p>`:''}
  <hr><p style="font-size:.75rem;color:#888;text-align:center">Thank you for your order!</p>
  <script>window.print();window.close();<\/script></body></html>`);
  win.document.close();
}

// For buyer-side order detail modal
function openAdminOrderDetail(orderId){openOrderTracking(orderId);}

// ── ADMIN BUYERS ──────────────────────────────────
function renderAdminBuyers(){
  const el=document.getElementById('adminBuyersList');if(!el)return;
  if(!buyers.length){el.innerHTML='<p style="color:#aaa;text-align:center;padding:2rem">No registered buyers yet</p>';return;}
  el.innerHTML=buyers.map(b=>{
    const bOrders=orders.filter(o=>o.buyerId===b.id);
    const totalSpent=bOrders.reduce((a,o)=>a+(o.total||0),0);
    return `<div class="buyer-card">
      <div class="buyer-avatar">${(b.name||'?').charAt(0).toUpperCase()}</div>
      <div class="buyer-card-info">
        <div class="buyer-card-name">${b.name}</div>
        <div class="buyer-card-meta">📧 ${b.email} · 📞 ${b.phone||'N/A'} · Joined: ${b.joined||'—'}</div>
        <div class="buyer-card-meta" style="margin-top:.2rem">Total spent: <strong style="color:var(--primary)">${settings.currency||'₹'}${totalSpent.toLocaleString()}</strong></div>
      </div>
      <span class="buyer-orders-count">${bOrders.length} order${bOrders.length!==1?'s':''}</span>
    </div>`;
  }).join('');
  document.getElementById('totalBuyersCount').textContent=buyers.length;
}

// ── CATEGORIES ADMIN ──
function renderAdminCategories(){
  const el=document.getElementById('adminCatList');if(!el)return;
  el.innerHTML=categories.map((c,i)=>`<div style="display:flex;align-items:center;gap:.75rem;padding:.6rem .95rem;border:1.5px solid var(--border);border-radius:9px;background:#fff;">
    <span style="font-size:1.3rem">${c.icon}</span>
    <div style="flex:1"><strong style="font-size:.86rem">${c.label}</strong><span style="font-size:.72rem;color:#aaa;margin-left:.38rem">/ ${c.value}</span></div>
    <span style="font-size:.7rem;color:#aaa">${getCatCount(c.value)} items</span>
    ${c.value==='all'?'<span style="font-size:.7rem;color:#ddd">locked</span>':`<button onclick="deleteCat(${i})" style="background:none;border:none;color:#ddd;cursor:pointer;font-size:.95rem">🗑</button>`}
  </div>`).join('');
  rebuildCategorySelect();
}
function addCategory(){
  const label=document.getElementById('newCatLabel').value.trim();
  const icon=document.getElementById('newCatIcon').value.trim()||'🏷️';
  const value=document.getElementById('newCatValue').value.trim().toLowerCase();
  if(!label||!value){showToast('Enter name and slug!');return;}
  if(categories.find(c=>c.value===value)){showToast('Slug already exists!');return;}
  categories.push({id:value,label,icon,value});
  ls('rb_categories',JSON.stringify(categories));
  ['newCatLabel','newCatIcon','newCatValue'].forEach(id=>document.getElementById(id).value='');
  renderAdminCategories();renderCategoryGrid(currentFilter);showToast(`"${label}" added! ✅`);
}
function deleteCat(i){if(categories[i].value==='all')return;if(!confirm('Delete this category?'))return;categories.splice(i,1);ls('rb_categories',JSON.stringify(categories));renderAdminCategories();renderCategoryGrid(currentFilter);showToast('Deleted.');}
function rebuildCategorySelect(){const sel=document.getElementById('adminCat');if(!sel)return;const cur=sel.value;const cats=categories.filter(c=>!['all','new','sale'].includes(c.value));sel.innerHTML=cats.map(c=>`<option value="${c.value}" ${c.value===cur?'selected':''}>${c.label}</option>`).join('');}

// ── THEME ADMIN ──
function renderThemeUI(){
  const tp=document.getElementById('themePresets');if(!tp)return;
  tp.innerHTML=themePresets.map((t,i)=>`<div class="theme-preset ${theme.primary===t.primary&&theme.dark===t.dark?'active':''}" onclick="applyPreset(${i})"><div class="theme-swatch" style="background:linear-gradient(135deg,${t.primary},${t.dark})"></div><div class="theme-preset-name">${t.name}</div></div>`).join('');
  ['cpPrimary','cpAccent','cpDark','cpLight'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=id==='cpPrimary'?theme.primary:id==='cpAccent'?theme.accent:id==='cpDark'?theme.dark:theme.light;});
  const fs=document.getElementById('fontSelector');if(!fs)return;
  fs.innerHTML=fontData.map(f=>`<div class="font-opt ${theme.font===f.key?'active':''}" onclick="selectFont('${f.key}',this)" style="font-family:'${f.display}',serif"><div style="font-size:1.05rem">${f.display}</div><div class="font-opt-name">${f.body}</div></div>`).join('');
}
function applyPreset(i){theme={...themePresets[i]};applyTheme(theme);renderThemeUI();}
function selectFont(key,el){theme.font=key;document.querySelectorAll('.font-opt').forEach(f=>f.classList.remove('active'));el.classList.add('active');applyTheme(theme);}

// ── STORE SETTINGS ──
function loadStoreSettings(){
  ['sShopName','sUpi','sWA','sCurrency','sFreeDelivery','sDeliveryCharge','sAnnounce'].forEach(id=>{
    const el=document.getElementById(id);if(!el)return;
    const map={sShopName:'shopName',sUpi:'upiId',sWA:'whatsapp',sCurrency:'currency',sFreeDelivery:'freeDelivery',sDeliveryCharge:'deliveryCharge',sAnnounce:'announceText'};
    const defaults={sShopName:"Riya's Boutique",sCurrency:'₹',sFreeDelivery:999,sDeliveryCharge:60};
    el.value=settings[map[id]]||defaults[id]||'';
  });
  ['togAnnounce','togWA','togCod','togReviews'].forEach(id=>{const el=document.getElementById(id);if(el)el.checked=id==='togReviews'?settings.togReviews===true:settings[id.replace('tog',id.charAt(3).toLowerCase()+id.slice(4))]!==false;});
  // fix toggle IDs
  const ta=document.getElementById('togAnnounce');if(ta)ta.checked=settings.togAnnounce!==false;
  const tw=document.getElementById('togWA');if(tw)tw.checked=settings.togWA!==false;
  const tc=document.getElementById('togCod');if(tc)tc.checked=settings.togCod!==false;
}
function saveStoreSettings(){
  settings.shopName=document.getElementById('sShopName').value||"Riya's Boutique";
  settings.upiId=document.getElementById('sUpi').value;
  settings.whatsapp=document.getElementById('sWA').value.replace(/\D/g,'');
  settings.currency=document.getElementById('sCurrency').value||'₹';
  settings.freeDelivery=document.getElementById('sFreeDelivery').value;
  settings.deliveryCharge=document.getElementById('sDeliveryCharge').value;
  settings.announceText=document.getElementById('sAnnounce').value;
  settings.togAnnounce=document.getElementById('togAnnounce').checked;
  settings.togWA=document.getElementById('togWA').checked;
  settings.togCod=document.getElementById('togCod').checked;
  settings.togReviews=document.getElementById('togReviews').checked;
  const np=document.getElementById('sPass').value;if(np)settings.adminPass=np;
  ls('rb_settings',JSON.stringify(settings));applySettings();showToast('Settings saved! ✅');
}

// ── STATS ──
function renderStats(){
  const totalRevenue=orders.filter(o=>o.status!=='cancelled').reduce((a,o)=>a+(o.total||0),0);
  const cur=settings.currency||'₹';
  document.getElementById('statProducts').textContent=products.length;
  document.getElementById('statOrders').textContent=orders.length;
  document.getElementById('statBuyers').textContent=buyers.length;
  document.getElementById('statRevenue').textContent=cur+totalRevenue.toLocaleString();
  const ro=document.getElementById('recentOrders');
  if(ro)ro.innerHTML=orders.length?orders.slice(0,5).map(o=>`<div style="padding:.38rem 0;border-bottom:1px solid #eee;font-size:.8rem">#${o.id} · ${o.buyerName} · ${cur}${o.total} · ${o.date} · <strong style="color:${{'pending':'#f57c00','confirmed':'#1565c0','shipped':'#006064','delivered':'#2e7d32','cancelled':'#e53935'}[o.status]||'#666'}">${o.status}</strong></div>`).join(''):'<span>No orders yet</span>';
}
function exportData(){
  const data={products,categories,settings:{...settings,adminPass:'[hidden]'},orders,buyers:buyers.map(b=>({...b,pass:'[hidden]'})),theme,exported:new Date().toISOString()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='boutique_data.json';a.click();showToast('Data exported! 📥');
}
function clearOrders(){if(!confirm('Clear all order history?'))return;orders=[];ls('rb_orders','[]');renderStats();showToast('Orders cleared.');}

// ── SEO ──
function loadSeoSettings(){
  ['seoTitle','seoDesc','seoGA'].forEach(id=>{const el=document.getElementById(id);if(el)el.value=settings[id==='seoGA'?'gaId':id]||'';});
}
function saveSeo(){
  settings.seoTitle=document.getElementById('seoTitle').value;
  settings.seoDesc=document.getElementById('seoDesc').value;
  settings.gaId=document.getElementById('seoGA').value;
  ls('rb_settings',JSON.stringify(settings));
  if(settings.seoTitle)document.title=settings.seoTitle;
  if(settings.seoDesc){const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',settings.seoDesc);}
  showToast('SEO settings saved! 🌐');
}

// ─── TOAST ────────────────────────────────────────
let _tt;
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(_tt);_tt=setTimeout(()=>t.classList.remove('show'),2800);}

// ─── INIT ─────────────────────────────────────────
document.getElementById('productModal').addEventListener('click',e=>{if(e.target===e.currentTarget)closeModal();});
const tm=document.getElementById('trackingModal');if(tm)tm.addEventListener('click',e=>{if(e.target===e.currentTarget)tm.classList.remove('show');});
applyTheme(theme);
applySettings();
renderCategoryGrid();
renderProducts();
updateCartUI();
