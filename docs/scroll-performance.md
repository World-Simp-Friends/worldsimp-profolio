# Kiểm tra cuộn trang WorldSimp

## Lựa chọn

Trình duyệt xử lý trực tiếp chuột, bàn di và cảm ứng. Khi bấm liên kết chuyển mục, trang vẫn cuộn có chuyển động và dừng ngay nếu người xem tự cuộn.

Trong một phép thử trên Chromium 151 headless ở 1440 × 900 với DPR 2, sáu lệnh Playwright `mouse.wheel(0, 120)` liên tiếp đưa trang đi 360 px khi Lenis xử lý và 720 px khi trình duyệt xử lý. Sau khi bỏ lớp xử lý wheel, cùng bài thử đạt 720 px ở cả DPR 1 và 2. Đây là số đo quãng đường trong mô phỏng. Cần dùng thiết bị thực để đánh giá cảm giác cuộn.

## Đo riêng đoạn Works

Trước đây, mỗi card dịch lên 10 px và tăng độ đậm từ 65% đến 100% trong 42% đầu khung hình đi vào màn hình. Khi cuộn ngược, hiệu ứng chạy ngược theo. Bản hiện tại giữ các hàng đứng yên trong lưới. Hiệu ứng khi đổi năm, rê chuột và mở sự kiện vẫn hoạt động.

Đo trên Chromium 151 headless, DPR 2. Dùng `Input.synthesizeScrollGesture` từ khi 56 px đầu của Works xuất hiện đến gần cuối mục. So sánh cùng trang với hiệu ứng `card-entry` bật và tắt, đảo thứ tự giữa các lượt. Ảnh card đã tải trước khi cuộn. Bảng ghi trung vị số bản ghi `DroppedFrame` trong trace của ba lượt cho mỗi cấu hình.

| Khung nhìn và thao tác | Lần qua Works | Bật | Tắt |
| --- | --- | ---: | ---: |
| 1440 × 900, chuột 2050 px/s | Đầu | 10 | 5 |
| 1440 × 900, chuột 2050 px/s | Lặp lại | 6 | 0 |
| 390 × 844, cảm ứng 1670 px/s | Đầu | 10 | 6 |
| 390 × 844, cảm ứng 1670 px/s | Lặp lại | 6 | 0 |

Trong phép thử riêng, trì hoãn tải ảnh xem trước đến 160 ms sau khi bắt đầu cuộn vẫn cho cùng xu hướng. Các bản ghi có thể bao gồm khung chỉ cập nhật một phần (`hasPartialUpdate`). Khi tắt toàn bộ hiệu ứng CSS trong một lượt desktop riêng, lần đầu vẫn còn 4 bản ghi cập nhật một phần. Số liệu mô phỏng này không đo trực tiếp số lần người dùng thấy giật trên màn hình thật.

## Kết quả thử nghiệm trước khi chuyển sang cuộn mặc định

Trung vị 3 lượt cho mỗi cấu hình trên Brave 158 chạy headless, khung nhìn 1440 × 900, DPR 1. Bài đo một nấc dùng 120 px. Hai cột thời gian tính từ lúc phát sự kiện wheel đến sự kiện scroll đầu và cuối. Giá trị này không đo được thời gian từ thiết bị vật lý tới khi màn hình hiển thị.

| Cấu hình | Đầu (ms) | Cuối (ms) | Số lần cập nhật | Lăn 120 rồi 10 (px) |
| --- | ---: | ---: | ---: | ---: |
| Cuộn mặc định | 24,7 | 24,7 | 1 | 130 |
| Bản cũ b270923 | 58,3 | 174,9 | 8 | 46 |
| Bản tự viết đã sửa, 125 ms | 41,7 | 158,2 | 8 | 130 |
| Lenis 140 ms | 41,9 | 158,6 | 8 | 130 |
| Lenis 100 ms | 42,6 | 126,0 | 6 | 130 |
| Lenis 100 ms sau khi tối ưu giao diện | 42,2 | 125,5 | 6 | 130 |

Trong bài lăn dài 42 nấc, mỗi nấc 120 px có khoảng chờ 26 ms giữa các lệnh, cả 6 cấu hình đều đi đủ 5.040 px. Tổng thời gian xử lý tác vụ trên luồng chính trong bài đo giảm từ 248,0 ms ở bản cũ xuống 188,1 ms ở bản cuối. Độ dài khoảng ngắt lớn nhất giữa các lần cập nhật ở bản cuối là 17,7 ms theo trung vị ba lượt. Kết quả có thể thay đổi theo máy và tần số quét.

Khi mô phỏng CPU chậm 4 lần trong hai lượt đo riêng, thời gian xử lý tác vụ trung bình của bài lăn dài giảm từ 452,4 xuống 361,8 ms. Riêng Lenis 100 ms với giao diện cũ mất 485,2 ms. Tối ưu phần hiển thị có vai trò quan trọng trong kết quả cuối.

### Khi cuộn nhanh qua Works

Trong thử nghiệm riêng ở DPR 2, dùng một cử chỉ cuộn liên tục của Chromium với tốc độ 2.550 px/giây từ đầu đến cuối trang. Trung vị ba lượt ghi bằng Chrome DevTools Protocol, tắt bộ nhớ đệm.

| Chỉ số toàn trang | b270923 | Bản cuối |
| --- | ---: | ---: |
| Số lần tính bố cục | 35 | 12 |
| Số lần vẽ | 211 | 93 |
| Tổng thời gian Paint (ms) | 41,9 | 8,6 |
| Tổng thời gian giải mã ảnh trên các luồng (ms) | 295,9 | 304,9 |
| Số bản ghi DroppedFrame | 18 | 18 |

Hiệu ứng hover từng kích hoạt cả khi con trỏ đứng yên. Card còn chạy hiệu ứng hiện từng hàng theo thời gian và thanh điều hướng đổi màu nhiều lần khi qua mục mới. Bản cuối giới hạn hover theo chuyển động chuột, dùng View Timeline cho card và cập nhật màu mục hiện tại ngay. Thời gian vẽ giảm, còn số bản ghi DroppedFrame không giảm. Thử thay ảnh bằng hình đơn giản cũng không loại được các bản ghi này. Chưa thể kết luận mọi nguyên nhân gây khựng trên máy thật đã được xử lý.

## Những điểm cần kiểm tra khi đổi giao diện

- Chuột và bàn di cùng phát [sự kiện wheel](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event). Kiểm tra cả hai thiết bị và giữ sự kiện này ở chế độ thụ động khi theo dõi thao tác.
- Trong Works, giữ yên con trỏ và lăn qua nhiều hàng. Ảnh chỉ phóng khi chủ động rê chuột trên card. Hàm `checkWorksScroll` trong bài kiểm tra bên dưới xác nhận vị trí card so với trang không trôi khi cuộn xuống rồi cuộn ngược.
- Mở popup, cuộn nội dung, đóng rồi đổi chiều cuộn trên trang. Thử phím End, liên kết chuyển mục, nút quay lại và chế độ giảm chuyển động.
- Thử cuộn trên máy có bàn di và màn hình tần số quét cao. Trình duyệt có thể phải chờ JavaScript khi một listener có quyền hủy thao tác cuộn. So sánh với chế độ giảm chuyển động để phát hiện khác biệt.

## Chạy lại

Chạy máy chủ tĩnh ở thư mục gốc dự án trên cổng 4176. Script dùng Node.js và `playwright-core` cho Chromium. Có thể chạy trong thư mục tạm để giữ dự án tĩnh.

```sh
tmp=$(mktemp -d)
cp scripts/scroll-benchmark.mjs "$tmp/"
npm install --prefix "$tmp" playwright-core@1.66.0
BROWSER="/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" \
  node "$tmp/scroll-benchmark.mjs" http://127.0.0.1:4176/
```

Script kiểm tra quãng đường và xác nhận trang không chặn sự kiện wheel ở DPR 1, DPR 2 và chế độ giảm chuyển động ở DPR 2. Các cấu hình thử nghiệm trong bảng được chạy riêng trên bản local. Để đối chiếu chi phí vẽ, ghi Performance trace trong DevTools khi cuộn từ đầu đến cuối trang, giữ cùng kích thước màn hình và vị trí con trỏ.
