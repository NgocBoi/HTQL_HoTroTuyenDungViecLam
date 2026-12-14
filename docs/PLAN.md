# Kế hoạch triển khai – Hệ thống Quản lý Tuyển dụng Việc làm (HT_QLTD)

| Thuộc tính | Giá trị |
|---|---|
| Căn cứ | [PRD.md](./PRD.md) v1.0 |
| Ngày lập | 07/12/2026 |
| Thời lượng đề xuất | 10 tuần (5 sprint × 2 tuần) |
| Nhân lực giả định | 4 thành viên: 2 Backend (BE1, BE2), 2 Frontend (FE1, FE2); 1 người kiêm Tech Lead / Scrum Master |
| Phạm vi | MVP (Must + Should của PRD §3.1). Các mục Could chỉ làm khi còn thời gian (Sprint 5) |

> **Giả định quyết định (PRD §13):** áp dụng đúng các giá trị mặc định đề xuất: MongoDB + Spring Data MongoDB; 1 lần ứng tuyển/tin; CV dạng biểu mẫu; công ty cần Admin duyệt; 1 nhà tuyển dụng – 1 công ty; không xác minh email; tin có `DRAFT`, không chờ duyệt; thông báo chỉ trong web; tối đa 5 CV. Nếu nhóm đổi quyết định nào thì cập nhật lại task liên quan.

---

## 1. Tổng quan lộ trình

```mermaid
flowchart LR
    S0["Sprint 0 (tuần 0)<br/>Chốt PRD + thiết kế"] --> S1["Sprint 1 (tuần 1-2)<br/>Nền tảng + Tài khoản"]
    S1 --> S2["Sprint 2 (tuần 3-4)<br/>Công ty + Tin tuyển dụng + Tìm kiếm"]
    S2 --> S3["Sprint 3 (tuần 5-6)<br/>CV + Ứng tuyển + Xử lý hồ sơ"]
    S3 --> S4["Sprint 4 (tuần 7-8)<br/>Thông báo + Lưu/Theo dõi + Admin"]
    S4 --> S5["Sprint 5 (tuần 9-10)<br/>Kiểm thử + Could + Bàn giao"]
```

| Mốc | Thời điểm | Tiêu chí đạt |
|---|---|---|
| M0 – Thiết kế xong | Cuối tuần 0 | PRD đã chốt, schema, API contract, wireframe đã duyệt |
| M1 – Skeleton chạy được | Cuối tuần 2 | FE gọi được BE; đăng ký, đăng nhập, phân quyền chạy |
| M2 – Việc làm | Cuối tuần 4 | Nhà tuyển dụng đăng tin; khách tìm, lọc, xem chi tiết |
| M3 – Luồng ứng tuyển end-to-end | Cuối tuần 6 | Ứng viên nộp CV → nhà tuyển dụng xử lý → ứng viên thấy trạng thái mới |
| M4 – Đủ chức năng MVP | Cuối tuần 8 | Thông báo, lưu/theo dõi, Admin hoàn chỉnh (code freeze tính năng Must/Should) |
| M5 – Bàn giao | Cuối tuần 10 | Đạt DoD trong PRD §12, có báo cáo test, README, demo |

---

## 2. Cấu trúc repository

Monorepo trên GitHub:

```
HT_QLTD/
├── docs/                      # PRD, PLAN, thiết kế, Postman collection, báo cáo test
├── backend/                   # Spring Boot (Maven)
│   └── src/main/java/vn/htqltd/
│       ├── config/            # CORS, OpenAPI, Mongo config, seed data
│       ├── security/          # JwtFilter, JwtService, SecurityConfig, CurrentUser
│       ├── common/            # PageResponse, ErrorResponse, BaseDocument, enums
│       ├── exception/         # GlobalExceptionHandler, các exception nghiệp vụ
│       └── modules/
│           ├── auth/  user/  catalog/  company/  job/
│           ├── cv/  application/  saved/  notification/  admin/  file/
│           (mỗi module: controller / service / repository / document / dto / mapper)
├── frontend/                  # React (Vite) + Tailwind
│   └── src/
│       ├── api/               # axios instance + api theo module
│       ├── components/        # UI dùng chung (Button, Input, Modal, Pagination, Toast...)
│       ├── layouts/           # PublicLayout, CandidateLayout, EmployerLayout, AdminLayout
│       ├── pages/             # public/ candidate/ employer/ admin/
│       ├── routes/            # AppRouter, ProtectedRoute (theo role)
│       ├── context/           # AuthContext
│       ├── hooks/  utils/  constants/
└── docker-compose.yml         # MongoDB (+ mongo-express tùy chọn)
```

**Quy ước làm việc**
- Nhánh: `main` (ổn định, demo) ← `develop` ← `feature/<mã-task>-<mô-tả>`; merge qua Pull Request, ít nhất 1 người review.
- Commit: Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`…).
- Secret (`JWT_SECRET`, `MONGO_URI`) đặt trong `.env` / `application-local.yml`, đã thêm vào `.gitignore`; có file `.env.example`.
- Code style: Google Java Style / Spotless cho BE; ESLint + Prettier cho FE.
- Board quản lý task: GitHub Projects, mỗi task bên dưới là 1 issue.

---

## 3. Kế hoạch chi tiết theo sprint

Ký hiệu ước lượng: điểm công sức (1 điểm ≈ nửa ngày công). Cột "Phụ thuộc" ghi mã task phải xong trước.

### Sprint 0 – Chốt yêu cầu & thiết kế (tuần 0)

| Mã | Công việc | Người | Điểm | Phụ thuộc | Đầu ra |
|---|---|---|---|---|---|
| S0-01 | Họp chốt 12 câu hỏi Q0–Q11 (PRD §13), cập nhật PRD | Cả nhóm | 1 | – | PRD v1.1 |
| S0-02 | Chốt enum: role, trạng thái user/company/job/application, employmentType, experience; bảng chuyển trạng thái | BE1 | 1 | S0-01 | `docs/design/enums.md` |
| S0-03 | Thiết kế schema MongoDB + index (PRD §9) | BE1 | 2 | S0-02 | `docs/design/schema.md` |
| S0-04 | Viết API contract (request/response DTO, mã lỗi) cho toàn bộ endpoint PRD §10 | BE2 | 3 | S0-02 | `docs/design/api.md` hoặc OpenAPI YAML |
| S0-05 | Wireframe các màn hình (PRD §7.3), tham khảo TopCV/VietnamWorks | FE1, FE2 | 4 | S0-01 | Figma/ảnh trong `docs/design/wireframes` |
| S0-06 | Design system cơ bản: màu, font, spacing, component chính | FE2 | 1 | S0-05 | Cấu hình `tailwind.config` + tài liệu |
| S0-07 | Tạo repo, board, nhánh, template PR/issue | Lead | 1 | – | GitHub repo |

**DoD Sprint 0:** tài liệu thiết kế được cả nhóm review; mọi issue của Sprint 1–4 đã tạo trên board.

---

### Sprint 1 – Nền tảng & Tài khoản (tuần 1–2) → M1

**Backend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| BE-101 | Khởi tạo Spring Boot 3 (Java 17, Maven): web, validation, security, data-mongodb, springdoc, lombok; profile `local`/`test` | BE1 | 1 | S0-07 |
| BE-102 | `docker-compose.yml` MongoDB; cấu hình kết nối; bật auto-index | BE1 | 1 | BE-101 |
| BE-103 | Common: `BaseDocument` (createdAt/updatedAt qua `@EnableMongoAuditing`, isDeleted), `PageResponse`, `ErrorResponse`, `GlobalExceptionHandler` (400/401/403/404/409/500) | BE2 | 2 | BE-101 |
| BE-104 | Security: `SecurityConfig` (stateless, CORS, phân quyền theo path), `JwtService`, `JwtAuthFilter`, `AuthenticationEntryPoint`/`AccessDeniedHandler` trả JSON | BE1 | 3 | BE-103 |
| BE-105 | Module `user`: document, repository (unique email lowercase) | BE2 | 1 | BE-103 |
| BE-106 | `POST /auth/register` (CANDIDATE/EMPLOYER, BCrypt, chặn ADMIN, kiểm tra trùng email → 409) | BE2 | 2 | BE-104, BE-105 |
| BE-107 | `POST /auth/login` (chặn tài khoản LOCKED, thông báo lỗi chung) | BE1 | 1 | BE-106 |
| BE-108 | `GET/PUT /users/me`, `PUT /users/me/password` | BE2 | 2 | BE-107 |
| BE-109 | Seed: tài khoản Admin, danh mục `occupations`, `provinces` (63 tỉnh/thành); `GET /occupations`, `GET /provinces` | BE1 | 2 | BE-102 |
| BE-110 | Kiểm tra trạng thái user mỗi request (token của tài khoản bị khóa bị từ chối – BR-13) | BE1 | 1 | BE-104 |
| BE-111 | Unit test AuthService; Postman collection cho Auth | BE2 | 2 | BE-108 |

**Frontend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| FE-101 | Khởi tạo Vite + React + Tailwind + React Router + Axios; ESLint/Prettier | FE1 | 1 | S0-07 |
| FE-102 | Axios instance: baseURL từ env, gắn JWT, xử lý 401 (logout, chuyển trang login), chuẩn hoá lỗi | FE1 | 1 | FE-101 |
| FE-103 | Component dùng chung: Button, Input, Select, Textarea, Modal, Pagination, Toast, Spinner, EmptyState, Badge trạng thái | FE2 | 4 | S0-06 |
| FE-104 | Layout: PublicLayout (header/footer), CandidateLayout, EmployerLayout, AdminLayout (sidebar) | FE2 | 2 | FE-103 |
| FE-105 | `AuthContext` + `ProtectedRoute` theo role + redirect về trang cũ sau đăng nhập | FE1 | 2 | FE-102 |
| FE-106 | Trang Đăng ký, Đăng nhập (validate form, hiển thị lỗi từng trường) | FE1 | 2 | FE-105, BE-107 |
| FE-107 | Trang Hồ sơ cá nhân + Đổi mật khẩu | FE2 | 2 | FE-104, BE-108 |

**DoD Sprint 1 (M1):** đăng ký → đăng nhập → vào khu vực đúng vai trò; gọi API trái quyền trả 401/403; Swagger UI chạy tại `/swagger-ui.html`.

---

### Sprint 2 – Công ty, Tin tuyển dụng, Tìm kiếm (tuần 3–4) → M2

**Backend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| BE-201 | Module `file`: upload ảnh (logo, ảnh bìa, avatar) lưu local, kiểm tra MIME/kích thước (≤ 2 MB), trả URL; phục vụ file tĩnh | BE2 | 2 | BE-103 |
| BE-202 | Module `company`: document, `GET/POST/PUT /employer/company` (1 employer – 1 company, mặc định `PENDING`) | BE2 | 3 | BE-108 |
| BE-203 | `GET /companies`, `GET /companies/{id}` (chỉ `ACTIVE`, DTO công khai), `GET /companies/{id}/jobs` | BE2 | 2 | BE-202, BE-205 |
| BE-204 | Helper phân quyền sở hữu: `CompanyAccessService.assertOwner(userId, companyId)` | BE1 | 1 | BE-202 |
| BE-205 | Module `job`: document + index (PRD §9.2), `POST /jobs`, `PUT /jobs/{id}` (validate BR-04, chỉ khi công ty ACTIVE) | BE1 | 3 | BE-204, BE-109 |
| BE-206 | `PATCH /jobs/{id}/status` theo bảng chuyển trạng thái (PRD §6.3) | BE1 | 2 | BE-205 |
| BE-207 | `GET /employer/jobs` (lọc theo trạng thái, kèm `applicationCount`) | BE1 | 1 | BE-205 |
| BE-208 | `GET /jobs` công khai: keyword (text index), lọc tỉnh/ngành/lương/kinh nghiệm/hình thức, sort, phân trang; điều kiện công khai BR-11 (dùng `MongoTemplate` + `Criteria`) | BE2 | 4 | BE-205 |
| BE-209 | `GET /jobs/{id}`: trả 404 nếu không công khai (trừ chủ sở hữu/Admin); tăng `viewCount` (Could, làm nếu nhanh) | BE1 | 1 | BE-205 |
| BE-210 | Job `@Scheduled` hằng ngày chuyển `OPEN` quá hạn → `EXPIRED` (và lọc động `expiryDate > now` khi truy vấn) | BE1 | 1 | BE-206 |
| BE-211 | Seed dữ liệu mẫu: ~10 công ty, ~100 tin | BE2 | 1 | BE-205 |
| BE-212 | Unit test JobService (validate, chuyển trạng thái, quyền sở hữu); test tìm kiếm; cập nhật Postman | BE1, BE2 | 3 | BE-208 |

**Frontend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| FE-201 | Trang chủ: ô tìm kiếm (từ khóa + tỉnh), việc làm mới, công ty nổi bật | FE1 | 3 | BE-208 |
| FE-202 | Trang danh sách việc làm: thẻ việc làm, sidebar bộ lọc, sort, phân trang, đồng bộ bộ lọc lên URL query | FE1 | 4 | BE-208 |
| FE-203 | Trang chi tiết việc làm (nút Ứng tuyển/Lưu tạm để trống hành vi, xử lý hết hạn) | FE1 | 2 | BE-209 |
| FE-204 | Trang danh sách công ty + trang công ty (thông tin + tin đang tuyển) | FE2 | 3 | BE-203 |
| FE-205 | Employer: trang Thông tin công ty (tạo/sửa, upload logo & ảnh bìa, hiển thị trạng thái chờ duyệt) | FE2 | 3 | BE-202, BE-201 |
| FE-206 | Employer: "Tin của tôi" (bảng, lọc trạng thái, số hồ sơ, hành động đổi trạng thái) | FE2 | 2 | BE-207, BE-206 |
| FE-207 | Employer: form Tạo/Sửa tin (validate, lưu nháp/đăng, rich text đơn giản hoặc textarea) | FE2 | 3 | BE-205 |

**DoD Sprint 2 (M2):** employer có công ty ACTIVE (Admin tạm duyệt bằng seed/DB) đăng được tin; khách thấy tin trong tìm kiếm và lọc chính xác; tin DRAFT/HIDDEN/EXPIRED không lộ ra công khai.

---

### Sprint 3 – CV, Ứng tuyển, Xử lý hồ sơ (tuần 5–6) → M3

**Backend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| BE-301 | Module `cv`: document (PRD §9.2), CRUD `/cvs`, `/cvs/{id}` (chỉ chủ sở hữu, tối đa 5 CV, xóa mềm) | BE2 | 3 | BE-108 |
| BE-302 | Module `application`: document, unique index `{candidateId, jobId}` | BE1 | 1 | BE-205 |
| BE-303 | `POST /applications`: kiểm tra FR-APPLICATION-02 (role, tin OPEN + chưa hết hạn + công ty ACTIVE, CV thuộc ứng viên, chưa nộp → 409); lưu `cvSnapshot`; tăng `applicationCount` | BE1 | 3 | BE-301, BE-302 |
| BE-304 | `GET /applications/me` (kèm thông tin tin, công ty, trạng thái) | BE1 | 1 | BE-303 |
| BE-305 | `GET /jobs/{id}/applications` (lọc trạng thái, tìm tên ứng viên, phân trang; chỉ chủ sở hữu/Admin) | BE2 | 2 | BE-303, BE-204 |
| BE-306 | `GET /applications/{id}` (ứng viên chủ hồ sơ, employer sở hữu tin, Admin) | BE2 | 1 | BE-305 |
| BE-307 | `PATCH /applications/{id}/status`: state machine (PRD §6.2) đặt ở một chỗ (`ApplicationStatus.canTransitionTo`), ghi `statusHistory`, nhận `note` | BE1 | 3 | BE-303 |
| BE-308 | Hook sự kiện `ApplicationStatusChangedEvent` / `ApplicationCreatedEvent` (Spring `ApplicationEventPublisher`) để Sprint 4 gắn thông báo | BE1 | 1 | BE-307 |
| BE-309 | Endpoint `GET /jobs/{id}` trả thêm cờ `applied` khi ứng viên đã đăng nhập | BE2 | 1 | BE-303 |
| BE-310 | Unit test ApplicationService (mọi nhánh điều kiện + state machine); test IDOR (xem/sửa hồ sơ, CV người khác) | BE1, BE2 | 3 | BE-307 |

**Frontend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| FE-301 | Candidate: trang Quản lý CV (danh sách, xóa, giới hạn 5) | FE1 | 2 | BE-301 |
| FE-302 | Candidate: form Tạo/Sửa CV với mảng động (học vấn, kinh nghiệm, kỹ năng, chứng chỉ) + xem trước CV | FE1 | 4 | BE-301 |
| FE-303 | Modal Ứng tuyển ở trang chi tiết: chọn CV, thư giới thiệu; xử lý chưa đăng nhập (redirect), đã ứng tuyển, hết hạn, lỗi 409 | FE1 | 2 | BE-303, BE-309 |
| FE-304 | Candidate: trang "Hồ sơ đã ứng tuyển" (bảng, badge trạng thái, xem timeline lịch sử) | FE2 | 2 | BE-304 |
| FE-305 | Employer: trang Hồ sơ theo tin (bảng, lọc trạng thái, tìm tên) | FE2 | 3 | BE-305 |
| FE-306 | Employer: trang Chi tiết hồ sơ (hiển thị cvSnapshot, thư giới thiệu, lịch sử, nút chuyển trạng thái chỉ hiện bước hợp lệ + ô ghi chú) | FE2 | 3 | BE-306, BE-307 |

**DoD Sprint 3 (M3):** demo trọn luồng: ứng viên tạo CV → ứng tuyển → employer xem CV → chuyển REVIEWING → INTERVIEW → ACCEPTED/REJECTED → ứng viên thấy trạng thái mới; nộp trùng/hết hạn bị chặn.

---

### Sprint 4 – Thông báo, Lưu/Theo dõi, Admin (tuần 7–8) → M4

**Backend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| BE-401 | Module `notification`: document + index; listener tạo thông báo khi đổi trạng thái hồ sơ (→ ứng viên) và hồ sơ mới (→ employer) | BE1 | 2 | BE-308 |
| BE-402 | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/{id}/read`, `PATCH /notifications/read-all` (chỉ của mình) | BE1 | 2 | BE-401 |
| BE-403 | Module `saved`: `saved_jobs`, `followed_companies` (unique index), API GET/POST/DELETE; cờ `saved`/`followed` trong chi tiết tin/công ty | BE2 | 3 | BE-205, BE-202 |
| BE-404 | Admin users: `GET /admin/users` (tìm, lọc role/status), `PATCH /admin/users/{id}/status` (không tự khóa chính mình) | BE2 | 2 | BE-108 |
| BE-405 | Admin companies: `GET /admin/companies`, `PATCH /admin/companies/{id}/status` (duyệt/đình chỉ; SUSPENDED → ẩn toàn bộ tin) | BE1 | 2 | BE-202 |
| BE-406 | Admin jobs: `GET /admin/jobs`, `PATCH /admin/jobs/{id}/status` (ẩn kèm lý do, gửi thông báo cho employer) | BE1 | 2 | BE-206 |
| BE-407 | `GET /admin/statistics`: tổng user theo role, công ty, tin theo trạng thái, tổng hồ sơ (Mongo aggregation) | BE2 | 2 | BE-303 |
| BE-408 | `audit_logs`: ghi thao tác Admin (khóa user, đổi trạng thái công ty/tin) | BE2 | 1 | BE-404 |
| BE-409 | Test: phân quyền `/admin/**`, thống kê khớp dữ liệu, saved trùng lặp; hoàn thiện Postman | BE1, BE2 | 3 | BE-407 |

**Frontend**
| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| FE-401 | Chuông thông báo trên header (badge số chưa đọc, polling 60s, dropdown) + trang Thông báo | FE1 | 3 | BE-402 |
| FE-402 | Nút Lưu việc làm / Theo dõi công ty (cập nhật lạc quan) + trang "Việc làm đã lưu", "Công ty theo dõi" | FE1 | 3 | BE-403 |
| FE-403 | Admin Dashboard: thẻ số liệu thống kê | FE2 | 2 | BE-407 |
| FE-404 | Admin: Quản lý người dùng (bảng, tìm, lọc, khóa/mở có xác nhận) | FE2 | 2 | BE-404 |
| FE-405 | Admin: Quản lý công ty (duyệt/đình chỉ, xem chi tiết) | FE2 | 2 | BE-405 |
| FE-406 | Admin: Quản lý tin (lọc, ẩn kèm lý do) | FE2 | 2 | BE-406 |
| FE-407 | Employer Dashboard: số tin đang mở, tổng hồ sơ, hồ sơ mới | FE1 | 1 | BE-207 |

**DoD Sprint 4 (M4):** đủ toàn bộ chức năng Must + Should; **code freeze tính năng**, từ đây chỉ sửa lỗi hoặc làm Could đã duyệt.

---

### Sprint 5 – Kiểm thử, hoàn thiện, bàn giao (tuần 9–10) → M5

| Mã | Công việc | Người | Điểm | Phụ thuộc |
|---|---|---|---|---|
| QA-501 | Viết test case theo tiêu chí nghiệm thu PRD §5 & §12 (Excel/Sheet) | Cả nhóm | 2 | M4 |
| QA-502 | Kiểm thử chức năng toàn hệ thống theo vai trò; ghi bug lên board | Cả nhóm | 4 | QA-501 |
| QA-503 | Kiểm thử bảo mật: gọi API trái quyền cho từng endpoint (Postman/Newman), kiểm tra không lộ `passwordHash`, upload file sai loại | BE1 | 2 | M4 |
| QA-504 | Kiểm thử hiệu năng nhẹ: seed ~10.000 tin, đo `GET /jobs` (mục tiêu p95 ≤ 1s), kiểm tra index bằng `explain()` | BE2 | 2 | M4 |
| QA-505 | Kiểm thử responsive (360px, 768px, 1280px) và trình duyệt Chrome/Edge/Firefox | FE1, FE2 | 2 | M4 |
| FIX-506 | Sửa lỗi theo mức ưu tiên (Critical/High phải xong trước tuần 10) | Cả nhóm | 6 | QA-502 |
| COULD-507 | *(Tùy chọn)* Upload CV PDF (FR-CV-05) | BE2, FE1 | 3 | M4 |
| COULD-508 | *(Tùy chọn)* Ứng viên rút hồ sơ khi PENDING (FR-APPLICATION-06) | BE1, FE2 | 2 | M4 |
| COULD-509 | *(Tùy chọn)* Đếm lượt xem tin/công ty; thông báo khi công ty theo dõi đăng tin mới | BE1 | 2 | M4 |
| DOC-510 | README (yêu cầu môi trường, chạy bằng docker-compose, tài khoản demo), `.env.example` | Lead | 1 | – |
| DOC-511 | Hoàn thiện Swagger (mô tả, ví dụ), xuất Postman collection, báo cáo test | BE1, BE2 | 2 | QA-502 |
| DOC-512 | Kịch bản demo + slide trình bày + dữ liệu demo đẹp | Cả nhóm | 2 | FIX-506 |

**DoD Sprint 5 (M5):** đạt toàn bộ DoD ở PRD §12; không còn bug Critical/High; người ngoài nhóm chạy được dự án chỉ theo README.

---

## 4. Ma trận truy vết yêu cầu → task

| Yêu cầu PRD | Backend | Frontend | Sprint |
|---|---|---|---|
| FR-AUTH | BE-104 → BE-111 | FE-105 → FE-107 | 1 |
| FR-JOB-SEARCH | BE-208, BE-209 | FE-201 → FE-203 | 2 |
| FR-COMPANY | BE-201 → BE-204, BE-405 | FE-204, FE-205, FE-405 | 2, 4 |
| FR-JOB-MANAGEMENT | BE-205 → BE-207, BE-210 | FE-206, FE-207 | 2 |
| FR-CV | BE-301 (+COULD-507) | FE-301, FE-302 | 3 |
| FR-APPLICATION | BE-302 → BE-309 (+COULD-508) | FE-303, FE-304 | 3 |
| FR-CANDIDATE-MANAGEMENT | BE-305 → BE-307 | FE-305, FE-306 | 3 |
| FR-NOTIFICATION | BE-401, BE-402 | FE-401 | 4 |
| FR-SAVE | BE-403 | FE-402 | 4 |
| FR-ADMIN | BE-404 → BE-408 | FE-403 → FE-406 | 4 |
| NFR bảo mật / hiệu năng / tương thích | BE-104, BE-110, QA-503, QA-504 | FE-102, QA-505 | 1, 5 |

---

## 5. Chiến lược kiểm thử

| Cấp độ | Công cụ | Phạm vi | Thời điểm |
|---|---|---|---|
| Unit test BE | JUnit 5 + Mockito | Service nghiệp vụ: Auth, Job, Application (state machine, điều kiện ứng tuyển), phân quyền sở hữu. Mục tiêu coverage service ≥ 60% | Trong từng sprint |
| Integration test BE | `@SpringBootTest` + Testcontainers MongoDB (hoặc embedded Mongo) | Repository query tìm kiếm, unique index, luồng ứng tuyển | Sprint 3–4 |
| API test | Postman + Newman | Toàn bộ endpoint, gồm case 400/401/403/404/409 | Cập nhật mỗi sprint, chạy đầy đủ ở Sprint 5 |
| Kiểm thử thủ công E2E | Test case theo PRD | Luồng chính của 4 vai trò | Cuối mỗi sprint (demo) + Sprint 5 |
| Responsive / trình duyệt | DevTools, 3 trình duyệt | Mọi trang | Sprint 5 |

**Quy tắc review PR:** mỗi API mới phải có ít nhất 1 test cho trường hợp truy cập trái quyền.

---

## 6. Nghi thức làm việc (Scrum rút gọn)

| Hoạt động | Tần suất | Nội dung |
|---|---|---|
| Sprint planning | Đầu sprint (1h) | Chọn task, xác nhận người làm & ước lượng |
| Daily sync | 3 lần/tuần (15') | Hôm qua làm gì, hôm nay làm gì, vướng gì |
| Demo / review | Cuối sprint | Demo theo DoD sprint cho nhóm (và giảng viên nếu có) |
| Retrospective | Cuối sprint (30') | Điều tốt / cần cải thiện |
| Hợp đồng API | Liên tục | BE cập nhật Swagger trước khi FE tích hợp; FE có thể mock theo `docs/design/api.md` để không bị chặn |

---

## 7. Rủi ro tiến độ & phương án

| Rủi ro | Dấu hiệu | Phương án |
|---|---|---|
| Chưa chốt Q0 (MongoDB vs JPA) | Sprint 0 kéo dài | Mặc định MongoDB; quá hạn tuần 0 thì Lead quyết |
| FE bị chặn chờ API | Task FE "blocked" > 2 ngày | Mock API (MSW hoặc JSON tĩnh) theo contract S0-04 |
| Tìm kiếm full-text tiếng Việt kém chính xác | Tìm có dấu/không dấu không khớp | Lưu thêm trường `searchText` đã bỏ dấu, lowercase; dùng regex trên trường đó |
| Trễ sprint | Velocity < 70% kế hoạch | Cắt mục Should theo thứ tự: audit log → follow công ty → thông báo cho employer; không cắt Must |
| Lỗi phân quyền phát hiện muộn | Bug IDOR ở Sprint 5 | Helper kiểm tra sở hữu dùng chung (BE-204) + test bắt buộc khi review PR |
| Thành viên vắng | Task tồn đọng | Mỗi module có 1 người chính + 1 người review nắm code |

---

## 8. Checklist khởi động ngay (tuần 0)

- [ ] Họp chốt PRD §13 (S0-01)
- [ ] Tạo repo + board + nhánh `develop` (S0-07)
- [ ] Phân công chính thức BE1/BE2/FE1/FE2
- [ ] Hoàn thành schema, API contract, wireframe (S0-03 → S0-05)
- [ ] Tạo issue cho toàn bộ task Sprint 1–4
