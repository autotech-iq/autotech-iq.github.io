/* The cashier's side. One device is linked to one store. Type the amount, scan the customer, done.
   No server yet: balances and the day's list live on this device. When the customer app runs in the
   same browser (admin.html, or both pages on one site) their card is updated as well. */
const till = Object.assign({ store:null, ledger:{}, log:[], used:[] }, DB.get('till')||{});
const saveTill = () => { till.log=till.log.slice(0,4000); till.used=till.used.slice(-400); return DB.set('till',till); };
const tillStore = () => { const r=till.store&&(STORES.find(s=>s.id===till.store.id)||till.store); return r?asStore(r):null; };
const memberShow = n => n.replace(/(\d{4})(?=\d)/g,'$1 ');
const myCard = n => n===MEMBER.replace(/ /g,'') ? MERCHANTS.find(m=>m.id===till.store.id) : null;
const isMine = n => SIDE!=='cashier' ? n===MEMBER.replace(/ /g,'') : !!myCard(n);
const balanceOf = n => isMine(n) ? myCard(n)?.balance : till.ledger[till.store.id+n];
const today = () => till.log.filter(o => o.store===till.store?.id && daysAgo(o.ts)===0);
const doubled = m => OFFERS.some(o=>o.m===m.id&&o.kind==='x2');
const earn = (m,v) => (m.ord?v:Math.round(v*m.per1000/1000))*(doubled(m)?2:1);
const due = m => m.ord ? S.cnt : +S.amt||0;   // what this purchase counts: orders, or the amount paid
const opSum = o => o.n ? orders(o.n) : money(o.amt);
const crew = () => people().filter(p=>p.on);
const clock = ts => { const d=new Date(ts); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
S.amt = ''; S.cnt = 1;

/* A ready example: an invented store with a short day behind it. Leaving it removes everything it added. */
const EX = 'mithal', EXC = '482710935561', inEx = () => till.store?.id===EX;
const EXRW = { points:[[200,'كرواسون'],[500,'قهوة مجانية'],[1000,'كيكة كاملة']], orders:[[5,'كرواسون'],[10,'قهوة مجانية'],[25,'كيكة كاملة']] };
function loadExample(sys='points'){ const o=sys==='orders'; const now=Date.now(), day0=new Date().setHours(0,0,0,0), at=min=>Math.max(day0+1000-min,now-min*6e4), op=(min,o)=>({id:at(min),ts:at(min),store:EX,...o});
  till.store={id:EX,name:'كافيه المثال',colour:'#0D3B29',design:'mithal',cat:'food',rate:10,area:'بغداد',rewards:EXRW[sys],...(o&&{sys})}; S.cnt=1; S.amt='';
  if(o){ till.log.unshift(op(4,{kind:'add',member:'731520468890',amt:0,n:1,pts:1}),op(19,{kind:'voucher',member:'609144827735',pts:10,what:['قهوة مجانية','قهوة مجانية']}),op(33,{kind:'add',member:'609144827735',amt:0,n:2,pts:2}),op(58,{kind:'add',member:EXC,amt:0,n:1,pts:1})); Object.assign(till.ledger,{[EX+'731520468890']:1,[EX+'609144827735']:2,[EX+EXC]:8}); saveTill(); return; }
  till.log.unshift(op(4,{kind:'add',member:'731520468890',amt:12500,pts:125}),op(19,{kind:'voucher',member:'609144827735',pts:500,what:['قهوة مجانية','قهوة مجانية']}),op(33,{kind:'add',member:'609144827735',amt:30000,pts:300}),op(58,{kind:'add',member:EXC,amt:6000,pts:60}));
  Object.assign(till.ledger,{[EX+'731520468890']:125,[EX+'609144827735']:80,[EX+EXC]:420}); saveTill(); }
const exStore = () => ({id:EX,name:'كافيه المثال',colour:'#0D3B29',design:'mithal',cat:'food',rate:10,area:'بغداد',rewards:EXRW.points});
function dropExample(){ till.by=null; till.staff=null; till.log=till.log.filter(o=>o.store!==EX); for(const k of Object.keys(till.ledger)) if(k.startsWith(EX)) delete till.ledger[k]; till.store=null; S.amt=''; saveTill(); }
ACT.example = () => { loadExample(); if(route==='till') render(); else go('till'); };
ACT.exSys = v => { const by=till.by; dropExample(); till.by=by; loadExample(v); render(); };
ACT.exampleEnd = () => { dropExample(); go('tillsetup'); };
ACT.exMember = () => tillCode('ATL:'+EXC+':1');
ACT.exVoucher = () => tillCode(`ATLV:${EX}:${EXC}:${tillStore().rewards[0][0]}:${Math.floor(1e5+Math.random()*9e5)}:${Date.now()+6e5}`);

const finderBox = t => `<div class="finder" id="finder"><video id="cam" playsinline muted hidden></video><span class="cr"></span><div class="ph">${icon('code')}<p>${t}</p><button class="btn inv" data-act="camera">${icon('scan')}${L('افتح الكاميرا','Open camera')}</button></div></div>`;
const uploadBtn = () => `<label class="btn quiet wide upl">${icon('up')}${L('ارفع صورة الرمز','Upload a photo of the code')}<input type="file" id="qrfile" accept="image/*"></label>`;
const typeBox = (form,label,mode,max) => `<form data-form="${form}" class="field" novalidate><label for="scode">${label}</label><div class="codein" dir="ltr"><div class="input"><input id="scode" autocomplete="off" inputmode="${mode}" maxlength="${max}"></div><button class="btn">${L('متابعة','Continue')}</button></div></form>`;

/* Amount */
SCREENS.till = () => { const m=tillStore(), a=+S.amt||0, ops=today();
  if(paused(m.id)) return `<header class="th">${mark(m,44)}<div class="g"><h1>${T(m.name)}</h1></div><button class="icon-btn" data-act="tillMenu" aria-label="${L('خيارات الجهاز','Device options')}">${icon('more')}</button></header>${empty('list',L('المتجر متوقف حالياً','This store is paused'),L('لا يمكن تسجيل العمليات الآن. على المدير التواصل مع AUTO TECH.','Purchases can’t be recorded now. The manager should contact AUTO TECH.'))}`;
  return `<div class="tillp" style="${vars(m)}"><header class="th">${mark(m,44)}<div class="g"><h1>${T(m.name)}</h1>${crew().length?`<button class="xs who" data-act="whoSheet">${clean(crew().find(p=>p.id===till.by)?.name||L('اختر اسمك','Choose your name'))}</button>`:`<p class="xs mut">${L('كاشير','Cashier')}</p>`}</div><button class="icon-btn" data-go="tilllog" aria-label="${L('عمليات اليوم','Today’s list')}">${icon('list')}</button><button class="icon-btn" data-act="tillMenu" aria-label="${L('خيارات الجهاز','Device options')}">${icon('more')}</button></header>
    ${inEx()?`<p class="note ex"><span class="g"><b class="b">${L('هذا مثال','This is an example')}</b><br>${L('المتجر والعمليات غير حقيقية.','The store and its list aren’t real.')}</span><button class="link" data-act="exampleEnd">${L('ابدأ بمتجري','Use my store')}</button></p>${seg('exSys',m.ord?'orders':'points',[['points',L('بالنقاط','By points')],['orders',L('بعدد الطلبات','By orders')]],L('نظام المثال','Example system'))}`:''}
    <div class="tgrid"><section class="pad">${m.ord?`<p class="mut">${L('عدد الطلبات','Number of orders')}</p><div class="step" dir="ltr"><button data-act="cnt:-1" aria-label="${L('أقل','Fewer')}" ${S.cnt>1?'':'disabled'}>−</button><b class="n" id="cntv" aria-live="polite">${S.cnt}</b><button data-act="cnt:1" aria-label="${L('أكثر','More')}" ${S.cnt<20?'':'disabled'}>+</button></div><p class="gain" id="gain">${gainText(m,S.cnt)}</p>`:`<p class="mut" id="amtl">${L('مبلغ الشراء','Purchase amount')}</p><p class="amount" aria-live="polite"><b class="n" id="amtv">${a.toLocaleString('en-US')}</b> <span>${L('د.ع','IQD')}</span></p><p class="gain" id="gain">${gainText(m,a)}</p>
      <div class="keys" dir="ltr">${['1','2','3','4','5','6','7','8','9','000','0','del'].map(k=>`<button data-act="key:${k}" ${k==='del'?`aria-label="${L('حذف رقم','Delete digit')}"`:''}>${k==='del'?icon('del'):k}</button>`).join('')}</div>`}
      <button class="btn wide big" id="goscan" data-act="tillScan" ${a||m.ord?'':'disabled'}>${icon('scan')}${L('امسح رمز الزبون','Scan the customer’s code')}</button><button class="btn quiet wide" data-act="tillVoucher">${icon('gift')}${L('استلام قسيمة مكافأة','Accept a reward voucher')}</button></section>
    <section class="tside"><div class="sh"><h2>${L('آخر العمليات','Latest')}</h2><button class="link" data-go="tilllog">${L('الكل','See all')}</button></div>${ops.length?`<div class="rows">${ops.slice(0,5).map(opRow).join('')}</div>`:`<p class="mut">${L('لا عمليات اليوم بعد.','Nothing yet today.')}</p>`}</section></div></div>`; };
const gainText = (m,a) => m.ord ? (doubled(m)?`<span class="tag blue">${L('اليوم كل طلب يُحسب طلبين','Today each order counts twice')}</span>`:`<span class="mut sm">${L('كل طلب يُحسب واحداً على بطاقة الزبون','Each order counts as one on the customer’s card')}</span>`) : a ? `<span class="tag good"><span>+${pts(earn(m,a))}</span></span>` : doubled(m) ? `<span class="tag blue">${L('نقاط مضاعفة اليوم','Double points today')}</span>` : `<span class="mut sm">${L(`${pts(m.per1000)} لكل ${money(1000)}`,`${pts(m.per1000)} per ${money(1000)}`)}</span>`;
const opRow = o => `<button class="row ${o.undone?'gone':''}" data-act="op:${o.id}"><span class="ico">${icon(o.kind==='add'?'plus':'gift')}</span><span class="g"><span class="b">${o.kind==='add'?opSum(o):clean(T(o.what))}</span><span class="sm mut"><span class="n">${memberShow(o.member)}</span></span></span><span class="e"><span class="${o.undone?'dim':o.kind==='add'?'plus':'minus'}">${o.undone?L('أُلغيت','Undone'):o.kind==='add'?`<span class="n">+${o.pts.toLocaleString('en-US')}</span>`:L('سُلّمت','Handed over')}</span><br><span class="xs mut n">${clock(o.ts)}</span></span></button>`;
ACT.key = k => { let v=S.amt; v = k==='del' ? v.slice(0,-1) : (v+k).replace(/^0+/,''); if(v.length>8) return; S.amt=v; const a=+v||0, m=tillStore(); $('#amtv').textContent=a.toLocaleString('en-US'); $('#gain').innerHTML=gainText(m,a); $('#goscan').disabled=!a; };
addEventListener('keydown',e => { if(route!=='till'||document.querySelector('dialog')||e.ctrlKey||e.metaKey||e.altKey) return; if($('#cntv')){ if('+=-'.includes(e.key)) ACT.cnt(e.key==='-'?-1:1); else if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON') ACT.tillScan(); return; } if(!$('#amtv')) return; const d=digits(e.key); if(/^\d$/.test(d)){ ACT.key(d); } else if(e.key==='Backspace') ACT.key('del'); else if(e.key==='Enter'&&+S.amt&&document.activeElement?.tagName!=='BUTTON') ACT.tillScan(); });
ACT.cnt = d => { S.cnt=Math.min(20,Math.max(1,S.cnt+ +d)); const [a,b]=document.querySelectorAll('.step button'), v=$('#cntv'); v.textContent=S.cnt; a.disabled=S.cnt<=1; b.disabled=S.cnt>=20; v.classList.remove('pop'); v.offsetWidth; v.classList.add('pop'); };
ACT.tillScan = () => { S.want='member'; go('tillscan'); };
ACT.tillVoucher = () => { S.want='voucher'; go('tillscan'); };

/* Scan: either code is accepted here, whichever button led to it */
SCREENS.tillscan = () => { if(paused(tillStore().id)) return SCREENS.till(); const m=tillStore(), a=due(m), v=S.want==='voucher'||!a, pv=SIDE==='all'?DB.get('voucher'):null, live=pv&&pv.ends>Date.now()&&pv.pass.split(':')[1]===m.id&&!till.used.includes(pv.pass.split(':')[4]);
  return `${bar(v?L('قسيمة مكافأة','Reward voucher'):L('رمز الزبون','Customer’s code'),{back:'till'})}<div class="scanp tsc">${v?'':`<div class="due"><span class="mut">${m.ord?L('هذه العملية','This purchase'):money(a)}</span><b class="plus">${m.ord?'':'+'}${pts(earn(m,a),m)}</b></div>`}
    ${finderBox(v?L('وجّه الكاميرا إلى قسيمة الزبون','Point the camera at the customer’s voucher'):L('اطلب من الزبون فتح «رمزي» ثم وجّه الكاميرا إليه','Ask the customer to open My code, then point the camera at it'))}
    <div class="alt"><p class="help err" id="scanErr" role="alert"></p>${inEx()?`<button class="btn wide" data-act="${v?'exVoucher':'exMember'}">${icon(v?'gift':'user')}${v?L('جرّب بقسيمة المثال','Use the example voucher'):L('جرّب بزبون المثال','Use the example customer')}</button>`:SIDE==='all'?(v?(live?`<button class="btn wide" data-act="tryVoucher">${icon('user')}${L('استخدم قسيمة زبون المعاينة','Use the preview customer’s voucher')}</button>`:`<p class="note">${icon('info')}<span class="g">${L('للتجربة: استبدل مكافأة من تطبيق الزبون ثم ارجع إلى هنا.','To try this: redeem a reward in the customer app, then come back.')}</span></p>`):`<button class="btn wide" data-act="tryMember">${icon('user')}${L('استخدم زبون المعاينة','Use the preview customer')}</button>`):''}
    ${uploadBtn()}${v?'':typeBox('member',L('أو اكتب رقم العضوية المكتوب تحت رمز الزبون','Or type the member number under the customer’s code'),'numeric',16)}</div></div>`; };
AFTER.tillscan = () => { if(S.camOk&&!stream) ACT.camera(); };
ACT.tryMember = () => tillCode('ATL:'+MEMBER.replace(/ /g,'')+':1');
ACT.tryVoucher = () => tillCode(DB.get('voucher')?.pass||'');
FORM.member = () => { const v=digits($('#scode').value).replace(/\D/g,''); if(v.length!==12) return scanFail(L('رقم العضوية 12 رقماً','A member number has 12 digits')); stopCamera(); addPoints(v); };

/* Every code the till can meet. Returns true when the camera can stop. */
function tillCode(text){ text=String(text).trim(); const m=tillStore();
  if(!m||route==='tillsetup'){ const r=readLink(text); if(!r){ scanFail(readCode(text)?POSTER_NOTE()+' '+L('رمز الربط يظهر في تطبيق المدير.','The link code is in the manager app.'):readInvite(text)?L('هذه دعوة مدير، وليست رمز ربط','This is a manager’s invitation, not a link code'):L('هذا ليس رمز ربط','This isn’t a link code')); return false; } return useLink(r); }
  let x; if(x=/^ATL:(\d{12}):\d+$/.exec(text)){ if(m.ord&&S.want==='voucher'){ scanFail(L('هذا رمز زبون، وليس قسيمة. ارجع واختر «امسح رمز الزبون».','This is a customer’s code, not a voucher. Go back and choose Scan the customer’s code.')); return false; } if(!due(m)){ scanFail(L('هذا رمز زبون. ارجع واكتب المبلغ أولاً.','This is a customer’s code. Go back and type the amount first.')); return false; } stopCamera(); addPoints(x[1]); return true; }
  if(x=/^ATLV:([a-z0-9]{4,14}):(\d{12}):(\d{1,7}):(\d{6}):(\d{13})$/.exec(text)){ const [,sid,member,cost,code,ends]=x, r=m.rewards.find(r=>r[0]===+cost);
    const bad = sid!==m.id ? L('هذه القسيمة لمتجر آخر','This voucher is for another store') : till.used.includes(code) ? L('هذه القسيمة استُلمت من قبل','This voucher was already used') : +ends<Date.now() ? L('انتهت صلاحية القسيمة. اطلب من الزبون مراجعة رصيده.','This voucher has expired. Ask the customer to check their balance.') : !r ? L('هذه المكافأة لم تعد متاحة','This reward is no longer offered') : '';
    if(bad){ scanFail(bad); return false; } stopCamera(); S.pass={member,cost:+cost,code,what:r[1]};
    sheet(L('سلّم المكافأة','Hand over the reward'),`<div class="scanned" style="${vars(m)}">${pattern(m)}<span class="word">${T(m.name)}</span><strong class="give">${T(r[1])}</strong><span>${pts(+cost,m)}</span></div><p class="mut">${L('سلّم المكافأة للزبون ثم أكّد. القسيمة تُستخدم مرة واحدة.','Give the reward to the customer, then confirm. A voucher works once.')}</p><button class="btn wide big" data-act="give">${icon('check')}${L('سلّمتها','Handed over')}</button><button class="btn quiet wide" data-act="close">${L('إلغاء','Cancel')}</button>`); return true; }
  scanFail(readCode(text)?L('هذا ملصق متجر، وليس رمز زبون','This is a store poster, not a customer’s code'):L('رمز غير معروف. اطلب من الزبون فتح «رمزي» في تطبيقه.','Unknown code. Ask the customer to open My code in the app.')); return false; }

function addPoints(member){ const m=tillStore(), n=m.ord?S.cnt:0, amt=n?0:+S.amt, p=earn(m,n||amt), id=Date.now(), cnt=n?{n}:{}, had=balanceOf(member), isNew=had===undefined, before=had||0, after=before+p;
  if(isMine(member)){ let c=myCard(member); if(!c){ const mo=l=>NOW.toLocaleDateString(l,{month:'long',year:'numeric'}); c=hydrate({...m.raw,balance:0,since:[mo('ar-IQ-u-nu-latn'),mo('en-GB')]}); MERCHANTS.unshift(c); }
    c.balance=after; TX.unshift({m:m.id,d:0,ts:id,at:hm(),amt,...cnt,pts:p,op:id}); NOTES.unshift({id,op:id,ts:id,at:hm(),d:0,type:'points',m:m.id,new:true,t:n?['سُجّل طلبك','Your order was counted']:[`أُضيفت ${p} نقطة`,`${p} points added`],b:n?orderNote(c):[`مشتريات بقيمة ${amt.toLocaleString('en-US')} د.ع، ${m.name[0]}`,`IQD ${amt.toLocaleString('en-US')} purchase, ${m.name[1]}`],go:'card-'+m.id}); save(); }
  else till.ledger[m.id+member]=after;
  till.log.unshift({id,ts:id,store:m.id,kind:'add',member,amt,...cnt,pts:p,by:till.by}); saveTill(); S.amt=''; S.cnt=1; go('till');
  const won=m.rewards.filter(r=>r[0]>before&&r[0]<=after).at(-1), goal=m.rewards.find(r=>r[0]>before)||m.rewards.at(-1);
  setTimeout(()=>sheet(n?L(n===1?'سُجّل الطلب':'سُجّلت الطلبات',n===1?'Order counted':'Orders counted'):L('أُضيفت النقاط','Points added'),`<div class="scanned" style="${vars(m)}">${pattern(m)}<span class="n">${memberShow(member)}</span><b class="n">+${p.toLocaleString('en-US')}</b>${cells({...m,balance:after,rewards:[goal]},{n:20,cols:10,gap:5,play:true,from:Math.min(1,before/goal[0])})}<span>${L('الرصيد الآن','Balance now')} ${n?pts(after,m):num(after)}</span></div>
    ${won?`<p class="note">${icon('gift')}<span class="g">${L('أخبر الزبون: فتح مكافأة ','Tell the customer they unlocked: ')}<b>${T(won[1])}</b></span></p>`:isNew?`<p class="note">${icon('user')}<span class="g">${L('زبون جديد في متجرك. هذه أول عملية له.','A new customer at your store. This is their first purchase.')}</span></p>`:''}
    <button class="btn wide big" data-act="close">${L('عملية جديدة','New purchase')}</button><button class="btn quiet wide" data-act="undo:${id}">${icon('undo')}${L('تراجع','Undo')}</button>`),60); }
ACT.give = () => { const v=S.pass, m=tillStore(), id=Date.now(), k=m.id+v.member; if(!v||till.used.includes(v.code)) return closeSheet(); till.used.push(v.code); if(!isMine(v.member)&&till.ledger[k]!==undefined) till.ledger[k]=Math.max(0,till.ledger[k]-v.cost);
  till.log.unshift({id,ts:id,store:m.id,kind:'voucher',by:till.by,member:v.member,pts:v.cost,what:m.raw.rewards.filter(r=>r[0]===v.cost).map(r=>[r[1],r[1]])[0]}); saveTill(); S.pass=null; go('till'); toast(L('سُجّل تسليم المكافأة','Reward recorded')); };

/* Undo a purchase */
ACT.undo = id => { const o=till.log.find(o=>o.id==id); if(!o||o.undone||o.kind!=='add') return; const b=balanceOf(o.member)??0; if(b<o.pts){ closeSheet(); toast(L('الزبون استخدم هذا الرصيد، لا يمكن التراجع','The customer already used this balance'),'info'); return; }
  const c=isMine(o.member)&&myCard(o.member); if(c){ c.balance-=o.pts; for(const a of [TX,NOTES]){ const i=a.findIndex(t=>t.op===o.id); if(i>=0) a.splice(i,1); } save(); } else till.ledger[o.store+o.member]=b-o.pts;
  o.undone=true; saveTill(); closeSheet(); render(); toast(L('أُلغيت العملية وعاد رصيد الزبون كما كان','Purchase undone and the balance put back'),'undo'); };
ACT.op = id => { const o=till.log.find(o=>o.id==id); sheet(L('تفاصيل العملية','Details'),`<dl class="sum"><div><dt>${L('الزبون','Customer')}</dt><dd class="n">${memberShow(o.member)}</dd></div><div><dt>${L('الوقت','Time')}</dt><dd class="n">${clock(o.ts)}</dd></div>${o.kind==='add'?`<div><dt>${o.n?L('الطلبات','Orders'):L('المبلغ','Amount')}</dt><dd>${opSum(o)}</dd></div><div class="tot"><dt>${o.n?L('أُضيف إلى البطاقة','Added to the card'):L('النقاط','Points')}</dt><dd><span class="n">+${o.pts.toLocaleString('en-US')}</span></dd></div>`:`<div><dt>${L('المكافأة','Reward')}</dt><dd>${clean(T(o.what))}</dd></div><div class="tot"><dt>${L('قيمتها','Cost')}</dt><dd>${pts(o.pts,tillStore())}</dd></div>`}</dl>${o.undone?`<p class="mut">${L('أُلغيت هذه العملية.','This purchase was undone.')}</p>`:o.kind==='add'?`<button class="btn danger wide" data-act="undo:${o.id}">${icon('undo')}${L('تراجع عن العملية','Undo this purchase')}</button>`:''}`); };

/* Today */
SCREENS.tilllog = () => { const ops=today(), ok=ops.filter(o=>!o.undone), add=ok.filter(o=>o.kind==='add'), sum=(a,k)=>a.reduce((n,o)=>n+o[k],0);
  return `${bar(L('عمليات اليوم','Today'),{back:'till'})}<div class="tlog"><dl class="facts"><div><dt>${L('عمليات','Purchases')}</dt><dd>${num(add.length)}</dd></div><div><dt>${tillStore().ord?L('طلبات سُجّلت','Orders counted'):L('نقاط مُنحت','Points given')}</dt><dd>${num(tillStore().ord?add.reduce((k,o)=>k+(o.n||0),0):sum(add,'pts'))}</dd></div><div><dt>${L('مكافآت سُلّمت','Rewards given')}</dt><dd>${num(ok.length-add.length)}</dd></div></dl>${add.length&&!tillStore().ord?`<p class="sale"><span class="mut">${L('مجموع المبيعات المسجّلة','Recorded sales')}</span><b>${money(sum(add,'amt'))}</b></p>`:''}${ops.length?`<div class="rows">${ops.map(opRow).join('')}</div>`:empty('list',L('لا عمليات اليوم بعد','Nothing yet today'),L('امسح رمز الزبون عند الشراء لتظهر العملية هنا.','Scan a customer’s code at a purchase to see it here.'),`<button class="btn" data-go="till">${L('عملية جديدة','New purchase')}</button>`)}</div>`; };

/* Device */
function linkTill(r,staff=null){ till.store=lean((({balance,since,...x})=>x)(r)); till.staff=staff; till.by=null; till.byTs=0; S.whoId=null; saveTill(); S.amt=''; S.cnt=1; if(route==='till') render(); else go('till'); toast(L('الجهاز جاهز','This device is ready')); }
ACT.tillLink = id => linkTill(STORES.find(s=>s.id===id));
ACT.tillMenu = () => sheet(L('خيارات الجهاز','Device options'),`${seg('lang',S.lang,[['ar','العربية'],['en','English']],L('اللغة','Language'))}${seg('tillLook',S.look,[['light',L('فاتح','Light')],['dark',L('داكن','Dark')]],L('المظهر','Appearance'))}${onNow()?.pin?`<button class="btn quiet wide" data-act="endShift">${icon('out')}${L('أنهِ الشفت','End shift')}</button>`:''}<button class="btn quiet wide" data-act="unlink">${icon('link')}${L('اربط الجهاز بمتجر آخر','Link to another store')}</button>`);
ACT.tillLook = v => { closeSheet(); ACT.look(v); };
ACT.unlink = () => sheet(L('ربط الجهاز بمتجر آخر؟','Link to another store?'),`<p class="mut">${L('عمليات هذا المتجر تبقى محفوظة على الجهاز وتعود إذا ربطته به مجدداً.','This store’s list stays on the device and comes back if you link to it again.')}</p><button class="btn wide" data-act="unlinkYes">${L('متابعة','Continue')}</button><button class="btn quiet wide" data-act="close">${L('إلغاء','Cancel')}</button>`);
ACT.unlinkYes = () => { if(inEx()) dropExample(); till.store=null; till.by=null; till.staff=null; saveTill(); S.amt=''; closeSheet(); go('tillsetup'); };

/* Two pages open on one site: when the till adds points, the customer's page shows them */
addEventListener('storage',e => { if(e.key==='atl-till'&&SIDE!=='customer'){ Object.assign(till,DB.get('till')||{}); if(TILL.includes(route)&&!document.querySelector('dialog')) render(); }
  if(!['atl-cards','atl-tx','atl-notes'].includes(e.key)) return; const f=(a,k,h)=>a.splice(0,a.length,...(DB.get(k)||[]).map(h)); f(MERCHANTS,'cards',hydrate); f(TX,'tx',t=>({...t,d:daysAgo(t.ts)})); f(NOTES,'notes',n=>({...n,d:daysAgo(n.ts)})); if(SIDE==='customer'&&!document.querySelector('dialog')) render(); });

if(SIDE==="cashier" && document.body.dataset.example!==undefined && !DB.get('till')) loadExample();
