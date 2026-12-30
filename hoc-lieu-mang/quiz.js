const LETTER='ABCD';
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function sampleChapter(c,n){if(!n)return [];
 const bins=shuffle(c.lessons).map(l=>shuffle(l.qids));let list=[];
 while(list.length<n){for(const bucket of bins){if(bucket.length)list.push(bucket.pop());if(list.length===n)break;}if(!bins.some(a=>a.length))break;}return list;}
function generateExam(extra){return CH.flatMap(c=>sampleChapter(c,c.n===1?(extra?4:0):c.group==='main'?(extra?11:12):4));}
function createSession(key,name,ids,opts={}){
 if(!ids.length||ids.some(id=>!BANK.has(id)))return null;
 const start=Date.now(),questions=shuffle(ids),positions=[];
 while(positions.length<ids.length)positions.push(...shuffle([0,1,2,3]));
 const slots=shuffle(positions.slice(0,ids.length));
 const items=questions.map((qid,i)=>{const order=shuffle([1,2,3]);order.splice(slots[i],0,0);return {qid,order,answer:null,flag:false};});
 const a={key,name,start,limit:key==='thi'?start+90*60*1000:null,items,index:0,ended:0,opts};
 mem.attempts[key]=a;writeMem();return a;
}
function examIntro(){frame('thi');title('Thi thử');const existing=mem.attempts.thi,ongoing=existing&&!existing.ended;
 main.innerHTML=`<section class="shell slim testintro"><div class="intro"><div class="kicker">Ôn thi cuối kỳ</div><h1>Thi thử Mạng máy tính</h1><p>Chọn một đề có sẵn để luyện từng câu hoặc làm trọn đề trong 90 phút. Bạn cũng có thể tạo đề ngẫu nhiên từ các bài giảng.</p></div>
 ${pastCatalog()}
 <div class="sectionbar"><h2>Đề ngẫu nhiên từ bài giảng</h2></div>
 <div class="panel"><div class="testnumbers"><div><strong>60</strong> câu</div><div><strong>90</strong> phút</div><div><strong>1</strong> đáp án mỗi câu</div></div>
 ${ongoing?`<h2>Đề đang làm</h2><p>Đã trả lời ${answered(existing)}/60 câu. Đồng hồ vẫn chạy khi bạn rời trang.</p><div class="actions">${link('#lam/thi','Tiếp tục làm bài','timer','btn primary','right')}</div>`:`<fieldset class="variants"><legend>Chọn phạm vi luyện</legend><label><input type="radio" name="variant" value="scope" checked><span><strong>Theo phạm vi đã thông báo · Chương 2–8</strong><small>Chương 2–5 mỗi chương 12 câu. Chương 6–8 mỗi chương 4 câu.</small></span></label><label><input type="radio" name="variant" value="all"><span><strong>Ôn thêm nhập môn · Cả 8 chương</strong><small>Chương 1 có 4 câu. Chương 2–5 mỗi chương 11 câu. Chương 6–8 mỗi chương 4 câu.</small></span></label></fieldset><p class="subline">Đây là cách chia để tự luyện. Thông báo không ấn định số câu từng chương và chưa đề cập chương 1.</p>
 <div class="actions">${btn('startExam','Bắt đầu tính giờ','timer','btn primary')}${existing?link('#lam/thi','Xem lần thi gần nhất','quiz','btn'):''}</div>`}
 <p class="fine">Đề sẽ được chấm khi hết giờ. Nếu trình duyệt cho phép lưu, bạn có thể mở lại trên cùng thiết bị và trình duyệt. Chỉ lưu chi tiết đề thi gần nhất.</p></div>
 <div class="panel"><h2>Lịch sử thi thử</h2>${historyView(true)}</div></section>`;}
function startExam(){if(mem.attempts.thi&&!mem.attempts.thi.ended){go('#lam/thi');return;}
 const extra=$('input[name="variant"]:checked').value==='all';
 createSession('thi',extra?'Thi thử · 8 chương':'Thi thử · Chương 2–8',generateExam(extra),{extra});go('#lam/thi');}
const correct=x=>x.answer!==null&&x.order[x.answer]===0;
const answered=a=>a.items.filter(x=>x.answer!==null).length;
const score=a=>a.items.filter(correct).length;
const flagged=a=>a.items.filter(x=>x.flag).length;
const displayTime=ms=>{let sec=Math.max(0,Math.ceil(ms/1000));return pad(Math.floor(sec/60))+':'+pad(sec%60);};
function finish(a,expired=false){if(!a||a.ended)return;
 a.ended=expired?a.limit:Date.now();a.expired=expired;
 let ids=new Set(mem.miss);let counts={};
 for(const item of a.items){const l=BANK.get(item.qid).lesson; const entry=counts[l.id]??={n:0,k:0};entry.n++;
  if(correct(item)){ids.delete(item.qid);entry.k++;}else ids.add(item.qid);
 }
 for(const [id,v] of Object.entries(counts))if(lookup.get(id).qids.length===v.n)mem.stats[id]={best:Math.max(mem.stats[id]?.best||0,v.k)};
 mem.miss=Array.from(ids);mem.history.unshift({name:a.name,when:a.ended,score:score(a),total:a.items.length,test:!!a.limit});mem.history=mem.history.slice(0,60);
 writeMem();if(active===a){if(popup.open)popup.close();render();}else if(expired){toast('Đã hết 90 phút. Xem điểm trong mục Thi thử.');if(location.hash==='#thi')render();}}
function askSubmit(){const a=active;if(!a||a.ended)return;const skipped=a.items.length-answered(a);ask('Nộp bài để chấm điểm?',`<p>Bạn đã trả lời <b>${answered(a)}/${a.items.length}</b> câu, đánh dấu ${flagged(a)} câu.${skipped?' Còn <b>'+skipped+' câu trống</b>, các câu này không được tính điểm.':''}</p><p>Khi nộp xong, bạn có thể đọc lời giải và luyện lại.</p>`,'Nộp bài',()=>finish(a,!!a.limit&&Date.now()>=a.limit));}
function loadPractice(c,l){chosen=c.n;const key='p'+(l?l.id:c.n);let a=mem.attempts[key];
 if(!a)a=createSession(key,l?l.id+' · '+l.title:'Chương '+c.n+' · '+c.short,l?l.qids:allIds(c),{c:c.n,l:l?.id});openAttempt(a);}
function loadMistakes(){let a=mem.attempts.sai;if(!a||(a.ended&&mem.miss.length))a=createSession('sai','Ôn câu cần luyện',mem.miss);if(!a){go('#so-tay');return;}history.replaceState(null,'','#lam/sai');openAttempt(a);}
function openAttempt(a){if(!a){go('#luyen');return;}
 active=a;frame(a.limit?'thi':'luyen');title(a.name);
 if(a.ended){showResults(a);return;}
 if(a.limit&&a.limit<=Date.now()){finish(a,true);return;}
 quizBody(a);if(a.limit)timer=setInterval(tick,500);
}
function tick(){const a=mem.attempts.thi;if(!a||a.ended)return;const left=a.limit-Date.now();if(left<=0){finish(a,true);return;}
 const clock=$('#clock');if(clock){clock.textContent=displayTime(left);clock.classList.toggle('low',left<=5*60*1000);}}
function palette(a){return a.items.map((x,i)=>`<button type="button" data-act="pick" data-i="${i}" class="tile ${x.answer!==null?'answered':''} ${x.flag?'flagged':''}" aria-current="${a.index===i?'step':'false'}" aria-label="Câu ${i+1}, ${x.answer===null?'chưa trả lời':'đã trả lời'}${x.flag?', đã đánh dấu':''}">${i+1}</button>`).join('');}

function quizBody(a){const i=a.index,x=a.items[i],q=BANK.get(x.qid),n=a.items.length,light=a.limit?'Thi thử':'Trắc nghiệm',ref=a.opts.l?lookup.get(a.opts.l):null;
 main.innerHTML=`<div class="shell quizpage"><div class="testhead"><div><div class="kicker">${light} · Một đáp án đúng nhất</div><h1>${esc(a.name)}</h1></div>${a.limit?`<div class="clockwrap" title="Thời gian còn lại">${ic('timer',23)}<span id="clock" role="timer">${displayTime(a.limit-Date.now())}</span></div>`:a.opts.c?link(ref?pathOf(ref):'#bai/'+a.opts.c,'Xem bài giảng','book','btn compact'):''}</div>
 <div class="quizgrid"><section class="panel question"><div class="between"><span class="qnum">Câu ${i+1} <span>/ ${n}</span></span>${flagButton(x)}</div>
 <fieldset><legend id="qtext" tabindex="-1">${rich(q.stem)}</legend><div class="options">${x.order.map((v,j)=>`<label class="option ${x.answer===j?'picked':''}"><input type="radio" name="ans" value="${j}" ${x.answer===j?'checked':''}><b>${LETTER[j]}</b><span>${rich(q.options[v])}</span></label>`).join('')}</div></fieldset>
 <div class="quiznav">${btn('prev','Câu trước','left','btn',!i?'disabled':'')}${btn('deselect','Bỏ chọn','','textbtn secondary',x.answer===null?'disabled':'')}${i===n-1?btn('submit','Nộp bài','ok','btn primary'):btn('next','Câu sau '+ic('right'),'','btn primary')}</div></section>
 <aside class="panel quizside"><div class="between"><b>Đã trả lời</b><strong id="count">${answered(a)}/${n}</strong></div><div id="pct">${progress(answered(a),n)}</div><div class="palette">${palette(a)}</div><div class="keys"><span><i></i>Đã chọn</span><span><i></i>Chưa làm</span><span><i></i>Đánh dấu</span></div>
 <div class="jumpbtns">${btn('blank','Tới câu trống','','textbtn secondary')}${btn('flagNext','Đã đánh dấu ('+flagged(a)+')','flag','textbtn secondary')}</div>${btn('submit','Nộp bài','ok','btn primary wide')}
 <p class="fine">${a.limit?'Thời gian vẫn chạy khi rời trang.':'Có thể đổi đáp án trước khi nộp.'}</p></aside></div></div>`;tick();}
function flagButton(x){return btn('flag',x.flag?'Đã đánh dấu':'Đánh dấu','flag','textbtn flag','aria-pressed="'+x.flag+'"');}
function refreshPick(){const a=active,x=a.items[a.index];
 $$('.option').forEach((e,i)=>{e.classList.toggle('picked',x.answer===i);$('input',e).checked=x.answer===i;});
 $('[data-act="deselect"]').disabled=x.answer===null;
 $('#count').textContent=answered(a)+'/'+a.items.length;$('#pct').innerHTML=progress(answered(a),a.items.length);
 $('.palette').innerHTML=palette(a);$('[data-act="flagNext"]').innerHTML=ic('flag')+'Đã đánh dấu ('+flagged(a)+')';writeMem();}
function gotoItem(i){const a=active;if(i<0||i>=a.items.length||i===a.index)return;a.index=i;writeMem();quizBody(a);window.scrollTo(0,0);$('#qtext')?.focus({preventScroll:true});}
function jumpWhere(byFlag){const a=active;let n=a.items.length;for(let j=1;j<=n;j++){let i=(j+a.index)%n,x=a.items[i];if(byFlag?x.flag:x.answer===null){if(i===a.index)toast('Bạn đang ở câu này.');else gotoItem(i);return;}}
 toast(byFlag?'Chưa có câu được đánh dấu.':'Đã trả lời tất cả các câu.');}
function setAnswer(j){if(!active||active.ended||popup.open)return;if(active.limit&&Date.now()>=active.limit){finish(active,true);return;}
 active.items[active.index].answer=j;refreshPick();}
function reviewCard(item,i){const q=BANK.get(item.qid),right=correct(item);const state=right?'Đúng':item.answer===null?'Bỏ trống':'Sai';
 return `<section class="reviewcard ${right?'right':'wrong'}" data-flag="${item.flag}"><div class="between"><span class="reviewstate">${ic(right?'ok':'x',17)}Câu ${i+1} · ${state}</span><small>${item.flag?'Đã đánh dấu · ':''}Mục ${q.lesson.id}</small></div><h3>${rich(q.stem)}</h3>
 <ul>${item.order.map((v,j)=>`<li class="${v===0?'correct':item.answer===j?'incorrect':''}"><strong>${LETTER[j]}.</strong><span>${rich(q.options[v])}${v===0?'<b class="answerlabel">Đáp án đúng</b>':''}${item.answer===j?'<b class="answerlabel">Bạn chọn</b>':''}</span></li>`).join('')}</ul><p><strong>Giải thích. </strong>${rich(q.explain)}</p>
 ${link(pathOf(q.lesson),esc(q.lesson.title),'book','textbtn','right')}</section>`;}
function showResults(a){const n=a.items.length,yes=score(a),empty=n-answered(a);const map={};
 for(const x of a.items){let l=BANK.get(x.qid).lesson;const o=map[l.n]??={n:0,k:0};o.n++;o.k+=Number(correct(x));}
 const left=n-yes;const target=a.opts.l?lookup.get(a.opts.l):null;
 main.innerHTML=`<div class="shell slim review"><div class="intro"><div class="kicker">${a.expired?'Đã hết giờ · Tự động nộp':'Kết quả bài làm'}</div><h1>${esc(a.name)}</h1></div>
 <div class="panel summary"><div class="scorebox"><div class="ring" style="--p:${yes/n*100}%"><b>${num(10*yes/n,2)}<small>/10</small></b></div><div class="scoreline"><h2>Đúng ${yes}/${n} câu</h2><p>${left-empty} sai · ${empty} bỏ trống · ${pct(yes,n)}% đúng</p>${a.limit?'<p>Thời gian làm bài '+displayTime(Math.max(0,a.ended-a.start))+'</p>':''}</div></div>
 ${Object.keys(map).length>1?'<div class="chresults">'+Object.entries(map).map(([k,v])=>`<div><a href="#bai/${k}">${k}. ${esc(ch(k).short)}</a>${progress(v.k,v.n)}<b>${v.k}/${v.n}</b></div>`).join('')+'</div>':''}
 <div class="actions">${left?btn('retryWrong','Luyện lại '+left+' câu','reset','btn primary'):''}${a.limit?link('#thi','Chọn đề mới','timer','btn'):btn('retry','Làm lại phần này','reset','btn')}${target?link(pathOf(target),'Xem bài giảng','book','btn'):link('#luyen','Các phần luyện','quiz','btn')}</div></div>
 <div class="sectionbar"><h2>Đáp án và giải thích</h2><label class="filterbox">Lọc <select id="reviewFilter"><option value="all">Tất cả (${n})</option><option value="wrong">Sai hoặc trống (${left})</option><option value="flag">Đánh dấu (${flagged(a)})</option></select></label></div>
 <div id="reviewList">${a.items.map(reviewCard).join('')}</div><p id="noMatching" hidden>Không có câu nào thuộc nhóm này.</p><div class="actions">${btn('top','Về đầu trang','','btn')}${link('#so-tay','Sổ tay','save','btn')}</div></div>`;}
function retry(onlyWrong){const a=active;if(!a?.ended||(!onlyWrong&&a.limit))return;
 const ids=a.items.filter(x=>!onlyWrong||!correct(x)).map(x=>x.qid);if(!ids.length)return;
 if(onlyWrong){createSession('lai','Luyện lại câu sai',ids);go('#lam/lai');}
 else {createSession(a.key,a.name,ids,a.opts);render();}}
