# Hệ thống điều hành nhiệm vụ — Đảng ủy phường Nam Đông Hà

Phiên bản **1.8 trực tuyến**. Địa chỉ: https://namdonghaqt.github.io/theo_doi_nhiem_vu/

- GitHub Pages phục vụ giao diện web. Supabase Edge Function `ndh-v18` xử lý xác thực, phân quyền và nghiệp vụ; dữ liệu được lưu trong Supabase, không phải localStorage.
- Quản trị gốc dùng tài khoản đã có (tên đăng nhập `admin` hoặc email đăng nhập trước đây) và mật khẩu cũ. Tài khoản do quản trị tạo dùng mật khẩu ban đầu `namdongha`, bắt buộc đổi khi đăng nhập lần đầu. Mật khẩu mới phải đúng 9 ký tự và khác mật khẩu mặc định cho mọi vai trò. Mật khẩu có trước khi đổi quy định vẫn đăng nhập được đến khi người dùng đổi mật khẩu.
- Cập nhật và Chỉ xem được giới hạn theo đơn vị. Quản trị tạo/chỉnh sửa/xóa nhóm, đơn vị, chương trình, người dùng, văn bản và nhiệm vụ; không xóa danh mục đang được tham chiếu trước khi xử lý liên kết. Các biểu xuất là Word (.docx).
- Tổng quan chưa đăng nhập mặc định không công khai số liệu; quản trị có thể bật số liệu tổng hợp không chứa thông tin chi tiết trong phần cấu hình.
- Dữ liệu và minh chứng nằm trong bảng riêng tư, không cấp truy cập trực tiếp cho vai trò anon/authenticated. Mã nguồn này không chứa mật khẩu quản trị hay service-role key.

## Triển khai
Quy trình GitHub Actions `.github/workflows/pages.yml` công bố `index.html` và `web/` khi cập nhật nhánh main. Backend: `supabase/functions/ndh-v18/`; migration khởi tạo: `supabase/migrations/20261231000100_ndh_v18_online.sql`. Migration chỉ được áp dụng một lần. Không chạy lại migration để xóa dữ liệu. Hàm `ndh-api` cũ trả về 410.

Kiểm thử nghiệp vụ độc lập: `node tests/v18-domain.mjs`.

Trước khi nhập dữ liệu thật, kiểm tra đăng nhập quản trị, cấu hình danh mục và kiểm tra phân quyền với một tài khoản mẫu. Không đưa văn bản mật, ảnh minh chứng chứa thông tin nhạy cảm hoặc CCCD thật vào hệ thống trước khi cơ quan xác nhận yêu cầu bảo mật và lưu trữ phù hợp.
