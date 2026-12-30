function render(){
 if(popup.open)popup.close();clearInterval(timer);clearTimeout(expiry);active=null;
 const [page='tong-quan',num,unit]=location.hash.slice(1).split('/');
 const c=/^[1-8]$/.test(num)?ch(num):null,l=c&&unit?lookup.get(c.n+'.'+unit):null;
 if(page==='bai'&&c&&(!unit||l))lessonView(c,l);
 else if(page==='phieu'&&c&&(!unit||l))paperPage(c,l);
 else if(page==='luyen'&&num==='sai')loadMistakes();
 else if(page==='luyen'&&c&&(!unit||l))loadPractice(c,l);
 else if(page==='luyen')indexPage(true);
 else if(page==='thi')examIntro();
 else if(page==='de-thi')pastPage(num,unit);
 else if(page==='lam'&&['thi','lai','sai'].includes(num))openAttempt(mem.attempts[num]);
 else if(page==='so-tay')notebook();
 else if(page==='huong-dan')helpView();
 else {if(c)chosen=c.n;indexPage();}
 const ongoing=mem.attempts.thi;
 if(ongoing&&!ongoing.ended)expiry=setTimeout(tick,Math.max(0,ongoing.limit-Date.now()+30));
 jumptop();
}
function saveCopy(){const {attempts,past,...info}=mem;const b=new Blob([JSON.stringify({format:1,info},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Tien-do-mang-may-tinh.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}
async function readCopy(file){if(!file)return;
 try{if(file.size>1024*1024)throw Error();const {format,info}=JSON.parse(await file.text());if(format!==1||!info||!['done','saved','miss','history'].every(k=>Array.isArray(info[k])))throw Error();
 const valid=(arr,map)=>[...new Set(arr.filter(x=>typeof x==='string'&&map.has(x)))];
 const res={done:valid(info.done,lookup),saved:valid(info.saved,lookup),miss:valid(info.miss,BANK),last:lookup.has(info.last)?info.last:null,stats:{},history:[]};
 for(const l of LES){const b=info.stats?.[l.id]?.best;if(Number.isInteger(b)&&b>=0&&b<=l.qids.length)res.stats[l.id]={best:b};}
 res.history=info.history.filter(h=>h&&typeof h.name==='string'&&h.name.length<180&&Number.isSafeInteger(h.when)&&h.when>0&&h.when<8.64e15&&Number.isInteger(h.total)&&h.total>0&&h.total<=BANK.size&&Number.isInteger(h.score)&&h.score>=0&&h.score<=h.total).slice(0,60).map(h=>({name:h.name,score:h.score,total:h.total,test:h.test===true,when:h.when}));
 ask('Dùng tiến độ trong bản sao?',`<p>Bản sao có ${res.done.length} mục đã học, ${res.saved.length} bài lưu và ${res.miss.length} câu cần ôn. Dữ liệu này sẽ thay thế sổ tay, các mốc đã học và lịch sử hiện tại. Bài đang làm vẫn được giữ.</p>`,'Dùng bản sao',()=>{Object.assign(mem,res);if(mem.attempts.sai?.ended)delete mem.attempts.sai;writeMem();render();toast('Đã khôi phục tiến độ.');});
 }catch{toast('Không đọc được bản sao. Chọn tệp JSON đã tải từ Sổ tay.');}}
function updateMark(action,id){const l=lookup.get(id);if(!l)return;
 const field=action==='done'?'done':'saved';toggle(mem[field],id);writeMem();
 const current=mem[field].includes(id);const node=document.getElementById('m'+id.replace('.','-'));
 $('.studyactions',node).outerHTML=controlsFor(l);$('[data-act="'+action+'"]',node).focus({preventScroll:true});
 if(field==='done'){const anchor=$('.toc a[href="'+pathOf(l)+'"]');if(anchor){$('svg',anchor)?.remove();if(current)anchor.insertAdjacentHTML('beforeend',ic('ok',16));}}
 toast(action==='done'?(current?'Đã học mục '+id+'.':'Đã bỏ dấu hoàn thành.'):(current?'Đã lưu vào Sổ tay.':'Đã bỏ lưu bài này.'));}
function runAction(b){const {act,id,n,i}=b.dataset;
 if(act.startsWith('past'))return pastAction(b);
 if(act==='choose'){chosen=Number(n);const quiz=location.hash.startsWith('#luyen');
 $$('.chapchoice').forEach(q=>q.setAttribute('aria-pressed',q===b));$('.chapterview').outerHTML=listSection(quiz);
 if(!quiz)history.replaceState(null,'','#tong-quan/'+chosen);
 if($('#pickChapter'))$('#pickChapter').value=chosen;
 b.scrollIntoView({block:'nearest',inline:'nearest'});return;}
 if(act==='clearFind'){$('#find').value='';filterTopics('');$('#find').focus();return;}
 if(act==='print'){window.print();return;}
 if(act==='zoom'){
   const diagram=b.closest('figure').querySelector('svg.drawing');if(!diagram)return;
   popup.classList.add('enlarged');
   popup.innerHTML='<div class="pop"><div class="between"><h2 id="popTitle">Hình minh họa</h2>'+btn('closeZoom','Đóng','x','btn compact','autofocus')+'</div><div class="largepic" tabindex="0">'+diagram.outerHTML+'</div><p class="smallhint">Vuốt ngang để xem hết hình.</p><p>'+esc(b.closest('figure').querySelector('figcaption').textContent)+'</p></div>';
   popup.onclose=()=>{popup.classList.remove('enlarged');popup.onclose=null;};
   $('[data-act="closeZoom"]',popup).onclick=()=>popup.close();popup.showModal();return;}
 if(act==='top'){jumptop();return;}
 if(act==='done'||act==='save')return updateMark(act,id);
 if(act==='labReset')return refreshLab(b.closest('.lab'),true);
 if(act==='startExam')return startExam();
 if(act==='import'){$('#restore').value='';$('#restore').click();return;}
 if(act==='export')return saveCopy();
 if(!active)return;if(act==='retry'||act==='retryWrong')return retry(act==='retryWrong');
 if(active.ended)return;
 if(active.limit&&Date.now()>=active.limit){finish(active,true);return;}
 const x=active.items[active.index];switch(act){
 case 'submit':return askSubmit();case 'prev':return gotoItem(active.index-1);case 'next':return gotoItem(active.index+1);case 'pick':return gotoItem(Number(i));
 case 'blank':return jumpWhere(false);case 'flagNext':return jumpWhere(true);case 'deselect':return setAnswer(null);
 case 'flag':x.flag=!x.flag;b.outerHTML=flagButton(x);$('[data-act="flag"]').focus({preventScroll:true});refreshPick();break;}}
main.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)runAction(b);});
main.addEventListener('input',e=>{const input=e.target;if(input.id==='find')filterTopics(input.value);else if(input.closest('.lab'))refreshLab(input.closest('.lab'));});
main.addEventListener('change',e=>{const input=e.target;
 if(input.name==='ans')setAnswer(Number(input.value));
 if(input.id==='restore')readCopy(input.files[0]);
 if(input.id==='pickChapter'){
    chosen=Number(input.value);const quiz=location.hash.startsWith('#luyen');
    $$('.chapchoice').forEach(q=>q.setAttribute('aria-pressed',Number(q.dataset.n)===chosen));$('.chapterview').outerHTML=listSection(quiz);
    if(!quiz)history.replaceState(null,'','#tong-quan/'+chosen);
 }
 if(input.id==='jumpChapter')go('#bai/'+input.value+'/1');
 if(input.id==='reviewFilter'){const pick=input.value;let visible=0;$$('.reviewcard').forEach(card=>{card.hidden=pick==='wrong'?!card.classList.contains('wrong'):pick==='flag'?card.dataset.flag!=='true':false;if(!card.hidden)visible++;});$('#noMatching').hidden=!!visible;}});
document.addEventListener('keydown',e=>{if(!active||active.ended||popup.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(/^[1-4]$/.test(e.key)){e.preventDefault();setAnswer(Number(e.key)-1);}
 if(e.key.toLowerCase()==='f'){e.preventDefault();runAction($('[data-act="flag"]'));}
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.type!=='radio'){e.preventDefault();gotoItem(active.index+(e.key==='ArrowLeft'?-1:1));}});
$('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView();});
window.addEventListener('hashchange',render);window.addEventListener('pageshow',tick);document.addEventListener('visibilitychange',tick);
render();
