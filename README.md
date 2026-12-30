# Ôn thi Mạng máy tính

Website tự học bằng tiếng Việt: 8 chương, 89 bài giảng, 282 câu trắc nghiệm có giải thích và 4 bộ đề gồm 241 câu có lời giải. Đề ngẫu nhiên gồm 60 câu trong 90 phút.

- Bài giảng, hình minh họa và các mô phỏng tương tác.
- Luyện tập theo từng mục hoặc cả chương.
- Thi thử, xem lại câu sai, đánh dấu bài học và sao lưu tiến độ.
- Tiến độ và ghi chú lưu trong trình duyệt của người học.

## Sử dụng

[Mở trang ôn tập](https://kingblackred.github.io/on-thi-mang-may-tinh/) hoặc [chọn một trong bốn đề](https://kingblackred.github.io/on-thi-mang-may-tinh/#thi).

- **Luyện từng câu**: chọn đáp án rồi bấm **Kiểm tra câu này** để khóa lựa chọn và xem lời giải. Bạn cũng có thể nộp cả đề một lần.
- **Làm cả đề**: đồng hồ chạy trong 90 phút. Chọn **Nộp cả đề** hoặc chờ hết giờ để xem kết quả và lời giải.

Đề CNTT366 có thêm câu không đánh số, ký hiệu 58b. Trong 241 câu, 228 câu được chấm điểm. 13 câu chưa đủ dữ kiện hoặc có nhiều cách hiểu kèm giải thích riêng và không tính vào điểm. Lời giải dùng để tự ôn, không phải đáp án chính thức.

Để học ngoại tuyến, tải `Mang-may-tinh.html` và mở bằng trình duyệt.

## Biên soạn và cập nhật

Nội dung tham khảo Kurose & Ross, *Computer Networking: A Top-Down Approach*, ấn bản 9 và slide v9.0. Đây là tài liệu tự ôn, không phải đề thi chính thức. Repository không chứa sách PDF, slide PowerPoint gốc hoặc bản trích xuất của chúng. Các vị trí đối chiếu trong bản web là thông tin tham khảo để người học tự tra tài liệu của mình.

Sửa các tệp trong `hoc-lieu-mang/`, sau đó dùng Python 3.10 trở lên:

```sh
python hoc-lieu-mang/build.py
python hoc-lieu-mang/build.py --web
```

Lệnh đầu tạo bản ngoại tuyến `Mang-may-tinh.html`. Lệnh sau tạo `index.html` cho GitHub Pages, không có liên kết tới sách và slide trên máy cá nhân.

GitHub Pages phục vụ nhánh `main`, thư mục gốc. Sau khi sửa mã nguồn, tạo lại hai tệp HTML trước khi commit và push.
