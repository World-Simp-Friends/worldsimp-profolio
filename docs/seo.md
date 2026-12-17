# Cập nhật trang tĩnh và sitemap

Chạy trong thư mục gốc bằng Node.js 22 trở lên. HTML và sitemap đã được tạo sẵn để triển khai trực tiếp từ Git. Các thư viện npm chỉ dùng khi tạo và kiểm tra HTML.

```sh
npm ci
npm run build
npm test
```

## Chỉnh nội dung

- Sửa bố cục trang chủ trong `scripts/home.template`. Sửa bản dịch trong `js/i18n.js`. Trình tạo dùng cùng dữ liệu dịch với trình duyệt.
- Thêm sự kiện vào `js/events.js`. Giữ ID cũ để bảo toàn liên kết. Ảnh dùng đường dẫn từ gốc như `/assets/imgs/ten-anh.webp`. Khi thêm hoặc thay ảnh, chạy `node scripts/previews.mjs` với cwebp đã cài.
- Trang chi tiết dùng brief làm mô tả mặc định. Khi cần một bản ngắn để chia sẻ, thêm mô tả theo ID và mã ngôn ngữ vào `scripts/descriptions.json`.
- Sau khi xuất bản, đổi tên hoặc gỡ video trên Hygraph, chạy `npm run refresh:videos`. Lệnh lấy tên và slug công khai vào `scripts/videos.json`, cập nhật thư viện dự phòng và sitemap. Trình duyệt vẫn tải dữ liệu mới từ Hygraph.
- Sau các thay đổi khác, chạy `npm run build`. Kiểm tra bằng `npm test` rồi đưa các tệp sinh ra vào cùng commit. Khi gỡ sự kiện, xử lý cả ba thư mục chi tiết cũ và chuyển hướng nếu có trang thay thế phù hợp.

## Kiểm tra trước khi phát hành

`npm test` kiểm tra kết quả sinh ra, các trang có liên kết nội bộ, H1, canonical, hreflang, cú pháp JSON-LD và tệp ảnh. Dùng `wrangler pages dev .` để thử cả chuyển hướng và đường dẫn video. HTTP server chỉ phục vụ file thường sẽ bỏ qua `_redirects`.

| Đường dẫn | Kết quả mong đợi |
| --- | --- |
| `/`, `/en/`, `/ja/` | 15 liên kết sự kiện trong HTML. Trên điện thoại bật JS, 6 thẻ hiện lúc đầu |
| `/en/events/yen-hoi-ma-nu/` | Đọc được trực tiếp khi tắt JS. Liên kết ngôn ngữ mở cùng sự kiện |
| `/?lang=ja#work/yen-hoi-ma-nu` | Mở đúng popup tiếng Nhật khi bật JS |
| `/projects`, `/video` | 301 tới `/#works` và `/works` |
| `/video/math` | HTTP 200, tiêu đề và canonical đúng sau khi tải video |
| `/video/slug-khong-ton-tai` | HTTP 200, JS gắn noindex khi Hygraph xác nhận không có dữ liệu |
| `/duong-dan-sai` | HTTP 404 |

Giữ `_redirects`, `404.html`, `video.html`, `works.html` trong thư mục xuất bản. Nếu môi trường triển khai không hỗ trợ quy tắc Cloudflare Pages, cần áp dụng các chuyển hướng và rewrite tương đương trước khi phát hành.
