# HỆ THỐNG THEO DÕI NHIỆM VỤ
## Văn phòng Đảng ủy phường Nam Đông Hà — phiên bản 1.0

Ứng dụng web tiếng Việt, xây dựng độc lập từ yêu cầu quản lý nhiệm vụ cấp phường. Danh mục ban đầu gồm **77 đầu mối**, theo sáu nhóm. Dữ liệu nhiệm vụ ban đầu trống; không có nhiệm vụ giả đưa vào dữ liệu chính thức.

### Tính năng
- Tổng quan: tổng số nhiệm vụ, số văn bản, trạng thái, cảnh báo đến hạn 7 ngày, quá hạn, hạn gần nhất, biểu đồ 6 tháng, thống kê nguồn giao, đơn vị cần đôn đốc, cập nhật mới.
- Danh sách và hồ sơ: mã nhiệm vụ tự sinh; nguồn và căn cứ giao, lĩnh vực, chủ trì/phối hợp, chuyên viên, sản phẩm, hạn gốc, hạn hiện tại, căn cứ thay đổi hạn, kỳ báo cáo, tiến độ, kết quả, minh chứng, ghi chú.
- Tìm, lọc và sắp xếp theo nguồn giao, đơn vị, tình trạng, văn bản, lĩnh vực, chuyên viên, khoảng ngày.
- Kết quả đơn vị: chỉ số cảnh báo (không xếp loại chính thức); nhiều đơn vị tham gia được tính theo từng đầu mối.
- Phân công theo dõi: danh mục chuyên viên, quy tắc đơn vị/lĩnh vực, gán nhiệm vụ chưa có chuyên viên.
- AI OpenAI: trích nhiệm vụ từ văn bản giao; đối chiếu văn bản phân công; đối chiếu báo cáo kết quả. PDF và ảnh gửi API; DOCX và TXT được bóc nội dung trên trình duyệt; tối đa 10 tệp, 20 MB. Đề xuất có thể chỉnh, chọn và duyệt, không tự ghi dữ liệu.
- Xuất Word DOCX và CSV; nhập CSV, sao lưu và nhập/gộp JSON.
- Nhật ký cập nhật; máy chủ lưu nhật ký kiểm soát thay đổi và chống ghi đè khi nhiều người thao tác cùng lúc.
- Cài đặt: quản lý danh mục đơn vị; đăng nhập tài khoản máy chủ (admin/editor/viewer).
- Bản cục bộ không kết nối sẽ lưu LocalStorage theo trình duyệt, không xác thực người dùng và không có đồng bộ.

### 1. Thử ngay trên một máy tính
Mở `web/index.html` bằng Microsoft Edge hoặc Chrome (bản ZIP có tệp thư mục web đầy đủ; bản HTML độc lập được tạo riêng). Không cần cài đặt hay khóa API để nhập thủ công, tra cứu và xuất báo cáo. Dữ liệu lưu trong trình duyệt; tải bản sao JSON định kỳ.
**Không lưu dữ liệu công vụ thật trên máy dùng chung hoặc máy chưa được phép.** Chế độ cục bộ không phải hệ thống xác thực người dùng.

### 2. Đưa giao diện lên kho GitHub
Kho đích: https://github.com/namdonghaqt/theo_doi_nhiem_vu

Nếu kho còn trống, từ thư mục nguồn đã giải nén:

```sh
git init -b main
git add .
git commit -m "Khoi tao he thong theo doi nhiem vu Nam Dong Ha v1.0"
git remote add origin https://github.com/namdonghaqt/theo_doi_nhiem_vu.git
git push -u origin main
```

Sử dụng cơ chế xác thực GitHub được tổ chức chấp thuận, không ghi token vào mã nguồn. Nếu kho đã có dữ liệu, **không force-push**: clone hoặc pull trước, rà soát xung đột rồi dùng nhánh/PR phù hợp.

Vào **Settings → Pages → Build and deployment → Source → GitHub Actions**. Workflow `.github/workflows/pages.yml` chỉ triển khai thư mục `web/`. Chạy workflow "Deploy static task tracker" trên nhánh main nếu cần. Sau khi Pages triển khai thành công, URL dự kiến:
https://namdonghaqt.github.io/theo_doi_nhiem_vu/

GitHub Pages chỉ phục vụ giao diện tĩnh; không chạy máy chủ Node và không lưu dữ liệu nhiệm vụ dùng chung. Không commit tệp dữ liệu, tệp .env, khóa API, mật khẩu hay văn bản công vụ lên GitHub. Danh mục đầu mối do người dùng cung cấp nằm trong mã nguồn công khai; xác nhận nhu cầu công khai trước khi vận hành.

### 3. Máy chủ dùng chung để đăng nhập từ nhiều máy

Cần Node.js 22 trở lên; không cần cài thư viện npm để chạy. Khi thử nội bộ trên máy quản trị, sao chép `.env.example` thành `.env` và thay đổi toàn bộ mật khẩu mẫu; cấu hình biến môi trường. **Không gửi mật khẩu hoặc khóa API qua chat, không đưa lên GitHub.**

```sh
node --env-file=.env server/server.mjs
```

Mở http://127.0.0.1:8787/ và vào Danh mục và cài đặt. Nếu mở giao diện do máy chủ phục vụ, có thể để trống trường API (cùng origin). Đăng nhập bằng tài khoản đã tạo. Các tài khoản khai báo mảng USERS_JSON, ví dụ vai trò admin/editor được phép cập nhật, viewer chỉ xem. Phiên đăng nhập hết hạn sau 8 giờ; máy chủ khởi động lại cần đăng nhập lại. Đăng nhập không tự chuyển dữ liệu LocalStorage lên máy chủ; sao lưu và nhập có kiểm soát.

Để truy cập Internet, cần một máy chủ riêng được cơ quan cho phép (VPS / nền tảng triển khai Node / nội bộ có VPN, tùy chính sách):
- Sử dụng Node 22+ hoặc Dockerfile kèm theo.
- Cổng 8787; cấu hình HOST=0.0.0.0 sau reverse proxy HTTPS có chứng chỉ hợp lệ.
- DATA_DIR phải là thư mục có lưu trữ bền vững, riêng tư (Docker: gắn volume /data). Sao lưu định kỳ state.json và audit.jsonl, hạn chế quyền truy cập. Bộ lưu trữ JSON được thiết kế cho **một tiến trình máy chủ**; không chạy nhiều replica truy cập cùng file.
- ALLOWED_ORIGINS=https://namdonghaqt.github.io (chỉ nếu dùng GitHub Pages); nếu chạy chung giao diện/máy chủ qua HTTPS cấu hình cùng origin phù hợp.
- USERS_JSON: tài khoản riêng, mật khẩu mạnh từ 12 ký tự trở lên, cấu hình qua secret manager/môi trường máy chủ. Giới hạn truy cập mạng, không mở cổng quản trị không cần thiết. Ở bản 1.0 admin và editor đều cập nhật được dữ liệu; viewer xem và xuất báo cáo. Chưa có phân quyền đến từng đơn vị hoặc quy trình phê duyệt nhiều cấp.
- Dữ liệu không được mã hóa bởi ứng dụng khi ghi xuống ổ đĩa; quản trị hạ tầng phải bật mã hóa ổ đĩa, hạn chế quyền tệp và triển khai sao lưu.
- Mở giao diện GitHub Pages, vào **Danh mục và cài đặt**, nhập địa chỉ máy chủ HTTPS, tên tài khoản và mật khẩu. Những máy khác đăng nhập vào cùng địa chỉ API để sử dụng dữ liệu chung. Bấm Làm mới để lấy phiên bản mới nhất.
- Trước khi dùng với dữ liệu thật, cần đánh giá an toàn thông tin, quy định nội bộ, phân loại dữ liệu, sao lưu, kiểm thử và được cấp có thẩm quyền cho phép.

### 4. Kích hoạt chức năng ChatGPT / OpenAI

Chức năng AI sử dụng OpenAI Responses API. Cần có tài khoản API, phương thức thanh toán/hạn mức phù hợp, model hỗ trợ tệp và Structured Outputs, khóa API giới hạn quyền theo quy định cơ quan. ChatGPT Plus không đồng nghĩa với quyền sử dụng API. Trên máy chủ, đặt:
- OPENAI_API_KEY: khóa API; **chỉ đặt ở máy chủ**, tuyệt đối không đặt trong HTML, JS, GitHub Actions Pages hoặc URL.
- OPENAI_MODEL: mặc định `gpt-4.1-mini`, có thể đổi sang model phù hợp được cấp quyền.

Đăng nhập ứng dụng, chọn **Nhập văn bản · AI**. Chọn loại văn bản, tệp hoặc nội dung, xác nhận phạm vi được phép gửi thông tin tới OpenAI, bấm phân tích, kiểm tra lại từng dòng rồi ghi dữ liệu đã chọn. Kết quả AI không thay thế văn bản chính thức; đặc biệt không tự suy ra thời hạn, căn cứ, tỷ lệ tiến độ, đơn vị hoặc chấp nhận gia hạn. Không tải tài liệu mật, tài liệu hạn chế hoặc dữ liệu cá nhân không cần thiết lên API. Chi phí API phụ thuộc mức sử dụng.

### 5. Kiểm thử và giới hạn
- `npm test`: kiểm thử công thức trạng thái, chỉ số, lọc, mã nhiệm vụ; render logic 8 phân hệ và tạo cấu trúc Word; máy chủ kiểm tra đăng nhập, quyền viewer, cập nhật, xung đột revision, lưu trữ, audit, điều kiện AI.
- `tests/ui-smoke.cjs`: kịch bản kiểm thử giao diện Playwright (cần trình duyệt Chromium và máy chủ test tại cổng 8789). Chạy trong môi trường có browser thực; không sử dụng dữ liệu sản xuất.
- API OpenAI chưa kiểm thử đầu-cuối với khóa thật.
- Phiên bản này chưa triển khai lưu tệp minh chứng trực tiếp, thông báo qua email/SMS, quản trị tài khoản trong giao diện hoặc phê duyệt nhiệm vụ nhiều cấp. Minh chứng lưu số/ký hiệu và tên / đường dẫn, không tải tệp lên máy chủ.
- Chỉ số cảnh báo dùng công thức có trừ ngày trễ/quá hạn, điểm tối thiểu 0 do thiết kế, không thay thế xếp loại chính thức.
- Đã chuẩn hóa lỗi gõ “Chỉ bộ” thành “Chi bộ”, chữ hoa/thường và khoảng trắng. Đề nghị Văn phòng đối chiếu tên chính thức của các tổ chức đảng trước khi dùng.

### Cấu trúc tệp
```
web/               Giao diện tĩnh, mã dữ liệu và logic
server/server.mjs  API dữ liệu + OpenAI, không có bí mật nhúng
.github/workflows/pages.yml GitHub Pages chỉ triển khai web/
tests/             Kiểm thử
.env.example       Mẫu biến môi trường (không chứa thông tin thật)
Dockerfile         Triển khai máy chủ riêng
```
