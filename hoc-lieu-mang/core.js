const $ = (s, parent=document) => parent.querySelector(s);
const $$ = (s, parent=document) => Array.from(parent.querySelectorAll(s));
const {chapters:CH,book:BOOK}=COURSE;
const LES=CH.flatMap(c=>c.lessons);
const lookup=new Map(LES.map(l=>[l.id,l]));
const BANK=new Map();
for (const l of LES) {
  l.qids=l.qs.map(([stem,options,explain],i)=>{
    const id=l.id+'.'+(i+1);
    BANK.set(id,{id,lesson:l,stem,options,explain});return id;
  });
}
const ch=n=>CH[Number(n)-1];
const allIds=c=>c.lessons.flatMap(l=>l.qids);
const pathOf=(l,mode='bai')=>'#'+mode+'/'+l.n+'/'+l.j;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich=s=>esc(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
const plain=s=>s.replaceAll('**','');
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim();
const num=(x,d=2)=>Number(x).toLocaleString('vi-VN',{maximumFractionDigits:d});
const pad=x=>String(x).padStart(2,'0');
const pct=(a,b)=>b?Math.round(100*a/b):0;
const ICON={
  net:'<path d="m5 17 7-13 7 13M5 17h14"/><circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><circle cx="12" cy="5" r="3"/>',
  book:'<path d="M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
  quiz:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 9 2 2 5-5M8 15h8"/>',
  timer:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v3m6 3 2-2m-8 4v4l3 2"/>',
  home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  right:'<path d="M4 12h16m-6-6 6 6-6 6"/>',left:'<path d="M20 12H4m6 6-6-6 6-6"/>',next:'<path d="m9 6 6 6-6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  flag:'<path d="M5 21V4c5-5 9 5 15 0v10c-6 5-10-5-15 0"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  ok:'<path d="m4 12 5 5L20 6"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
  save:'<path d="M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z"/>',
  layers:'<path d="M2 8 12 3 22 8 12 13 2 8Zm0 4 10 5 10-5M2 16l10 5 10-5"/>',
  light:'<path d="M9 18h6m-5 3h4m-5-6c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z"/>',
  reset:'<path d="M4 9a8 8 0 1 1 0 6M4 3v6h6"/>',
  ext:'<path d="M10 4H4v16h16v-6M14 4h6v6M10 14 20 4"/>',
  sliders:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
};
const ic=(k,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+ICON[k]+'</svg>';
const main=$('#main'), popup=$('#popup'), KEY='mmtn.topdown.v1';
const defaults=()=>({done:[],saved:[],miss:[],last:null,stats:{},attempts:{},history:[]});
let mem=defaults(), canSave=true, timer=null, toastCancel=null, active=null, expiry=null;
try {
  const old=JSON.parse(localStorage.getItem(KEY));
  if(old && typeof old==='object') mem={...mem,...old};
  localStorage.setItem(KEY,JSON.stringify(mem));
} catch {canSave=false;}
function writeMem(){try{localStorage.setItem(KEY,JSON.stringify(mem));canSave=true;}catch{canSave=false;}showStatus();}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toastCancel);toastCancel=setTimeout(()=>el.classList.remove('visible'),2600);}
function showStatus(){const live=mem.attempts.thi;$('#status').innerHTML=(canSave?'':'<div class="notice">Trình duyệt không cho lưu tiến độ. Bài làm chỉ giữ được đến khi đóng hoặc tải lại trang.</div>')+(live&&!live.ended&&location.hash!=='#lam/thi'?'<a class="notice" href="#lam/thi">'+ic('timer')+' Đề thi thử đang tính giờ · Trở lại bài làm '+ic('right')+'</a>':'');}
const toggle=(arr,id)=>{const i=arr.indexOf(id); if(i===-1)arr.push(id);else arr.splice(i,1);};
const doneCount=c=>c.lessons.filter(l=>mem.done.includes(l.id)).length;
const progress=(a,b)=>`<div class="meter" role="progressbar" aria-label="Tiến độ" aria-valuemin="0" aria-valuenow="${a}" aria-valuemax="${b}"><i style="width:${pct(a,b)}%"></i></div>`;
function link(to,label,icon='',cls='btn',end=''){return `<a class="${cls}" href="${esc(to)}">${icon?ic(icon):''}${label}${end?ic(end):''}</a>`;}
function btn(act,label,icon='',cls='btn',attrs=''){return `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${icon?ic(icon):''}${label}</button>`;}
const badge=c=>`<span class="tag ${c.group}">${esc(c.level)}</span>`;
const ctag=c=>`<span class="chapter-no">${pad(c.n)}</span>`;
const go=path=>{if(location.hash===path)render();else location.hash=path;};
const title=t=>{document.title=t+' · Mạng máy tính';};
function frame(mode){
 const l=lookup.get(mem.last)||LES[0];
 $('#mast').innerHTML=`<div class="shell head"><a class="brand" href="#tong-quan"><span class="mark">${ic('net',24)}</span>Mạng máy tính</a><nav aria-label="Các trang chính">${[['tong-quan','Tổng quan','home','#tong-quan'],['bai','Bài giảng','book',pathOf(l)],['luyen','Trắc nghiệm','quiz','#luyen'],['thi','Thi thử','timer','#thi']].map(([key,label,icon,url])=>`<a href="${url}" ${key===mode?'aria-current="page"':''}>${ic(icon,18)}<span>${label}</span></a>`).join('')}</nav>${link('#so-tay','Sổ tay'+(mem.miss.length?' <span class="dotnum">'+mem.miss.length+'</span>':''),'save','notebook')}</div>`;
 $('#foot').innerHTML=`<div class="shell footer"><span>Kurose &amp; Ross · Computer Networking, 9e <span class="hide-s"> · Slide v9.0</span></span><a href="#huong-dan">Nguồn tài liệu và cách dùng ${ic('info',16)}</a></div>`;
 showStatus();
}
function ask(heading,content,label,cb){
 popup.innerHTML=`<div class="pop"><h2 id="popTitle">${heading}</h2>${content}<div class="actions">${btn('cancel','Quay lại','','btn','autofocus')}${btn('yes',label,'','btn primary')}</div></div>`;
 $('[data-act="cancel"]',popup).onclick=()=>popup.close();
 $('[data-act="yes"]',popup).onclick=()=>{popup.close();cb();};
 popup.showModal();
}
function crumb(links){return '<nav class="crumb" aria-label="Vị trí">'+links.map(([text,path])=>path?link(path,esc(text),'','crumbLink'):'<span>'+esc(text)+'</span>').join(ic('next',15))+'</nav>';}
function jumptop(){window.scrollTo(0,0);main.focus({preventScroll:true});}
function srcLinks(l){
 if(COURSE.localSources===false)return `<div class="sources">${ic('book',17)}<span>Đối chiếu</span><span>Sách §${esc(l.sec)} · tr. ${l.p}</span><span>Slide ${l.n} · trang ${esc(l.slides)}</span></div>`;
 return `<div class="sources">${ic('book',17)}<span>Đối chiếu</span><a target="_blank" rel="noopener" href="${encodeURI(BOOK)}#page=${l.p+24}">Sách §${esc(l.sec)} · tr. ${l.p} ${ic('ext',14)}</a><a href="${ch(l.n).ppt}">Slide ${l.n} · trang ${esc(l.slides)} ${ic('ext',14)}</a></div>`;
}
