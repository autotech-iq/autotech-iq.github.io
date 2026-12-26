/* The app starts empty. Cards the person adds, their transactions and notifications are kept
   in this browser only (localStorage). Replace load/save here with API calls later. */
const NOW = new Date();
/* The live app keeps its data on the server (js/live.js). Without data-live the pages are a demo kept in this browser. */
const LIVE = document.body.dataset.live!==undefined;
/* One app for everyone. The sign-in says whose account it is, and this opens that person's side of it. */
if(LIVE){ let r=null; try{ r=JSON.parse(localStorage.getItem('lc-role')) }catch{} document.body.dataset.side=['cashier','manager','company'].includes(r)?r:'customer'; }
const hm = () => { const d=new Date(); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const CATS = [['all',['الكل','All']],['food',['طعام وقهوة','Food and coffee']],['shop',['تسوّق','Shopping']],['care',['عناية وصحة','Care']],['life',['ثقافة وترفيه','Culture and fun']]];
const OFFERS = [];   // offers will come from the merchant dashboard

/* Designs made for one store each. To add one: put the picture (1200 by 741, no writing on it) in img/designs
   and describe it here. A store's code carries the design's name, so it shows on every phone.
   bg, fg, tint: background, text and pressed colours. mark: a 24 by 24 drawing. font: the name's lettering. */
const DESIGNS = {
  dijla:{ t:['نهر دجلة','The Tigris'], art:'img/designs/dijla.svg', bg:'#3B0F17', fg:'#FBE3D3', tint:'#54202A', font:'Aref Ruqaa', size:1.16, shape:'50%', mark:'<path d="M12 2.500c5.500 0 8 4.500 8 9.500s-2.500 9.500-8 9.500S4 17 4 12s2.500-9.500 8-9.500z" fill="currentColor"/><path d="M14.500 2c-6 4.500 1.500 7.500-2 11-2 2-4 4-2.500 9" fill="none" stroke="var(--mb)" stroke-width="2.200"/>' },
  raff:{ t:['صفحات مفتوحة','Open pages'], art:'img/designs/raff.svg', bg:'#20174F', fg:'#ECE8FF', tint:'#362A78', font:'Reem Kufi', size:1.08, shape:'8px', mark:'<path d="M12 21C10 16.500 7 14 2 13V4c5 1 8.500 4 10 8.500C13.500 8 17 5 22 4v9c-5 1-8 3.500-10 8z" fill="currentColor"/>' },
  yasmin:{ t:['ياسمين','Jasmine'], art:'img/designs/yasmin.svg', bg:'#F4BECA', fg:'#5A0F2A', tint:'#EDA9B9', font:'Lemonada', size:.86, shape:'50% 50% 50% 12px', mark:'<g fill="currentColor"><ellipse cx="12" cy="6" rx="3.300" ry="5"/><ellipse cx="12" cy="6" rx="3.300" ry="5" transform="rotate(72 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="5" transform="rotate(144 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="5" transform="rotate(216 12 12)"/><ellipse cx="12" cy="6" rx="3.300" ry="5" transform="rotate(288 12 12)"/></g>' },
  midan:{ t:['مضمار الركض','Running track'], art:'img/designs/midan.svg', bg:'#FF6432', fg:'#2B0900', tint:'#F2531F', font:'Changa', size:1.06, shape:'6px', mark:'<path d="M2 20 9 4h4L6 20zM10 20l7-16h5l-7 16z" fill="currentColor"/>' },
  sama:{ t:['عدسات','Lenses'], art:'img/designs/sama.svg', bg:'#0B3350', fg:'#E6F5FD', tint:'#174A6E', font:'Almarai', size:.96, shape:'50%', mark:'<circle cx="8.500" cy="12" r="6.500" fill="none" stroke="currentColor" stroke-width="2.400"/><path d="M15.500 5.500a6.500 6.500 0 0 1 0 13 8 8 0 0 0 0-13z" fill="#FFC25C"/>' },
  mithal:{ t:['شمس ونخيل','Sun and palms'], art:'img/designs/mithal.svg', bg:'#0D3B29', fg:'#E9F7DC', tint:'#1A5740', font:'El Messiri', size:1.06, shape:'14px', mark:'<circle cx="12" cy="8.500" r="5" fill="#F0B24A"/><path d="M12 22C6 21 2.500 17.500 2 12c5 .5 9 3.500 10 8 1-4.500 5-7.500 10-8-.5 5.500-4 9-10 10z" fill="currentColor"/>' },
};

/* Older ready-made looks, kept so cards made before still open: a pattern and mark (js/art.js), a wordmark font and a mark shape */
const LOOKS = {
  waves:{ t:['أمواج','Waves'], font:'Aref Ruqaa', size:1.16, shape:'50%' },
  arches:{ t:['أقواس','Arches'], font:'Rakkas', size:1.2, shape:'50% 50% 10px 10px' },
  bars:{ t:['أعمدة','Bars'], font:'Reem Kufi', size:1.08, shape:'8px' },
  leaves:{ t:['أوراق','Leaves'], font:'El Messiri', size:1.06, shape:'14px' },
  flowers:{ t:['أزهار','Flowers'], font:'Lemonada', size:.86, shape:'50% 50% 50% 12px' },
  diamonds:{ t:['معيّنات','Diamonds'], font:'Marhey', size:1, shape:'30% 14px 30% 14px' },
  circles:{ t:['دوائر','Circles'], font:'Almarai', size:.96, shape:'50%' },
  lanes:{ t:['مسارات','Lanes'], font:'Changa', size:1.06, shape:'6px' },
};
const COLOURS = [['#5A1B24',['عنابي','Burgundy']],['#F4B63C',['أصفر','Yellow']],['#D9D2F8',['بنفسجي فاتح','Lilac']],['#12593B',['أخضر','Green']],['#F5BDC9',['وردي','Pink']],['#FBEBCB',['كريمي','Cream']],['#BDE1F3',['سماوي','Sky']],['#FF6B45',['برتقالي','Orange']]];

/* Text and pattern colours worked out from any background, keeping text readable */
function shades(bg,ink){
  const c=[1,3,5].map(i=>parseInt(bg.slice(i,i+2),16)), mix=(a,b,k)=>'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,'0')).join('');
  const l=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4}), lum=.2126*l[0]+.7152*l[1]+.0722*l[2], dark=ink?ink==='light':lum<.18;
  return { bg, fg: dark?mix(c,[255,255,255],.88):mix(c,[0,0,0],.8), tint: dark?mix(c,[255,255,255],.13):mix(c,[0,0,0],.07) };
}

const MEM = {};
const DB = LIVE ? { get:k=>MEM[k]??null, set(k,v){ MEM[k]=v; return true } } : { get(k){ try{ return JSON.parse(localStorage.getItem('atl-'+k)) }catch{ return null } }, set(k,v){ try{ localStorage.setItem('atl-'+k,JSON.stringify(v)); return true }catch{ return false } } };
const clean = s => String(s).replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
/* Turns a saved card into what the screens draw. Text typed by people is escaped here. */
const PLAIN={ font:'Readex Pro', size:.98, shape:'14px' };
function hydrate(r){ const d=DESIGNS[r.design], k=d||LOOKS[r.look]||PLAIN, own=r.art||r.logo, both=s=>[clean(s),clean(s)];
  return { raw:r, id:r.id, name:both(r.name), cat:r.cat, kind:(CATS.find(c=>c[0]===r.cat)||CATS[2])[1], ...(d&&!own?{bg:d.bg,fg:d.fg,tint:d.tint}:shades(r.colour,r.ink)), pat:!d&&!own&&LOOKS[r.look]?r.look:'', art:r.art||(d&&!own?d.art:''), logo:r.logo||'', sign:d&&!own?d.mark:'', soft:!!r.art, font:k.font, size:k.size, shape:k.shape,
    area:r.area?both(r.area):null, per1000:r.rate, ord:r.sys==='orders', balance:r.balance, joined:!!r.since, since:r.since, rewards:r.rewards.map(([p,t])=>[p,both(t)]).sort((a,b)=>a[0]-b[0]) }; }
const daysAgo = ts => { const a=new Date(ts), b=new Date(); a.setHours(0,0,0,0); b.setHours(0,0,0,0); return Math.max(0,Math.round((b-a)/864e5)); };
/* Two separate lists:
   STORES     cards made by AUTO TECH, one for each store that signs up
   MERCHANTS  the customer's own cards, in the order they chose, added by scanning a store's code */
const STORES = DB.get('stores') || (DB.get('cards')||[]).map(({balance,since,...r}) => r);
const MERCHANTS = (DB.get('cards')||[]).map(r => hydrate({...r, ...STORES.find(s => s.id===r.id), balance:r.balance, since:r.since}));
const asStore = r => hydrate({...r, balance:0, since:null});
const paused = id => hq.subs[id]?.status==='paused';
const everyStore = () => [...MERCHANTS, ...STORES.filter(s => !paused(s.id) && !MERCHANTS.some(m => m.id===s.id)).map(asStore)];
const TX = (DB.get('tx')||[]).map(t => ({...t, d:daysAgo(t.ts)}));
const NOTES = (DB.get('notes')||[]).map(n => ({...n, d:daysAgo(n.ts)}));
const save = () => { if(LIVE){ sendOrder(); return true; } MERCHANTS.forEach(m => m.raw.balance=m.balance); DB.set('tx',TX); DB.set('notes',NOTES.slice(0,60)); const kept=DB.set('stores',STORES); return DB.set('cards',MERCHANTS.map(m=>STORES.some(s=>s.id===m.id)?lean(m.raw):m.raw))&&kept; };
/* Pictures stay with the store's own record only, so they are saved once */
const lean = ({art,logo,...r}) => r;
let MEMBER = DB.get('member'); if(!MEMBER){ MEMBER=[0,0,0].map(()=>1000+Math.floor(Math.random()*9000)).join(' '); DB.set('member',MEMBER); }

/* What a store's code holds. The card travels inside the code itself, so a scan works on any phone
   without a server. With a real backend the code would hold only the store's id. */
const APP_URL = LIVE ? location.origin+location.pathname.replace(/[^/]*$/,'') : 'https://autotech-iq.github.io/loyalty/';
const newId = () => { const a='abcdefghjkmnpqrstuvwxyz23456789'; let s; do s=[...crypto.getRandomValues(new Uint8Array(6))].map(n=>a[n%a.length]).join(''); while(STORES.some(x=>x.id===s)); return s; };
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0)));
const tuple = r => ([r.id,r.name,r.colour,Object.keys(LOOKS).indexOf(r.look),CATS.findIndex(c=>c[0]===r.cat),r.rate,r.area||'',r.rewards.flat(),r.design||'',...(r.sys==='orders'?[1]:[])]);
const packStore = r => LIVE ? APP_URL+'#join-'+r.id : APP_URL+'#join-'+b64(JSON.stringify(tuple(r)));
/* Reads a scanned code, a link or a typed store number. Returns the store's card, or null. Everything is checked: a code can come from anyone. */
function readCode(text){
  text=String(text).trim(); const at=text.indexOf('#join-');
  if(LIVE){ const id=(at<0?text:text.slice(at+6)).toLowerCase().replace(/[\s-]/g,''); return /^[a-z0-9]{6}$/.test(id)?{id,ask:true}:null; }
  if(at<0) return STORES.find(s => s.id===text.toLowerCase().replace(/[\s-]/g,'')) || null;
  try{ return fromTuple(JSON.parse(unb64(text.slice(at+6)))); }catch{ return null; } }
function fromTuple(t){
  try{ const [id,name,colour,look,cat,rate,area,rw,design='',ord=0]=t, str=(v,n)=>typeof v==='string'&&v.length<=n, int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
    if(!/^[a-z0-9]{4,14}$/.test(id)||!str(name,28)||!name||!/^#[0-9a-f]{6}$/i.test(colour)||!int(look,-1,7)||!str(design,20)||!int(cat,1,CATS.length-1)||!int(rate,1,9999999)||!int(ord,0,1)||!str(area,60)||!Array.isArray(rw)||rw.length<2||rw.length>10||rw.length%2) return null;
    const rewards=[]; for(let i=0;i<rw.length;i+=2){ if(!int(rw[i],1,9999999)||!str(rw[i+1],40)||!rw[i+1]) return null; rewards.push([rw[i],rw[i+1]]); }
    return STORES.find(s => s.id===id) || {id,name,colour,look:Object.keys(LOOKS)[look]||'',design,cat:CATS[cat][0],rate,area,rewards,...(ord&&{sys:'orders'})};
  }catch{ return null } }
