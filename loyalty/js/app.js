/* AUTO TECH Loyalty: state, helpers, shared components, sheets, actions, router.
   Demo front end: nothing is sent anywhere, everything lives in memory. */
const store = { get(k,d){ try{ return localStorage.getItem('atl-'+k) ?? d }catch{ return d } }, set(k,v){ try{ localStorage.setItem('atl-'+k,v) }catch{} } };
const S = {
  lang:store.get('lang','ar'), look:store.get('look','light'),
  loc:'granted',            // ask | granted | denied | off
  alerts:{ arrive:true, offers:true, expiry:true, quiet:true }, muted:new Set(), saved:new Set(),
  noCards:false, noNotes:false, here:null,
  arrange:false, histStore:'all', histType:'all', cat:'all', q:'', nearView:'map', pick:'', noteType:'all', tab:'rewards',
  name:store.get('name','')||null, edit:null,
};
/* index.html is the customer's app alone, cashier.html the till alone. admin.html holds the AUTO TECH desk, both apps and the preview tools. */
const SIDE = document.body.dataset.side || 'all', CUSTOMER = SIDE==='customer';
const BOSS = ['mstats','mcust','mops','moffers','mstaff','mplace','msetup','mlock','mjoin'];
const TILL = ['till','tillscan','tilllog','tillsetup','tillshift'];
const $ = (q,r=document) => r.querySelector(q);
const L = (ar,en) => S.lang==='ar' ? ar : en;
const T = p => p[S.lang==='ar'?0:1];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const M = id => MERCHANTS.find(m => m.id===id) || (r => r&&asStore(r))(STORES.find(s => s.id===id));
const scanBtn = () => `<button class="btn" data-go="add">${icon('scan')}${L('امسح باركود متجر','Scan a store code')}</button>`;
const num = n => `<span class="n">${n.toLocaleString('en-US')}</span>`;
const money = n => L(`${num(n)} د.ع`, `IQD ${num(n)}`);
/* A store counts either points (from the amount paid) or orders (each order is one). m.ord says which. */
const orders = n => S.lang==='ar' ? n===1?'طلب واحد':n===2?'طلبان':`${num(n)} ${n%100>=3&&n%100<=10?'طلبات':n%100>10?'طلباً':'طلب'}` : `${num(n)} ${n===1?'order':'orders'}`;
const ORD = {ord:true};
const unit = m => m.ord ? L('طلب','orders') : L('نقطة','points');
const units = m => m.ord ? L('الطلبات','Orders') : L('النقاط','Points');
const rateText = m => m.ord ? L('كل طلب يُحسب واحداً','Each order counts as one') : `${pts(m.per1000)} ${L('لكل','per')} ${money(1000)}`;
const pts = (n,m) => m&&m.ord ? orders(n) : S.lang==='ar' ? `${num(n)} ${n%100>=3&&n%100<=10?'نقاط':'نقطة'}` : `${num(n)} ${n===1?'point':'points'}`;
const dist = m => m<1000 ? `${num(m)} ${L('م','m')}` : `${num(+(m/1000).toFixed(1))} ${L('كم','km')}`;
const locale = () => S.lang==='ar' ? 'ar-IQ-u-nu-latn' : 'en-GB';
const ago = d => new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate()-d);
const day = d => d===0 ? L('اليوم','Today') : d===1 ? L('أمس','Yesterday') : ago(d).toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'});
const dayShort = d => ago(d).toLocaleDateString(locale(),{day:'numeric',month:'short'});
const myName = () => S.name ? esc(S.name) : '';
const firstName = () => S.name ? esc(S.name.split(' ')[0]) : '';

/* Points logic */
const mine = () => S.noCards ? [] : MERCHANTS.filter(m => m.joined);
const nextReward = m => m.rewards.find(r => r[0]>m.balance) || m.rewards.at(-1);
const ready = m => m.rewards.filter(r => r[0]<=m.balance);
const ratio = m => Math.min(1, m.balance/nextReward(m)[0]);
const txPts = t => t.redeem ? -t.redeem : t.expire ? -t.expire : t.pts!=null ? t.pts : Math.round(t.amt*M(t.m).per1000/1000);
const orderNote = m => { const r=nextReward(m), k=Math.max(0,r[0]-m.balance), was=S.lang, say=l=>{ S.lang=l; const s=orders(k).replace(/<[^>]+>/g,''); S.lang=was; return s; }; return k?[`باقي ${say('ar')} على ${r[1][0]}، ${m.name[0]}`,`${say('en')} to go for ${r[1][1]}, ${m.name[1]}`]:[m.name[0],m.name[1]]; };
const closest = () => [...mine()].sort((a,b) => ratio(b)-ratio(a))[0];

/* Shared components */
function cells(m, {n=20, cols=n, cls='mcells', gap=3, play=false, from=null}={}){
  const goal=nextReward(m)[0], st=m.ord&&goal<=30; if(st){ n=goal; cols=goal>12?10:goal; gap=5; }   // orders: one square for each, the last is the reward
  const f = ratio(m)*n;
  return `<div class="cells ${cls} ${st?'stamps':''} ${play?'play':''}" style="--cols:${cols};--cg:${gap}px" role="img" aria-label="${m.balance} / ${nextReward(m)[0]}">${range(n).map(i => `<i style="--f:${Math.max(0,Math.min(1,f-i)).toFixed(2)};--k:${from==null?i:Math.max(0,i-Math.floor(from*n))}" ${st&&i===n-1?`class="goal ${f>=n?'got':''}">${icon('gift')}`:'>'}</i>`).join('')}</div>`;
}
const toGo = m => { const r=nextReward(m), left=r[0]-m.balance; return left>0 ? L(`باقي ${pts(left,m)} على ${r[1][0]}`, `${r[1][1]} in ${pts(left,m)}`) : L('كل المكافآت متاحة لك','Every reward is available'); };
const lcard = (m,{go=true,morph=false,play=false}={}) => `<${go?`button data-go="card-${m.id}"`:'div'} class="lcard ${morph?'morph':''}" style="${vars(m)}" data-card="${m.id}">
  ${pattern(m)}<span class="top"><span class="word">${T(m.name)}</span><span class="bal"><b>${num(m.balance)}</b><span>${unit(m)}</span></span></span>
  <span class="foot">${cells(m,{play})}<span>${toGo(m)}</span></span></${go?'button':'div'}>`;
const isOpen = m => m.open ? `<span class="tag good">${L('مفتوح','Open')}</span>` : `<span class="tag">${L('مغلق','Closed')}</span>`;
const storeRow = m => `<button class="row" data-go="${'store-'+m.id}">${mark(m)}<span class="g"><span class="b">${T(m.name)}</span><span class="sm mut">${T(m.kind)}</span></span><span class="e sm">${S.loc==='granted'&&m.m?`<span class="b">${dist(m.m)}</span><br>`:''}${m.joined&&!S.noCards?`<span class="mut">${pts(m.balance,m)}</span>`:`<span class="mut">${L('غير منضم','Not joined')}</span>`}</span></button>`;
const ticket = o => { const m=M(o.m); return `<button class="ticket" style="${vars(m)}" data-act="offer:${o.id}"><span class="val"><span class="n">${T(o.val)}</span><small>${T(o.unit)}</small></span><span class="body"><span class="xs mut">${T(m.name)}</span><span class="b">${T(o.title)}</span><span class="xs mut">${T(o.end)}</span></span></button>`; };
const txName = t => t.redeem ? T(t.what) : t.expire ? L('نقاط منتهية','Points expired') : t.n ? L('طلب','Order') : L('مشتريات','Purchase');
const txRow = (t,showStore=true) => { const m=M(t.m), p=txPts(t); return `<button class="row" data-act="tx:${TX.indexOf(t)}">${showStore?mark(m,44):`<span class="ico">${icon(t.redeem?'gift':t.expire?'hour':'receipt')}</span>`}<span class="g"><span class="b">${showStore?T(m.name):txName(t)}</span><span class="sm mut">${showStore?txName(t):day(t.d)}${t.amt?`${L('، ',', ')}${money(t.amt)}`:''}</span></span><span class="e"><span class="${p>0?'plus':'minus'}"><span class="n">${p>0?'+':'−'}${Math.abs(p).toLocaleString('en-US')}</span></span>${m.ord?` <span class="xs mut">${unit(m)}</span>`:''}</span></button>`; };
const toggle = (id,on,label) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${label}" data-act="toggle:${id}"></button>`;
const seg = (act,cur,opts,label='') => `<div class="seg" role="group" aria-label="${label}">${opts.map(([v,t]) => `<button aria-pressed="${v===cur}" data-act="${act}:${v}">${t}</button>`).join('')}</div>`;
const empty = (p,h,b,btn='') => `<section class="empty">${px(p)}<h2>${h}</h2><p>${b}</p>${btn}</section>`;
const bar = (title,{back=null,right=''}={}) => `<header class="top">${back?`<button class="icon-btn" data-go="${back}" aria-label="${L('رجوع','Back')}">${icon('back','flip')}</button>`:''}<h1>${title}</h1><span class="sp"></span>${right}</header>`;
const unread = () => !S.noNotes && NOTES.some(n => n.new);
const bell = () => `<button class="icon-btn" data-go="alerts" aria-label="${L('الإشعارات','Notifications')}">${icon('bell')}${unread()?'<span class="badge"></span>':''}</button>`;

/* Sheets, toast, banner */
let timer;
function sheet(title, body){
  closeSheet();
  const d=document.createElement('dialog'); d.className='sheet';
  d.innerHTML=`<div class="in"><div class="hd"><h2>${title}</h2><button class="icon-btn" data-act="close" aria-label="${L('إغلاق','Close')}">${icon('close')}</button></div>${body}</div>`;
  d.addEventListener('click',e=>{ if(e.target===d) closeSheet(); });
  d.addEventListener('close',()=>{ d.remove(); clearInterval(timer); });
  document.body.append(d); d.showModal(); return d;
}
function closeSheet(){ document.querySelectorAll('dialog').forEach(d => { d.close(); d.remove(); }); clearInterval(timer); }
let toastT;
function toast(msg, ic='check'){ const t=$('#toast'); t.innerHTML=`<div>${icon(ic,'s')}<span>${msg}</span></div>`; clearTimeout(toastT); toastT=setTimeout(()=>t.innerHTML='',3200); }
function dropBanner(){ $('.banner')?.remove(); }
function countdown(el, sec, done){ clearInterval(timer); const show=()=>{ if(!el.isConnected) return clearInterval(timer); el.textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`; if(sec--<=0){ clearInterval(timer); done?.(); } }; show(); timer=setInterval(show,1000); }

const needCard = () => { closeSheet(); go('add'); toast(L('أضف بطاقة أولاً لتعاين هذه الحالة','Add a card first to preview this'),'info'); };

/* Arrival: banner, sheet, lock screen */
const arriveLine = m => m.joined ? (ready(m).length ? L(`لديك ${pts(m.balance,m)} ومكافأة جاهزة: ${T(ready(m).at(-1)[1])}`,`You have ${pts(m.balance,m)} and a reward ready: ${T(ready(m).at(-1)[1])}`) : L(`لديك ${pts(m.balance,m)}. ${toGo(m)}.`,`You have ${pts(m.balance,m)}. ${toGo(m)}.`)) : L('متجر مشارك. انضم واجمع نقاطك من أول زيارة.','A participating store. Join and earn from your first visit.');
function arriveBanner(id=S.here||MERCHANTS[0]?.id){ if(!M(id)) return needCard();
  closeSheet(); dropBanner(); const m=M(id); S.here=id;
  const b=document.createElement('div'); b.className='banner'; b.setAttribute('role','alert');
  b.innerHTML=`<div class="row" style="padding:0">${mark(m)}<span class="g"><span class="b">${L('وصلت إلى','You’re at')} ${T(m.name)}</span><span class="sm mut">${arriveLine(m)}</span></span></div><div class="acts"><button class="btn small" data-act="arriveCode">${L('أظهر رمزي','Show my code')}</button><button class="btn small quiet" data-act="arrive:${id}">${L('العروض','See offers')}</button><button class="icon-btn" data-act="dismiss" aria-label="${L('إغلاق','Close')}">${icon('close')}</button></div>`;
  document.body.append(b);
}
function arriveSheet(id=S.here||MERCHANTS[0]?.id){ if(!M(id)) return needCard();
  dropBanner(); const m=M(id), o=OFFERS.find(o=>o.m===id); S.here=id;
  sheet(L('أنت في المتجر','You’re here'),`${lcard(m,{go:false})}
    ${ready(m).length&&m.joined?`<div class="note">${icon('gift')}<span class="g">${L('جاهزة الآن: ','Ready now: ')}${T(ready(m).at(-1)[1])}</span><button class="link" data-act="redeem:${id},${m.rewards.indexOf(ready(m).at(-1))}">${L('استبدل','Redeem')}</button></div>`:''}
    ${o?ticket(o):''}<button class="btn wide" data-act="arriveCode">${icon('code')}${L('أظهر رمزي للكاشير','Show my code to the cashier')}</button>
    <button class="btn quiet wide" data-act="mute:${id}">${icon('belloff')}${S.muted.has(id)?L('أعد تنبيهات هذا المتجر','Turn this store’s alerts back on'):L('أوقف تنبيهات هذا المتجر','Stop alerts from this store')}</button>`);
}
function lockScreen(many){ if(MERCHANTS.length<(many?2:1)) return many&&MERCHANTS.length?(closeSheet(),toast(L('تحتاج بطاقتين على الأقل','You need at least two cards'),'info')):needCard();
  closeSheet(); dropBanner(); const d=document.createElement('dialog'); d.className='os lock'; const m=MERCHANTS[0], clock=hm();
  const n=(mm,t,b,act)=>`<button class="push" data-act="${act}">${mm}<span class="g"><span class="b">${t}</span><span class="sm">${b}</span></span><span class="xs">${L('الآن','now')}</span></button>`;
  d.innerHTML=`<div class="clock"><p>${NOW.toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'})}</p><b class="n">${clock}</b></div><div class="pushes">${many
    ? n('<img src="img/icon.png" alt="" width="44" height="44">',L(`${MERCHANTS.length===2?'متجران مشاركان':num(MERCHANTS.length)+' متاجر مشاركة'} حولك`,`${MERCHANTS.length} participating stores around you`),MERCHANTS.slice(0,4).map(m=>T(m.name)).join(L('، ',', ')),'openNear')
    : n(mark(m,44),`${L('وصلت إلى','You’re at')} ${T(m.name)}`,arriveLine(m),'arrive:'+m.id)}</div><button class="btn quiet" data-act="close">${L('إغلاق المعاينة','Close preview')}</button>`;
  document.body.append(d); d.showModal();
}
/* A generic stand-in for the phone's own permission dialog */
function osPrompt(){
  closeSheet(); const d=document.createElement('dialog'); d.className='os ask';
  d.innerHTML=`<h2>${L('السماح لتطبيق AUTO TECH باستخدام موقعك؟','Allow AUTO TECH to use your location?')}</h2><p>${L('لعرض المتاجر المشاركة القريبة وتنبيهك عند وصولك إليها.','To show participating stores near you and tell you when you arrive at one.')}</p>
  <button data-act="loc:granted,while">${L('أثناء استخدام التطبيق','While using the app')}</button><button data-act="loc:granted,always">${L('دائماً','Always')}</button><button data-act="loc:denied">${L('عدم السماح','Don’t allow')}</button>`;
  document.body.append(d); d.showModal();
}

/* Actions: data-act="name:arg,arg" */
const ACT = {
  close:closeSheet, dismiss:dropBanner,
  lang(v){ S.lang=v||L('en','ar'); store.set('lang',S.lang); closeSheet(); dropBanner(); render(); },
  look(v){ S.look=v; store.set('look',v); render(); if($('dialog')) ACT.preview(); },
  toggle(k,_,el){ S.alerts[k]=!S.alerts[k]; el.setAttribute('aria-checked',S.alerts[k]); toast(S.alerts[k]?L('تم التفعيل','Turned on'):L('تم الإيقاف','Turned off'), S.alerts[k]?'check':'belloff'); },
  histType(v){ S.histType=v; render(); }, histStore(v){ S.histStore=v; render(); },
  cat(v){ S.cat=v; render(); }, nearView(v){ S.nearView=v; render(); }, noteType(v){ S.noteType=v; render(); }, tab(v){ S.tab=v; render(); },
  clear(){ S.q=''; S.cat='all'; render(); },
  pick(v){ S.pick=v; render(); },
  ask:osPrompt,
  loc(v,how){ S.loc=v; closeSheet();
    if(S.onboard){ S.onboard=false; if(v==='granted'&&how==='always') S.alerts.arrive=true; else if(how==='while') S.alerts.arrive=false; go('home'); toast(L('أهلاً بك','Welcome')); return; }
    if(v==='granted'){ S.alerts.arrive = how!=='while'; toast(how==='while'?L('سنعرض القريب منك أثناء استخدام التطبيق','Showing what’s near you while you use the app'):L('الموقع وتنبيهات الوصول مفعّلة','Location and arrival alerts are on')); }
    render(); },
  locHelp(){ sheet(L('شغّل الموقع من الإعدادات','Turn on location in Settings'),`<ol class="steps"><li>${L('افتح إعدادات الهاتف','Open your phone’s Settings')}</li><li>${L('اختر التطبيقات ثم AUTO TECH','Choose Apps, then AUTO TECH')}</li><li>${L('اضغط الموقع واختر «أثناء استخدام التطبيق»','Tap Location and choose “While using the app”')}</li></ol><button class="btn wide" data-act="loc:granted,while">${L('شغّلت الموقع','I’ve turned it on')}</button>`); },
  leave(id){ const m=M(id); sheet(L(`حذف بطاقة ${T(m.name)}؟`,`Delete the ${T(m.name)} card?`),`<p class="mut">${L(`ستُحذف البطاقة مع ${pts(m.balance,m)} وسجل عملياتها، ولا يمكن استرجاعها.`,`The card, its ${pts(m.balance,m)} and its history will be deleted. This can’t be undone.`)}</p><button class="btn danger wide" data-act="leaveYes:${id}">${L('احذف البطاقة','Delete card')}</button><button class="btn quiet wide" data-act="close">${L('إلغاء','Cancel')}</button>`); },
  leaveYes(id){ for(const a of [TX,NOTES]) for(let i=a.length;i--;) if(a[i].m===id) a.splice(i,1); MERCHANTS.splice(MERCHANTS.findIndex(m=>m.id===id),1); if(S.here===id) S.here=null; if(S.histStore===id) S.histStore='all'; save(); go('home'); toast(L('حُذفت البطاقة','Card deleted')); },
  redeem(id,i){ const m=M(id), r=m.rewards[i]; sheet(L('استبدال المكافأة','Redeem reward'),`<div class="row" style="padding:0">${mark(m,56)}<span class="g"><span class="b">${T(r[1])}</span><span class="sm mut">${T(m.name)}</span></span></div>
    <dl class="sum"><div><dt>${L('رصيدك الآن','Your balance')}</dt><dd>${num(m.balance)}</dd></div><div><dt>${L('قيمة المكافأة','Reward cost')}</dt><dd><span class="n">−${r[0].toLocaleString('en-US')}</span></dd></div><div class="tot"><dt>${L('يتبقى لك','You’ll have left')}</dt><dd>${num(m.balance-r[0])}</dd></div></dl>
    <p class="sm mut">${L('افتح القسيمة وأنت عند الكاشير. صلاحيتها 10 دقائق.','Open the voucher when you’re at the till. It lasts 10 minutes.')}</p><button class="btn wide" data-act="redeemYes:${id},${i}">${L('استبدل الآن','Redeem now')}</button>`); },
  redeemYes(id,i){ const m=M(id), r=m.rewards[i], code=String(Math.floor(1e5+Math.random()*9e5)), ends=Date.now()+6e5; if(!r||r[0]>m.balance) return; const pass=`ATLV:${id}:${MEMBER.replace(/ /g,'')}:${r[0]}:${code}:${ends}`; DB.set('voucher',{pass,ends}); m.balance-=r[0]; TX.unshift({m:id,d:0,ts:Date.now(),at:hm(),redeem:r[0],what:r[1]}); save(); render();
    const d=sheet(L('أظهر القسيمة للكاشير','Show this to the cashier'),`<div class="voucher" style="${vars(m)}">${pattern(id)}<span class="word">${T(m.name)}</span><strong>${T(r[1])}</strong><div class="qr">${qrSVG(pass)}</div><span class="n code">${code.slice(0,3)} ${code.slice(3)}</span></div><p class="mut" style="text-align:center">${L('تنتهي القسيمة بعد','Voucher ends in')} <b class="n" id="cd"></b></p><button class="btn quiet wide" data-act="close">${L('تم','Done')}</button>`);
    countdown($('#cd',d),600); },
  offer(id){ const o=OFFERS.find(x=>x.id===id), m=M(o.m); sheet(T(m.name),`<div class="big-offer" style="${vars(m)}">${pattern(m)}<b class="n">${T(o.val)}</b><span>${T(o.unit)}</span></div><h3>${T(o.title)}</h3><p class="mut">${T(o.end)}. ${o.kind==='x2'?L('يُطبَّق تلقائياً عندما يمسح الكاشير رمزك.','Applied automatically when the cashier scans your code.'):L('اطلبه من الكاشير عند الدفع.','Ask the cashier for it when you pay.')}</p>
    ${m.joined?`<button class="btn wide" data-act="save:${id}">${S.saved.has(id)?L('أزل من عروضي','Remove from my offers'):L('احفظ العرض','Save offer')}</button>`:scanBtn()}<button class="btn quiet wide" data-go="store-${m.id}">${L('صفحة المتجر','Store page')}</button>`); },
  save(id){ const on=!S.saved.has(id); S.saved[on?'add':'delete'](id); closeSheet(); render(); toast(on?L('حُفظ العرض','Offer saved'):L('أُزيل العرض','Offer removed')); },
  tx(i){ const t=TX[i], m=M(t.m), p=txPts(t); sheet(L('تفاصيل العملية','Transaction details'),`<div class="row" style="padding:0">${mark(m,56)}<span class="g"><span class="b">${T(m.name)}</span><span class="sm mut">${T(m.area||m.kind)}</span></span></div><dl class="sum"><div><dt>${L('النوع','Type')}</dt><dd>${txName(t)}</dd></div><div><dt>${L('الوقت','Time')}</dt><dd>${day(t.d)}${t.at==='00:00'?'':`${L('، ',', ')}<span class="n">${t.at}</span>`}</dd></div>${t.amt?`<div><dt>${L('قيمة المشتريات','Amount')}</dt><dd>${money(t.amt)}</dd></div><div><dt>${L('معدل الكسب','Earning rate')}</dt><dd>${rateText(m)}</dd></div>`:''}<div class="tot"><dt>${units(m)}</dt><dd><span class="n">${p>0?'+':'−'}${Math.abs(p).toLocaleString('en-US')}</span></dd></div></dl><button class="btn quiet wide" data-go="card-${m.id}">${L('افتح بطاقة المتجر','Open store card')}</button>`); },
  arrive(id){ arriveSheet(id||undefined); }, arriveCode(){ dropBanner(); go('code'); }, openNear(){ S.nearView='map'; go('nearby'); }, lock(k){ lockScreen(k==='many'); }, banner(id){ arriveBanner(id||undefined); },
  mute(id){ const on=!S.muted.has(id); S.muted[on?'add':'delete'](id); closeSheet(); render(); toast(on?L('أوقفنا تنبيهات المتجر','Alerts from this store are off'):L('أعدنا تنبيهات المتجر','Alerts from this store are on'), on?'belloff':'bell'); },
  sayRoute(id){ toast(L('يفتح تطبيق الخرائط في النسخة الفعلية','Opens your maps app in the live version'),'route'); },
  call(id){ sheet(L('اتصل بالمتجر','Call the store'),`<p class="phone n">${M(id).phone}</p><p class="sm mut">${L('رقم تجريبي.','Sample number.')}</p>`); },
  /* A till scan, simulated: adds a purchase and fills the cells */
  scan(id,amt){ const m=M(id), before=ratio(m), had=ready(m).length, target=nextReward(m); amt=+amt; const ts=Date.now(), at=hm();
    TX.unshift(m.ord?{m:id,d:0,ts,at,amt:0,n:1,pts:1}:{m:id,d:0,ts,at,amt}); const p=txPts(TX[0]); m.balance+=p; const won=ready(m).length>had;
    NOTES.unshift({id:ts,ts,at,d:0,type:won?'reward':'points',m:id,new:true,t:won?['مكافأة جاهزة للاستبدال','A reward is ready']:m.ord?['سُجّل طلبك','Your order was counted']:[`أُضيفت ${p} نقطة`,`${p} points added`],b:!won&&m.ord?orderNote(m):won?[`${target[1][0]}، ${m.name[0]}`,`${target[1][1]}, ${m.name[1]}`]:[`مشتريات بقيمة ${amt.toLocaleString('en-US')} د.ع، ${m.name[0]}`,`IQD ${amt.toLocaleString('en-US')} purchase, ${m.name[1]}`],go:'card-'+id});
    save(); render(); const shown={...m,rewards:[target]};
    sheet(won?L('فتحت مكافأة جديدة','You unlocked a reward'):m.ord?L('سُجّل طلبك','Order counted'):L('أُضيفت نقاطك','Points added'),`<div class="scanned" style="${vars(m)}">${pattern(id)}<span class="word">${T(m.name)}</span><b class="n">+${p.toLocaleString('en-US')}</b>${cells(shown,{n:20,cols:10,gap:5,play:true,from:before})}<span>${won?T(target[1]):toGo(m)}</span></div>
    ${won?`<button class="btn wide" data-act="redeem:${id},${m.rewards.findIndex(r=>r[0]===target[0])}">${L('استبدلها الآن','Redeem it now')}</button><button class="btn quiet wide" data-act="close">${L('احتفظ بها لوقت آخر','Keep it for later')}</button>`:`<button class="btn wide" data-go="card-${id}">${L('افتح البطاقة','Open the card')}</button>`}`); },
  scanPick(id){ if(!MERCHANTS.length) return needCard(); id=[id,S.here].find(x=>MERCHANTS.some(m=>m.id===x))||MERCHANTS[0].id;
    sheet(L('محاكاة مسح الكاشير','Simulate a till scan'),`<p class="sm mut">${L('للمعاينة فقط. في المنتج الفعلي يضيف الكاشير النقاط.','For preview only. In the real product the cashier adds the points.')}</p><form data-form="scan" class="fieldset" novalidate><fieldset><legend>${L('المتجر','Store')}</legend><div class="rows">${MERCHANTS.map(m=>`<label class="row pickr">${mark(m,44)}<span class="g b">${T(m.name)}</span><input type="radio" name="sm" value="${m.id}" ${m.id===id?'checked':''}></label>`).join('')}</div></fieldset><div class="field" id="amtf" ${M(id).ord?'hidden':''}><label for="amt">${L('مبلغ الشراء (د.ع)','Purchase amount (IQD)')}</label><div class="input" dir="ltr"><input id="amt" inputmode="numeric" autocomplete="off"></div><p class="help" id="amth"></p></div><button class="btn wide">${L('سجّل العملية','Record purchase')}</button></form>`); },
  newCode(){ render(); toast(L('جُدّد الرمز','Code refreshed')); },
  readAll(){ NOTES.forEach(n=>n.new=false); save(); render(); toast(L('كل الإشعارات مقروءة','All notifications read')); },
  note(id){ const n=NOTES.find(x=>x.id==id); n.new=false; save(); if(n.go==='arrive'){ render(); arriveSheet(n.m); } else go(n.go); },
  edit(){ sheet(L('تعديل الاسم','Edit name'),`<form data-form="name" class="field"><label for="nm">${L('الاسم الظاهر للمتاجر','Name shown to stores')}</label><div class="input"><input id="nm" value="${myName()}" autocomplete="off" maxlength="40"></div><p class="help" id="nmh"></p><button class="btn wide">${L('احفظ الاسم','Save name')}</button></form>`); },
  signup(){ sheet(L('ابدأ برقم هاتفك','Start with your phone number'),`<form data-form="phone" class="field" novalidate><label for="ph">${L('رقم الهاتف','Phone number')}</label><div class="input" dir="ltr"><span class="mut">+964</span><input id="ph" inputmode="tel" placeholder="770 000 0199" autocomplete="off"></div><p class="help" id="phh">${L('نسخة تجريبية: لا يُحفظ الرقم ولا تُرسل أي رسالة.','Demo: the number isn’t saved and no message is sent.')}</p><button class="btn wide">${L('أرسل الرمز','Send code')}</button></form>`); setTimeout(()=>$('#ph')?.focus(),50); },
  signout(){ sheet(L('تسجيل الخروج؟','Sign out?'),`<p class="mut">${L('تبقى نقاطك محفوظة في حسابك.','Your points stay safe in your account.')}</p><button class="btn wide" data-go="start">${L('سجّل الخروج','Sign out')}</button><button class="btn quiet wide" data-act="close">${L('إلغاء','Cancel')}</button>`); },
  info(k){ const c={ help:[L('المساعدة','Help'),L('أظهر رمزك قبل الدفع ليضيف الكاشير نقاطك. إذا لم تظهر، اطلب من الكاشير مراجعة «عمليات اليوم».','Show your code before you pay so the cashier can add your points. If they don’t appear, ask the cashier to check today’s list.')], privacy:[L('الخصوصية','Privacy'),LIVE?L('كل متجر يرى اسمك ورقم عضويتك ومشترياتك ورصيدك لديه فقط، ولا يرى رقم هاتفك ولا بطاقاتك الأخرى. رقم هاتفك تراه AUTO TECH لإدارة حسابك فقط. يمكنك حذف حسابك في أي وقت من صفحة حسابي.','Each store sees your name, member number, purchases and balance with that store only. It never sees your phone number or your other cards. AUTO TECH uses your phone number only to run your account. You can delete your account at any time from Profile.'):L('كل متجر يرى اسمك ونقاطك لديه فقط، ولا يرى رصيدك في المتاجر الأخرى. نستخدم موقعك لمعرفة المتاجر القريبة ولا نشاركه معها.','Each store sees your name and your points with that store only, never your balance elsewhere. Your location is used to find nearby stores and isn’t shared with them.')] }[k]; sheet(c[0],`<p class="mut">${c[1]}</p>`); },
  preview(){ sheet(L('حالات المعاينة','Preview states'),`<p class="sm mut">${L('أداة للمراجعة فقط، لا تظهر في المنتج النهائي.','A review tool only. It won’t be in the final product.')}</p>
    <div class="pv"><h3>${L('اللغة والمظهر','Language and look')}</h3>${seg('lang',S.lang,[['ar','العربية'],['en','English']],L('اللغة','Language'))}${seg('look',S.look,[['light',L('فاتح','Light')],['dark',L('داكن','Dark')]],L('المظهر','Look'))}</div>
    <div class="pv"><h3>${L('الوصول إلى متجر','Arriving at a store')}</h3><div class="two">${[['lock:one',L('شاشة القفل','Lock screen')],['lock:many',L('عدة متاجر','Several stores')],['banner',L('داخل التطبيق','In the app')],['arrive',L('ورقة الوصول','Arrival sheet')]].map(([a,t])=>`<button class="btn quiet small" data-act="${a}">${t}</button>`).join('')}</div></div>
    <div class="pv"><h3>${L('إذن الموقع','Location permission')}</h3><div class="two">${[['ask',L('قبل السؤال','Before asking')],['granted',L('مسموح','Allowed')],['denied',L('مرفوض','Denied')],['off',L('الموقع مطفأ','Location off')]].map(([a,t])=>`<button class="btn ${S.loc===a?'':'quiet'} small" data-act="pvLoc:${a}">${t}</button>`).join('')}</div></div>
    <button class="btn wide" data-go="system">${L('نظام التصميم','Design system')}</button>${MERCHANTS.length||STORES.length?`<button class="btn danger wide" data-act="wipe">${L('امسح كل البيانات','Delete all data')}</button>`:''}`); },
  wipe(){ sheet(L('مسح كل البيانات؟','Delete all data?'),`<p class="mut">${L('ستُحذف كل البطاقات والعمليات والإشعارات من هذا المتصفح، ولا يمكن استرجاعها.','All cards, transactions and notifications will be deleted from this browser. This can’t be undone.')}</p><button class="btn danger wide" data-act="wipeYes">${L('امسح الكل','Delete everything')}</button><button class="btn quiet wide" data-act="close">${L('إلغاء','Cancel')}</button>`); },
  wipeYes(){ hq.subs={}; saveHq(); STORES.length=MERCHANTS.length=TX.length=NOTES.length=0; S.here=null; S.histStore='all'; save(); go('home'); toast(L('مُسحت البيانات','Data deleted')); },
  pvLoc(v){ S.loc=v; closeSheet(); go('nearby'); },
};

const FORM = {
  name(f){ const v=$('#nm').value.trim(); if(!v){ $('#nmh').textContent=L('اكتب اسمك أولاً','Enter your name first'); $('#nmh').className='help err'; return; } S.name=v; store.set('name',v); closeSheet(); render(); toast(L('حُفظ الاسم','Name saved')); },
  phone(f){ const v=$('#ph').value.replace(/\D/g,'').replace(/^0/,''); if(!/^7\d{9}$/.test(v)){ $('#phh').textContent=L('اكتب 10 أرقام تبدأ بـ 7، مثل 770 000 0199','Enter 10 digits starting with 7, like 770 000 0199'); $('#phh').className='help err'; $('#ph').closest('.input').classList.add('err'); return; }
    sheet(L('اكتب الرمز','Enter the code'),`<form data-form="otp" class="field"><label for="otp">${L('الرمز المكوّن من 4 أرقام','The 4-digit code')}</label><div class="input otp" dir="ltr"><input id="otp" inputmode="numeric" maxlength="4" placeholder="0000" autocomplete="off"></div><p class="help" id="oh">${L('نسخة تجريبية: أي 4 أرقام تعمل.','Demo: any 4 digits work.')}</p><button class="btn wide">${L('تأكيد','Confirm')}</button></form>`); setTimeout(()=>$('#otp')?.focus(),50); },
  otp(){ if(!/^\d{4}$/.test($('#otp').value)){ $('#oh').textContent=L('الرمز 4 أرقام','The code has 4 digits'); $('#oh').className='help err'; return; } S.onboard=true; S.loc='ask'; go('welcome'); },
};

/* Router: plain #names */
let route='';
const NAV=[['home','wallet',['بطاقاتي','My cards']],['history','receipt',['السجل','History']],['code','code',['رمزي','My code']],['nearby','store',['المتاجر','Stores']],['profile','user',['حسابي','Profile']]];
const DESK=['hstats','desk','hstore','hasks','hteam','maker','poster'];
const tabOf = r => r.startsWith('card') ? 'home' : r.startsWith('store')||r==='nearby' ? 'nearby' : r==='add' ? 'home' : r==='alerts' ? 'home' : r;
function go(r){ if(r==='wallet') r='home'; closeSheet(); if(r===route){ render(); scrollTo(0,0); } else location.hash=r; }
function paint(){
  const [name,id]=route.split('-'); let def=SCREENS[name]&&(!id||M(id))&&!(CUSTOMER&&[...DESK,...TILL,...BOSS,'system'].includes(name)) ? name : 'home';
  if(SIDE==='cashier'&&!TILL.includes(def)) def='till'; if(TILL.includes(def)) def=!tillStore()?'tillsetup':needShift()&&def!=='tillsetup'?'tillshift':def==='tillshift'?'till':def;
  if(SIDE==='manager'&&!BOSS.includes(def)) def='mstats'; if(BOSS.includes(def)) def=bossGate()||(def==='mlock'||def==='mjoin'?'mstats':def);
  if(SIDE==='company'&&!DESK.includes(def)) def='hstats';
  const boss=BOSS.includes(def);
  document.documentElement.lang=S.lang; document.documentElement.dir=L('rtl','ltr'); document.documentElement.dataset.look=S.look;
  const desk=DESK.includes(def); document.body.dataset.app=boss?'boss':desk?'desk':TILL.includes(def)?'till':'customer';
  if(SIDE==='all') $('#rev').innerHTML=`<span class="xs">${L('معاينة','Preview')}</span><div>${[['hstats',L('AUTO TECH','AUTO TECH')],['home',L('الزبون','Customer')],['till',L('الكاشير','Cashier')],['mstats',L('المدير','Manager')]].map(([r,t])=>`<button data-go="${r}" aria-pressed="${r===(boss?'mstats':desk?'hstats':TILL.includes(def)?'till':'home')}">${t}</button>`).join('')}</div>`;
  document.body.dataset.screen=def; document.body.classList.toggle('bare',['start','welcome','code'].includes(def)&&def!=='code');
  const cur=boss?(def==='mops'?'mstats':def):desk?(['hstore','maker','poster'].includes(def)?'desk':def):tabOf(route), bm=boss&&mgr.store?asStore(mgr.store):null;
  $('#nav').innerHTML=`${bm?`<button class="brand" data-go="mstats">${mark(bm,42)}<span>${T(bm.name)}<small>${L('إدارة المكان','Management')}</small></span></button>`:`<button class="brand" data-go="${desk?'hstats':'home'}"><img src="img/logo.png" alt="" width="42" height="22"><span>Loyalty card<small>${desk?L('إدارة AUTO TECH','AUTO TECH desk'):'AUTO TECH'}</small></span></button>`}<div class="items" style="--tabs:${desk?HNAV.length:5}">${(boss?MNAV:desk?HNAV:NAV).map(([r,ic,t])=>`<button data-go="${r}" class="${r==='code'?'mid':''}" ${cur===r?'aria-current="page"':''}>${cur===r?'<i class="pix"></i>':''}${icon(ic)}${r==='hasks'&&openAsks().length?`<em class="cnt1">${openAsks().length}</em>`:''}<span>${T(t)}</span></button>`).join('')}</div>${CUSTOMER||LIVE||boss||SIDE==='company'?'':`<button class="pvb" data-act="preview">${icon('sliders')}<span>${L('حالات المعاينة','Preview states')}</span></button>`}`;
  $('#nav').setAttribute('aria-label',L('التنقل الرئيسي','Main navigation'));
  $('#main').innerHTML=SCREENS[def](id); AFTER[def]?.(id);
}
function render(){ clearInterval(timer); const y=scrollY, f=document.activeElement?.id, sx=[...document.querySelectorAll('.scroll-x')].map(e=>e.scrollLeft); paint(); document.querySelectorAll('.scroll-x').forEach((e,i)=>e.scrollLeft=sx[i]||0); scrollTo(0,y); if(f&&f!=='main') $('#'+CSS.escape(f))?.focus(); }
let from=null;
const readable = (hash,read) => read('#'+hash);
function onRoute(){
  const next=location.hash.slice(1)||(SIDE==='cashier'?'till':SIDE==='manager'?'mstats':SIDE==='company'?'hstats':MERCHANTS.length?'home':'start').replace(/^wallet$/,'home'), prev=route;
  if(next.startsWith('join-')&&(!LIVE||CUSTOMER)){ if(LIVE) S.want1=readCode('#'+next)?.id; const r=readCode('#'+next); history.replaceState(null,'','#add'); onRoute(); r?ACT.found(r):toast(L('الباركود غير صالح','This code isn’t valid'),'info'); return; }
  if(!LIVE) for(const [k,read,use,at] of [['boss',readInvite,startJoin,'mstats'],['link',readLink,useLink,'till']]) if(next.startsWith(k+'-')){ const r=readable(next,read); history.replaceState(null,'','#'+at); if(k==='link') till.store=null; onRoute(); if(!r) toast(L('الرمز غير صالح','This code isn’t valid'),'info'); else setTimeout(()=>use(r),60); return; }
  stopCamera(); if(next!=='home') S.arrange=false;
  if(next===prev) return; if(next!=='maker') { S.edit=S.form=null; }
  const morph = next.startsWith('card-') ? next.slice(5) : prev.startsWith('card-') ? prev.slice(5) : null;
  const swap=()=>{ route=next; S.tab='rewards'; clearInterval(timer); dropBanner(); paint(); scrollTo(0,0); $('#main').focus({preventScroll:true}); };
  if(!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches || !prev) return swap();
  const tagCard=()=>{ const e=morph&&[...document.querySelectorAll(`[data-card="${morph}"]`)].find(x=>{const r=x.getBoundingClientRect(); return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth}); if(e) e.style.viewTransitionName='lcard'; };
  tagCard(); const vt=document.startViewTransition(()=>{ swap(); tagCard(); }); vt.ready.catch(()=>{}); vt.finished.then(()=>document.querySelectorAll('[data-card]').forEach(e=>e.style.viewTransitionName=''),()=>{});
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]'), a=e.target.closest('[data-act]'); const el=a&&g?(g.contains(a)?a:g):a||g; if(!el) return;
  if(el.dataset.act){ const [n,args='']=el.dataset.act.split(':'); const [x,y]=args.split(','); ACT[n]?.(x,y,el); } else go(el.dataset.go);
});
document.addEventListener('submit',e=>{ e.preventDefault(); FORM[e.target.dataset.form]?.(e.target); });
document.addEventListener('input',e=>{ if(e.target.id==='q'){ S.q=e.target.value; const at=e.target.selectionStart; render(); const q=$('#q'); q.focus(); q.setSelectionRange(at,at); } });
addEventListener('hashchange',onRoute);
