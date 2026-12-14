# PRD – Hệ thống Quản lý Tuyển dụng Việc làm (HT_QLTD)

| Thuộc tính | Giá trị |
|---|---|
| Phiên bản | 1.0 (bản nháp để nhóm thống nhất) |
| Ngày | 07/12/2026 |
| Nguồn | `Docs_hide/MoTaHeThongTuyenDungViecLam.docx` (bản 15/10/2026_1) |
| Đối tượng sử dụng | Khách truy cập, Ứng viên, Nhà tuyển dụng, Quản trị viên |
| Tech stack | ReactJS + Tailwind CSS · Java + Spring Boot · Spring Security (JWT) · Spring Data **MongoDB** · MongoDB · Maven |
| Trạng thái | Chờ nhóm/giảng viên xác nhận các mục ở §13 |

> **Ghi chú chỉnh sửa so với tài liệu gốc**
> 1. Tài liệu gốc ghi "Spring Data JPA + MongoDB" và mô tả "bảng quan hệ / khóa ngoại". JPA dùng cho CSDL quan hệ, không dùng với MongoDB. PRD này chuẩn hoá thành **Spring Data MongoDB** và mô hình **collection/document** (tham chiếu bằng `ObjectId`). Nếu nhóm muốn giữ JPA thì phải đổi CSDL sang MySQL/PostgreSQL, xem §13 (Q0).
> 2. Tài liệu gốc thiếu mục 3, PRD này đánh số lại.
> 3. Các quyết định còn "chưa xác định" được gán **giá trị mặc định đề xuất cho MVP** (ký hiệu 🔶), có thể thay đổi khi nhóm xác nhận.

---

## 1. Tổng quan sản phẩm

### 1.1. Bối cảnh
Ứng viên cần tìm việc phù hợp, chuẩn bị CV và theo dõi kết quả ứng tuyển. Nhà tuyển dụng cần đăng tin, quản lý thông tin doanh nghiệp, tiếp nhận và xử lý hồ sơ. Hiện các hoạt động này thường rời rạc (email, file, mạng xã hội), khó theo dõi.

HT_QLTD là nền tảng web kết nối ứng viên với nhà tuyển dụng, gom toàn bộ luồng **tìm việc → ứng tuyển → xử lý hồ sơ → thông báo kết quả** về một nơi, kèm công cụ quản trị cho Admin.

### 1.2. Mục tiêu sản phẩm
| # | Mục tiêu | Đo lường (đề xuất) |
|---|---|---|
| G1 | Ứng viên tìm, lọc và xem việc làm dễ dàng | Tìm và mở chi tiết một việc làm trong ≤ 3 thao tác từ trang chủ |
| G2 | Ứng viên quản lý CV, ứng tuyển, theo dõi trạng thái | Hoàn tất ứng tuyển (đã có CV) trong ≤ 2 phút |
| G3 | Nhà tuyển dụng quản lý công ty, tin và ứng viên tập trung | 100% hồ sơ ứng tuyển hiển thị trong trang quản lý của tin tương ứng |
| G4 | Admin quản trị người dùng, công ty, tin và xem thống kê | Thống kê khớp 100% với dữ liệu thực tế trong DB |
| G5 | Hệ thống có cấu trúc rõ ràng, dễ mở rộng và bảo trì | Kiến trúc phân lớp, có Swagger, có hướng dẫn chạy, có test cho chức năng chính |

### 1.3. Vấn đề cần giải quyết
| Đối tượng | Nhu cầu / vấn đề |
|---|---|
| Ứng viên | Tìm việc phù hợp, lưu việc làm quan tâm, chuẩn bị CV, theo dõi hồ sơ đã nộp |
| Nhà tuyển dụng | Đăng tin, tiếp nhận và quản lý hồ sơ ứng viên tập trung |
| Quản trị viên | Quản lý tài khoản, doanh nghiệp, tin tuyển dụng; theo dõi tình hình hoạt động |

### 1.4. Giá trị sản phẩm
Tập trung hoạt động tìm việc và tuyển dụng trên một nền tảng, giảm thao tác thủ công, giúp các bên theo dõi thông tin thuận tiện và minh bạch trạng thái hồ sơ.

### 1.5. Nền tảng tham khảo
| Nền tảng | Điểm nên học |
|---|---|
| TopCV (topcv.vn) | Bố cục trang chủ, thẻ công việc, bộ lọc, trang chi tiết, quản lý CV, khu vực nhà tuyển dụng |
| VietnamWorks (vietnamworks.com) | Tổ chức thông tin việc làm, bố cục trang chi tiết, luồng tìm kiếm |
| CareerViet (careerviet.vn) | Danh mục ngành nghề, địa điểm, cấp bậc, tiêu chí lọc |
| LinkedIn Jobs (linkedin.com/jobs) | Trang hồ sơ ứng viên, trang công ty, liên kết giữa người tìm việc và nhà tuyển dụng |

---

## 2. Người dùng và vai trò

### 2.1. Persona
| Vai trò | Mô tả | Mục tiêu chính |
|---|---|---|
| **Khách (Guest)** | Chưa đăng nhập | Xem trang chủ, tìm/lọc việc, xem chi tiết việc làm và trang công ty công khai |
| **Ứng viên (CANDIDATE)** | Người tìm việc | Quản lý hồ sơ & CV, ứng tuyển, theo dõi trạng thái, lưu việc, theo dõi công ty, nhận thông báo |
| **Nhà tuyển dụng (EMPLOYER)** | Đại diện doanh nghiệp | Quản lý công ty, đăng/quản lý tin, xử lý hồ sơ, thông báo kết quả |
| **Quản trị viên (ADMIN)** | Vận hành hệ thống | Quản lý người dùng, công ty, tin; xem thống kê; xử lý nội dung vi phạm |

### 2.2. Quy định truy cập
- **Khách** được xem trang chủ, danh sách/tìm kiếm/lọc việc làm, chi tiết việc làm, thông tin công ty công khai mà không cần đăng nhập.
- **Ứng viên / Nhà tuyển dụng / Admin** phải đăng nhập để dùng chức năng theo vai trò.
- **Kiểm tra quyền ở backend** cho mọi API được bảo vệ, không chỉ ẩn nút trên giao diện.
- **Chưa đăng nhập mà dùng chức năng cần đăng nhập** (ví dụ "Ứng tuyển", "Lưu việc"): chuyển đến trang đăng nhập kèm `redirect` URL, đăng nhập xong thì quay lại chức năng ban đầu.

### 2.3. Ma trận phân quyền
| Chức năng | Khách | Ứng viên | Nhà tuyển dụng | Admin |
|---|---|---|---|---|
| Tìm kiếm / xem việc làm công khai | ✅ | ✅ | ✅ | ✅ |
| Xem trang công ty công khai | ✅ | ✅ | ✅ | ✅ |
| Quản lý hồ sơ cá nhân | ❌ | Của mình | Của mình | Mọi tài khoản (theo quyền) |
| Tạo & quản lý CV | ❌ | Của mình | ❌ | Xem (theo quyền quản trị) |
| Ứng tuyển | ❌ | ✅ | ❌ | ❌ |
| Lưu việc làm / theo dõi công ty | ❌ | ✅ | ❌ | ❌ |
| Quản lý tin tuyển dụng | ❌ | ❌ | Tin của công ty mình | ✅ |
| Xem hồ sơ ứng tuyển | ❌ | Hồ sơ của mình | Hồ sơ nộp vào tin của công ty mình | ✅ (theo quyền) |
| Cập nhật trạng thái hồ sơ | ❌ | Chỉ xem | ✅ | ✅ (theo quyền) |
| Quản lý thông tin công ty | ❌ | ❌ | Công ty được phân quyền | ✅ |
| Quản lý người dùng | ❌ | ❌ | ❌ | ✅ |
| Xem thống kê toàn hệ thống | ❌ | ❌ | Thống kê tin của mình (nếu có) | ✅ |

---

## 3. Phạm vi

### 3.1. Trong phạm vi MVP (ưu tiên theo MoSCoW)
| Mã | Nhóm chức năng | Ưu tiên |
|---|---|---|
| FR-AUTH | Đăng ký, đăng nhập, phân quyền, quản lý tài khoản | Must |
| FR-JOB-SEARCH | Danh sách, tìm kiếm, lọc, chi tiết việc làm | Must |
| FR-JOB-MANAGEMENT | Nhà tuyển dụng tạo/sửa/quản lý trạng thái tin | Must |
| FR-CV | Hồ sơ cá nhân & CV dạng biểu mẫu | Must |
| FR-APPLICATION | Ứng tuyển, theo dõi, cập nhật trạng thái hồ sơ | Must |
| FR-COMPANY | Xem & quản lý thông tin công ty | Must |
| FR-CANDIDATE-MANAGEMENT | Nhà tuyển dụng xem/lọc ứng viên, xem CV | Must |
| FR-ADMIN | Quản lý người dùng, công ty, tin; thống kê cơ bản | Must |
| FR-NOTIFICATION | Thông báo trong website | Should |
| FR-SAVE | Lưu việc làm, theo dõi công ty | Should |
| FR-JOB-MANAGEMENT-04 | Đếm lượt xem tin/công ty | Could |
| — | Upload CV PDF, xuất CV PDF, xác minh email | Could (chờ xác nhận) |

### 3.2. Ngoài phạm vi MVP
- Thanh toán, thu phí đăng tin.
- Phỏng vấn video trực tuyến.
- Gợi ý việc làm bằng AI; phân tích CV tự động.
- Đồng bộ với nền tảng tuyển dụng bên ngoài.
- Ứng dụng di động riêng (chỉ làm web responsive).
- Nhắn tin thời gian thực giữa ứng viên và nhà tuyển dụng.
- Thông báo qua Email / SMS / Web Push.
- Thống kê nâng cao (tỷ lệ tuyển thành công, biểu đồ theo thời gian).

---

## 4. User stories chính

| ID | Là… | Tôi muốn… | Để… |
|---|---|---|---|
| US-01 | Khách | tìm việc theo từ khóa và lọc theo tỉnh/thành, ngành, lương | nhanh chóng thấy việc phù hợp |
| US-02 | Khách | xem chi tiết việc làm và trang công ty | đánh giá trước khi đăng ký |
| US-03 | Khách | đăng ký tài khoản ứng viên hoặc nhà tuyển dụng | sử dụng các chức năng theo vai trò |
| US-04 | Ứng viên | tạo và quản lý nhiều CV | dùng CV phù hợp cho từng vị trí |
| US-05 | Ứng viên | ứng tuyển kèm CV đã chọn | gửi hồ sơ nhanh |
| US-06 | Ứng viên | xem danh sách hồ sơ đã nộp và trạng thái | biết tiến độ tuyển dụng |
| US-07 | Ứng viên | lưu việc làm và theo dõi công ty | xem lại sau |
| US-08 | Ứng viên | nhận thông báo khi hồ sơ đổi trạng thái | phản hồi kịp thời |
| US-09 | Nhà tuyển dụng | cập nhật thông tin công ty | thu hút ứng viên |
| US-10 | Nhà tuyển dụng | tạo, sửa, ẩn/đóng tin tuyển dụng | quản lý nhu cầu tuyển |
| US-11 | Nhà tuyển dụng | xem và lọc hồ sơ theo tin, xem CV | sàng lọc ứng viên |
| US-12 | Nhà tuyển dụng | chuyển trạng thái hồ sơ và gửi thông báo kết quả | quản lý quy trình tuyển |
| US-13 | Admin | khóa/mở tài khoản, quản lý công ty và tin | đảm bảo nội dung phù hợp |
| US-14 | Admin | xem số lượng người dùng, công ty, tin | nắm tình hình hệ thống |

---

## 5. Yêu cầu chức năng chi tiết

### 5.1. Tài khoản và xác thực – FR-AUTH
| Mã | Yêu cầu |
|---|---|
| FR-AUTH-01 | **Đăng ký**: nhập họ tên, email, mật khẩu, xác nhận mật khẩu, vai trò (Ứng viên / Nhà tuyển dụng). Kiểm tra định dạng, độ mạnh mật khẩu (≥ 8 ký tự, có chữ và số 🔶) và trùng email. Không cho tự đăng ký vai trò Admin. |
| FR-AUTH-02 | **Đăng nhập** bằng email + mật khẩu; thành công trả JWT (access token) chứa `userId`, `role`. Tài khoản bị khóa không đăng nhập được. |
| FR-AUTH-03 | **Phân quyền** ở backend (Spring Security + kiểm tra quyền sở hữu tài nguyên ở tầng service). |
| FR-AUTH-04 | **Quản lý tài khoản**: người dùng xem/sửa thông tin được phép (họ tên, SĐT, avatar), đổi mật khẩu (yêu cầu mật khẩu cũ). Admin xem và đổi trạng thái tài khoản. |
| FR-AUTH-05 | **Đăng xuất**: xóa token ở client. |

**Tiêu chí nghiệm thu**
- Không tạo được hai tài khoản trùng email (so sánh không phân biệt hoa/thường).
- Đăng nhập sai hiển thị "Email hoặc mật khẩu không đúng" (không tiết lộ trường nào sai).
- Gọi API trái quyền trả `401` (chưa xác thực) hoặc `403` (không đủ quyền).
- Mật khẩu lưu dạng băm BCrypt, không bao giờ trả về trong response.

### 5.2. Tìm kiếm và xem việc làm – FR-JOB-SEARCH
| Mã | Yêu cầu |
|---|---|
| FR-JOB-SEARCH-01 | **Danh sách** tin đang công khai (`status = OPEN`, chưa hết hạn, công ty `ACTIVE`). Mỗi thẻ hiển thị: tiêu đề, tên & logo công ty, lương/khoảng lương ("Thỏa thuận" nếu trống), địa điểm, ngành nghề, hình thức làm việc, hạn ứng tuyển. Có phân trang (mặc định 10–20 tin/trang). |
| FR-JOB-SEARCH-02 | **Tìm kiếm** theo từ khóa trên tên vị trí, tên công ty, tên ngành nghề. |
| FR-JOB-SEARCH-03 | **Lọc** theo tỉnh/thành, ngành nghề, khoảng lương, kinh nghiệm, hình thức làm việc; có thể kết hợp nhiều bộ lọc và từ khóa. **Sắp xếp** theo mới nhất (mặc định), lương cao nhất 🔶. |
| FR-JOB-SEARCH-04 | **Chi tiết**: mô tả, yêu cầu, quyền lợi, thời gian làm việc, lương, địa điểm, số lượng tuyển, kinh nghiệm, hạn ứng tuyển, thông tin công ty; nút "Ứng tuyển", "Lưu". Nếu đã ứng tuyển, hiển thị "Đã ứng tuyển". |

**Tiêu chí nghiệm thu**
- Kết quả khớp từ khóa và điều kiện lọc.
- Mở được trang chi tiết từ danh sách.
- Tin hết hạn không nhận hồ sơ mới (nút "Ứng tuyển" bị vô hiệu và API từ chối).
- Tin không công khai không xuất hiện trong kết quả tìm kiếm công khai; truy cập trực tiếp trả `404`.

### 5.3. Việc làm đã lưu và công ty theo dõi – FR-SAVE
| Mã | Yêu cầu |
|---|---|
| FR-SAVE-01 | Ứng viên đã đăng nhập lưu một tin vào danh sách yêu thích. |
| FR-SAVE-02 | Bỏ lưu tin. |
| FR-SAVE-03 | Theo dõi / bỏ theo dõi công ty. |
| FR-SAVE-04 | Trang "Việc làm đã lưu" và "Công ty đang theo dõi" (có phân trang). |

**Tiêu chí nghiệm thu**: không tạo bản ghi lưu trùng (unique index `userId + jobId`); chỉ quản lý danh sách của chính mình; trạng thái lưu giữ nguyên sau khi đăng nhập lại.

### 5.4. Hồ sơ ứng viên và CV – FR-CV
| Mã | Yêu cầu |
|---|---|
| FR-CV-01 | Ứng viên tạo/cập nhật hồ sơ cá nhân: họ tên, SĐT, ngày sinh, địa chỉ, ảnh đại diện, giới thiệu ngắn. |
| FR-CV-02 | **Tạo CV bằng biểu mẫu** 🔶: tên CV, thông tin liên hệ, vị trí/ngành mong muốn, mục tiêu nghề nghiệp, học vấn (danh sách), kinh nghiệm (danh sách), kỹ năng (danh sách), chứng chỉ/khác. |
| FR-CV-03 | Quản lý nhiều CV: xem danh sách, sửa, xóa 🔶 (giới hạn tối đa 5 CV/ứng viên). Không xóa vật lý CV đã dùng để ứng tuyển (giữ bản sao trong hồ sơ ứng tuyển, xem BR-08). |
| FR-CV-04 | Chọn CV khi ứng tuyển. |
| FR-CV-05 *(Could)* | Tải lên CV PDF (≤ 5 MB, chỉ `application/pdf`). |
| FR-CV-06 *(Could)* | Xuất CV ra PDF. |

**Tiêu chí nghiệm thu**: chỉ chỉnh sửa CV của mình; kiểm tra trường bắt buộc (tên CV, họ tên, email/SĐT liên hệ) trước khi lưu; CV được chọn gắn đúng với hồ sơ ứng tuyển.

### 5.5. Ứng tuyển và theo dõi hồ sơ – FR-APPLICATION
| Mã | Yêu cầu |
|---|---|
| FR-APPLICATION-01 | Ứng viên mở chi tiết việc làm → "Ứng tuyển" → chọn CV, (tùy chọn) nhập thư giới thiệu ≤ 2000 ký tự → gửi. |
| FR-APPLICATION-02 | Backend kiểm tra: đã đăng nhập; vai trò CANDIDATE; tin tồn tại, `OPEN`, chưa hết hạn; CV thuộc về ứng viên; chưa ứng tuyển tin này (🔶 một lần/tin). |
| FR-APPLICATION-03 | Ứng viên xem danh sách hồ sơ đã nộp: tin, công ty, CV đã dùng, ngày nộp, trạng thái hiện tại. |
| FR-APPLICATION-04 | Nhà tuyển dụng xem hồ sơ theo từng tin thuộc công ty mình, lọc theo trạng thái. |
| FR-APPLICATION-05 | Nhà tuyển dụng cập nhật trạng thái theo luồng hợp lệ (§6.2); mỗi lần đổi trạng thái ghi lịch sử và tạo thông báo cho ứng viên. |
| FR-APPLICATION-06 *(Could)* | Ứng viên rút hồ sơ khi đang `PENDING` 🔶 (chuyển `WITHDRAWN`). |

**Trạng thái hồ sơ**: `PENDING` (Chờ xử lý) · `REVIEWING` (Đang xem xét) · `SHORTLISTED` (Tiềm năng) · `INTERVIEW` (Mời phỏng vấn) · `ACCEPTED` (Được tuyển) · `REJECTED` (Không được tuyển) · `WITHDRAWN` (Đã rút – nếu áp dụng).

**Tiêu chí nghiệm thu**
- Hồ sơ gắn đúng ứng viên, tin, CV.
- Ứng viên không xem được hồ sơ của người khác; nhà tuyển dụng chỉ xem hồ sơ thuộc tin của công ty mình.
- Không ứng tuyển được vào tin hết hạn/ngừng nhận; ứng tuyển lần 2 cùng tin trả `409 Conflict`.
- Chuyển trạng thái không hợp lệ trả `400`; trạng thái mới hiển thị nhất quán cho các bên.

### 5.6. Quản lý công ty – FR-COMPANY
| Mã | Yêu cầu |
|---|---|
| FR-COMPANY-01 | Xem thông tin công khai: tên, logo, ảnh bìa, mô tả, địa chỉ, email, website, quy mô 🔶. |
| FR-COMPANY-02 | Nhà tuyển dụng tạo hồ sơ công ty khi lần đầu đăng nhập (🔶 1 nhà tuyển dụng – 1 công ty) và chỉnh sửa công ty được phân quyền. |
| FR-COMPANY-03 | Admin xem danh sách, cập nhật trạng thái (`PENDING`/`ACTIVE`/`SUSPENDED`), sửa thông tin công ty. |
| FR-COMPANY-04 | Trang công ty hiển thị danh sách tin công khai của công ty. |

**Tiêu chí nghiệm thu**: chỉ người có quyền được cập nhật; API công khai không trả trường nội bộ; công ty `SUSPENDED` → toàn bộ tin bị ẩn khỏi tìm kiếm và không nhận hồ sơ mới.

### 5.7. Quản lý tin tuyển dụng – FR-JOB-MANAGEMENT
| Mã | Yêu cầu |
|---|---|
| FR-JOB-MANAGEMENT-01 | Tạo tin với các trường: tiêu đề*, công ty* (tự gán theo công ty của nhà tuyển dụng), ngành nghề*, mô tả*, yêu cầu*, quyền lợi*, lương (min/max hoặc "Thỏa thuận"), địa điểm (tỉnh/thành* + địa chỉ cụ thể), hình thức làm việc*, kinh nghiệm*, thời gian làm việc, số lượng tuyển* (≥ 1), hạn ứng tuyển* (> ngày hiện tại). (*bắt buộc) |
| FR-JOB-MANAGEMENT-02 | Sửa tin thuộc công ty mình. |
| FR-JOB-MANAGEMENT-03 | Quản lý trạng thái tin (§6.3): lưu nháp, đăng, tạm ẩn, đóng; hệ thống tự coi tin là hết hạn khi qua `expiryDate`. |
| FR-JOB-MANAGEMENT-04 *(Could)* | Đếm lượt xem tin; hiển thị số lượt xem và số hồ sơ cho nhà tuyển dụng. |
| FR-JOB-MANAGEMENT-05 | Danh sách "Tin của tôi" kèm số hồ sơ theo từng tin, lọc theo trạng thái. |

**Tiêu chí nghiệm thu**: không tạo được tin thiếu trường bắt buộc hoặc `salaryMin > salaryMax`; không sửa được tin của công ty khác (`403`); tin hết hạn không nhận ứng tuyển; dữ liệu tạo/sửa lưu đúng.

### 5.8. Quản lý ứng viên – FR-CANDIDATE-MANAGEMENT
Nhà tuyển dụng có thể:
- Xem danh sách ứng viên đã ứng tuyển vào tin của công ty.
- Tìm kiếm/lọc theo tin, trạng thái, tên ứng viên, ngày nộp.
- Xem CV (bản đã nộp) và thông tin liên hệ trong hồ sơ ứng tuyển.
- Cập nhật trạng thái và gửi thông báo kết quả (kèm lời nhắn tùy chọn).

> Nhà tuyển dụng **không** được truy cập CV của người dùng chưa ứng tuyển vào tin của mình (MVP không có chức năng "săn" ứng viên).

**Tiêu chí nghiệm thu**: danh sách lọc đúng theo tin; cập nhật trạng thái lưu chính xác; CV chỉ trả về cho người có quyền.

### 5.9. Thông báo – FR-NOTIFICATION
| Mã | Yêu cầu |
|---|---|
| FR-NOTIFICATION-01 | Tự động tạo thông báo khi: hồ sơ đổi trạng thái (→ ứng viên); có hồ sơ mới (→ nhà tuyển dụng) 🔶; công ty theo dõi đăng tin mới (→ ứng viên, Could). |
| FR-NOTIFICATION-02 | Xem danh sách thông báo của mình (mới nhất trước, phân trang), biểu tượng chuông có số chưa đọc. |
| FR-NOTIFICATION-03 | Đánh dấu đã đọc / đọc tất cả. |
| FR-NOTIFICATION-04 | Không đọc/sửa được thông báo của người khác. |

MVP chỉ làm thông báo trong website (cập nhật khi tải trang hoặc polling 30–60 giây 🔶).

### 5.10. Quản trị hệ thống – FR-ADMIN
| Mã | Yêu cầu |
|---|---|
| FR-ADMIN-01 | Danh sách người dùng: tìm theo email/tên, lọc theo vai trò/trạng thái; khóa/mở khóa tài khoản. |
| FR-ADMIN-02 | Quản lý công ty: xem, duyệt/đình chỉ, chỉnh sửa. |
| FR-ADMIN-03 | Quản lý tin: xem tất cả, ẩn tin vi phạm (kèm lý do). |
| FR-ADMIN-04 | Dashboard thống kê: tổng người dùng (theo vai trò), tổng công ty, tổng tin (theo trạng thái), tổng hồ sơ ứng tuyển 🔶. |
| FR-ADMIN-05 *(Should)* | Ghi nhật ký thao tác nhạy cảm (khóa tài khoản, đổi trạng thái công ty/tin): ai, lúc nào, làm gì. |

**Tiêu chí nghiệm thu**: chỉ ADMIN gọi được `/api/admin/**`; thống kê tính từ dữ liệu thực tế; thao tác quản trị dùng xóa mềm/đổi trạng thái, không làm mất dữ liệu liên quan.

---

## 6. Quy tắc nghiệp vụ

### 6.1. Danh sách quy tắc
| Mã | Quy tắc |
|---|---|
| BR-01 | Email tài khoản là duy nhất (không phân biệt hoa/thường). |
| BR-02 | Mỗi tài khoản có đúng một vai trò: CANDIDATE, EMPLOYER hoặc ADMIN. Admin được tạo bằng seed dữ liệu. |
| BR-03 | Người dùng chỉ truy cập/thay đổi dữ liệu trong phạm vi quyền của mình. |
| BR-04 | Tin tuyển dụng phải đủ trường bắt buộc; `expiryDate` > thời điểm đăng; `salaryMin ≤ salaryMax`. |
| BR-05 | Tin hết hạn, đã đóng, bị ẩn hoặc thuộc công ty không `ACTIVE` không nhận ứng tuyển mới. |
| BR-06 | Mỗi ứng viên chỉ ứng tuyển một lần cho mỗi tin 🔶 (unique index `candidateId + jobId`). |
| BR-07 | Trạng thái hồ sơ chỉ được đổi bởi nhà tuyển dụng của công ty sở hữu tin (hoặc Admin), theo luồng §6.2. |
| BR-08 | Hồ sơ ứng tuyển lưu **bản chụp (snapshot) CV** tại thời điểm nộp, để việc sửa/xóa CV sau đó không làm sai lệch hồ sơ. |
| BR-09 | Xóa/ẩn dữ liệu phải giữ toàn vẹn hồ sơ liên quan (ưu tiên xóa mềm). |
| BR-10 | Thông báo chỉ người nhận được xem. |
| BR-11 | Tin và công ty chỉ công khai khi đạt điều kiện trạng thái (tin `OPEN` + chưa hết hạn + công ty `ACTIVE`). |
| BR-12 | Thao tác nhạy cảm (đổi vai trò, khóa tài khoản) chỉ Admin thực hiện và cần ghi nhật ký. |
| BR-13 | Tài khoản bị khóa không đăng nhập được; token hiện có bị từ chối ở request kế tiếp 🔶. |

### 6.2. Luồng trạng thái hồ sơ ứng tuyển

```mermaid
stateDiagram-v2
    [*] --> PENDING: Ứng viên nộp hồ sơ
    PENDING --> REVIEWING
    PENDING --> WITHDRAWN: Ứng viên rút (nếu áp dụng)
    REVIEWING --> SHORTLISTED
    SHORTLISTED --> INTERVIEW
    INTERVIEW --> ACCEPTED
    PENDING --> REJECTED
    REVIEWING --> REJECTED
    SHORTLISTED --> REJECTED
    INTERVIEW --> REJECTED
    ACCEPTED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
```

- `ACCEPTED`, `REJECTED`, `WITHDRAWN` là trạng thái kết thúc.
- 🔶 Cho phép bỏ qua bước (ví dụ `REVIEWING → INTERVIEW`) nhưng không cho quay lui. Nhóm cần chốt trước khi code.

### 6.3. Luồng trạng thái tin tuyển dụng

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Lưu nháp
    [*] --> OPEN: Đăng ngay
    DRAFT --> OPEN: Đăng
    OPEN --> HIDDEN: Nhà tuyển dụng tạm ẩn / Admin ẩn
    HIDDEN --> OPEN: Hiển thị lại
    OPEN --> CLOSED: Đóng tuyển
    HIDDEN --> CLOSED
    OPEN --> EXPIRED: Quá hạn ứng tuyển (tự động)
    EXPIRED --> OPEN: Gia hạn expiryDate
    CLOSED --> [*]
```

- `EXPIRED` có thể tính động (`expiryDate < now`) khi truy vấn, hoặc dùng job `@Scheduled` cập nhật hằng ngày.
- 🔶 MVP không có bước Admin duyệt tin (`PENDING_APPROVAL`); Admin hậu kiểm và ẩn tin vi phạm.

### 6.4. Quy tắc xóa dữ liệu
- Xóa mềm (`isDeleted = true`, `deletedAt`) cho: tin tuyển dụng, hồ sơ ứng tuyển, CV, thông báo, công ty.
- Tài khoản: dùng trạng thái `LOCKED` thay cho xóa.
- Mọi truy vấn mặc định loại bỏ bản ghi `isDeleted = true`.

---

## 7. Luồng người dùng chính

### 7.1. Ứng tuyển
```mermaid
sequenceDiagram
    actor U as Ứng viên
    participant FE as ReactJS
    participant SEC as Spring Security
    participant API as Controller/Service
    participant DB as MongoDB
    U->>FE: Nhấn "Ứng tuyển", chọn CV
    FE->>SEC: POST /api/applications (JWT)
    SEC-->>FE: 401/403 nếu chưa đăng nhập / sai vai trò
    SEC->>API: Request hợp lệ
    API->>DB: Kiểm tra tin (OPEN, chưa hết hạn), CV thuộc ứng viên, chưa ứng tuyển
    API-->>FE: 400/404/409 nếu vi phạm
    API->>DB: Lưu application (snapshot CV, status=PENDING)
    API->>DB: Tạo notification cho nhà tuyển dụng
    API-->>FE: 201 Created
    FE-->>U: Thông báo "Ứng tuyển thành công"
```

### 7.2. Xử lý hồ sơ
Nhà tuyển dụng → "Tin của tôi" → chọn tin → danh sách hồ sơ → xem CV → đổi trạng thái (+ lời nhắn) → hệ thống lưu lịch sử trạng thái và tạo thông báo cho ứng viên → ứng viên thấy chuông thông báo và trạng thái mới trong "Hồ sơ đã ứng tuyển".

### 7.3. Danh sách màn hình (sitemap)
| Khu vực | Màn hình |
|---|---|
| Công khai | Trang chủ (ô tìm kiếm, việc làm mới, công ty nổi bật) · Danh sách/tìm kiếm việc làm · Chi tiết việc làm · Danh sách công ty · Trang công ty · Đăng nhập · Đăng ký |
| Ứng viên | Hồ sơ cá nhân · Quản lý CV (danh sách, tạo/sửa) · Hồ sơ đã ứng tuyển · Việc làm đã lưu · Công ty theo dõi · Thông báo · Đổi mật khẩu |
| Nhà tuyển dụng | Dashboard · Thông tin công ty · Tin của tôi · Tạo/sửa tin · Hồ sơ theo tin · Chi tiết hồ sơ & CV · Thông báo |
| Admin | Dashboard thống kê · Quản lý người dùng · Quản lý công ty · Quản lý tin · Danh mục (ngành nghề, tỉnh/thành) 🔶 |

---

## 8. Yêu cầu phi chức năng

| Nhóm | Yêu cầu |
|---|---|
| **Bảo mật** | Băm mật khẩu BCrypt; JWT ký bằng secret ≥ 256 bit, hết hạn 🔶 24h; kiểm tra xác thực + phân quyền cho mọi API bảo vệ; validate input ở backend (Bean Validation); không trả dữ liệu nhạy cảm; file upload kiểm tra loại, kích thước, quyền truy cập; secret đặt trong biến môi trường/`.env`, không commit; cấu hình CORS chỉ cho origin của frontend. |
| **Hiệu năng** | Mọi danh sách đều phân trang; tạo index MongoDB cho trường hay lọc (`status`, `expiryDate`, `provinceId`, `occupationId`, `companyId`) và text index cho từ khóa; dùng projection/DTO tránh lấy thừa dữ liệu. Mục tiêu đề xuất: API danh sách/tìm kiếm p95 ≤ 1 giây với ~10.000 tin trên môi trường demo. |
| **Dễ sử dụng** | Giao diện tiếng Việt nhất quán; toast thành công/thất bại; form hiển thị lỗi theo từng trường; trạng thái loading/empty rõ ràng; responsive cho desktop, tablet, mobile. |
| **Bảo trì** | Backend phân lớp `controller / service / repository / entity(document) / dto / config / security / exception`; frontend tách `pages / components / services(api) / hooks / context`; Git + GitHub (nhánh feature, pull request); Swagger/OpenAPI; README hướng dẫn chạy. |
| **Kiểm thử** | Unit test cho service nghiệp vụ chính (ứng tuyển, chuyển trạng thái, phân quyền); kiểm thử API bằng Postman collection; test phân quyền trái phép cho từng nhóm API. |
| **Tương thích** | Chrome, Edge, Firefox bản mới nhất; màn hình ≥ 360px. |

---

## 9. Mô hình dữ liệu (MongoDB)

### 9.1. Danh sách collection
| Collection | Vai trò |
|---|---|
| `users` | Tài khoản, thông tin cơ bản, vai trò, hồ sơ ứng viên (embedded `candidateProfile`) |
| `companies` | Thông tin doanh nghiệp; `ownerIds` liên kết nhà tuyển dụng (thay cho `employer_companies`) |
| `occupations` | Danh mục ngành nghề |
| `provinces` | Danh mục tỉnh/thành phố |
| `job_postings` | Tin tuyển dụng |
| `cvs` | CV của ứng viên |
| `applications` | Hồ sơ ứng tuyển + lịch sử trạng thái (tương ứng `user_job_postings`/`UserJobPostings` trong tài liệu gốc) |
| `saved_jobs` | Việc làm đã lưu |
| `followed_companies` | Công ty đang theo dõi |
| `notifications` | Thông báo theo người nhận |
| `audit_logs` *(Should)* | Nhật ký thao tác quản trị |

### 9.2. Trường chính
**users**
`_id`, `email` (unique, lowercase), `passwordHash`, `fullName`, `phoneNumber`, `avatarUrl`, `role` (CANDIDATE/EMPLOYER/ADMIN), `status` (ACTIVE/LOCKED), `candidateProfile { dateOfBirth, address, summary }`, `createdAt`, `updatedAt`.

**companies**
`_id`, `name`, `logoUrl`, `backgroundImage`, `description`, `address`, `provinceId`, `phoneNumber`, `email`, `website`, `size` 🔶, `ownerIds[]` (EMPLOYER), `status` (PENDING/ACTIVE/SUSPENDED), `viewCount`, `isDeleted`, `createdAt`, `updatedAt`.

**job_postings**
`_id`, `companyId`, `createdBy`, `occupationId`, `provinceId`, `address`, `title`, `salaryMin`, `salaryMax`, `salaryNegotiable`, `description`, `requirement`, `benefit`, `workingTime`, `employmentType` (FULL_TIME/PART_TIME/INTERNSHIP/REMOTE/FREELANCE), `experience` (NONE/LT_1Y/Y1_3/Y3_5/GT_5Y), `hiringQuota`, `expiryDate`, `status` (DRAFT/OPEN/HIDDEN/CLOSED/EXPIRED), `viewCount`, `applicationCount`, `isDeleted`, `createdAt`, `updatedAt`.
Index: `{status, expiryDate}`, `{companyId}`, `{occupationId}`, `{provinceId}`, text index `{title, companyName, occupationName}` (lưu bản sao tên để tìm kiếm).

**cvs**
`_id`, `userId`, `name`, `contact { fullName, email, phone, address }`, `desiredPosition`, `occupationId`, `careerObjective`, `educations[] { school, major, from, to, description }`, `experiences[] { company, position, from, to, description }`, `skills[]`, `certificates[]`, `fileUrl` (nếu hỗ trợ upload), `isDeleted`, `createdAt`, `updatedAt`.

**applications**
`_id`, `candidateId`, `jobId`, `companyId`, `cvId`, `cvSnapshot` (bản sao nội dung CV khi nộp), `coverLetter`, `status`, `statusHistory[] { from, to, changedBy, note, changedAt }`, `isDeleted`, `createdAt`, `updatedAt`.
Index unique: `{candidateId, jobId}`.

**saved_jobs**: `_id`, `userId`, `jobId`, `createdAt` — unique `{userId, jobId}`.
**followed_companies**: `_id`, `userId`, `companyId`, `createdAt` — unique `{userId, companyId}`.

**notifications**
`_id`, `userId`, `type` (APPLICATION_STATUS/NEW_APPLICATION/NEW_JOB/SYSTEM), `title`, `content`, `link`, `isRead`, `isDeleted`, `createdAt`. Index `{userId, isRead, createdAt}`.

**occupations / provinces**: `_id`, `name`, `code`, `isActive`.

### 9.3. Quan hệ
```mermaid
erDiagram
    USERS ||--o{ CVS : "sở hữu"
    USERS ||--o{ APPLICATIONS : "nộp"
    USERS }o--o{ COMPANIES : "quản lý (ownerIds)"
    COMPANIES ||--o{ JOB_POSTINGS : "đăng"
    OCCUPATIONS ||--o{ JOB_POSTINGS : "phân loại"
    PROVINCES ||--o{ JOB_POSTINGS : "địa điểm"
    JOB_POSTINGS ||--o{ APPLICATIONS : "nhận"
    CVS ||--o{ APPLICATIONS : "được dùng"
    USERS ||--o{ SAVED_JOBS : "lưu"
    JOB_POSTINGS ||--o{ SAVED_JOBS : ""
    USERS ||--o{ FOLLOWED_COMPANIES : "theo dõi"
    COMPANIES ||--o{ FOLLOWED_COMPANIES : ""
    USERS ||--o{ NOTIFICATIONS : "nhận"
```

---

## 10. Thiết kế RESTful API

Tiền tố `/api`. Ký hiệu quyền: 🌐 công khai · C = Candidate · E = Employer · A = Admin.

| Nhóm | Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|---|
| Auth | POST | `/auth/register` | Đăng ký | 🌐 |
| Auth | POST | `/auth/login` | Đăng nhập, trả JWT | 🌐 |
| Users | GET / PUT | `/users/me` | Xem / cập nhật hồ sơ của mình | C, E, A |
| Users | PUT | `/users/me/password` | Đổi mật khẩu | C, E, A |
| Catalog | GET | `/occupations`, `/provinces` | Danh mục | 🌐 |
| Jobs | GET | `/jobs?keyword=&provinceId=&occupationId=&salaryMin=&salaryMax=&experience=&employmentType=&sort=&page=&size=` | Tìm kiếm, lọc, phân trang | 🌐 |
| Jobs | GET | `/jobs/{id}` | Chi tiết | 🌐 |
| Jobs | GET | `/employer/jobs` | Tin của công ty mình | E |
| Jobs | POST | `/jobs` | Tạo tin | E |
| Jobs | PUT | `/jobs/{id}` | Cập nhật tin | E (chủ sở hữu) |
| Jobs | PATCH | `/jobs/{id}/status` | Đổi trạng thái tin | E (chủ sở hữu), A |
| Companies | GET | `/companies`, `/companies/{id}` | Danh sách / chi tiết | 🌐 |
| Companies | GET | `/companies/{id}/jobs` | Tin công khai của công ty | 🌐 |
| Companies | GET / POST / PUT | `/employer/company` | Xem / tạo / sửa công ty của mình | E |
| Applications | POST | `/applications` | Nộp hồ sơ | C |
| Applications | GET | `/applications/me` | Hồ sơ đã nộp | C |
| Applications | PATCH | `/applications/{id}/withdraw` | Rút hồ sơ (Could) | C (chủ sở hữu) |
| Applications | GET | `/jobs/{id}/applications?status=&keyword=` | Hồ sơ theo tin | E (chủ sở hữu), A |
| Applications | GET | `/applications/{id}` | Chi tiết hồ sơ | Người liên quan, A |
| Applications | PATCH | `/applications/{id}/status` | Đổi trạng thái (+ note) | E (chủ sở hữu), A |
| CV | GET / POST | `/cvs` | Danh sách / tạo CV | C |
| CV | GET / PUT / DELETE | `/cvs/{id}` | Xem / sửa / xóa mềm | C (chủ sở hữu) |
| Saved | GET | `/saved-jobs` | Việc đã lưu | C |
| Saved | POST / DELETE | `/saved-jobs/{jobId}` | Lưu / bỏ lưu | C |
| Follow | GET | `/followed-companies` | Công ty theo dõi | C |
| Follow | POST / DELETE | `/followed-companies/{companyId}` | Theo dõi / bỏ theo dõi | C |
| Notifications | GET | `/notifications`, `/notifications/unread-count` | Danh sách / số chưa đọc | C, E, A |
| Notifications | PATCH | `/notifications/{id}/read`, `/notifications/read-all` | Đánh dấu đã đọc | C, E, A |
| Admin | GET | `/admin/statistics` | Thống kê | A |
| Admin | GET / PATCH | `/admin/users`, `/admin/users/{id}/status` | Quản lý người dùng | A |
| Admin | GET / PATCH | `/admin/companies`, `/admin/companies/{id}/status` | Quản lý công ty | A |
| Admin | GET / PATCH | `/admin/jobs`, `/admin/jobs/{id}/status` | Quản lý tin | A |

### 10.1. Quy ước API
- JSON; phân trang theo `page` (bắt đầu từ 0), `size`; response danh sách: `{ content, page, size, totalElements, totalPages }`.
- Mã HTTP: `200` OK · `201` Created · `400` dữ liệu sai · `401` chưa xác thực · `403` không đủ quyền · `404` không tìm thấy · `409` trùng lặp/xung đột · `500` lỗi hệ thống.
- Lỗi thống nhất (xử lý ở `@RestControllerAdvice`):
  ```json
  { "timestamp": "2026-12-07T12:00:00Z", "status": 400, "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ", "errors": { "email": "Email không đúng định dạng" } }
  ```
- Không trả `passwordHash` hoặc secret trong response; dùng DTO, không trả document trực tiếp.

---

## 11. Kiến trúc kỹ thuật

| Thành phần | Công nghệ | Trách nhiệm |
|---|---|---|
| Frontend | ReactJS (Vite 🔶), React Router, Axios | Giao diện, điều hướng, gọi API |
| Styling | Tailwind CSS | Thiết kế giao diện responsive |
| Backend | Java 17+ / Spring Boot 3 | Nghiệp vụ, REST API |
| API | Spring Web, Bean Validation | Nhận/trả HTTP, validate |
| Bảo mật | Spring Security + JWT | Xác thực, phân quyền |
| Truy cập dữ liệu | Spring Data MongoDB | Repository, truy vấn, index |
| CSDL | MongoDB | Lưu trữ dữ liệu |
| Lưu file | Thư mục local / cloud storage 🔶 | Logo, ảnh bìa, avatar, CV PDF |
| Build | Maven | Quản lý thư viện, đóng gói |
| Tài liệu API | springdoc-openapi (Swagger UI) | Mô tả, thử API |
| Kiểm thử | JUnit 5, Mockito, Postman | Unit test, test API |
| Quản lý mã | Git + GitHub | Phiên bản, phối hợp nhóm |

```mermaid
flowchart LR
    B["Trình duyệt (ReactJS + Tailwind)"] -->|"HTTPS / JSON + JWT"| S["Spring Boot API"]
    S --> SEC["Spring Security (JWT filter)"]
    SEC --> C["Controller"] --> SV["Service"] --> R["Repository (Spring Data MongoDB)"] --> DB[("MongoDB")]
    SV --> FS["File storage"]
```

---

## 12. Tiêu chí nghiệm thu tổng thể (Definition of Done – MVP)

| Nhóm | Tiêu chí |
|---|---|
| Tài khoản & phân quyền | Đăng ký, đăng nhập hoạt động; phân quyền đúng vai trò; không truy cập được dữ liệu trái quyền qua gọi API trực tiếp |
| Việc làm | Nhà tuyển dụng tạo và quản lý tin; người dùng tìm kiếm, lọc, xem chi tiết; hạn ứng tuyển và trạng thái tin được kiểm tra đúng |
| CV & ứng tuyển | Ứng viên tạo/quản lý CV; hồ sơ liên kết đúng người dùng, tin, CV; trạng thái lưu và hiển thị nhất quán |
| Công ty & ứng viên | Nhà tuyển dụng chỉ quản lý dữ liệu của mình; xem và xử lý được hồ sơ; công ty hiển thị theo trạng thái |
| Thông báo | Ứng viên nhận thông báo khi hồ sơ đổi trạng thái |
| Quản trị | Admin quản lý người dùng, công ty, tin; thống kê đúng với dữ liệu |
| Kỹ thuật | FE–BE kết nối; dữ liệu lưu/truy xuất từ MongoDB; API có xử lý lỗi & validate; chức năng chính có test; có Swagger, Postman collection, README; có dữ liệu mẫu (seed) để demo |

---

## 13. Các quyết định cần xác nhận

| # | Câu hỏi | Đề xuất mặc định cho MVP |
|---|---|---|
| Q0 | Giữ MongoDB (Spring Data MongoDB) hay chuyển sang CSDL quan hệ để dùng JPA? | **Giữ MongoDB + Spring Data MongoDB** |
| Q1 | Ứng viên được ứng tuyển nhiều lần vào cùng một tin? | Một lần/tin |
| Q2 | CV tạo thế nào? Có upload/xuất PDF? | Biểu mẫu là bắt buộc; upload PDF và xuất PDF là Could |
| Q3 | Nhà tuyển dụng/công ty cần Admin duyệt? | Công ty mới ở `PENDING`, Admin duyệt → `ACTIVE` (đơn giản, chống spam). Nếu thiếu thời gian: tự động `ACTIVE` |
| Q4 | Một nhà tuyển dụng quản lý nhiều công ty? | Không: 1 nhà tuyển dụng – 1 công ty (dữ liệu vẫn dùng `ownerIds[]` để mở rộng sau) |
| Q5 | Xác minh email? | Không làm ở MVP |
| Q6 | Tin cần trạng thái nháp/chờ duyệt? | Có `DRAFT`; không có chờ duyệt (Admin hậu kiểm) |
| Q7 | Ứng viên hủy hồ sơ đã nộp? | Cho rút khi còn `PENDING` (Could) |
| Q8 | Gửi email thông báo? | Không, chỉ thông báo trong website |
| Q9 | Tìm kiếm nâng cao? | Từ khóa + bộ lọc cơ bản |
| Q10 | Luồng trạng thái hồ sơ có cho bỏ qua bước/quay lui? | Cho bỏ qua bước tiến, không cho quay lui |
| Q11 | Giới hạn số CV mỗi ứng viên? | Tối đa 5 |

---

## 14. Kế hoạch triển khai

| Giai đoạn | Công việc | Đầu ra |
|---|---|---|
| 1. Phân tích | Chốt nghiệp vụ, vai trò, quy tắc, phạm vi MVP (§13) | PRD được thống nhất |
| 2. Thiết kế | Thiết kế schema MongoDB, API, wireframe, cấu trúc dự án | Tài liệu thiết kế, wireframe |
| 3. Nền tảng | Khởi tạo ReactJS + Tailwind, Spring Boot, MongoDB; Git, seed dữ liệu danh mục | Dự án chạy được end-to-end |
| 4. Tài khoản | Đăng ký, đăng nhập, JWT, phân quyền | Luồng tài khoản hoàn chỉnh |
| 5. Tin tuyển dụng & công ty | CRUD tin, công ty; tìm kiếm, lọc, chi tiết | Chức năng việc làm |
| 6. CV & ứng tuyển | CV, nộp hồ sơ, xử lý hồ sơ, trạng thái, thông báo | Luồng ứng tuyển hoàn chỉnh |
| 7. Lưu/theo dõi & Admin | Saved jobs, follow công ty; quản trị, thống kê | Chức năng quản trị |
| 8. Kiểm thử | Test API, phân quyền, dữ liệu, giao diện | Báo cáo kiểm thử |
| 9. Hoàn thiện | Sửa lỗi, README, Swagger, slide trình bày | Bản bàn giao |

Lịch và phân công cụ thể được xác định khi nhóm thống nhất thời gian và nhân lực.

---

## 15. Rủi ro và giả định

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Nhầm lẫn JPA/MongoDB trong tài liệu gốc | Sai kiến trúc ngay từ đầu | Chốt Q0 trước giai đoạn 2 |
| Phạm vi phình to (upload/xuất PDF, email…) | Trễ tiến độ | Tuân thủ MoSCoW; chỉ làm Could khi xong Must |
| Lỗ hổng phân quyền (IDOR) | Lộ CV/dữ liệu cá nhân | Kiểm tra quyền sở hữu ở tầng service; viết test truy cập trái phép |
| Truy vấn tìm kiếm chậm | Trải nghiệm kém | Index MongoDB, phân trang, projection |
| Trạng thái hồ sơ không thống nhất giữa FE/BE | Lỗi nghiệp vụ | Định nghĩa enum và bảng chuyển trạng thái một nơi ở backend |

**Giả định**
- PRD được xây dựng từ mô tả đề tài; các chức năng là yêu cầu dự kiến, chưa phải đã triển khai.
- Các trạng thái, quy tắc, endpoint không có trong tài liệu gốc là đề xuất thiết kế.
- Hiệu năng, bảo mật cần kiểm thử thực tế; không mặc định đã đạt mức chất lượng cụ thể.
- Tính năng ngoài MVP chỉ đưa vào khi nhóm và giảng viên thống nhất.
