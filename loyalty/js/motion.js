/* The wallet as a real stack of cards, and the movement around it.
   Cards move on a spring, can be interrupted at any moment, and only transform and opacity ever animate. */
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
{ // a damped spring written out as a CSS easing curve
  const curve=(z,w)=>{ const d=w*Math.sqrt(1-z*z); return 'linear('+range(41).map(i=>{ const t=i/40; return (1-Math.exp(-z*w*t)*(Math.cos(d*t)+z*w/d*Math.sin(d*t))).toFixed(4); }).join(',')+')'; };
  if(CSS.supports('transition-timing-function','linear(0,1)')){ const r=document.documentElement.style; r.setProperty('--spring',curve(.74,8.6)); r.setProperty('--spring-soft',curve(.9,7.4)); }
}
const W = { open:null, flip:false, seen:false };
const PEEK = 66, EDGE = 13;

const wcard = (m,i) => `<article class="wc" data-id="${m.id}" style="${vars(m)};--i:${i}"><div class="wi"><button class="lcard wf" data-act="wtap:${m.id}" data-card="${m.id}" aria-expanded="false" aria-label="${T(m.name)}">${pattern(m)}<span class="top"><span class="word">${T(m.name)}</span><span class="bal"><b class="n">${m.balance.toLocaleString('en-US')}</b><span>${unit(m)}</span></span></span><span class="foot">${cells(m)}<span>${toGo(m)}</span></span><i class="glare"></i></button>
  <button class="wb" data-act="wflip" tabindex="-1" aria-hidden="true"><span class="qr"></span><span class="wbt"><b>${T(m.name)}</b><span>${L('أظهر الرمز للكاشير','Show this to the cashier')}</span><span class="n">${MEMBER}</span></span></button></div></article>`;

SCREENS.home = () => { const list=mine(), h=NOW.getHours(), scan=`<button class="icon-btn" data-go="add" aria-label="${L('امسح باركود متجر','Scan a store code')}">${icon('scan')}</button>`;
  if(S.arrange&&list.length) return arrangeView(list);
  const head=`<header class="top"><div><p class="mut sm">${h<12?L('صباح الخير','Good morning'):L('مساء الخير','Good evening')}</p><h1>${firstName()||L('بطاقاتي','My cards')}</h1></div><span class="sp"></span>${list.length>1?`<button class="icon-btn" data-act="arrange" aria-label="${L('ترتيب البطاقات','Arrange cards')}">${icon('sort')}</button>`:''}${scan}${bell()}</header>`;
  if(!list.length) return head+empty('wallet',L('ابدأ بأول بطاقة','Start with your first card'),L('امسح باركود أي متجر مشارك وستُضاف بطاقته هنا بنقاطها ومكافآتها.','Scan the code at any participating store and its card is added here, with its points and rewards.'),scanBtn()+(document.body.dataset.example!==undefined?`<button class="btn text" data-act="cexAdd" style="margin:0">${L('أضف بطاقات مثال','Add example cards')}</button>`:''));
  const exp=list.find(m=>m.soon&&m.balance>=m.soon), offers=OFFERS.filter(o=>o.home);
  return `${head}<div class="ws" id="ws">${list.map(wcard).join('')}<div class="wp" id="wp"></div></div>${DB.get('cex')==='on'?`<p class="wfoot">${L('بطاقات مثال، المتاجر والنقاط غير حقيقية.','Example cards. The stores and points aren’t real.')} <button class="link" data-act="cexEnd">${L('أزلها','Remove')}</button></p>`:''}
    <div class="hbelow">${exp?`<button class="note warn" data-go="card-${exp.id}">${icon('hour')}<span class="g">${L(`${pts(exp.soon)} تنتهي في 5 كانون الثاني، ${T(exp.name)}`,`${pts(exp.soon)} expire on 5 January at ${T(exp.name)}`)}</span>${icon('next','s flip')}</button>`:''}
    ${offers.length?`<section><div class="sh"><h2>${L('عروض هذا الأسبوع','Offers this week')}</h2><button class="link" data-go="stores">${L('كل المتاجر','All stores')}</button></div><div class="stack">${offers.map(ticket).join('')}</div></section>`:''}</div>`; };

/* Where every card sits, for the state the stack is in */
function stackLayout(entering){ const ws=$('#ws'); if(!ws) return; const els=[...ws.querySelectorAll('.wc')], w=ws.clientWidth, h=w/1.62, n=els.length, at=els.findIndex(e=>e.dataset.id===W.open), peek=n>8?56:PEEK, ph=at<0?0:$('#wp').offsetHeight;
  let k=0; els.forEach((e,i)=>{ const on=i===at; let y,s=1,z=i+1,d=0;
    if(at<0){ y=i*peek; d=entering?i*46:Math.abs(i-(W.last??i))*14; }
    else if(on){ y=0; z=90; }
    else { y=h+ph+34+k*EDGE; s=.94+.06*(k/(n-1)); d=k*16; k++; }
    e.style.setProperty('--y',y.toFixed(1)+'px'); e.style.setProperty('--s',s.toFixed(3)); e.style.setProperty('--d',d+'ms'); e.style.zIndex=z; e.classList.toggle('open',on); e.classList.toggle('tuck',at>=0&&!on);
    const f=e.querySelector('.wf'); f.setAttribute('aria-expanded',on); });
  ws.classList.toggle('has',at>=0); ws.style.height=(at<0?(n-1)*peek+h:h+ph+34+(n-2)*EDGE+(n>1?84:0))+'px'; }

function countTo(el,to){ if(calm()){ el.textContent=to.toLocaleString('en-US'); return; } const t0=performance.now()+140; const run=t=>{ if(!el.isConnected) return; const p=Math.min(1,Math.max(0,(t-t0)/760)), v=Math.round(to*(1-Math.pow(1-p,4))); el.textContent=v.toLocaleString('en-US'); if(p<1&&el.dataset.run==='1') requestAnimationFrame(run); }; el.dataset.run='1'; el.textContent='0'; requestAnimationFrame(run); }

ACT.wtap = id => { if(W.dragged) return; if(W.open===id){ if(W.flip) return ACT.wflip(); return wclose(); } if(W.open) return wclose(); wopen(id); };
function wopen(id){ const m=M(id), e=$(`.wc[data-id="${id}"]`); if(!e) return; W.open=id; W.flip=false; const r=ready(m).at(-1);
  e.querySelector('.wb .qr').innerHTML=qrSVG('ATL:'+MEMBER.replace(/ /g,'')+':'+Math.floor(Math.random()*9e5+1e5));
  $('#wp').innerHTML=`<div class="wacts"><button class="btn" data-act="wflip">${icon('code')}<span>${L('أظهر رمزي','Show my code')}</span></button><button class="btn quiet" data-go="card-${id}">${L('التفاصيل','Details')}</button></div>${r?`<button class="wgift" data-act="redeem:${id},${m.rewards.indexOf(r)}">${icon('gift')}<span>${T(r[1])}</span><b>${L('استبدل','Redeem')}</b></button>`:''}`;
  stackLayout(); countTo(e.querySelector('.bal b'),m.balance); navigator.vibrate?.(8); if(scrollY>0) scrollTo({top:0,behavior:calm()?'auto':'smooth'}); }
function wclose(){ const e=$('.wc.open'); if(!e) return; W.last=[...e.parentElement.querySelectorAll('.wc')].indexOf(e); e.querySelector('.bal b').dataset.run='0'; W.open=null; W.flip=false; e.classList.remove('turned'); rest(e); stackLayout(); W.last=null; e.querySelector('.wf').focus({preventScroll:true}); }
ACT.wflip = () => { const e=$('.wc.open'); if(!e||W.dragged) return; W.flip=!W.flip; rest(e); e.classList.toggle('turned',W.flip); const b=e.querySelector('.wb'); b.tabIndex=W.flip?0:-1; b.setAttribute('aria-hidden',!W.flip); const t=$('#wp .btn span'); if(t) t.textContent=W.flip?L('أخفِ الرمز','Hide my code'):L('أظهر رمزي','Show my code'); navigator.vibrate?.(8); };

/* An open card leans towards the finger or pointer, and can be pulled down to put it back */
const rest = e => { for(const p of ['--rx','--ry','--py']) e.style.removeProperty(p); e.classList.remove('held'); };
function lean3d(e,ev){ if(calm()) return; const r=e.getBoundingClientRect(), x=(ev.clientX-r.left)/r.width, y=(ev.clientY-r.top)/r.height; if(x<0||x>1||y<0||y>1) return; e.style.setProperty('--ry',((x-.5)*13).toFixed(2)+'deg'); e.style.setProperty('--rx',((.5-y)*11).toFixed(2)+'deg'); e.style.setProperty('--gx',(x*100).toFixed(1)+'%'); e.style.setProperty('--gy',(y*100).toFixed(1)+'%'); }
document.addEventListener('pointermove',ev=>{ if(ev.pointerType!=='mouse'||W.grab) return; const e=$('.wc.open'); if(!e) return; if(ev.target.closest('.wc')===e){ e.classList.add('held'); lean3d(e,ev); } else if(e.classList.contains('held')) rest(e); });
document.addEventListener('pointerdown',ev=>{ const e=ev.target.closest('.wc.open'); if(!e||ev.button) return; W.dragged=false; const y0=ev.clientY, t0=ev.timeStamp; W.grab=true; e.classList.add('held'); lean3d(e,ev); let dy=0;
  const move=m=>{ dy=m.clientY-y0; if(Math.abs(dy)>7) W.dragged=true; if(W.dragged){ e.style.setProperty('--py',(dy>0?dy:-Math.sqrt(-dy)*2.4).toFixed(1)+'px'); } lean3d(e,m); };
  const up=m=>{ removeEventListener('pointermove',move); removeEventListener('pointerup',up); removeEventListener('pointercancel',up); W.grab=false; const fast=dy/Math.max(1,m.timeStamp-t0)>.55; rest(e); if(W.dragged&&(dy>95||(fast&&dy>30))) wclose(); setTimeout(()=>W.dragged=false,40); };
  addEventListener('pointermove',move); addEventListener('pointerup',up); addEventListener('pointercancel',up); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&W.open&&!document.querySelector('dialog')) wclose(); });
addEventListener('resize',()=>stackLayout());

/* The cards are dealt out once, when the app opens */
let lastScreen='';
AFTER.home = () => { const ws=$('#ws'); if(!ws){ W.open=null; return; } const enter=!W.seen&&!calm(), again=lastScreen==='home'&&W.open&&M(W.open)?.joined?W.open:null; W.open=null; W.flip=false;
  W.seen=true; if(enter){ ws.classList.add('deal'); stackLayout(true); ws.offsetHeight; requestAnimationFrame(()=>requestAnimationFrame(()=>ws.classList.remove('deal'))); }
  else { ws.classList.add('still'); stackLayout(); if(again) wopen(again); ws.offsetHeight; requestAnimationFrame(()=>ws.classList.remove('still')); } };
{ const base=paint; paint=()=>{ base(); lastScreen=document.body.dataset.screen; }; }

/* Moving between screens: forwards and back go opposite ways */
const depth = r => ['start','home','history','code','nearby','stores','profile'].indexOf(r)+1 || 20;
{ const base=onRoute; removeEventListener('hashchange',base); onRoute=()=>{ const next=location.hash.slice(1)||'start'; document.documentElement.dataset.way = depth(next)<depth(route) ? 'back' : 'on'; base(); }; addEventListener('hashchange',()=>onRoute()); }
