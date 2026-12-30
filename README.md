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

## Phiên bản 1.1 – thử nghiệm máy chủ dữ liệu dùng chung (77 đầu mối)

**Chưa tự động kết nối máy chủ:** trang GitHub Pages chỉ chứa mã giao diện công khai, không chứa dữ liệu nhiệm vụ thực tế, mật khẩu hoặc API key. Gói backend Supabase trong thư mục `supabase/` cần được triển khai vào project của cơ quan. Phiên bản Node cũ vẫn chạy độc lập cho cơ quan sử dụng máy chủ riêng. 

### Khởi tạo dự án Supabase (gói Free để thử nghiệm)

1. Tạo project Free trên tài khoản do cơ quan quản lý, lưu thông tin quản trị an toàn; không đưa mật khẩu, service-role key, token hoặc OpenAI API key vào GitHub/ChatGPT. Chọn vùng lưu trữ sau khi đánh giá yêu cầu bảo mật. Tắt đăng ký tự do trong Authentication; cấp tài khoản bằng danh sách đã phê duyệt.
2. Áp dụng migration `supabase/migrations/20261230000100_ndh_pilot.sql` duy nhất một lần trên project mới. Migration khởi tạo 77 đầu mối và kho nhiệm vụ rỗng; bật RLS, thu hồi quyền anon/authenticated trực tiếp trên bốn bảng, cấp quyền cho service_role; RPC ghi dữ liệu so sánh phiên bản và ghi audit trong cùng giao dịch. 
3. Trong Authentication > Users, tạo email của tài khoản quản trị đầu tiên, xác nhận email theo quy trình an toàn. Trong SQL Editor, ánh xạ tài khoản theo mẫu dưới đây (thay email/tên thật trong **SQL Editor**, không sửa và commit mã nguồn). Chỉ tài khoản có hồ sơ active mới đăng nhập được ứng dụng.

```sql
insert into public.ndh_profiles(id, display_name, role, unit_id, active)
select id, 'Quản trị Văn phòng Đảng ủy', 'admin', null, true
from auth.users where email = 'EMAIL_QUAN_TRI_CUA_CO_QUAN';
-- Xem mã đầu mối để cấp tài khoản cho từng đơn vị:
select u->>'id' as ma, u->>'name' as ten
from public.ndh_state, jsonb_array_elements(state->'units') u
order by u->>'id';
-- Ví dụ: cấp tài khoản đầu mối (thay email và mã DV thực tế)
insert into public.ndh_profiles(id, display_name, role, unit_id)
select id, 'Tên người được cấp quyền', 'unit', 'DVx-xx'
from auth.users where email = 'EMAIL_DAU_MOI';
```

| Vai trò | Phạm vi |
|---|---|
| admin / editor | Xem toàn bộ, giao nhiệm vụ, sửa phân công, thời hạn có căn cứ, cập nhật, AI, xuất báo cáo |
| leader | Xem và báo cáo toàn bộ, không ghi, không AI |
| unit | Xem nhiệm vụ mình chủ trì/phối hợp; chỉ sửa tiến độ, trạng thái, ngày hoàn thành, kết quả, minh chứng và ghi chú nhiệm vụ chủ trì |
| viewer | Xem (cả hệ thống nếu unit_id rỗng; theo đầu mối nếu có unit_id) |

4. Deploy Edge Function `ndh-api` gồm `index.ts`, `policy.mjs`, `ai.mjs` từ thư mục tương ứng, với cấu hình `verify_jwt = false` vì endpoint login công khai; các endpoint còn lại kiểm tra token qua Supabase Auth, hồ sơ quyền và phạm vi dữ liệu. CLI (khi đã xác thực an toàn): `supabase functions deploy ndh-api --project-ref PROJECT_REF --no-verify-jwt`. Có thể deploy bằng công cụ tích hợp có quyền quản trị project. Không vô hiệu hóa kiểm tra quyền trong mã.
5. Đặt secret `OPENAI_API_KEY` trong **Supabase Edge Function Secrets**, không đặt trong GitHub Pages hoặc mã. Tùy chọn `OPENAI_MODEL` (mặc định gpt-4.1-mini) và `NDH_ALLOWED_ORIGINS` (mặc định https://namdonghaqt.github.io). API OpenAI có hóa đơn riêng với ChatGPT Plus. Hạn mức thử nghiệm: 5 lượt/giờ/tài khoản, 30 lượt/ngày toàn hệ thống; 10 MB tổng tệp. Hạn mức này không phải trần chi phí tuyệt đối; theo dõi dự toán API, chỉ gửi dữ liệu cho phép.
6. Mở https://namdonghaqt.github.io/theo_doi_nhiem_vu/ → Danh mục và cài đặt → nhập endpoint `https://PROJECT_REF.supabase.co/functions/v1/ndh-api` và email/mật khẩu được cấp. Chỉ dùng endpoint do quản trị viên xác minh. 
7. Kiểm tra bằng dữ liệu giả lập: tạo nhiệm vụ A chủ trì/B phối hợp, đăng nhập A cập nhật tiến độ, B chỉ xem, C không thấy nhiệm vụ, lãnh đạo chỉ xem toàn bộ; thử đăng nhập sai, thay đổi đồng thời, khóa tài khoản, xuất file và AI ba nhóm văn bản. Chỉ khi nghiệm thu quyền truy cập, sao lưu/khôi phục, xử lý dữ liệu, phê duyệt hạ tầng và có quy trình cấp quyền mới đưa vào sử dụng chính thức.

### Vận hành
- Gói Free phù hợp pilot, có hạn mức, có thể bị tạm dừng khi không hoạt động và không nên coi là hạ tầng chính thức có cam kết dự phòng. Sao lưu JSON định kỳ từ tài khoản quản trị và kiểm thử khôi phục; bảo quản bản sao bằng phương thức được cơ quan phê duyệt. Nhật ký máy chủ được giữ riêng trong bảng ndh_audit; bản sao JSON không bao gồm tài khoản đăng nhập hoặc audit cơ sở dữ liệu.
- Cấp quyền, thu hồi quyền và khóa tài khoản qua Supabase Auth và bảng ndh_profiles; ứng dụng chưa có UI quản lý tài khoản tự phục vụ. Mỗi người đăng nhập tài khoản riêng, không dùng chung mật khẩu.
- Mô hình dữ liệu JSON một bản ghi sử dụng khóa phiên bản để phù hợp thử nghiệm quy mô nhỏ; nếu khối lượng nhiệm vụ và số lượt cập nhật đồng thời tăng, cần chuyển sang bảng nhiệm vụ quan hệ và hệ thống sao lưu, SLA thích hợp.
- Không đưa tài liệu mật, văn bản nội bộ hạn chế hoặc thông tin cá nhân không cần thiết lên GitHub, dịch vụ cloud hoặc OpenAI khi chưa được phép. AI chỉ tạo bản đề xuất, chuyên viên xác minh và lưu thủ công.
- `npm test` kiểm tra lõi, giao diện, backend Node và chính sách quyền hosted. Các kiểm thử này không thay thế nghiệm thu dịch vụ Supabase/OpenAI thực tế.

## Phiên bản 1.2 – xử lý AI không cần trả phí API

Tại phân hệ **Nhập văn bản · AI**, chọn 1 trong 3 nhóm văn bản. Mặc định sử dụng phương án không dùng API:
1. Chọn phạm vi đối chiếu (nếu là phân công hoặc báo cáo kết quả). Xác nhận chỉ các dữ liệu được phép xử lý bên ngoài cơ quan.
2. Nhấn **Tạo câu lệnh ChatGPT**, sao chép nội dung và mở ChatGPT bằng tài khoản Cơ quan đã có. Đính kèm văn bản phù hợp; không tải lên tài liệu mật hoặc nội bộ hạn chế.
3. Sao chép kết quả JSON từ ChatGPT, dán vào ô nhập JSON; bấm **Kiểm tra và nạp đề xuất**. Hệ thống kiểm tra cấu trúc, chế độ, kiểu dữ liệu, tiến độ, ngày và số dòng (tối đa 100). Chưa tự ghi nhiệm vụ.
4. Kiểm tra trích dẫn, căn cứ, đơn vị, thời hạn, tiến độ và kết quả; chỉnh thủ công, chọn các dòng cần ghi và bấm ghi. Mã nhiệm vụ không khớp phải được xác minh và chọn thủ công.
5. Chức năng tự động qua OpenAI API vẫn giữ dưới mục tùy chọn và không cần kích hoạt, không gửi yêu cầu API trong phương án thủ công.

Không sử dụng dữ liệu nội bộ khi chưa có hạ tầng được phép. Cơ sở dữ liệu trực tuyến/đăng nhập dùng chung vẫn cần triển khai dự án Supabase; trang GitHub Pages có thể thử nghiệm cục bộ với dữ liệu giả lập.

## Phiên bản 1.3 – kết nối thử nghiệm trực tuyến
- Project Supabase: namdonghaqt (gói Free, khu vực Singapore). Endpoint công khai của hàm: `https://vollftqpmkuvbhugqibp.supabase.co/functions/v1/ndh-api`. Đây không phải khóa bí mật.
- GitHub Pages tự điền và khóa địa chỉ máy chủ chính thức, không cần nhập thủ công. Bản chạy riêng vẫn cho cấu hình máy chủ khác.
- Đã triển khai migration 77 đầu mối và hàm xử lý ndh-api; bảng dữ liệu mới chưa có nhiệm vụ thật. RLS bật ở 4 bảng, anon/authenticated không có quyền truy cập trực tiếp; chỉ service_role phía máy chủ có quyền cần thiết. Cần cấp hồ sơ quyền cho tài khoản Auth trước khi đăng nhập.
- Quản trị viên tạo user trong Supabase Authentication > Users, chọn mật khẩu riêng bảo mật; sau đó cấp hồ sơ quyền theo hướng dẫn v1.1. Không lưu email/mật khẩu hoặc khóa bí mật trong GitHub. Tắt đăng ký công khai trong Authentication > Sign In / Providers > User Signups nếu có; không dùng chung tài khoản.
- Chỉ sử dụng chức năng AI nhập JSON thủ công; API trả phí chưa kích hoạt. Chỉ đưa dữ liệu được phép xử lý vào hệ thống. Phải kiểm thử đăng nhập, phân quyền thực tế, sao lưu và nghiệm thu an toàn dữ liệu trước khi vận hành chính thức.

## Đường dẫn ngắn
- [Địa chỉ chính](https://namdonghaqt.github.io/theo_doi_nhiem_vu/) tự mở phân hệ Nhập văn bản · AI.
- [Đăng nhập](https://namdonghaqt.github.io/theo_doi_nhiem_vu/#settings) chuyển đến Cài đặt.
- Các đường dẫn cũ có /web/ tiếp tục hoạt động. Trang chuyển hướng không truyền mật khẩu, dữ liệu công vụ hay truy vấn URL.

### Phiên bản 1.4 — Nhận diện cơ quan

- Giao diện đỏ – vàng chủ đạo; xanh lá và xanh dương cho khu vực điều hành.
- Logo được hiển thị xuyên suốt; ảnh trụ sở và phong cảnh hiển thị ở Tổng quan và Văn bản.
- Tài khoản quản trị mở **Danh mục và cài đặt → Nhận diện cơ quan**, chọn ba tệp PNG/JPG/WebP (tối đa 10 MB/tệp), xác nhận ảnh được phép hiển thị công khai, rồi bấm **Lưu nhận diện**. Ứng dụng tự giảm kích thước ảnh và lưu cấu hình dùng chung trên Supabase; bản cục bộ lưu riêng trong trình duyệt.
- Chỉ tải ảnh chính thức được phép công bố. Chưa cài ảnh mặc định để tránh sử dụng nhầm logo hoặc hình ảnh của địa phương khác.
- Cơ sở dữ liệu nhận diện riêng biệt với dữ liệu nhiệm vụ; chỉ quản trị viên đang hoạt động mới có thể thay đổi.
