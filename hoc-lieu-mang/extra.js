// Each example uses the same assumptions as the text next to it.
Object.assign(labs,{
 '3.5':['Khi nào cửa sổ lấp đầy đường truyền?',[['Phát một gói','ms',1,10,1,1],['RTT ngoài thời gian phát','ms',0,120,1,49],['Cửa sổ N','gói',1,120,1,10]],'Đường không có lỗi, bỏ qua chi phí ACK. Vạch 100% là giới hạn của đường truyền, dù cửa sổ có lớn hơn nữa.'],
 '3.13':['Gói tới nhanh hơn gói đi',[['Tổng tốc độ vào','Mbps',0,30,1,14],['Tốc độ ra','Mbps',1,30,1,10],['Thời gian','giây',1,8,1,2]],'Mô hình dòng liên tục. Ban đầu hàng rỗng, bộ đệm chứa 0,5 MB = 4 Mb. Tốc độ không đổi suốt khoảng quan sát.'],
 '3.14':['Đọc đường tăng của cwnd',[['RTT thành công','RTT',0,11,1,5]],'Cửa sổ ban đầu là 1 MSS, ngưỡng là 8 MSS. Mỗi RTT thành công thì gấp đôi dưới ngưỡng, sau đó thêm 1 MSS. So sánh hai giả thiết riêng biệt, hết giờ và nhận ba ACK trùng. Giả sử có đủ đoạn đang bay sau đoạn bị mất để tạo ba ACK trùng trong trường hợp thứ hai.'],
 '3.15':['Bao nhiêu byte cần nằm trên đường?',[['Tốc độ nút thắt','Mbps',5,500,5,100],['RTT cơ sở','ms',5,200,5,40]],'BDP = tốc độ nút thắt × RTT cơ sở. Giả sử một luồng dài, đường không mất gói và không có lưu lượng cạnh tranh. Đổi từ bit sang byte bằng cách chia 8.'],
 '4.5':['Phân chia tốc độ theo trọng số',[['Đường ra','Mbps',1,60,1,12],['Trọng số A','phần',1,8,1,1],['Trọng số B','phần',1,8,1,3]],'Mô hình WFQ lý tưởng với cả hai hàng luôn có dữ liệu. Tăng đồng thời hai trọng số theo cùng tỉ lệ không làm thay đổi phần chia.'],
 '6.2':['Chia CRC bằng từng bước XOR',[['Dữ liệu D','bits','1011'],['Mẫu sinh G','bits','1101']],'Nhập từ 1 đến 12 bit dữ liệu, mẫu sinh từ 2 đến 8 bit có bit đầu và cuối là 1. Ở mỗi bước, đặt bit 1 đầu của G dưới bit 1 đầu còn lại rồi XOR.'],
 '6.5':['Tính độ dài frame Ethernet II',[['Dữ liệu trước khi đệm','byte',1,1500,1,40]],'Không VLAN. Kích thước MAC frame gồm header, dữ liệu, padding và FCS. 8 byte đồng bộ chỉ tính trong dòng cuối. Không cộng khoảng nghỉ giữa các frame.'],
 '7.6':['Ai được cấp khối tài nguyên này?',[['A · Tốc độ dự kiến','Mbps',1,20,1,12],['A · Mức trung bình','Mbps',1,20,1,6],['B · Tốc độ dự kiến','Mbps',1,20,1,8],['B · Mức trung bình','Mbps',1,20,1,2]],'Chỉ xét một tài nguyên với hai thiết bị đều chờ dữ liệu. Khi bằng điểm, cần quy tắc phụ để phá hòa.'],
 '7.9':['Quãng đường qua vệ tinh',[['Độ cao giả định','km',200,36000,1,35786]],'Tính cận dưới hình học cho một lượt mặt đất → vệ tinh → mặt đất và lượt trở lại. Lấy 300.000 km/s. Thử 550 km rồi so với 35.786 km.']
});
function crcSteps(data,g){if(!/^[01]{1,12}$/.test(data)||!/^1[01]{0,6}1$/.test(g))return '<p class="bad">D chỉ gồm 1–12 chữ số 0 hoặc 1. G có 2–8 bit và bắt đầu, kết thúc bằng 1.</p>';
 let r=g.length-1,work=data+'0'.repeat(r);const rows=[['Nối '+r+' số 0',work]];for(let i=0;i<data.length;i++)if(work[i]==='1'){
   const operand='0'.repeat(i)+g+'0'.repeat(data.length-i-1);work=work.split('').map((b,k)=>b===operand[k]?'0':'1').join('');rows.push(['XOR với',operand],['Còn lại',work]);
 }
 const rest=work.slice(-r);return '<div class="crc">'+smallTable(['Thao tác','Dãy bit'],rows)+'</div>'+output('Phần dư R',rest)+output('Dãy gửi D nối R',data+rest);}
function cwndGraph(round){let series=[1,2,4,8,9,10,11,12,13,14,15,16];let w=series[round];const y=v=>193-v*10;let d=tx(17,17,'MSS',muted,600,14,'start')+ln(43,24,43,193)+ln(43,193,554,193);
 for(const n of [0,4,8,12,16]){d+=tx(28,y(n)+5,n,muted,500,14)+ln(43,y(n),554,y(n),n===8?amber:'#cad9df',1.4,n===8?'6,4':'3,5');}
 series.forEach((v,i)=>{let x=48+44*i;d+=tx(x,214,i,muted,500,14);if(i)d+=ln(x-44,y(series[i-1]),x,y(v),i<=round?teal:'#b2c7cd',3);d+=circ(x,y(v),i===round?7:4,i===round?amber:i<=round?teal:'#b2c7cd');});
 const half=Math.max(2,w/2);return drawing('Kết thúc '+round+' RTT, cửa sổ bằng '+w+' MSS. Ngưỡng 8 MSS.',247,d+tx(298,238,'Số RTT hoàn tất',muted,500,15))+output('cwnd sau '+round+' RTT',w+' MSS')+(w<4?'<p>Tăng đến ít nhất 4 MSS để so sánh hai tình huống mất gói. Với quá ít đoạn phía sau đoạn mất, không đủ ba ACK trùng trong ví dụ.</p>':output('Giả sử đang bay '+w+' MSS. Ngưỡng mới khi mất',num(half)+' MSS')+output('Nếu timeout · cwnd về','1 MSS')+output('Reno · khi vừa nhận ACK trùng thứ ba',num(half+3)+' MSS')+output('Reno · sau khi ACK mới xác nhận đủ',num(half)+' MSS'));}
function extraCalc(id,[a,b,c,d]){switch(id){
 case '3.5':return bars([['Stop-and-wait',100*a/(a+b)],['Cửa sổ '+c,Math.min(100,100*a*c/(a+b))],['Giới hạn',100,'#91a8b3']],'%')+output('Cửa sổ nhỏ nhất đạt 100%',Math.ceil((a+b)/a)+' gói');
 case '3.13':{let extra=Math.max(a-b,0)*c;return output('Đến trong khoảng quan sát',a*c+' Mb')+output('Truyền được',Math.min(a,b)*c+' Mb')+output('Còn chờ trong bộ đệm',Math.min(extra,4)+' Mb')+output('Vượt bộ đệm, bị loại',Math.max(0,extra-4)+' Mb');}
 case '3.14':return cwndGraph(a);
 case '3.15':return output('RTT tính bằng giây',num(b/1000,3)+' s')+output('BDP theo megabit',num(a*b/1000,3)+' Mb')+output('BDP theo byte',num(a*b*125)+' byte');
 case '4.5':return bars([['Hàng A',a*b/(b+c)],['Hàng B',a*c/(b+c)]],'Mbps')+output('Phần của A và B',num(100*b/(b+c))+'% và '+num(100*c/(b+c))+'%');
 case '6.2':return crcSteps(a,b);
 case '6.5':{let pad=Math.max(0,46-a),total=18+a+pad;return output('Header và FCS','14 + 4 byte')+output('Đệm thêm',pad+' byte')+output('MAC frame',num(total)+' byte')+output('Kể cả preamble và SFD',num(total+8)+' byte');}
 case '7.6':{const win=(v,u)=>v===u?'Hòa':v>u?'A':'B';return smallTable(['Cách chọn','A','B','Chọn'],[['Tốc độ cao nhất',a,c,win(a,c)],['Trung bình thấp nhất',b,d,win(d,b)],['Tỉ số PF cao nhất',num(a/b,3),num(c/d,3),win(a*d,b*c)]]);}
 case '7.9':return output('Khoảng cách tối thiểu một chiều',num(2*a)+' km')+output('Trễ lan truyền một chiều',num(a/150,3)+' ms')+output('Trễ khứ hồi tối thiểu',num(a/75,3)+' ms');
}}

function trailMap(name,rows,cap){return figure(name,`<div class="trails">${rows.map(([label,...cells])=>`<div class="track"><b>${esc(label)}</b><div>${cells.map(t=>`<span>${esc(t)}</span>`).join(ic('right',15))}</div></div>`).join('')}</div>`,cap);}
function stripe(name,rows,cap){return figure(name,`<div class="stripes">${rows.map(([label,...cells])=>`<div><b>${label}</b><div>${cells.map(t=>'<span class="tone'+t[0]+'">'+esc(t.slice(1))+'</span>').join('')}</div></div>`).join('')}</div>`,cap);}
function moreFig(id){switch(id){
 case '1.2':return trailMap('Từ nhà tới mạng của nhà cung cấp',[
 ['DSL','Modem DSL','Đôi dây thuê bao','DSLAM','ISP'],['HFC','Modem cáp','Đoạn cáp dùng chung','CMTS','ISP'],['FTTH dùng PON','ONT tại nhà','Bộ chia quang','OLT','ISP']],'Đọc từ trái sang phải. DSLAM tập trung các đường DSL, CMTS phục vụ các modem cáp, còn OLT là đầu cuối quang phía nhà mạng.');
 case '1.4':return stripe('Cùng ba người A, B, C, hai cách dùng đường truyền',[
 ['TDM · chia ba khe lặp lại, B đang im','1A','0B trống','2C','1A','0B trống','2C'],['Ghép gói theo nhu cầu · một thứ tự có thể xảy ra','1A1','1A2','2C1','2C2','1A3','2C3']],'Mỗi ô biểu diễn cùng một khoảng thời gian. Trong TDM cố định, A và C không tự chiếm khe đã cấp cho B. Chuyển mạch gói có thể tận dụng khoảng đó khi hàng có dữ liệu.');
 case '1.8':return trailMap('Phân loại từ dấu hiệu quan sát được',[
 ['Nội dung riêng','Bị người ngoài đọc','Bí mật'],['Điểm của bạn','Bị thay đổi trái phép','Toàn vẹn'],['Lời khai danh tính','Cần kiểm chứng','Xác thực'],['Trang đang cần dùng','Không truy cập được','Sẵn sàng']],'Cùng một sự cố có thể ảnh hưởng nhiều mục tiêu. Hãy chọn mục tiêu gắn trực tiếp nhất với mô tả trong đề.');
 case '1.9':return figure('Bốn mốc để sắp xếp thứ tự',`<ol class="timeline"><li><b>1969</b>Kết nối những nút đầu của ARPANET</li><li><b>1974</b>Kiến trúc liên kết nhiều mạng của Cerf và Kahn</li><li><b>1983</b>ARPANET chuyển sang TCP/IP</li><li><b>Đầu thập niên 1990</b>Web dần được phổ biến</li></ol>`,'Thư điện tử có trước khi Web phổ biến. Trình duyệt Web chỉ là một trong nhiều cách dùng Internet.');
 case '2.2':return trailMap('Từ yêu cầu của ứng dụng đến dịch vụ vận chuyển',[
 ['Truyền tệp','Cần đủ byte và đúng thứ tự','Luồng tin cậy, ví dụ TCP'],['Âm thanh trực tiếp','Gói quá muộn ít giá trị','Có thể dùng UDP và xử lý ở ứng dụng'],['Web bảo mật','Giữ bí mật và kiểm tra máy chủ','Ví dụ HTTP/2 qua TLS trên TCP']],'Ứng dụng có thể tự bổ sung dịch vụ trên vận chuyển. Không thể suy rằng mọi video đều dùng UDP hoặc TCP bảo đảm một độ trễ tối đa.');
 case '2.7':return stripe('Khi một ảnh A đứng sau video V',[
 ['HTTP/1.1 · trên cùng một kết nối, phản hồi theo thứ tự','1V1','1V2','1V3','2A'],['HTTP/2 · một cách xen kẽ frame','1V1','2A','1V2','1V3']],'Thời gian tăng từ trái sang phải. Ảnh có thể được xử lý sớm hơn với HTTP/2 khi dữ liệu đến đủ, nhưng các luồng vẫn dùng chung TCP.');
 case '2.10':return trailMap('Hai kiểu tra cứu dẫn đến bản ghi A',[
 ['Mở web qua bí danh','www.example','CNAME → web.example','A → 192.0.2.10'],['Tìm máy nhận thư','example','MX → mail.example','A → 192.0.2.20']],'Đây là tên và IP minh họa. CNAME cung cấp tên chính. MX chỉ máy nhận thư và có độ ưu tiên. Bản ghi A mới đưa ra IPv4.');
 case '2.12':return trailMap('Socket nào mang dữ liệu sau khi kết nối?',[
 ['TCP server','socket và bind','listen','accept','Socket kết nối đọc và ghi'],['TCP client','socket','connect','Đọc và ghi'],['UDP server','socket và bind','recvfrom','sendto']],'Với TCP, socket lắng nghe vẫn có thể chờ khách khác sau khi accept trả về một socket kết nối. UDP không cần accept trong ví dụ này.');
 case '3.1':return trailMap('Hai tầng, hai phạm vi giao tiếp',[
 ['Lớp vận chuyển','Tiến trình trình duyệt ở A','Tiến trình web ở B'],['Lớp mạng','Máy A','Router trung gian','Máy B']],'Đường trên là quan hệ logic giữa tiến trình. Ở đường dưới, router thông thường chuyển tiếp theo IP, không tạo một TCP mới cho từng chặng.');
 case '3.2':return trailMap('Cùng cổng dịch vụ, khác bộ bốn TCP',[
 ['Kết nối 1','192.0.2.1:5000','203.0.113.8:80','Socket 1'],['Kết nối 2','192.0.2.2:5000','203.0.113.8:80','Socket 2']],'Ngay cả khi hai cổng nguồn đều là 5000, hai IP nguồn khác nhau vẫn tạo hai bộ bốn khác nhau. Địa chỉ được rút gọn theo dạng IP:cổng.');
 case '3.3':return stripe('Bốn trường của header UDP',[
 ['32 bit đầu','1Cổng nguồn · 16 bit','2Cổng đích · 16 bit'],['32 bit kế tiếp','3Length · 16 bit','4Checksum · 16 bit'],['Phần sau header','0Dữ liệu ứng dụng']],'Tổng 64 bit header tương ứng 8 byte. Length bao gồm cả 8 byte đó. Pseudo-header dùng để tính checksum không nằm trong UDP header này.');
 case '3.4':return ladder('ACK bị lỗi, gói dữ liệu đến hai lần','Gửi','Nhận',[[1,'Gói 0 · giao lên ứng dụng'],[0,'ACK 0 · bị lỗi trên đường'],[1,'Gói 0 lần nữa · không giao trùng'],[0,'ACK 0 hợp lệ']],'Trong mô hình rdt2.1, số thứ tự giúp bên nhận phân biệt lần gửi lại với dữ liệu mới.');
 case '3.10':return ladder('Đếm đúng ba ACK trùng','Gửi','Nhận',[[0,'ACK 1001 · lần đầu, mốc mới'],[0,'ACK 1001 · trùng lần 1'],[0,'ACK 1001 · trùng lần 2'],[0,'ACK 1001 · trùng lần 3'],[1,'Truyền lại từ Seq 1001']],'Giả sử còn đoạn chưa xác nhận và đủ điều kiện phát lại nhanh. Hình chỉ vẽ các ACK và lần truyền lại, lược các đoạn đã tạo ra ACK.');
 case '4.1':return trailMap('Một quyết định tính đường và một quyết định chuyển gói',[
 ['Điều khiển','Biết cấu trúc mạng','Tính đường','Cài bảng chuyển tiếp'],['Dữ liệu','Gói vừa tới','Tra bảng đã cài','Đưa tới cổng ra']],'Bảng chuyển tiếp là nơi hai công việc gặp nhau. Một thay đổi về đường đi có thể làm đổi cổng ra của nhiều gói sau này.');
 case '4.4':return stripe('Gói đến sau bị chặn ngay tại đầu vào',[
 ['FIFO đầu vào 1 · ô bên phải là đầu hàng','2Muốn ra Y','3Muốn ra X, đang chờ'],['Cùng thời điểm tại các cổng ra','0Y đang rảnh','3X đang bận']],'Gói đi Y nằm sau gói đi X trong cùng FIFO. Cổng Y rảnh vẫn chưa đủ để gói đó được truyền.');
 case '4.9':return stripe('Gộp bốn mạng /24 đúng biên',[
 ['Cùng phần đầu 10.0 · octet thứ ba lần lượt là','1 8','1 9','2 10','2 11'],['Ghép theo cặp thành /23','110.0.8.0/23','210.0.10.0/23'],['Gộp thành một /22','410.0.8.0/22']],'Dải từ 10.0.8.0 đến 10.0.11.255 có 1.024 địa chỉ. Số 8 chia hết cho 4 nên là điểm đầu hợp lệ của khối này.');

 case '4.10':return trailMap('Một phiên TCP nhìn từ hai phía NAT',[
 ['Nguồn khi đi ra','10.0.0.2:4100','NAT dịch nguồn','203.0.113.9:5001'],['Đích khi quay về','203.0.113.9:5001','NAT tra ánh xạ','10.0.0.2:4100']],'Theo chiều đi, địa chỉ máy chủ đích không đổi. Theo chiều về, cặp đích ngoài giúp NAT tìm máy và cổng trong LAN.');
 case '4.11':return stripe('Đưa gói IPv6 qua một đoạn mạng IPv4',[
 ['Trước đầu hầm','1Header IPv6','2Dữ liệu'],['Trong hầm','3Header IPv4 ngoài','1Header IPv6','2Dữ liệu'],['Sau khi gỡ lớp ngoài','1Header IPv6','2Dữ liệu']],'Đây là đóng gói đường hầm, không phải dịch từng trường giữa hai phiên bản IP. Độ rộng các khối không biểu diễn số byte.');
 case '4.12':return trailMap('Cùng IP đích 10.1.1.5, cùng cổng vào 1',[
 ['TCP đích 443','Khớp dòng 100 và 50','Chọn ưu tiên 100','Ra cổng 3'],['UDP đích 443','Dòng TCP không khớp','Chọn ưu tiên 50','Ra cổng 2']],'Nếu điều kiện của dòng yêu cầu TCP thì UDP với cùng số cổng vẫn không khớp dòng ấy.');
 case '5.5':return trailMap('Tin cũ dẫn đến vòng lặp như thế nào?',[
 ['Trước sự cố','B','A','X'],['Khi A–X đứt, B vẫn báo giá 2','A tin B','B còn tin A','Quay lại A'],['Bật poisoned reverse ở B','B dùng A để tới X','B báo giá ∞ riêng về A']],'Giá trị B báo ngược về A khác với giá trị B đang dùng nội bộ. Cách này xử lý vòng hai nút trong ví dụ, không loại mọi vòng dài hơn.');
 case '5.8':return trailMap('Chọn một tuyến tới cùng tiền tố',[
 ['Vòng 1','A, B, C','So LOCAL_PREF','Còn A và C'],['Vòng 2','A và C','Độ dài AS-PATH hòa','Vẫn còn A và C'],['Vòng 3','So chi phí nội bộ','A là 8, C là 3','Chọn C']],'Chỉ dùng thứ tự giản lược trong bài và giả sử các tiêu chí khác đều hòa. Chi phí nội bộ nhỏ hơn chỉ có ý nghĩa sau các bước trước.');
 case '5.9':return trailMap('Hai hướng giao tiếp quanh controller',[
 ['Đọc thông tin mạng','Ứng dụng tính tuyến','Northbound','Controller'],['Cài quy tắc','Controller','Southbound, ví dụ OpenFlow','Switch']],'Northbound và Southbound mô tả vị trí giao diện trong kiến trúc SDN, không giới hạn thông tin chỉ truyền theo một chiều.');
 case '5.11':return trailMap('Hai lần đo độc lập với TTL khác nhau',[
 ['TTL ban đầu 1','Máy nguồn','R1 hết TTL','ICMP về nguồn'],['TTL ban đầu 2','Máy nguồn','R1 chuyển tiếp','R2 hết TTL','ICMP về nguồn']],'Mỗi phản hồi cho một phép đo cả đi lẫn về từ nguồn. Đường phản hồi có thể khác chiều đi nên hiệu hai RTT không nhất thiết là độ trễ chính xác của một liên kết.');
 case '5.12':return ladder('Đọc bộ đếm và nhận thông báo','Manager','Agent',[[1,'GetRequest · hỏi bộ đếm'],[0,'Response · trả giá trị'],[0,'Trap · báo một sự kiện mới']],'Hai bản tin đầu tạo cặp hỏi và đáp. Bản tin thứ ba có thể được agent gửi chủ động, độc lập với lần hỏi trước.');
 case '6.8':return stripe('Nhìn lớp bọc ngoài và lớp dữ liệu bên trong',[
 ['MPLS · sau header liên kết','1Nhãn MPLS','2Gói IP được mang'],['VXLAN · sau header liên kết ngoài','3IP ngoài','3UDP','1VXLAN','2Frame Ethernet gốc']],'Hình rút gọn không theo tỉ lệ. Ở đường hầm VXLAN, frame Ethernet gốc được đóng trong phần tải của gói bên ngoài.');
 case '8.1':return trailMap('Hai quyết định tại cổng sinh viên',[
 ['Xác thực','Thông tin đăng nhập','Đúng tài khoản của An'],['Phân quyền','Tài khoản An','Được xem hồ sơ của An']],'Biết ai đang đăng nhập chưa quyết định họ có được sửa điểm hay xem hồ sơ người khác. Dịch vụ còn phải kiểm tra quyền.');
 case '8.3':return trailMap('Ai có thể tự kiểm tra?',[
 ['Băm','Tệp và mốc băm tin cậy','Tính lại để đối chiếu'],['MAC','Thông điệp và mã MAC','Bên có bí mật chung kiểm tra'],['Chữ ký','Tài liệu và chữ ký','Dùng khóa công khai đúng của người ký']],'Nếu chỉ có giá trị băm đi kèm mà không có nguồn tham chiếu tin cậy, chưa thể dựa riêng vào đó để kết luận ai là tác giả.');
 case '8.7':return stripe('Hai chế độ ESP khi có mã hóa',[
 ['Transport · giữ header IP gốc ở ngoài','0IP gốc','3ESP','1Tải IP được bảo vệ'],['Tunnel · có header IP ngoài mới','0IP ngoài','3ESP','1IP gốc và tải được bảo vệ']],'Hình tập trung vào vị trí header IP, lược các trường đệm, trailer và kiểm tra toàn vẹn. Vùng màu xanh lục nằm trong phần mã hóa.');
 case '8.8':return trailMap('Nơi kiểm tra danh tính thay đổi theo mô hình',[
 ['WPA2 cá nhân','Thiết bị có PSK','AP cùng biết bí mật'],['802.1X doanh nghiệp','Thiết bị','AP kiểm soát','Máy chủ xác thực'],['5G chuyển vùng','UE','Mạng phục vụ','Mạng nhà hỗ trợ xác thực']],'Các hàng mô tả vai trò, không phải thứ tự bản tin chi tiết. Việc mạng kiểm tra thuê bao khác với việc một website xác minh tài khoản người dùng.');
 case '8.9':return trailMap('Cùng quan sát một luồng mạng',[
 ['Tường lửa','Đối chiếu chính sách và trạng thái nếu có','Cho phép hoặc chặn'],['IDS','Đối chiếu dấu hiệu và hành vi','Có thể cảnh báo để xem xét']],'Hai chức năng có thể được triển khai ở những điểm quan sát khác nhau. Việc có cảnh báo không đồng nghĩa kết nối đã bị ngắt.');
 default:return '';
}}
