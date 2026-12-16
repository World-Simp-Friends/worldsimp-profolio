# Kiểm tra cuộn trang WorldSimp

## Lựa chọn

Dùng [Lenis 1.3.31](https://github.com/darkroomengineering/lenis/tree/v1.3.31) với thời gian giảm tốc 100 ms. Cuộn mặc định phản hồi nhanh nhất trong thử nghiệm. Lenis 100 ms làm mượt từng nấc, dừng sớm hơn bản 140 ms và giữ đủ quãng đường khi lăn mạnh rồi nhẹ. Bản tự viết đã sửa lỗi quãng đường nhưng có những khoảng ngắt dài hơn khi lăn liên tục.

Trang tải bản ES module từ `js/vendor/lenis/` khi con trỏ chính có độ chính xác cao và người dùng cho phép chuyển động. Nếu tải thất bại, trang vẫn cuộn được. Khi nâng phiên bản, lấy bản `dist/lenis.mjs` cùng giấy phép MIT từ gói npm và cập nhật đường dẫn import. Bản đang dùng bỏ dòng tham chiếu source map.

## Kết quả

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

- Chuột và bàn di cùng phát [sự kiện wheel](https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event). Code dựa vào tín hiệu đầu chuỗi để chọn cách cuộn. Có thể nhận diện sai với chuột độ phân giải cao hoặc cú vuốt nhanh. Kiểm tra thêm bằng thiết bị thật.
- Trong Works, giữ yên con trỏ và lăn qua nhiều hàng. Ảnh chỉ phóng khi chủ động rê chuột trên card. Trên trình duyệt có View Timeline, card hiện theo vị trí trong màn hình. Trình duyệt khác hiện card ngay.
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

Script kiểm tra bản hiện tại với hai chế độ chuyển động. Các cấu hình thử nghiệm trong bảng được chạy riêng trên bản local. Để đối chiếu chi phí vẽ, ghi Performance trace trong DevTools khi cuộn từ đầu đến cuối trang, giữ cùng kích thước màn hình và vị trí con trỏ.
