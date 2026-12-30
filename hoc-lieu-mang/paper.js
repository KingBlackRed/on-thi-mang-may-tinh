// The paper version has stable ordering so two separate print runs always agree.
function paperPage(c,l){frame('luyen');const label=l?l.id+' · '+l.title:'Chương '+c.n+' · '+c.short;title('Phiếu luyện · '+label);
 const qs=(l?l.qids:allIds(c)).map(id=>BANK.get(id)),letters='BDACCBDAADBCBCADACDBDACBABDCCABDDCBABACDCDABCBDAACBD';
 const rows=qs.map((q,i)=>{const k=((Number(q.lesson.n)*7+Number(q.lesson.j)*3)%13)*4+Number(q.id.split('.')[2])-1;
 const order=i%2?[1,3,2]:[3,2,1],key=LETTER.indexOf(letters[k]);order.splice(key,0,0);return {q,key,order};});
 const heading=`<div class="kicker">Mạng máy tính · ${rows.length} câu · Mỗi câu chọn một đáp án</div><h1>${esc(label)}</h1>`;
 main.innerHTML=`<div class="shell slim sheet"><div class="screenonly">${crumb([['Trắc nghiệm','#luyen'],['Chương '+c.n,'#tong-quan/'+c.n],['Phiếu in']])}<div class="panel toolbar"><h2>Tự luyện trên giấy</h2><p>In phần câu hỏi để tự làm. Bản lời giải có cùng thứ tự câu và đáp án, bạn có thể mở sau khi làm xong.</p><label class="choosepaper">Nội dung <select id="sheetpick">${CH.map(v=>`<optgroup label="Chương ${v.n} · ${esc(v.short)}"><option value="#phieu/${v.n}" ${v===c&&!l?'selected':''}>Cả chương ${v.n} · ${esc(v.short)}</option>${v.lessons.map(t=>`<option value="${pathOf(t,'phieu')}" ${l===t?'selected':''}>${t.id} · ${esc(t.title)}</option>`).join('')}</optgroup>`).join('')}</select></label><div class="actions">${btn('printQuiz','In câu hỏi','print','btn primary')}${btn('keys','Hiện lời giải','light','btn')}${btn('printKey','In lời giải','print','btn')}${link(l?pathOf(l,'luyen'):'#luyen/'+c.n,'Làm trên máy','quiz','textbtn')}</div></div></div>
 <div class="panel questionsheet">${heading}<div class="blanks">Họ tên ............................................................. &nbsp; Ngày ....................</div>
 ${rows.map(({q,order},i)=>`<section class="printitem"><h3>${i+1}. ${rich(q.stem)}</h3><ol type="A">${order.map(o=>'<li>'+rich(q.options[o])+'</li>').join('')}</ol></section>`).join('')}</div>
 <div class="panel keysheet" hidden><div class="kicker">Lời giải · Mạng máy tính</div><h1>${esc(label)}</h1>${rows.map(({q,key},i)=>`<section class="printitem"><h3>${i+1}. ${LETTER[key]} · ${rich(q.options[0])}</h3><p>${rich(q.explain)}</p>${link(pathOf(q.lesson),'Mục '+q.lesson.id+' · '+esc(q.lesson.title),'book','textbtn')}</section>`).join('')}</div></div>`;
 $('#sheetpick').onchange=e=>go(e.target.value);const qsEl=$('.questionsheet'),keysEl=$('.keysheet');
 const toggleKey=$('[data-act="keys"]');toggleKey.onclick=()=>{qsEl.hidden=!qsEl.hidden;keysEl.hidden=!keysEl.hidden;toggleKey.innerHTML=ic('light')+(keysEl.hidden?'Hiện lời giải':'Hiện câu hỏi');};
 const printPart=key=>{const was=qsEl.hidden;qsEl.hidden=key;keysEl.hidden=!key;
 const restore=()=>{qsEl.hidden=was;keysEl.hidden=!was;};window.addEventListener('afterprint',restore,{once:true});window.print();};
 $('[data-act="printQuiz"]').onclick=()=>printPart(false);$('[data-act="printKey"]').onclick=()=>printPart(true);
}
