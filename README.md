# Hệ thống điều hành nhiệm vụ — Đảng ủy phường Nam Đông Hà

Phiên bản **1.12 trực tuyến**. Địa chỉ: https://namdonghaqt.github.io/theo_doi_nhiem_vu/

- GitHub Pages phục vụ giao diện web. Supabase Edge Function `ndh-v18` xử lý xác thực, phân quyền và nghiệp vụ; dữ liệu được lưu trong Supabase, không phải localStorage.
- Quản trị gốc dùng tài khoản đã có (tên đăng nhập `admin` hoặc email đăng nhập trước đây) và mật khẩu cũ. Tài khoản do quản trị tạo dùng mật khẩu ban đầu `namdongha`, bắt buộc đổi khi đăng nhập lần đầu. Mật khẩu mới phải đúng 9 ký tự và khác mật khẩu mặc định cho mọi vai trò. Mật khẩu có trước khi đổi quy định vẫn đăng nhập được đến khi người dùng đổi mật khẩu.
- Cập nhật và Chỉ xem được giới hạn theo đơn vị. Quản trị tạo/chỉnh sửa/xóa nhóm, đơn vị, chương trình, người dùng, văn bản và nhiệm vụ; không xóa danh mục đang được tham chiếu trước khi xử lý liên kết. Các biểu xuất là Word (.docx).
- Tổng quan trước đăng nhập: quản trị bật/tắt công khai số liệu tổng hợp và tên danh mục chương trình/nhóm/đơn vị chủ trì. Bộ lọc năm/kỳ tính theo hạn hoàn thành (toàn thời gian bao gồm nhiệm vụ không có hạn), chương trình và nhóm tác động tới báo cáo tổng hợp; cảnh báo tính tại thời điểm hiện tại. Không trả tên nhiệm vụ, văn bản, cá nhân hoặc minh chứng. Số đơn vị chủ trì là tổng danh mục đơn vị do quản trị tạo.
- Nhận diện 1.11: Segoe UI cho giao diện, Times New Roman in đậm màu vàng cho tiêu đề hệ thống/tên cơ quan trên thanh đầu trang; menu sau đăng nhập nền đen, chữ trắng, đỏ khi rê chuột/chọn; logo và phạm vi căn giữa, viền sen hồng WebP trong suốt trên mọi trang.
- Trợ lý AI sinh hoạt chi bộ 1.12: 10 cấu trúc tham khảo, thêm/sửa/xóa mẫu dùng chung qua quản trị, nhập nội dung theo mục, tổng hợp số liệu nhiệm vụ theo tháng hạn và quyền đơn vị, tạo khung cục bộ, tạo và kiểm tra yêu cầu để sao chép thủ công sang ChatGPT, dán kết quả và xuất Word .docx có dấu dự thảo. Không gọi API AI, không truyền nội dung tự động, không lưu yêu cầu/dự thảo lên máy chủ. Người dùng tự kiểm tra dữ liệu được phép chia sẻ. Mẫu dùng chung nằm trong trường JSON tùy chọn assistant_templates, không chạy migration.
- Năm báo cáo mặc định là năm hiện tại theo lịch Việt Nam, danh sách gồm năm đó và hai năm liền trước; vẫn có Toàn thời gian. Báo cáo công khai, báo cáo nội bộ và Word thể hiện tổng nhóm và từng đơn vị chủ trì theo danh mục; đơn vị chưa nhận việc vẫn có dòng 0. Người dùng có thứ tự trong đơn vị; dữ liệu chưa có thứ tự dùng thứ tự ID ổn định và chỉ lưu khi chỉnh sửa.
- Khi giao nhiệm vụ, nhập văn bản căn cứ hoặc chọn văn bản đã có; số, ngày ban hành, cơ quan ban hành, trích yếu, nguồn giao, đơn vị và người phụ trách được liên kết tự động. Dữ liệu trước đây được giữ nguyên, cơ quan ban hành cũ chưa có thì hiển thị “Chưa bổ sung”.
- Dữ liệu và minh chứng nằm trong bảng riêng tư, không cấp truy cập trực tiếp cho vai trò anon/authenticated. Mã nguồn này không chứa mật khẩu quản trị hay service-role key.

## Triển khai
Quy trình GitHub Actions `.github/workflows/pages.yml` công bố `index.html` và `web/` khi cập nhật nhánh main. Backend: `supabase/functions/ndh-v18/`; migration khởi tạo: `supabase/migrations/20261231000100_ndh_v18_online.sql`. Migration chỉ được áp dụng một lần. Phiên bản 1.12 không cần chạy migration hoặc khởi tạo lại dữ liệu. Giữ nguyên bảng, tài khoản, tệp và trạng thái hiện hành. Hàm `ndh-api` cũ trả về 410.

Kiểm thử nghiệp vụ độc lập: `node tests/v18-domain.mjs && node tests/v19-domain.mjs && node tests/v110-domain.mjs && node tests/v110-frontend.mjs && node tests/v111-frontend.mjs && node tests/v112-assistant.mjs`.

Trước khi nhập dữ liệu thật, kiểm tra đăng nhập quản trị, cấu hình danh mục và kiểm tra phân quyền với một tài khoản mẫu. Không đưa văn bản mật, ảnh minh chứng chứa thông tin nhạy cảm hoặc CCCD thật vào hệ thống trước khi cơ quan xác nhận yêu cầu bảo mật và lưu trữ phù hợp.
