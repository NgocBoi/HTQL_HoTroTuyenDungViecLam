# Bộ Test Case E2E – HT_QLTD

- **Căn cứ:** [PRD.md](../PRD.md) (§5, §6, §12) · [api.md](../design/api.md) · [enums.md](../design/enums.md)
- **Tài khoản test mặc định (sau seed):**
  - Admin: `admin@htqltd.vn` / `Admin@123`
  - Nhà tuyển dụng (`ACTIVE`): `employer1@htqltd.vn` / `Employer@123`
  - Nhà tuyển dụng (`PENDING`): `employer5@htqltd.vn` / `Employer@123`
  - Ứng viên: `candidate1@htqltd.vn` / `Candidate@123`, `candidate2@htqltd.vn` / `Candidate@123`

---

## 1. Xác thực & Tài khoản (`FR-AUTH`, `BR-01`, `BR-02`, `BR-13`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-AUTH-01 | Đăng ký thành công vai trò Ứng viên | FR-AUTH-01 | Chưa đăng nhập | Vào `/register`, chọn Ứng viên, nhập họ tên, email mới, mật khẩu `Password123`, xác nhận, gửi | Trả `201`, lưu JWT, điều hướng về trang phù hợp; password không trả trong JSON |
| TC-AUTH-02 | Đăng ký trùng email (không phân biệt hoa/thường) | FR-AUTH-01, BR-01 | Đã có `candidate1@htqltd.vn` | Đăng ký với `CANDIDATE1@HTQLTD.VN` | API trả `409 EMAIL_EXISTS`, hiển thị thông báo tiếng Việt |
| TC-AUTH-03 | Chặn tự đăng ký vai trò ADMIN | FR-AUTH-01, BR-02 | — | Gọi `POST /api/auth/register` với `role: "ADMIN"` | API trả `400`, từ chối tạo tài khoản Admin |
| TC-AUTH-04 | Đăng nhập sai mật khẩu | FR-AUTH-02 | — | Nhập email đúng, mật khẩu sai tại `/login` | API trả `401 INVALID_CREDENTIALS`, thông báo chung `"Email hoặc mật khẩu không đúng"` |
| TC-AUTH-05 | Tài khoản bị khóa không đăng nhập & mất hiệu lực token | FR-AUTH-02, BR-13 | User đang có JWT hợp lệ | Admin khóa user; user gọi `GET /api/users/me` hoặc đăng nhập lại | Request dùng JWT cũ bị từ chối `401/403`; đăng nhập mới bị chặn |
| TC-AUTH-06 | Cập nhật hồ sơ & đổi mật khẩu | FR-AUTH-04 | Đã đăng nhập | Vào `/account/profile` cập nhật họ tên/SĐT, upload avatar ≤ 2MB; vào `/account/password` đổi mật khẩu | `PUT /api/users/me` trả `200`; `PUT /api/users/me/password` sai mật khẩu cũ trả `400`, đúng trả `204` |
| TC-AUTH-07 | Upload sai định dạng hoặc quá 2MB | FR-AUTH-04 | Đã đăng nhập | Upload file `.exe` hoặc ảnh > 2MB tới `POST /api/files/upload` | API trả `400`, không lưu file |

---

## 2. Tìm kiếm, Lọc & Xem việc làm công khai (`FR-JOB-SEARCH`, `BR-11`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-JOB-01 | Xem danh sách việc làm công khai & phân trang | FR-JOB-SEARCH-01 | DB đã seed | Truy cập `/jobs` | Chỉ hiện tin `OPEN`, chưa hết hạn, công ty `ACTIVE`; hiển thị phân trang chuẩn |
| TC-JOB-02 | Tìm kiếm tiếng Việt có dấu và không dấu | FR-JOB-SEARCH-02 | Tin "Lập trình viên Java Spring Boot" | Tìm `"lap trinh java"` và `"Lập trình Java"` | Cả 2 đều trả về kết quả khớp và đồng bộ lên URL query |
| TC-JOB-03 | Kết hợp bộ lọc tỉnh/ngành/lương/kinh nghiệm/hình thức + sắp xếp | FR-JOB-SEARCH-03 | DB đã seed | Chọn Hà Nội + CNTT + khoảng lương + `salary_desc` | Kết quả thỏa mọi điều kiện; tin "Thỏa thuận" không xuất hiện khi lọc theo khoảng lương |
| TC-JOB-04 | Che tin không công khai (`DRAFT`/`HIDDEN`/`CLOSED`/`EXPIRED`) | FR-JOB-SEARCH-01, BR-11 | Có tin `DRAFT`/`HIDDEN`/`EXPIRED` | Khách gọi `GET /api/jobs` và `GET /api/jobs/{id}` của các tin này | Không xuất hiện ở `GET /jobs`; truy cập chi tiết trực tiếp trả `404` |
| TC-JOB-05 | Tăng `viewCount` khi khách xem chi tiết tin | FR-JOB-MANAGEMENT-04 | Tin công khai có `viewCount = N` | Khách gọi `GET /api/jobs/{id}` | Trả `200`, `viewCount` tăng lên `N + 1` (owner/admin xem không tăng) |

---

## 3. CV, Lưu tin & Theo dõi công ty (`FR-CV`, `FR-SAVE`, `BR-03`, `BR-09`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-CV-01 | Tạo, sửa, xóa mềm CV | FR-CV-02, FR-CV-03 | Ứng viên đăng nhập | Vào `/candidate/cvs/new`, nhập học vấn/kinh nghiệm/kỹ năng, lưu; sửa; xóa | CRUD hoạt động đúng; CV bị xóa không còn trong `GET /api/cvs` |
| TC-CV-02 | Giới hạn tối đa 5 CV đang hoạt động | FR-CV-03 | Ứng viên đã có 5 CV chưa xóa | Tạo CV thứ 6 qua UI hoặc `POST /api/cvs` | Trả `400 CV_LIMIT_REACHED`, không tạo thêm CV |
| TC-CV-03 | Chống IDOR trên CV | FR-CV-03, BR-03 | CV thuộc `candidate1` | `candidate2` gọi `GET/PUT/DELETE /api/cvs/{id}` của `candidate1` | API trả `403 FORBIDDEN` |
| TC-SAVE-01 | Lưu / bỏ lưu việc làm (idempotent) | FR-SAVE-01, FR-SAVE-02 | Ứng viên đăng nhập | Nhấn Lưu 2 lần liên tiếp / gọi `POST /api/saved-jobs/{id}` 2 lần; kiểm tra `/candidate/saved-jobs`; bỏ lưu | Đều trả `204`, không tạo bản ghi trùng; reload trang giữ nguyên trạng thái `saved` |
| TC-SAVE-02 | Theo dõi / bỏ theo dõi công ty (idempotent) | FR-SAVE-03, FR-SAVE-04 | Ứng viên đăng nhập | Theo dõi công ty tại `/companies/{id}`, kiểm tra `/candidate/followed-companies`, bỏ theo dõi | Trả `204`, không trùng lặp; công ty đó đăng tin `OPEN` mới → ứng viên nhận thông báo `NEW_JOB` |

---

## 4. Ứng tuyển & Xử lý hồ sơ (`FR-APPLICATION`, `FR-CANDIDATE-MANAGEMENT`, `BR-05`–`BR-08`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-APP-01 | Ứng tuyển thành công & lưu snapshot CV | FR-APPLICATION-01, BR-08 | Tin `OPEN`, ứng viên có CV | Vào `/jobs/{id}` → Ứng tuyển → chọn CV + thư giới thiệu → gửi; sau đó sửa tên/kỹ năng CV gốc | Trả `201`; `applicationCount` của tin tăng +1; `cvSnapshot` trong hồ sơ giữ nguyên dữ liệu lúc nộp |
| TC-APP-02 | Chặn nộp hồ sơ trùng cho cùng 1 tin | FR-APPLICATION-02, BR-06 | Đã ứng tuyển tin X | Ứng viên nộp lại vào tin X | API trả `409 ALREADY_APPLIED`; UI hiện nút "Đã ứng tuyển" |
| TC-APP-03 | Chặn nộp vào tin hết hạn / nháp / ẩn / công ty `PENDING` | FR-APPLICATION-02, BR-05 | Tin không công khai | Gửi `POST /api/applications` tới tin `DRAFT`/`EXPIRED`/`HIDDEN` | API trả `400 JOB_NOT_OPEN` |
| TC-APP-04 | Chặn dùng CV của người khác khi ứng tuyển | FR-APPLICATION-02, BR-03 | `cvId` thuộc `candidate1` | `candidate2` gửi `POST /api/applications` kèm `cvId` của `candidate1` | API trả `403 FORBIDDEN` |
| TC-APP-05 | Rút hồ sơ khi đang `PENDING` & chặn rút sau khi xử lý | FR-APPLICATION-06 | Hồ sơ ở `PENDING` và hồ sơ ở `REVIEWING` | Ứng viên rút hồ sơ `PENDING` → thử rút hồ sơ `REVIEWING` | `PENDING → WITHDRAWN` (`200`); `REVIEWING` trả `400 INVALID_STATUS_TRANSITION` |
| TC-APP-06 | Chuyển trạng thái hồ sơ hợp lệ (cho phép bỏ qua bước) & từ chối quay lui | FR-APPLICATION-05, BR-07 | Employer sở hữu tin có hồ sơ `PENDING` | Chuyển `PENDING → INTERVIEW` kèm `note`; sau đó thử chuyển `INTERVIEW → REVIEWING` hoặc `ACCEPTED → REJECTED` | `PENDING → INTERVIEW` (`200`, ghi `statusHistory`, sinh thông báo); quay lui / đổi từ trạng thái kết thúc trả `400 INVALID_STATUS_TRANSITION` |
| TC-APP-07 | Chống IDOR xem & sửa hồ sơ ứng tuyển | FR-CANDIDATE-MANAGEMENT, BR-03 | Hồ sơ thuộc công ty của `employer1` | `candidate2` hoặc `employer2` gọi `GET /api/applications/{id}`, `GET /api/jobs/{jobId}/applications`, `PATCH /api/applications/{id}/status` | Đều trả `403 FORBIDDEN` |

---

## 5. Công ty & Quản lý tin tuyển dụng (`FR-COMPANY`, `FR-JOB-MANAGEMENT`, `BR-04`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-COMP-01 | Tạo công ty mới mặc định `PENDING` & chặn tạo công ty thứ 2 | FR-COMPANY-02 | Employer mới chưa có công ty | Đăng nhập employer mới, tạo công ty ở `/employer/company`; gọi lại `POST /api/employer/company` | Lần 1 trả `201` (`status = PENDING`); lần 2 trả `409 COMPANY_EXISTS` |
| TC-COMP-02 | Sửa tên/logo công ty đồng bộ sang các tin đã đăng | FR-COMPANY-02 | Employer có công ty + tin đã đăng | Cập nhật tên & logo tại `/employer/company` | `GET /api/jobs` và `GET /api/employer/jobs` hiển thị tên & logo mới |
| TC-COMP-03 | Chặn đăng tin khi công ty chưa `ACTIVE` | FR-JOB-MANAGEMENT-01 | `employer5` có công ty `PENDING` | `employer5` gọi `POST /api/jobs` | API trả `403 COMPANY_NOT_ACTIVE` |
| TC-JOBM-01 | Validate trường bắt buộc, lương & ngày hết hạn | FR-JOB-MANAGEMENT-01, BR-04 | `employer1` (`ACTIVE`) | Tạo tin với `salaryMin > salaryMax` hoặc `expiryDate <= hôm nay` | API trả `400 VALIDATION_ERROR` |
| TC-JOBM-02 | Bảng chuyển trạng thái tin & gia hạn tin `EXPIRED` | FR-JOB-MANAGEMENT-03 | Tin `DRAFT`, `OPEN`, `EXPIRED`, `CLOSED` | Chuyển `DRAFT → OPEN → HIDDEN → CLOSED`; sửa tin `EXPIRED` với `expiryDate` tương lai; thử sửa tin `CLOSED` | Đúng chuyển trạng thái; sửa tin `EXPIRED` qua `PUT` tự về `OPEN`; sửa tin `CLOSED` trả `400` |
| TC-JOBM-03 | Chống sửa tin công ty khác & kiểm tra Dashboard Employer | FR-JOB-MANAGEMENT-02, FR-JOB-MANAGEMENT-05 | Tin thuộc `employer1` | `employer2` gọi `PUT /api/jobs/{id}` của `employer1`; `employer1` gọi `GET /api/employer/dashboard` | `employer2` nhận `403 FORBIDDEN`; dashboard trả đúng 4 chỉ số |

---

## 6. Thông báo, Quản trị & Phân quyền API (`FR-NOTIFICATION`, `FR-ADMIN`, `BR-10`, `BR-12`)

| Mã TC | Tên kịch bản | Tham chiếu | Điều kiện tiên quyết | Các bước thực hiện | Kết quả mong đợi |
|---|---|---|---|---|---|
| TC-NOTIF-01 | Sinh thông báo đủ 5 sự kiện & đánh dấu đã đọc | FR-NOTIFICATION-01–04, BR-10 | Các tài khoản liên quan | Thực hiện: nộp hồ sơ, đổi trạng thái hồ sơ, duyệt công ty, admin ẩn tin, công ty có follower đăng tin `OPEN`; đánh dấu đọc & đọc tất cả | Đủ 4 loại `NEW_APPLICATION`, `APPLICATION_STATUS`, `SYSTEM`, `NEW_JOB` đúng người nhận & `link`; đọc thông báo người khác trả `403` |
| TC-ADM-01 | Chặn tài khoản không phải Admin truy cập `/api/admin/**` | FR-ADMIN, FR-AUTH-03 | Chưa đăng nhập / Candidate / Employer | Gọi `GET /api/admin/statistics`, `GET /api/admin/users` | Chưa đăng nhập trả `401`; Candidate/Employer trả `403` |
| TC-ADM-02 | Admin không thể tự khóa chính mình | FR-ADMIN-01 | Đăng nhập Admin | Gọi `PATCH /api/admin/users/{adminId}/status` với `LOCKED` | API trả `400 BAD_REQUEST` |
| TC-ADM-03 | Admin duyệt / đình chỉ công ty đồng bộ hiển thị tin | FR-ADMIN-02, FR-COMPANY-03 | Công ty `employer1` đang có tin `OPEN` | Admin đình chỉ (`SUSPENDED`) rồi kích hoạt lại (`ACTIVE`) công ty `employer1` | Khi `SUSPENDED`: tin của `employer1` biến mất khỏi `GET /api/jobs`; khi `ACTIVE`: hiện lại; có thông báo `SYSTEM` & log trong `/admin/audit-logs` |
| TC-ADM-04 | Admin ẩn tin vi phạm kèm lý do & thống kê hệ thống | FR-ADMIN-03–05, BR-12 | Tin `OPEN` của `employer1` | Admin gọi `PATCH /api/admin/jobs/{id}/status` (`HIDDEN`, kèm `reason`); xem `GET /api/admin/statistics` & `GET /api/admin/audit-logs` | Tin chuyển `HIDDEN`, lưu `hiddenReason`, gửi thông báo cho `employer1`, ghi `audit_logs`, thống kê khớp DB |
