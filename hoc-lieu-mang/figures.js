function heroArt(){
return `<svg class="heroArt" viewBox="0 0 450 224" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs><pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.05" fill="#82bdd2" opacity=".29"/></pattern><linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".32" stop-color="white"/></linearGradient><mask id="soft"><path fill="url(#fade)" d="M0 0h450v224H0z"/></mask></defs>
<path fill="url(#grid)" mask="url(#soft)" d="M0 0h450v224H0z"/>
<g stroke="#6895aa" stroke-width="1.5" stroke-dasharray="4,6"><path d="M34 128 145 57 242 141 328 56 412 99M145 57l10 118 87-34 112 49 44-82M242 141 246 44l82 12M145 57l101-13M155 175 52 130"/></g>
<g fill="#173e55" stroke="#7eb6cc" stroke-width="2">${[[145,57],[155,175],[246,44],[354,190],[412,99]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('')}</g>
<path stroke="#70dfce" stroke-width="3.5" d="M60 125 145 57 242 141 328 56 390 108"/>
<g fill="#ffd58a" stroke="#163951" stroke-width="3">${[[106,88,-38],[193,98,40],[286,98,-43],[365,86,40]].map(([x,y,a])=>`<rect x="-10" y="-6" rx="3" width="20" height="12" transform="translate(${x},${y}) rotate(${a})"/>`).join('')}</g>
<g fill="#14394e" stroke="#94f0dd" stroke-width="2.5"><circle cx="145" cy="57" r="9"/><circle cx="242" cy="141" r="30"/><circle cx="328" cy="56" r="9"/><rect x="30" y="103" width="57" height="37" rx="5"/><path d="M23 142h71l-6 7H29z"/><rect x="367" y="96" width="52" height="20" rx="4"/><rect x="367" y="118" width="52" height="20" rx="4"/><path d="M376 106h13m-13 22h13m18-22h2m-2 22h2M224 135h36l-6-6m6 6-6 6M260 147h-36l6-6m-6 6 6 6"/></g>
<g text-anchor="middle" font-size="13" font-family="inherit" fill="#cce7ed"><text x="59" y="173">Máy gửi</text><text x="242" y="195">Router</text><text x="393" y="162">Máy chủ</text></g></svg>`;
}
const ink='#15354b',teal='#007267',blue='#315fac',amber='#944b08',red='#af3f31',mint='#d9f3ed',sky='#e4ecfb',honey='#ffefd2',muted='#566f82';
const box=(x,y,w,h,fill,stroke='none',rx=8)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const tx=(x,y,s,col=ink,weight=600,size=16,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${col}">${esc(s)}</text>`;
const ln=(x,y,u,v,col='#b2c6d0',width=2,dash='')=>`<path d="M${x} ${y} L${u} ${v}" stroke="${col}" stroke-width="${width}" ${dash?'stroke-dasharray="'+dash+'"':''} fill="none"/>`;
const circ=(x,y,r,fill,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const drawing=(label,h,d,w=580)=>`<svg role="img" aria-label="${esc(label)}" viewBox="0 0 ${w} ${h}" class="drawing"><title>${esc(label)}</title>${d}</svg>`;
const figure=(title,graphic,cap)=>`<figure class="illustration"><div class="figtitle">${ic('layers')}${title}</div>${graphic}<figcaption>${cap}</figcaption></figure>`;
const between=(a,b)=>a.map((val,i)=>b(i,val)).join('');
function packets(){let d='';for(let i=0;i<=3;i++){const x=115+144*i; d+=ln(x,34,x,152,'#bdd0d9',1,'4,4')+tx(x,23,i*4+' ms',muted,500);}
 for(let i=0;i<2;i++){let y=44+56*i;d+=tx(55,y+25,i?'R → B':'A → R');for(let j=0;j<2;j++){const x=116+(j+i)*144;d+=box(x,y,142,40,j?sky:mint)+tx(x+71,y+26,'Gói '+(j+1),j?blue:teal,700,18);}}
 return figure('Hai gói qua hai liên kết',drawing('A phát gói 1 từ 0 đến 4 ms, gói 2 từ 4 đến 8 ms. Router R phát lại lần lượt từ 4 đến 8 rồi 8 đến 12 ms.',160,d),'Đọc dọc ở khoảng 4–8 ms. R phát gói 1 sang B cùng lúc A phát gói 2 sang R. Cả hai gói tới đích sau 12 ms.');}
function encaps(){
 let d='';const rows=[['Ứng dụng','Dữ liệu',mint,teal],['Vận chuyển','TCP',sky,blue],['Mạng','IP',honey,amber],['Liên kết','L2','#e9e4fb','#5c418f']];
 rows.forEach(([name],i)=>{let y=10+i*50;d+=tx(8,y+24,name,muted,600,16,'start'); for(let j=0;j<=i;j++){let x=j?363-(j*75):363;let [,part,c,t]=rows[j];d+=box(x,y,j?71:135,37,c)+tx(x+(j?35:67),y+24,part,t,700,17);}if(i===3)d+=box(502,y,63,37,'#e9e4fb')+tx(533,y+24,'FCS','#5c418f');});
 return figure('Từng lớp bọc phần dữ liệu bên trong',drawing('Dữ liệu ứng dụng lần lượt có thêm header TCP, IP, header lớp liên kết và phần FCS cuối frame.',208,d),'Ví dụ TCP trên IPv4 và Ethernet. L2 ở đầu là header liên kết. Lớp vật lý truyền các bit của frame thành tín hiệu. Kích thước các khối chỉ để minh họa.');}
function ladder(title,a,b,rows,caption){let h=66+rows.length*55;let d=tx(62,24,a,ink,700,18)+tx(518,24,b,ink,700,18)+ln(62,38,62,h-15)+ln(518,38,518,h-15);
 rows.forEach(([dir,t],i)=>{let y=66+55*i;let [x,u,c]=dir?[62,518,teal]:[518,62,blue];let z=dir?-12:12;d+=ln(x,y,u,y+18,c,2.5)+ln(u,y+18,u+z,y+11,c,2.5)+ln(u,y+18,u+z,y+24,c,2.5)+tx(290,y-4,t,c,650,17);});return figure(title,drawing(rows.map(r=>r[1]).join(' → '),h,d),caption);}
function hiddenNodes(){let d=circ(157,150,143,'#c8e9f5aa','#6697c3')+circ(410,150,143,'#aceddc99','#39a995');
 d+=ln(157,150,285,150,blue,3)+ln(285,150,410,150,teal,3);
 for(const [x,t,c] of [[157,'A',blue],[285,'AP',ink],[410,'C',teal]])d+=circ(x,150,23,c)+tx(x,156,t,'white',700,17);
 d+=tx(285,70,'A và C không nghe nhau',ink,600,17)+tx(285,235,'Cả hai đều đến được AP',ink,600,17);
 return figure('Nút ẩn nhìn từ phía người nhận',drawing('A và C cùng nằm trong vùng thu của AP. Khoảng cách A tới C lớn hơn tầm nghe lẫn nhau.',301,d),'Hai hình tròn biểu diễn vùng nghe được tín hiệu phát từ A và C. AP nằm ở phần giao nhau, nhưng từng máy nằm ngoài vùng của máy kia.');}
function graph(mode,step){
 const data=[[60,127],[277,43],[277,210],[500,127]],links=[[0,1,2],[0,2,5],[1,2,1],[1,3,6],[2,3,2]];
 const hi=mode==='dv'?[[3,4],[1,2,4],[0,2,4]][step]:mode==='ls'?[[0,1],[0,2,3],[0,2,4],[0,2,4]][step]:[0,2,4];
 const values=mode==='dv'?[['∞','6','2','0'],['7','3','2','0'],['5','3','2','0']][step]:mode==='ls'?[['0','2','5','∞'],['0','2','3','8'],['0','2','3','5'],['0','2','3','5']][step]:null;
 let d='';links.forEach(([i,j,cost],e)=>{let [x,y]=data[i],[u,v]=data[j],mx=(x+u)/2,my=(y+v)/2,mark=hi.includes(e);d+=ln(x,y,u,v,mark?teal:'#aac0cc',mark?4:2,mark?'':'5 5')+circ(mx,my,15,'white',mark?teal:'#aac0cc',1.4)+tx(mx,my+6,cost,mark?teal:ink,700,17);});
 data.forEach(([x,y],i)=>{const fixed=mode!=='ls'||i<=step;d+=circ(x,y,24,fixed?ink:sky,fixed?ink:blue)+tx(x,y+6,'ABCD'[i],fixed?'white':ink,700,19);if(values){let xx=i===1||i===2?x+60:x,yy=i===1||i===2?y:y+49;d+=box(xx-24,yy-16,48,32,honey)+tx(xx,yy+6,values[i],amber,700,18);}});
 return drawing('Đồ thị vô hướng. AB bằng 2, AC bằng 5, BC bằng 1, BD bằng 6 và CD bằng 2.'+(values?' Giá trị tại A, B, C, D lần lượt là '+values.join(', '):' Đường đi tốt nhất là A, B, C, D.'),255,d,560);
}
function frameHop(){const rows=[['A → G','A','G trái'],['G → B','G phải','B']];let d='';rows.forEach(([s,src,dest],i)=>{const y=10+95*i;d+=tx(48,y+42,s,ink,700,17)+box(100,y,466,76,i?sky:mint)+tx(188,y+31,'MAC '+src,i?blue:teal,700,16)+tx(188,y+54,'→ '+dest,i?blue:teal,700,16)+box(270,y+12,281,52,'white')+tx(411,y+45,'IP nguồn A → IP đích B',ink,600,17);});return figure('Một gói IP, hai cặp MAC',drawing('Trước gateway frame từ MAC A đến MAC G trái. Sau gateway từ MAC G phải đến MAC B. IP nguồn A và IP đích B giữ nguyên.',190,d),'Hai cổng G trái và G phải là hai giao diện khác nhau của cùng router. Ví dụ không có NAT hoặc đường hầm.');}
function repeatPic(){let d='';[['Ban đầu',0],['Go-Back-N',1],['Selective Repeat',2]].forEach(([name,row])=>{let y=14+row*57;d+=tx(8,y+25,name,ink,600,16,'start');for(let i=0;i<5;i++){
 let repaint=row===1?i>=2:row===2?i===2:false;let lost=row===0&&i===2;let x=172+i*79;d+=box(x,y,72,39,lost?'#ffe3da':repaint?mint:row?'#eff3f7':sky)+tx(x+36,y+25,lost?'2 ×':repaint?'↻ '+i:row?'—':i,lost?red:repaint?teal:row?muted:blue,700,18);
 }});return figure('Mất gói 2 trong cửa sổ 0–4',drawing('Gói 2 mất, 0 và 1 đã được xác nhận. GBN gửi lại 2, 3, 4. SR chỉ gửi lại 2.',183,d),'Giả sử 3 và 4 vẫn tới nơi, ACK không mất, chưa gửi gói mới. ↻ là gói cần gửi lại. GBN bỏ các gói sai thứ tự, còn SR đã lưu chúng.');}
function cryptoPic(){return figure('Hai mục tiêu, hai cặp thao tác',`<div class="keyrows"><div><b>Xác minh nguồn gốc</b><span>An ký<br><strong>Khóa riêng An</strong></span>${ic('right')}<span>Bình kiểm tra<br><strong>Khóa công khai An</strong></span></div><div><b>Bảo vệ khóa phiên</b><span>An gửi cho Bình<br><strong>Khóa công khai Bình</strong></span>${ic('right')}<span>Bình khôi phục<br><strong>Khóa riêng Bình</strong></span></div></div>`,'Mô hình thư của giáo trình. Đọc mỗi hàng từ trái sang phải. Khóa công khai sử dụng trong ví dụ đã được xác minh.');}
function fig(l){switch(l.id){
 case '1.3':return packets();case '1.7':return encaps();
 case '2.4':return ladder('Một lượt yêu cầu và phản hồi','Máy khách','Máy chủ',[[1,'GET /lich.html HTTP/1.1'],[0,'HTTP/1.1 200 OK + nội dung']],'Một yêu cầu HTTP/1.1 còn có các header, chẳng hạn Host. Sơ đồ chỉ ghi các dòng tiêu biểu.');
 case '2.6':return ladder('Khi bản đã lưu vẫn hợp lệ','Cache','Máy gốc',[[1,'GET + If-None-Match'],[0,'304 Not Modified']],'Ví dụ xác thực lại bằng ETag. Bản phản hồi 304 không mang lại toàn bộ nội dung của tài nguyên.');
 case '3.6':case '3.7':return repeatPic();
 case '3.12':return ladder('Bắt tay ba bước','Client','Server',[[1,'SYN · Seq 120'],[0,'SYN + ACK · Seq 700, ACK 121'],[1,'ACK · Seq 121, ACK 701']],'Thời gian đi từ trên xuống. Mỗi SYN chiếm một số thứ tự dù không mang dữ liệu.');
 case '5.2':return figure('Ba cạnh nhưng chi phí nhỏ hơn',graph('cost',0),'Đường nét liền A → B → C → D tốn 2 + 1 + 2 = 5. Các cạnh trong hình đi được theo cả hai chiều.');
 case '6.4':return frameHop();case '7.5':return hiddenNodes();case '8.5':return cryptoPic();
 case '8.6':return ladder('Bắt tay TLS 1.3 rút gọn','Trình duyệt','Máy chủ',[[1,'ClientHello + key share'],[0,'ServerHello, chứng thư, bằng chứng, Finished'],[1,'Finished và yêu cầu được bảo vệ']],'Ví dụ bắt tay đầy đủ, không yêu cầu chứng thư máy khách. Mỗi mũi tên gộp các bản tin cùng lượt.');
 default:return lab(l.id)||moreFig(l.id);}}

const labs={
 '1.5':['Bốn thành phần độ trễ',[['Kích thước L','byte',100,3000,100,1500],['Tốc độ R','Mbps',1,100,1,10],['Khoảng cách d','km',0,4000,50,1000]],'Giữ trễ xử lý 0,2 ms, chờ 2 ms và tốc độ lan truyền 2 × 10⁸ m/s. Thử tăng riêng R rồi quan sát phần nào giảm.'],
 '1.6':['Tìm nút thắt trên đường truyền',[['Chặng 1','Mbps',5,200,5,100],['Chặng 2','Mbps',5,200,5,20],['Chặng 3','Mbps',5,200,5,80]],'Tệp 50 MB = 400 Mb, không tranh chấp, bỏ qua phần phụ. Thử tăng riêng liên kết nhanh nhất.'],
 '2.3':['Tải một trang HTML và các ảnh',[['Số ảnh','ảnh',0,15,1,5],['Kết nối song song tối đa','kết nối',1,6,1,2],['RTT','ms',10,200,10,40]],'Bắt đầu với TCP mới, tải HTML trước để biết danh sách ảnh. Bỏ qua DNS, TLS, thời gian phát và xử lý. Các kết nối có cùng RTT.'],
 '3.8':['ACK đang chờ byte nào?',[['Số đoạn đã tới','đoạn',1,3,1,2]],'Thứ tự đến là 1.000–1.499, 2.000–2.499, cuối cùng 1.500–1.999. Giả sử TCP lưu phần đến sớm và gửi ACK ngay.'],
 '3.9':['Ước lượng thời gian chờ',[['E cũ','ms',20,240,5,100],['D cũ','ms',0,60,1,10],['Mẫu RTT','ms',10,360,5,140]],'Dùng α = 1/8, β = 1/4 và độ lệch so với E cũ như ví dụ. Chưa áp dụng giới hạn của một cài đặt thực tế.'],
 '3.11':['Còn được gửi bao nhiêu?',[['rwnd','byte',0,12000,500,5000],['cwnd','byte',0,12000,500,4000],['Chưa được ACK','byte',0,12000,500,1500]],'Tính cho dữ liệu mới ở thời điểm đang xét. Nếu cửa sổ vừa giảm xuống dưới lượng dữ liệu đang bay, chưa được gửi thêm.'],
 '4.3':['Tra cứu tiền tố dài nhất',[['IP đích','ip','10.2.4.170']],'Thử 10.2.4.70, 10.9.4.170 hoặc 192.0.2.5. Bảng chuyển tiếp dùng các tiền tố trong bài.'],
 '4.6':['Tách một datagram IPv4',[['Độ dài cả gói','byte',500,5000,100,4000],['MTU','byte',500,2000,50,1500]],'Header của mỗi mảnh dài 20 byte, không có tùy chọn, được phép phân mảnh. Offset tính theo đơn vị 8 byte, MF = 1 nếu còn mảnh sau.'],
 '4.7':['Tự chia subnet IPv4',[['Địa chỉ IPv4','ip','192.168.1.130'],['Độ dài tiền tố','bit',1,32,1,26]],'Chỉ nhập bốn octet thập phân. Đổi độ dài tiền tố để thấy ranh giới giữa phần mạng và phần host. Đây là phép chia khối địa chỉ, chưa xét các dải dành riêng.'],
 '5.3':['Chạy từng bước Dijkstra từ A',[['Bước','bước',0,3,1,0]],'Nút đậm đã được chốt. Ô vàng là chi phí tạm thời từ A. Cạnh liền nối từng nút với nút trước tốt nhất đã biết.'],
 '5.4':['Theo dõi chi phí đến D',[['Vòng cập nhật','vòng',0,2,1,0]],'Mỗi vòng đồng bộ dùng giá trị của vòng trước. Ô vàng là ước lượng đến D. Cạnh liền biểu diễn các chặng kế tiếp đang chọn.'],
 '6.3':['Một khe Slotted ALOHA',[['Số máy','máy',1,12,1,4],['Xác suất gửi mỗi máy','%',0,100,1,25]],'Các máy độc lập, luôn có dữ liệu. Thử N = 4 và p = 25%, sau đó tăng p lên 100% để thấy xác suất va chạm.'],
 '6.6':['Theo dõi switch tự học',[['Số frame đã đến','frame',0,3,1,1]],'Ba cổng cùng VLAN. Lần lượt A gửi B, B trả lời A, rồi C gửi B. Bảng ban đầu trống.'],
 '7.2':['Đổi dB và tính dung lượng Shannon',[['Băng thông B','MHz',1,20,1,1],['SNR','dB',-10,30,1,10]],'Dùng tỉ số tuyến tính trong log₂(1 + SNR). Khi SNR bằng 0 dB, tỉ số là 1, không phải 0.'],
 '7.3':['Nhìn chòm sao tín hiệu',[['Số bit mỗi ký hiệu','bit',2,6,2,4]],'Mỗi chấm là một trạng thái lý tưởng trên hai trục vuông pha. Cùng một vùng biểu diễn, nhiều điểm hơn làm các điểm gần nhau hơn.'],
 '7.4':['Chia lưới thời gian và tần số',[['Sóng mang con cho A','trên 12',0,12,1,8]],'Lưới ví dụ có 12 sóng mang con và 7 khoảng ký hiệu, không trừ tín hiệu tham chiếu. Các ô màu xanh lục thuộc A và xanh lam thuộc B.']
};
function lab(id){if(!labs[id])return '';
 const [name,controls,hint]=labs[id];return `<figure class="illustration lab" data-lab="${id}"><div class="figtitle">${ic('sliders')}${name}${btn('labReset','Đặt lại','reset','textbtn tiny')}</div><div class="controls">${controls.map(([t,u,a,b,s,v],i)=>(u==='ip'||u==='bits')?`<label>${t}<input class="ip" type="text" autocomplete="off" inputmode="${u==='bits'?'numeric':'decimal'}" maxlength="${u==='bits'?(i?8:12):15}" spellcheck="false" value="${a}" aria-label="${t}"></label>`:`<label><span>${t} <output></output></span><input type="range" aria-label="${t}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`).join('')}</div><div class="labresult" aria-live="polite"></div><figcaption>${hint}</figcaption></figure>`;}
function smallTable(head,rows){return '<div class="tablewrap"><table><thead><tr>'+head.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div>';}
const output=(k,v)=>'<div class="calc"><span>'+k+'</span><b>'+v+'</b></div>';
function bars(items,unit){const max=Math.max(...items.map(r=>r[1]),.0001);return '<div class="bars">'+items.map(([label,val,color],i)=>`<div><span>${label}</span><i><em style="background:${color||[teal,blue,amber,'#7953aa'][i%4]};width:${val*100/max}%"></em></i><b>${num(val,3)} ${unit}</b></div>`).join('')+'</div>';}
const ipfmt=x=>[24,16,8,0].map(n=>(x>>>n)&255).join('.');
function ipnum(s){if(!/^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(s.trim()))return null;const parts=s.trim().split('.').map(Number);return parts.every(n=>n<256)?parts.reduce((a,b)=>a*256+b,0):null;}

function labValue(id,vals){const [a,b,c]=vals;switch(id){
 default:return extraCalc(id,vals);
 case '1.5':{let send=a*8/(1000*b),prop=c/200;return bars([['Xử lý',.2],['Xếp hàng',2],['Phát L/R',send],['Lan truyền d/s',prop]],'ms')+output('Tổng trễ tại nút và liên kết',num(2.2+send+prop,3)+' ms');}
 case '1.6':{let rate=Math.min(a,b,c);return bars([a,b,c].map((v,i)=>['Chặng '+(i+1)+(v===rate?' · nút thắt':''),v,v===rate?amber:teal]),'Mbps')+output('Thời gian ≈ 400 / '+rate,num(400/rate)+' giây');}
 case '2.3':{const rr=[2*(1+a),2+2*Math.ceil(a/b),2+a,2+Number(a>0)];return bars(['Mở mới, tuần tự','Mở mới, song song','Duy trì tuần tự','Duy trì, pipelining'].map((s,i)=>[s+' · '+rr[i]+' RTT',rr[i]*c]),'ms');}
 case '3.8':{const ack=[0,1500,1500,2500][a];return '<div class="segments">'+[1,3,2].map((when,i)=>`<div class="${when<=a?'arrived':''}"><b>${num(1000+500*i)}–${num(1499+500*i)}</b>${when<=a?'Đã nhận':'Chưa tới'}</div>`).join('')+'</div>'+output(a===2?'Đã có đoạn sau nhưng còn thiếu 1.500–1.999':'Byte kế tiếp cần nhận','ACK '+ack);}
 case '3.9':{const e=a*.875+c*.125,d=b*.75+Math.abs(a-c)*.25;return output('E mới',num(e,3)+' ms')+output('D mới',num(d,3)+' ms')+output('Timeout = E mới + 4 × D mới',num(e+4*d,3)+' ms');}
 case '3.11':return bars([['Bên nhận · rwnd',a],['Mạng · cwnd',b],['Đang chờ ACK',c]],'B')+output('max(0, min(rwnd, cwnd) − đang bay)',num(Math.max(0,Math.min(a,b)-c))+' byte');
 case '4.3':case '4.7':{
 const ip=ipnum(a);if(ip===null)return '<p class="bad">Nhập đủ bốn số từ 0 đến 255, ngăn bằng dấu chấm, ví dụ 192.168.1.130. Không thêm số 0 ở đầu.</p>';
 if(id==='4.3'){
  const prefixes=[['0.0.0.0',0],['10.0.0.0',8],['10.2.0.0',16],['10.2.4.128',25]];
  const ok=prefixes.map(([addr,pr])=>Math.floor(ip/2**(32-pr))===Math.floor(ipnum(addr)/2**(32-pr)));
  const port=ok.lastIndexOf(true);
  return smallTable(['Tiền tố','Cổng','Kết quả'],prefixes.map(([addr,pr],i)=>[addr+'/'+pr,i,i===port?'<strong>✓ Dài nhất</strong>':ok[i]?'Khớp':'Không khớp']))+output('Cổng được chọn',port);
 }
 const block=2**(32-b),base=Math.floor(ip/block)*block,last=base+block-1,mask=2**32-block;
 let bits=ip.toString(2).padStart(32,'0');
 const binary='<div class="binary" aria-label="Địa chỉ dạng nhị phân">'+[0,8,16,24].map(k=>'<span>'+bits.slice(k,k+8).split('').map((v,i)=>'<i class="'+(k+i<b?'networkBit':'hostBit')+'">'+v+'</i>').join('')+'</span>').join('')+'</div>';
 return binary+'<div class="legend"><b class="networkBit">Mạng · '+b+' bit</b><b class="hostBit">Host · '+(32-b)+' bit</b></div>'+output('Subnet mask',ipfmt(mask))+output('Khối mạng',ipfmt(base)+'/'+b)+output('Tổng địa chỉ',num(block))+(b<31?output('Broadcast',ipfmt(last))+output('Dải host ('+num(block-2)+')',ipfmt(base+1)+' – '+ipfmt(last-1)):b===31?output('Hai đầu liên kết điểm tới điểm',ipfmt(base)+' và '+ipfmt(last))+'<p>/31 trên liên kết điểm tới điểm dùng cả hai địa chỉ, không có broadcast riêng.</p>':output('Địa chỉ đơn',ipfmt(ip))+'<p>/32 xác định đúng một địa chỉ, không dành hai địa chỉ cho mạng và broadcast.</p>');}
 case '4.6':{
  let data=a-20,pos=0,parts=[];const chunk=Math.floor((b-20)/8)*8;
  while(pos<data){let n=data-pos+20>b?chunk:data-pos;parts.push([parts.length+1,n,n+20,pos/8,Number(pos+n<data)]);pos+=n;}
  return '<div class="splitbar">'+parts.map(([i,n])=>'<span style="flex:'+n+'">'+(n/data>.055?i:'')+'</span>').join('')+'</div>'+smallTable(['Mảnh','Tải (B)','Tổng (B)','Offset','MF'],parts)+output('Giữ nguyên dữ liệu gốc',num(data)+' byte')+output('Header tăng thêm',(parts.length-1)*20+' byte');}
 case '5.3':return graph('ls',a)+output(['Chốt A, khởi tạo theo liên kết kề','Chốt B, cải thiện C và tìm thấy D','Chốt C, giảm D từ 8 xuống 5','Chốt D, đường ngắn nhất đã đủ'][a],['A','A → B','A → B → C','A → B → C → D'][a]);
 case '5.4':return graph('dv',a)+output(['Khởi tạo theo liên kết trực tiếp','Vòng 1 · A dùng thông tin ban đầu của C','Vòng 2 · A học chi phí mới của B'][a],['A chưa biết','A → C → D · 7','A → B → C → D · 5'][a]);
 case '6.3':{let p=b/100,empty=(1-p)**a,one=a*p*(1-p)**(a-1),more=Math.max(0,1-empty-one);return bars([['Khe rỗng',empty*100],['Đúng một máy',one*100],['Va chạm',more*100]],'%')+output('Xác suất một máy chỉ định thành công',num(100*one/a,4)+'%');}
 case '6.6':return smallTable(['Máy','Cổng thực tế','Bảng đã học'],['A','B','C'].map((v,i)=>[v,i+1,i<a?v+' → '+(i+1):'Chưa biết']))+output(['Chưa có frame','A → B · Chưa biết B','B → A · Đã biết A','C → B · Đã biết B'][a],['Bảng trống','Ra 2 và 3','Ra 1','Ra 2'][a]);
 case '7.2':{const sn=10**(b/10);return output('SNR tuyến tính = 10^('+b+'/10)',num(sn,4))+output('C = '+a+' × log₂(1 + '+num(sn,4)+')',num(a*Math.log2(1+sn),4)+' Mbps');}
 case '7.3':{let m=2**(a/2);let d=ln(24,110,272,110)+ln(148,8,148,212)+tx(279,114,'I',muted)+tx(161,18,'Q',muted);for(let i=0;i<m;i++)for(let j=0;j<m;j++)d+=circ(62+172*i/(m-1),24+172*j/(m-1),5,teal);return drawing('Chòm sao '+m*m+' điểm.',220,d,296)+output(a===2?'QPSK':m*m+'-QAM',m*m+' trạng thái · '+a+' bit/ký hiệu');}
 case '7.4':{let d='';for(let i=0;i<12;i++)for(let j=0;j<7;j++)d+=box(96+66*j,6+16*i,62,13,i<a?teal:blue,'none',2);return drawing('A có '+a*7+' ô, B có '+(12-a)*7+' ô.',232,d+tx(44,104,'Tần số ↑',ink,600,16)+tx(325,222,'Thời gian →'))+output('A · '+a+' × 7',a*7+' ô')+output('B · '+(12-a)+' × 7',(12-a)*7+' ô');}
}}
function refreshLab(el,reset=false){const id=el.dataset.lab;const values=$$('input',el).map((input,i)=>{
 const [,unit,initial,,,value]=labs[id][1][i];if(reset)input.value=(unit==='ip'||unit==='bits')?initial:value;
 if(unit==='ip'||unit==='bits')return input.value;
 input.closest('label').querySelector('output').textContent=input.value+' '+unit;
 return Number(input.value);
});$('.labresult',el).innerHTML=labValue(id,values);
 let notes=$('.printdata',el);if(!notes){notes=document.createElement('div');notes.className='printdata';$('.controls',el).after(notes);}
 notes.textContent=values.map((v,i)=>{const [label,u]=labs[id][1][i];return label+' = '+v+(['ip','bits','vòng','bước'].includes(u)?'':' '+u)}).join(' · ');
}
