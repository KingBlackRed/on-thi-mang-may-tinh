// Fixed paper order and answer letters are independent of the shuffled chapter bank.
const papers=COURSE.papers;
mem.past??={};
const pastKey=(p,mode)=>p.id+'-'+mode;
const pastPath=(p,mode)=>'#de-thi/'+p.id+'/'+mode;
const pastLabel=mode=>mode==='tap'?'Luyện từng câu':'Làm cả đề';
const pastCount=a=>a.answers.filter(v=>v!==null).length;
const pastCorrect=(p,a)=>p.questions.filter((q,i)=>q.answer!==null && q.answer===a.answers[i]).length;
const pastRemaining=a=>a.limit && !a.ended ? a.limit-Date.now() : null;
const pastCurrent=()=>{
  const [,id,mode]=location.hash.slice(1).split('/');
  const p=papers.find(p=>p.id===id);
  if(!p || !['tap','thi'].includes(mode))return null;
  return {p,mode,a:mem.past[pastKey(p,mode)]};
};
function pastStart(p,mode){
  const start=Date.now();
  mem.past[pastKey(p,mode)]={answers:p.questions.map(()=>null),index:0,checked:[],flags:[],start,limit:mode==='thi'?start+5400000:null,ended:0};
  writeMem();go(pastPath(p,mode));
}
function pastFinish(p,a,mode){
  if(a.ended)return;
  a.ended=Math.min(a.limit||Infinity,Date.now());
  mem.history.unshift({name:p.title+' · '+pastLabel(mode),when:a.ended,score:pastCorrect(p,a),total:p.graded,test:mode==='thi'});
  mem.history=mem.history.slice(0,60);
  writeMem();
}
function pastTick(){
  for(const p of papers){
    const a=mem.past[pastKey(p,'thi')];
    if(!a||a.ended)continue;
    const left=pastRemaining(a);
    if(left<=0){
      pastFinish(p,a,'thi');
      if(location.hash===pastPath(p,'thi')||location.hash==='#thi')render();
      toast('Đã hết giờ. Bài thi đã được chấm.');
    }else{
      const clock=$('#pastClock'+p.id);
      if(clock){clock.textContent=displayTime(left);clock.classList.toggle('low',left<=300000);}
    }
  }
}
setInterval(pastTick,1000);
window.addEventListener('pageshow',pastTick);
document.addEventListener('visibilitychange',pastTick);
function pastCatalog(){
  const n=papers.reduce((s,p)=>s+p.questions.length,0);
  return `<div class="sectionbar"><h2>Đề các năm trước</h2><span class="subline">${papers.length} đề · ${n} câu</span></div>
  <p class="past-info">Khi luyện, bạn có thể kiểm tra từng câu và đọc lời giải ngay. Khi thi, bạn có 90 phút và chỉ xem đáp án sau khi nộp. Hai chế độ lưu tiến độ riêng.</p>
  <div class="past-library">${papers.map(p=>`<article class="panel past-book"><div class="kicker">Đề ${pad(p.id)} · ${p.questions.length} câu</div>
  <h3>${esc(p.title)}</h3><div class="subline">${p.graded} câu tính điểm · ${p.questions.length-p.graded} câu tham khảo</div>
  ${['tap','thi'].map(mode=>{
     const a=mem.past[pastKey(p,mode)];
     const detail=a?(a.ended?'Xem kết quả · '+pastCorrect(p,a)+'/'+p.graded:'Tiếp tục · '+pastCount(a)+'/'+p.questions.length):mode==='thi'?'90 phút':'Không giới hạn giờ';
     const time=a?.limit&&!a.ended?` · <span id="pastClock${p.id}">${displayTime(pastRemaining(a))}</span>`:'';
     const label=`${ic(mode==='tap'?'quiz':'timer')}<span>${pastLabel(mode)}<small>${detail}${time}</small></span>${ic('right')}`;
     return a?link(pastPath(p,mode),label,'','past-mode'):btn('pastStart',label,'','past-mode',`data-paper="${p.id}" data-mode="${mode}"`);
  }).join('')}</article>`).join('')}</div>
  <p class="fine">Các câu thiếu dữ kiện hoặc có nhiều cách hiểu vẫn có lời giải và được loại khỏi thang điểm. Bộ CNTT366 có thêm câu 58b không đánh số trong bản gốc. Hai đề 0132 có nội dung khác nhau. Lời giải dùng để tự ôn, có thể khác phần tô sẵn.</p>`;
}
function pastPrompt(q){
  const table=q.rows?`<table class="past-data">${q.rows.map((row,i)=>`<tr>${row.map(s=>i?`<td>${esc(s)}</td>`:`<th scope="col">${esc(s)}</th>`).join('')}</tr>`).join('')}</table>`:'';
  const image=q.figure?`<button type="button" class="past-picture" data-act="pastZoom" data-fig="${q.figure}"><img alt="Hình của câu ${q.n}" src="${COURSE.figures[q.figure]}"><span>${ic('ext',15)} Phóng to hình</span></button>`:'';
  return `<h3 class="past-stem">${esc(q.stem)}</h3>${table}${q.sample?`<pre class="past-sample">${esc(q.sample)}</pre>`:''}${image}`;
}
function pastExplain(q,choice){
  const state=q.answer===null?'neutral':q.answer===choice?'right':'wrong';
  const result=q.answer===null?'Tham khảo · Không tính điểm':(choice===null?'Bỏ trống':state==='right'?'Đúng':'Chưa đúng')+' · Đáp án '+LETTER[q.answer];
  return `<div class="past-explain ${state}"><h3>${result}</h3>${q.solution.map(t=>`<p>${esc(t)}</p>`).join('')}
  ${q.note?`<p class="past-note"><strong>Lưu ý khi đối chiếu đề</strong> · ${esc(q.note)}</p>`:''}</div>`;
}
function pastTiles(p,a){
  return p.questions.map((q,i)=>{
    const checked=a.checked.includes(i),answered=a.answers[i]!==null,flag=a.flags.includes(i);
    const status=checked?(q.answer===null?'tham khảo':q.answer===a.answers[i]?'đúng':'sai'):answered?'đã chọn':'chưa làm';
    const cls=checked?(q.answer===null?'noted':q.answer===a.answers[i]?'checked-ok':'checked-miss'):answered?'answered':'';
    return `<button type="button" class="tile ${cls} ${flag?'flagged':''}" data-act="pastJump" data-i="${i}" aria-current="${i===a.index?'step':'false'}" aria-label="Câu ${q.n}, ${status}${flag?', đánh dấu':''}">${q.n}</button>`;
  }).join('');
}
function pastPage(id,mode){
  const ctx=pastCurrent();
  if(!ctx||!ctx.a){go('#thi');return;}
  const {p,a}=ctx;
  frame('thi');title(p.title);
  if(a.limit&&!a.ended&&pastRemaining(a)<=0)pastFinish(p,a,mode);
  if(a.ended){pastResults(p,a,mode);return;}
  const i=a.index,q=p.questions[i],n=p.questions.length,locked=a.checked.includes(i),flag=a.flags.includes(i);
  const choice=a.answers[i];
  main.innerHTML=`<div class="shell quizpage past-work">
  ${crumb([['Thi thử','#thi'],[pastLabel(mode)]])}
  <div class="testhead"><div><div class="kicker">Đề ${pad(p.id)} · ${pastLabel(mode)}</div><h1>${esc(p.title)}</h1></div>
  ${a.limit?`<div class="clockwrap">${ic('timer')}<span role="timer" id="pastClock${p.id}">${displayTime(pastRemaining(a))}</span></div>`:''}</div>
  <div class="quizgrid"><section class="panel question"><div class="between"><span id="pastNumber" tabindex="-1" class="qnum">Câu ${q.n} <span>/ ${n}</span></span>
  ${btn('pastFlag',flag?'Đã đánh dấu':'Đánh dấu','flag','textbtn flag','aria-pressed="'+flag+'"')}</div>
  <div class="past-source">Trang PDF ${q.page}${q.answer===null?' · Câu tham khảo, không tính điểm':''}</div>
  ${pastPrompt(q)}<fieldset class="options" aria-label="Đáp án câu ${q.n}">
  ${q.options.map((s,j)=>`<label class="option ${choice===j?'picked':''} ${locked&&q.answer!==null?(q.answer===j?'valid':choice===j?'invalid':''):''}"><input type="radio" name="pastAnswer" value="${j}" ${choice===j?'checked':''} ${locked?'disabled':''}><b>${LETTER[j]}</b><span>${esc(s)}</span></label>`).join('')}</fieldset>
  <div class="actions past-actions">${!a.limit&&!locked?btn('pastCheck','Kiểm tra câu này','ok','btn primary'):''}${!locked?btn('pastClear','Bỏ chọn','','textbtn secondary',choice===null?'disabled':''):''}</div>
  <div id="pastFeedback" tabindex="-1" aria-live="polite">${locked?pastExplain(q,choice):''}</div>
  <div class="quiznav">${btn('pastPrev','Câu trước','left','btn',i===0?'disabled':'')}${i===n-1?btn('pastSubmit','Nộp cả đề','ok','btn primary'):btn('pastNext','Câu sau','right','btn soft')}</div></section>
  <aside class="panel quizside"><div class="between"><b>Đã chọn</b><strong id="pastCount">${pastCount(a)}/${n}</strong></div>
  <div id="pastProgress">${progress(pastCount(a),n)}</div><div class="palette">${pastTiles(p,a)}</div>
  <p class="fine">Chấm cam đánh dấu câu cần xem lại. ${a.limit?'Đồng hồ vẫn chạy khi bạn rời trang.':'Câu đã kiểm tra sẽ khóa đáp án. Xanh đậm là đúng, đỏ là sai, vàng là câu tham khảo.'}</p>
  <div class="jumpbtns">${btn('pastBlank','Câu chưa làm','','textbtn secondary')}${btn('pastFlagged','Đánh dấu ('+a.flags.length+')','flag','textbtn secondary')}</div>
  ${btn('pastSubmit','Nộp cả đề','ok','btn primary wide')}
  <div class="actions">${link('#thi','Danh sách đề','left','textbtn')}${btn('pastReset','Làm lại','reset','textbtn secondary')}</div></aside></div></div>`;
}

function pastResults(p,a,mode){
  const good=pastCorrect(p,a),total=p.graded;
  const empty=p.questions.filter((q,i)=>q.answer!==null&&a.answers[i]===null).length;
  const missed=total-good;
  main.innerHTML=`<div class="shell slim review past-review">${crumb([['Thi thử','#thi'],['Kết quả']])}
  <div class="intro"><div class="kicker">${pastLabel(mode)} · ${a.ended===a.limit?'Hết giờ, đã tự nộp':'Đã nộp'}</div><h1>${esc(p.title)}</h1></div>
  <div class="panel summary"><div class="scorebox"><div class="ring" style="--p:${100*good/total}%"><b>${num(10*good/total,2)}<small>/10</small></b></div>
  <div class="scoreline"><h2>Đúng ${good}/${total} câu tính điểm</h2><p>${missed-empty} sai · ${empty} bỏ trống · ${p.questions.length-total} câu tham khảo</p>
  <p>${a.limit?'Thời gian làm bài '+displayTime(a.ended-a.start):'Đã kiểm tra '+a.checked.length+' câu khi luyện.'}</p></div></div>
  <div class="actions">${btn('pastReset','Làm lại đề','reset','btn primary')}${link('#thi','Chọn đề khác','list','btn')}</div></div>
  <div class="sectionbar"><h2>Lời giải từng câu</h2><label class="filterbox">Lọc <select id="pastFilter"><option value="all">Tất cả (${p.questions.length})</option><option value="miss">Sai hoặc bỏ trống (${missed})</option><option value="note">Tham khảo (${p.questions.length-total})</option><option value="flag">Đánh dấu (${a.flags.length})</option></select></label></div>
  <div class="past-results">${p.questions.map((q,i)=>{
    const choice=a.answers[i];
    return `<section class="reviewcard" data-note="${q.answer===null}" data-miss="${q.answer!==null&&choice!==q.answer}" data-flag="${a.flags.includes(i)}">
    <div class="between"><strong>Câu ${q.n} · Trang ${q.page}</strong><span>${choice===null?'Chưa chọn':'Bạn chọn '+LETTER[choice]}${a.flags.includes(i)?' · Đánh dấu':''}</span></div>
    ${pastPrompt(q)}<ul>${q.options.map((s,j)=>`<li class="${q.answer===j?'correct':choice===j&&q.answer!==null?'incorrect':''}"><strong>${LETTER[j]}.</strong><span>${esc(s)}${choice===j?'<b class="answerlabel">Bạn chọn</b>':''}</span></li>`).join('')}</ul>
    ${pastExplain(q,choice)}</section>`;
  }).join('')}</div><p id="pastEmpty" hidden>Không có câu nào trong nhóm này.</p>
  <div class="actions">${btn('top','Về đầu trang','','btn')}${link('#thi','Chọn đề khác','list','btn')}</div></div>`;
}
function pastAction(b){
  const {act,fig}=b.dataset;
  if(act==='pastStart'){
    const p=papers.find(p=>p.id===b.dataset.paper),mode=b.dataset.mode;
    if(mem.past[pastKey(p,mode)])go(pastPath(p,mode));
    else pastStart(p,mode);
    return;
  }
  if(act==='pastZoom'){
    popup.classList.add('enlarged');
    popup.innerHTML=`<div class="pop"><div class="between"><h2 id="popTitle">Hình trong đề</h2>${btn('pastClose','Đóng','x','btn compact','autofocus')}</div>
    <div class="largepic" tabindex="0"><img class="past-full" src="${COURSE.figures[fig]}" alt="Hình phóng to"></div></div>`;
    popup.onclose=()=>{popup.classList.remove('enlarged');popup.onclose=null;};
    $('[data-act="pastClose"]',popup).onclick=()=>popup.close();popup.showModal();return;
  }
  const {p,mode,a}=pastCurrent();
  if(a.limit&&!a.ended&&pastRemaining(a)<=0){pastTick();return;}
  if(act==='pastReset'){
    ask('Làm lại đề này?',`<p>Lượt ${pastLabel(mode).toLowerCase()} hiện tại sẽ được thay bằng lượt mới. Tiến độ của chế độ còn lại vẫn được giữ.</p>`,'Làm lại',()=>pastStart(p,mode));return;
  }
  if(a.ended)return;
  const i=a.index,n=p.questions.length,q=p.questions[i];
  if(act==='pastSubmit'){
    const blank=p.questions.filter((q,i)=>q.answer!==null&&a.answers[i]===null).length;
    ask('Nộp cả đề?',`<p>Bạn đã chọn ${pastCount(a)}/${n} câu. ${blank?'Có '+blank+' câu tính điểm đang bỏ trống. ':''}Điểm dựa trên ${p.graded} câu. Sau khi nộp, bạn có thể đọc lời giải cho cả ${n} câu.</p>`,'Nộp cả đề',()=>{pastFinish(p,a,mode);render();});return;
  }
  if(act==='pastCheck'){
    if(a.limit||a.checked.includes(i))return;
    if(a.answers[i]===null&&q.answer!==null){toast('Chọn một đáp án trước khi kiểm tra.');return;}
    a.checked.push(i);
  }else if(act==='pastClear'&&!a.checked.includes(i))a.answers[i]=null;
  else if(act==='pastFlag')toggle(a.flags,i);
  else if(act==='pastNext')a.index=Math.min(n-1,i+1);
  else if(act==='pastPrev')a.index=Math.max(0,i-1);
  else if(act==='pastJump')a.index=Number(b.dataset.i);
  else if(act==='pastBlank'||act==='pastFlagged'){
    const flagged=act==='pastFlagged';let found=false;
    for(let j=1;j<=n;j++){
      const k=(i+j)%n;
      if(flagged?a.flags.includes(k):a.answers[k]===null&&!a.checked.includes(k)){a.index=k;found=true;break;}
    }
    if(!found){toast(flagged?'Chưa đánh dấu câu nào.':'Đã làm hết các câu.');return;}
  }
  writeMem();const y=scrollY;
  pastPage(p.id,mode);
  if(act==='pastCheck'){
    const panel=$('#pastFeedback');panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});
  }else if(act==='pastFlag'||act==='pastClear'){
    window.scrollTo(0,y);if(act==='pastFlag')$('[data-act="pastFlag"]').focus({preventScroll:true});
  }else{window.scrollTo(0,0);$('#pastNumber').focus({preventScroll:true});}
}
main.addEventListener('change',ev=>{
  const el=ev.target;
  if(el.id==='pastFilter'){
    let shown=0;
    for(const card of $$('.past-results .reviewcard')){
      card.hidden=el.value!=='all'&&card.dataset[el.value]!=='true';
      if(!card.hidden)shown++;
    }
    $('#pastEmpty').hidden=shown>0;
  }
  if(el.name!=='pastAnswer')return;
  const {a}=pastCurrent();
  if(a.ended||a.checked.includes(a.index))return;
  if(a.limit&&pastRemaining(a)<=0){pastTick();return;}
  a.answers[a.index]=Number(el.value);writeMem();
  $$('.past-work .option').forEach((e,i)=>e.classList.toggle('picked',i===a.answers[a.index]));
  $('[data-act="pastClear"]').disabled=false;
  $('#pastCount').textContent=pastCount(a)+'/'+a.answers.length;
  $('#pastProgress').innerHTML=progress(pastCount(a),a.answers.length);
  const tile=$('.past-work .tile[aria-current="step"]');tile.classList.add('answered');
  tile.setAttribute('aria-label',tile.getAttribute('aria-label').replace('chưa làm','đã chọn'));
});
