# Bảng phân công Task còn lại – HT_QLTD

| Thuộc tính | Giá trị |
|---|---|
| Căn cứ | [PRD.md](./PRD.md) v1.0 · [PLAN.md](./PLAN.md) · [api.md](./design/api.md) |
| Ngày lập | 07/12/2026 |
| Cơ cấu nhóm | 3 thành viên: **BE1**, **BE2**, **FE/QA** |
| Thời lượng dự kiến | 4 tuần (2 sprint × 2 tuần) |
| Quy ước điểm công sức | 1 điểm ≈ 0,5 ngày công (4 giờ làm việc) |

---

## 1. Hiện trạng đã hoàn thành trong repository

Trước khi chia việc, các phần sau đã có sẵn và không cần làm lại:

- **Tài liệu & hạ tầng:**
  - `docs/PRD.md`, `docs/PLAN.md`, `docs/design/api.md`, `docs/design/enums.md`, `docs/design/schema.md`, `docs/testing/test-cases.md`
  - `docker-compose.yml` (MongoDB 7 cổng `27017`), `.gitignore`
  - Maven Wrapper trong `backend/` (`mvnw`, `mvnw.cmd`, `.mvn/wrapper/`) và `backend/pom.xml`, `application.yml`, `application-test.yml`, `.env.example`
- **Frontend (`frontend/`):**
  - Đã hoàn thiện toàn bộ 26 màn hình cho 4 vai trò (Khách, Ứng viên, Nhà tuyển dụng, Admin), Design System, Skeleton loading, `oxlint` 0 lỗi / 0 cảnh báo và `vite build` xanh (`frontend/README.md`).
- **Backend (`backend/src/main/java/vn/htqltd/`):**
  - Đã có: `HtqltdApplication`, `common/` (`BaseDocument`, `PageResponse`, `ErrorResponse`, `TextNormalizer`, 8 enums), `exception/` (`BusinessException`, `GlobalExceptionHandler`), `config/` (`OpenApiConfig`, `WebConfig`, `DataSeeder`), `security/` (`JwtService`, `JwtAuthFilter`, `SecurityConfig`, `SecurityUtils`, `UserPrincipal`, handlers).
  - Đã hoàn chỉnh toàn bộ 12 module (`document`, `repository`, `dto`, `service`, `controller`, `listener`): `auth`, `user`, `catalog`, `file`, `company`, `job`, `cv`, `application`, `saved`, `notification`, `audit`, `admin`.
  - Đã có `Sprint1IntegrationTest` (kiểm thử tích hợp end-to-end với Flapdoodle embedded MongoDB).
  - **Còn lại:** chạy tích hợp FE–BE trên trình duyệt (`T-204`, `T-205`), unit test/benchmark/security test chuyên sâu (`T-301`–`T-306`) và đóng gói bàn giao (`T-401`–`T-404`).

---

## 2. Tổng hợp phân công theo thành viên

| Thành viên | Vai trò chính | Tổng số task | Tổng điểm | Trọng tâm công việc |
|---|---|---:|---:|---|
| **BE1** | Backend Core & Search | 8 | 21 | Module `company`, `job`, `notification`, `DataSeeder`, test Job/Company/Search, tối ưu index & hiệu năng, tài liệu `README` |
| **BE2** | Backend Nghiệp vụ & Admin | 7 | 21 | Module `cv`, `saved`, `application`, `audit`, `admin`, test Application/CV/IDOR/Admin, Swagger & Postman collection |
| **FE/QA** | Tích hợp FE–BE, QA & Bàn giao | 8 | 20 | Dựng MongoDB test tích hợp, xử lý 23 warnings `oxlint` & tối ưu chunk Vite, test case E2E, kiểm thử toàn hệ thống, responsive, slide & demo |
| **Tổng** | | **23** | **62** | |

---

## 3. Kế hoạch chi tiết theo tuần

### Tuần 1 (Sprint 1 – Hoàn thiện API cốt lõi & chuẩn bị QA)

| Mã | Công việc & phạm vi cụ thể | Phụ trách | Điểm | Phụ thuộc | Tiêu chí nghiệm thu (DoD) |
|---|---|---|---:|---|---|
| **T-101** | Viết `CompanyAccessService`, `CompanyService`, `CompanyController` (`GET /companies`, `GET /companies/{id}`, `GET /companies/{id}/jobs`, `GET/POST/PUT /employer/company`). Tạo mới công ty mặc định `PENDING`; kiểm tra 1 employer – 1 company (trả `409` nếu đã có); khi đổi tên/logo đồng bộ sang `job_postings`. | BE1 | 3 | – | Tất cả endpoint `company` khớp `api.md` §3; sửa tên công ty tự cập nhật sang các tin đã đăng. |
| **T-102** | Viết `JobService`, `EmployerJobController`, `JobExpiryScheduler` (`POST /jobs`, `PUT /jobs/{id}`, `PATCH /jobs/{id}/status`, `GET /employer/jobs`, `GET /employer/dashboard`). Chặn đăng tin khi công ty chưa `ACTIVE` (`403 COMPANY_NOT_ACTIVE`), validate `salaryMin <= salaryMax` & `expiryDate`, gia hạn tin `EXPIRED` qua `PUT` tự về `OPEN`, `@Scheduled` quét hết hạn hằng ngày. | BE1 | 3 | T-101 | Đúng bảng chuyển trạng thái `JobStatus`; tin `CLOSED` không sửa được; `dashboard` trả đủ 4 chỉ số. |
| **T-103** | Viết `JobQueryService` & `JobController` cho tìm kiếm công khai (`GET /jobs`, `GET /jobs/{id}`) dùng `MongoTemplate` + `Criteria`. Tìm keyword không dấu trên `searchText` (`TextNormalizer`), lọc tỉnh/ngành/lương/kinh nghiệm/hình thức, sort `newest`/`salary_desc`, phân trang. Che tin không công khai (`404` với người ngoài) và tăng `viewCount`. | BE1 | 3 | T-102 | Tin `DRAFT`/`HIDDEN`/`EXPIRED`/công ty không `ACTIVE` không xuất hiện ở `GET /jobs`; tìm tiếng Việt có/không dấu đều khớp. |
| **T-104** | Viết `CvService` & `CvController` (`GET/POST /cvs`, `GET/PUT/DELETE /cvs/{id}`). Kiểm tra quyền sở hữu (`403` nếu truy cập CV người khác), giới hạn tối đa 5 CV đang hoạt động (`400 CV_LIMIT_REACHED`), xóa mềm (`markDeleted()`). | BE2 | 2 | – | CRUD CV hoạt động đúng; CV thứ 6 bị chặn với mã `CV_LIMIT_REACHED`; IDOR trả `403`. |
| **T-105** | Viết `SavedService` & `SavedController` (`saved-jobs`, `followed-companies` GET/POST/DELETE). Đảm bảo `POST` idempotent (đã lưu vẫn trả `204`, bắt `DuplicateKeyException`). | BE2 | 2 | T-101, T-103 | Lưu/bỏ lưu, theo dõi/bỏ theo dõi hoạt động ổn định, không phát sinh bản ghi trùng. |
| **T-106** | Viết `ApplicationService` & `ApplicationController` (`POST /applications`, `GET /applications/me`, `PATCH /applications/{id}/withdraw`, `GET /jobs/{id}/applications`, `GET /employer/applications`, `GET /applications/{id}`, `PATCH /applications/{id}/status`). Kiểm tra đủ điều kiện FR-APPLICATION-02, lưu `cvSnapshot`, tăng `applicationCount`, trả `409 ALREADY_APPLIED` khi nộp trùng, dùng `ApplicationStatus.canTransitionTo`, kiểm tra quyền xem chi tiết chặt chẽ, phát event `ApplicationCreatedEvent` & `ApplicationStatusChangedEvent`. | BE2 | 4 | T-102, T-104 | Luồng ứng tuyển, rút hồ sơ (`PENDING`), chuyển trạng thái và chống xem trộm hồ sơ chạy đúng. |
| **T-107** | Khởi chạy MongoDB bằng `docker compose up -d`, dựng môi trường dev cho FE; rà soát đối chiếu 1-1 giữa `frontend/src/api/index.js` và `docs/design/api.md`; xử lý 23 warnings `oxlint` (`react/set-state-in-effect`, `react/only-export-components`). | FE/QA | 2 | – | `npm run lint` đạt **0 errors, 0 warnings**; danh sách chênh lệch contract (nếu có) được ghi nhận rõ. |
| **T-108** | Viết bộ test case E2E chi tiết cho 4 vai trò theo PRD §5 & §12 (đăng ký/đăng nhập, tìm lọc, CV, ứng tuyển, xử lý hồ sơ, công ty, thông báo, admin, phân quyền API) lưu tại `docs/testing/test-cases.md`. | FE/QA | 3 | – | Đủ test case cho mọi mã yêu cầu `FR-*` và `BR-01..BR-13` (kèm các case âm tính 400/401/403/404/409). |

---

### Tuần 2 (Sprint 1 – Seed, Notification, Admin & Tích hợp FE–BE)

| Mã | Công việc & phạm vi cụ thể | Phụ trách | Điểm | Phụ thuộc | Tiêu chí nghiệm thu (DoD) |
|---|---|---|---:|---|---|
| **T-201** | Viết `DataSeeder` (`CommandLineRunner`, chạy khi collection `users` trống và `app.seed.enabled=true`): tạo 63 tỉnh/thành, ~20 ngành nghề, các tài khoản mẫu trong `api.md` §4 (`admin@htqltd.vn`, `employer1..5@htqltd.vn`, `candidate1..3@htqltd.vn`), 5 công ty (4 `ACTIVE`, 1 `PENDING`), ~60 tin đa dạng, 2 CV + 4 hồ sơ + saved/follow + thông báo cho `candidate1`. | BE1 | 3 | T-103, T-105, T-106 | Chạy `.\mvnw.cmd spring-boot:run` tự seed sạch dữ liệu; khởi động lại lần 2 không seed trùng. |
| **T-202** | Viết `NotificationService`, `NotificationEventListener` (xử lý `ApplicationCreatedEvent`, `ApplicationStatusChangedEvent`, `CompanyStatusChangedEvent`, `JobHiddenByAdminEvent`, `JobPublishedEvent`) và `NotificationController` (`GET /notifications`, `/unread-count`, `PATCH /{id}/read`, `/read-all`). Bổ sung phát `JobPublishedEvent` trong `JobService` & cập nhật `saved`/`applied`/`followed` trong `JobDetailDto`/`JobSummaryDto`/`CompanyDto`. | BE1 | 3 | T-105, T-106 | Cả 5 sự kiện đều sinh thông báo đúng người nhận & đúng `link`; người khác không đọc/sửa được thông báo. |
| **T-203** | Viết `AuditService`, `AdminService`, `AdminController` (`GET /admin/statistics`, `GET/PATCH /admin/users`, `GET/PATCH /admin/companies`, `GET/PATCH /admin/jobs`, `GET /admin/audit-logs`). Chặn Admin tự khóa mình (`400`); cập nhật `companyActive` trên `job_postings` khi duyệt/đình chỉ công ty; phát event thông báo & ghi `audit_logs`. | BE2 | 4 | T-101, T-102, T-106 | Tất cả API `/api/admin/**` hoạt động; thống kê khớp DB; mỗi thao tác đổi trạng thái của Admin đều có log trong `audit_logs`. |
| **T-204** | Tích hợp & kiểm thử FE–BE luồng **Công khai, Tài khoản, Công ty & Tin tuyển dụng**: chạy BE + FE thật, kiểm tra tìm kiếm, lọc URL, đăng ký/đăng nhập, upload ảnh `/uploads/**`, tạo/sửa công ty, đăng/ẩn/đóng tin, redirect sau login. Ghi bug nếu phát hiện sai lệch. | FE/QA | 3 | T-201, T-202, T-203 | Chạy trọn luồng công khai & nhà tuyển dụng trên trình duyệt với DB thật không lỗi console/CORS. |
| **T-205** | Tích hợp & kiểm thử FE–BE luồng **CV, Ứng tuyển, Thông báo & Admin**: tạo CV (tối đa 5), nộp hồ sơ, kiểm tra chuông thông báo polling, đổi trạng thái hồ sơ, rút hồ sơ, lưu việc/theo dõi công ty, duyệt công ty/khóa user/ẩn tin ở Admin. | FE/QA | 3 | T-201, T-202, T-203 | Chạy trọn vòng đời hồ sơ Ứng viên → Nhà tuyển dụng → Ứng viên và Admin trên UI thật. |

---

### Tuần 3 (Sprint 2 – Kiểm thử tự động, Bảo mật, Hiệu năng & Responsive)

| Mã | Công việc & phạm vi cụ thể | Phụ trách | Điểm | Phụ thuộc | Tiêu chí nghiệm thu (DoD) |
|---|---|---|---:|---|---|
| **T-301** | Viết Unit test (`JobServiceTest`, `CompanyServiceTest`, `JobStatusTest`) và Integration test (`@SpringBootTest` + MockMvc + Flapdoodle embedded Mongo, `@ActiveProfiles("test")`) cho `AuthController`, `CompanyController`, `JobController` (tìm kiếm, lọc, che tin ẩn/nháp/hết hạn). | BE1 | 3 | T-201 | `.\mvnw.cmd test` chạy xanh toàn bộ suite của BE1, không phụ thuộc Mongo ngoài. |
| **T-302** | Kiểm thử hiệu năng truy vấn `GET /api/jobs`: tạo script/test seed ~10.000 tin, kiểm tra kế hoạch thực thi index Mongo (`explain()`) cho các bộ lọc chính, đo thời gian phản hồi p95 (mục tiêu ≤ 1s) và tối ưu nếu cần. | BE1 | 2 | T-301 | `GET /api/jobs` dùng index (`IXSCAN`, không `COLLSCAN` khi lọc trạng thái/tỉnh/ngành) và đạt p95 ≤ 1s. |
| **T-303** | Viết Unit test (`ApplicationStatusTest`, `ApplicationServiceTest`, `CvServiceTest`) và Integration test cho luồng CV, ứng tuyển, nộp trùng `409`, tin hết hạn, chuyển trạng thái hợp lệ/không hợp lệ, sinh `Notification` và thống kê `Admin`. | BE2 | 3 | T-203 | Bao phủ đủ mọi nhánh chuyển trạng thái trong `ApplicationStatus` và các trường hợp lỗi nghiệp vụ. |
| **T-304** | Viết Integration test chuyên sâu về **Bảo mật & IDOR**: `401` khi thiếu token, `403` sai vai trò (`CANDIDATE` gọi `POST /jobs`, `EMPLOYER` gọi `/admin/**`), `LOCKED` user bị chặn token ngay lập tức (BR-13), employer sửa tin công ty khác, candidate đọc/xóa CV hoặc xem hồ sơ ứng tuyển của người khác, upload file sai MIME/quá 2MB. | BE2 | 3 | T-303 | Mọi API được bảo vệ đều có test âm tính 401/403; không response nào trả `passwordHash`. |
| **T-305** | Chạy toàn bộ test case ở `docs/testing/test-cases.md` + bộ request Postman/Newman; tổng hợp lỗi (phân loại Critical/High/Medium/Low) vào `docs/testing/test-report.md` và mở issue cho BE/FE. | FE/QA | 3 | T-204, T-205 | Có `docs/testing/test-report.md` ghi rõ Pass/Fail từng case và danh sách bug cần sửa. |
| **T-306** | Kiểm thử **Responsive & Tương thích**: kiểm tra toàn bộ 26 màn hình tại 360px, 768px, 1280px trên Chrome, Edge, Firefox; kiểm tra điều hướng bàn phím (`Tab`, `Esc` đóng modal `<dialog>`, focus indicator). | FE/QA | 2 | T-204 | Không vỡ layout ngang ở 360px; đóng/mở modal và thao tác bảng hoạt động chuẩn trên cả 3 trình duyệt. |

---

### Tuần 4 (Sprint 2 – Sửa lỗi, Tài liệu & Bàn giao)

| Mã | Công việc & phạm vi cụ thể | Phụ trách | Điểm | Phụ thuộc | Tiêu chí nghiệm thu (DoD) |
|---|---|---|---:|---|---|
| **T-401** | Sửa toàn bộ bug BE thuộc module `auth`, `user`, `company`, `job`, `notification`, `file` từ `T-305`; chạy `.\mvnw.cmd clean package` đảm bảo build JAR sạch; viết `backend/README.md` và root `README.md` (kiến trúc, docker-compose, biến môi trường, tài khoản demo, lệnh test). | BE1 | 2 | T-305 | Không còn bug Critical/High ở các module phụ trách; `.\mvnw.cmd package` pass 100%. |
| **T-402** | Sửa toàn bộ bug BE thuộc module `cv`, `application`, `saved`, `admin` từ `T-305`; rà soát mô tả/ví dụ trên Swagger UI (`/swagger-ui.html`); tạo đầy đủ `docs/postman/HT_QLTD.postman_collection.json` (kèm biến môi trường token). | BE2 | 2 | T-305 | Postman collection chạy thông toàn bộ endpoint chính; Swagger UI hiển thị đầy đủ schema & Bearer auth. |
| **T-403** | Sửa toàn bộ bug FE/UI từ `T-305` và `T-306`; cấu hình code-splitting (`React.lazy` hoặc `manualChunks` trong `vite.config.js`) để giảm cảnh báo chunk > 500kB khi build; kiểm tra lại `npm run lint` & `npm run build`. | FE/QA | 2 | T-305, T-306 | `npm run lint` 0 lỗi/0 cảnh báo; `npm run build` không còn cảnh báo chunk > 500kB; 0 bug Critical/High. |
| **T-404** | Chạy nghiệm thu lần cuối theo `README.md` (clone/build sạch + docker-compose + dữ liệu seed); cập nhật kết quả re-test vào `docs/testing/test-report.md`; chuẩn bị kịch bản demo 4 vai trò và slide trình bày. | FE/QA | 2 | T-401, T-402, T-403 | Người mới làm đúng theo root `README.md` là chạy được cả hệ thống; đạt toàn bộ DoD ở PRD §12. |

---

## 4. Các mốc kiểm soát (Milestones)

| Mốc | Thời điểm | Điều kiện đạt |
|---|---|---|
| **M1 – Xong API nghiệp vụ cốt lõi** | Cuối Tuần 1 | `T-101` → `T-108` xong; các controller chính biên dịch và gọi được qua Postman. |
| **M2 – Tích hợp trọn vẹn FE–BE** | Cuối Tuần 2 | `DataSeeder`, `Notification`, `Admin` xong; FE chạy thật end-to-end với BE + MongoDB (**code freeze tính năng**). |
| **M3 – Hoàn thành kiểm thử** | Cuối Tuần 3 | Toàn bộ unit/integration test BE xanh (`.\mvnw.cmd test`), có báo cáo hiệu năng & `test-report.md`. |
| **M4 – Sẵn sàng bàn giao** | Cuối Tuần 4 | 0 bug Critical/High, có Postman collection, `README.md` chạy được từ đầu, sẵn sàng bảo vệ/demo. |

---

## 5. Checklist theo dõi nhanh theo thành viên

### BE1 (`21 điểm`)
- [x] `T-101` Company module & đồng bộ tên/logo sang jobs
- [x] `T-102` Job Employer CRUD, status, dashboard & scheduler hết hạn
- [x] `T-103` Public Job search (`MongoTemplate` + `TextNormalizer`)
- [x] `T-201` `DataSeeder` (63 tỉnh, 20 ngành, accounts, 60 tin)
- [x] `T-202` Notification listener (5 events) & controller
- [ ] `T-301` Unit + Integration test Job/Company/Search
- [ ] `T-302` Benchmark 10.000 tin + kiểm tra `explain()` index
- [ ] `T-401` Fix bug + `mvnw package` + `backend/README.md` & root `README.md`

### BE2 (`21 điểm`)
- [x] `T-104` CV CRUD + giới hạn 5 + soft delete + ownership
- [x] `T-105` Saved jobs & Followed companies (idempotent)
- [x] `T-106` Application apply (snapshot CV), withdraw, state machine, anti-IDOR
- [x] `T-203` Admin controller + statistics + audit logs
- [ ] `T-303` Unit + Integration test Application/CV/Notification/Admin
- [ ] `T-304` Integration test bảo mật & IDOR (401/403/BR-13/upload)
- [ ] `T-402` Fix bug + hoàn thiện Swagger + Postman collection

### FE/QA (`20 điểm`)
- [x] `T-107` Chạy MongoDB docker-compose, rà contract FE–BE, dọn 23 warnings `oxlint`
- [x] `T-108` Viết `docs/testing/test-cases.md` theo PRD §5 & §12
- [ ] `T-204` Tích hợp & test FE–BE luồng Public, Auth, Company, Job
- [ ] `T-205` Tích hợp & test FE–BE luồng CV, Application, Notification, Admin
- [ ] `T-305` Chạy E2E + Postman/Newman, xuất `docs/testing/test-report.md`
- [ ] `T-306` Kiểm thử Responsive (360/768/1280px) & Chrome/Edge/Firefox
- [ ] `T-403` Fix bug FE + tối ưu bundle `vite build` (< 500kB/chunk)
- [ ] `T-404` Nghiệm thu theo `README.md` + kịch bản demo + slide

---

## 6. Quy ước phối hợp

- **Nhánh Git:** `main` (chỉ merge khi qua kiểm thử cuối tuần) ← `develop` ← `feature/<mã-task>-<mô-tả>` (ví dụ `feature/T-101-company-api`).
- **Quy tắc PR:** mỗi endpoint mới phải có ít nhất 1 test cho trường hợp `401`/`403` (trái quyền); người còn lại trong cặp BE review trước khi merge vào `develop`.
- **Hợp đồng API:** mọi thay đổi request/response/mã lỗi phải cập nhật [api.md](./design/api.md) và báo ngay cho FE/QA trong ngày.
- **Nếu trễ tiến độ:** giữ nguyên toàn bộ nhóm **Must**, chỉ cân nhắc cắt theo thứ tự mục **Should** (`audit_logs` → `followed_companies` → thông báo cho employer khi có hồ sơ mới).
