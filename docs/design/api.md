# API Contract – HT_QLTD (v1)

Nguồn chân lý chung cho Backend (Spring Boot) và Frontend (React). Mọi thay đổi phải cập nhật file này.

- Base URL: `http://localhost:8080/api`
- File tĩnh (ảnh upload): `http://localhost:8080/uploads/<file>`
- JSON, UTF-8. Thời gian ISO-8601 (`2026-12-07T12:00:00Z`; ngày: `2026-12-31`).
- Xác thực: header `Authorization: Bearer <jwt>`. JWT hết hạn 24h. Claims: `sub`=userId, `role`, `email`.
- ID là chuỗi (MongoDB ObjectId hex).

## 0. Quy ước chung

### Phân trang
Query: `page` (0-based, mặc định 0), `size` (mặc định 10, tối đa 50).
```json
{ "content": [ ... ], "page": 0, "size": 10, "totalElements": 123, "totalPages": 13 }
```

### Lỗi
```json
{ "timestamp": "2026-12-07T12:00:00Z", "status": 400, "code": "VALIDATION_ERROR",
  "message": "Dữ liệu không hợp lệ", "errors": { "email": "Email không đúng định dạng" } }
```
| status | code ví dụ |
|---|---|
| 400 | `VALIDATION_ERROR`, `INVALID_STATUS_TRANSITION`, `JOB_NOT_OPEN`, `CV_LIMIT_REACHED`, `BAD_REQUEST` |
| 401 | `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `ACCOUNT_LOCKED` (403 cũng được) |
| 403 | `FORBIDDEN`, `COMPANY_NOT_ACTIVE` |
| 404 | `NOT_FOUND` |
| 409 | `EMAIL_EXISTS`, `ALREADY_APPLIED`, `ALREADY_SAVED`, `COMPANY_EXISTS` |
| 500 | `INTERNAL_ERROR` |
`errors` chỉ có khi lỗi validate theo trường. `message` là tiếng Việt, FE hiển thị trực tiếp.

## 1. Enums

| Enum | Giá trị (nhãn tiếng Việt) |
|---|---|
| Role | `CANDIDATE` (Ứng viên), `EMPLOYER` (Nhà tuyển dụng), `ADMIN` (Quản trị viên) |
| UserStatus | `ACTIVE` (Hoạt động), `LOCKED` (Đã khóa) |
| CompanyStatus | `PENDING` (Chờ duyệt), `ACTIVE` (Hoạt động), `SUSPENDED` (Đình chỉ) |
| JobStatus | `DRAFT` (Nháp), `OPEN` (Đang tuyển), `HIDDEN` (Tạm ẩn), `CLOSED` (Đã đóng), `EXPIRED` (Hết hạn) |
| EmploymentType | `FULL_TIME` (Toàn thời gian), `PART_TIME` (Bán thời gian), `INTERNSHIP` (Thực tập), `REMOTE` (Từ xa), `FREELANCE` (Tự do) |
| Experience | `NONE` (Không yêu cầu), `LT_1Y` (Dưới 1 năm), `Y1_3` (1–3 năm), `Y3_5` (3–5 năm), `GT_5Y` (Trên 5 năm) |
| ApplicationStatus | `PENDING` (Chờ xử lý), `REVIEWING` (Đang xem xét), `SHORTLISTED` (Tiềm năng), `INTERVIEW` (Mời phỏng vấn), `ACCEPTED` (Được tuyển), `REJECTED` (Không được tuyển), `WITHDRAWN` (Đã rút) |
| NotificationType | `APPLICATION_STATUS`, `NEW_APPLICATION`, `NEW_JOB`, `SYSTEM` |

### Chuyển trạng thái hồ sơ (employer/admin)
Thứ tự tiến: PENDING(0) → REVIEWING(1) → SHORTLISTED(2) → INTERVIEW(3) → ACCEPTED(4).
- Cho phép chuyển tới bất kỳ trạng thái tiến có thứ tự lớn hơn hiện tại (bỏ qua bước được, không quay lui).
- Cho phép `REJECTED` từ PENDING/REVIEWING/SHORTLISTED/INTERVIEW.
- `ACCEPTED`, `REJECTED`, `WITHDRAWN` là kết thúc.
- Ứng viên chỉ được `WITHDRAWN` khi đang PENDING (endpoint riêng).
- Response hồ sơ có trường `allowedNextStatuses: string[]` để FE hiển thị nút.

### Chuyển trạng thái tin
| Từ | Sang (employer) |
|---|---|
| DRAFT | OPEN, CLOSED |
| OPEN | HIDDEN, CLOSED |
| HIDDEN | OPEN, CLOSED |
| EXPIRED | CLOSED (muốn mở lại: sửa `expiryDate` qua PUT → tự về OPEN) |
| CLOSED | (không) |
Admin: được đặt `HIDDEN` (kèm `reason`) hoặc `OPEN` cho mọi tin chưa CLOSED.
Tin công khai = `status=OPEN` AND `expiryDate >= hôm nay` AND công ty `ACTIVE` AND `deleted=false`.
Khi trả về, nếu `status=OPEN` mà `expiryDate < hôm nay` thì BE trả `status=EXPIRED`.

## 2. DTO

### UserDto
```json
{ "id": "...", "email": "a@x.com", "fullName": "Nguyễn Văn A", "phoneNumber": "0901...", "avatarUrl": "/uploads/x.png",
  "role": "CANDIDATE", "status": "ACTIVE", "dateOfBirth": "2000-01-01", "address": "...", "summary": "...",
  "createdAt": "..." }
```

### CompanyDto (công khai)
```json
{ "id": "...", "name": "...", "logoUrl": "...", "backgroundImage": "...", "description": "...", "address": "...",
  "provinceId": "...", "provinceName": "Hà Nội", "phoneNumber": "...", "email": "...", "website": "...",
  "size": "100-499", "status": "ACTIVE", "openJobCount": 5, "followed": false, "createdAt": "..." }
```
`followed` chỉ có ý nghĩa khi ứng viên đăng nhập (khác: false).

### JobSummaryDto (thẻ việc làm)
```json
{ "id": "...", "title": "...", "companyId": "...", "companyName": "...", "companyLogoUrl": "...",
  "provinceId": "...", "provinceName": "Hồ Chí Minh", "occupationId": "...", "occupationName": "CNTT",
  "salaryMin": 10000000, "salaryMax": 20000000, "salaryNegotiable": false,
  "employmentType": "FULL_TIME", "experience": "Y1_3", "expiryDate": "2026-12-31",
  "status": "OPEN", "createdAt": "...", "saved": false }
```
Lương tính bằng VNĐ (số nguyên). `salaryNegotiable=true` → hiển thị "Thỏa thuận".

### JobDetailDto = JobSummaryDto +
```json
{ "address": "...", "description": "...", "requirement": "...", "benefit": "...", "workingTime": "T2-T6, 8h-17h",
  "hiringQuota": 3, "viewCount": 10, "applicationCount": 2, "hiddenReason": null,
  "company": CompanyDto, "applied": false, "updatedAt": "..." }
```
`applied`/`saved` chỉ đúng khi ứng viên đăng nhập.

### JobRequest (POST/PUT /jobs)
```json
{ "title": "*", "occupationId": "*", "provinceId": "*", "address": "", "description": "*", "requirement": "*",
  "benefit": "*", "workingTime": "", "salaryMin": 0, "salaryMax": 0, "salaryNegotiable": false,
  "employmentType": "*", "experience": "*", "hiringQuota": 1, "expiryDate": "* (>= hôm nay+1)", "status": "DRAFT|OPEN" }
```
`*` bắt buộc. Nếu `salaryNegotiable=false` thì `salaryMin`, `salaryMax` bắt buộc và `salaryMin <= salaryMax`. `status` chỉ dùng khi tạo (mặc định OPEN). PUT: nếu tin đang EXPIRED và `expiryDate` mới hợp lệ → về OPEN.

### CvDto / CvRequest
```json
{ "id": "...", "name": "*CV Java Backend", "fullName": "*", "email": "*", "phone": "", "address": "",
  "desiredPosition": "", "occupationId": "", "occupationName": "", "careerObjective": "",
  "educations": [ { "school": "*", "major": "", "from": "2018", "to": "2022", "description": "" } ],
  "experiences": [ { "company": "*", "position": "", "from": "2022", "to": "Hiện tại", "description": "" } ],
  "skills": ["Java", "Spring"], "certificates": ["IELTS 7.0"], "createdAt": "...", "updatedAt": "..." }
```
Tối đa 5 CV/ứng viên (xóa mềm không tính).

### ApplicationDto
```json
{ "id": "...", "jobId": "...", "jobTitle": "...", "companyId": "...", "companyName": "...", "companyLogoUrl": "...",
  "candidateId": "...", "candidateName": "...", "candidateEmail": "...", "candidatePhone": "...",
  "cvId": "...", "cvName": "...", "cvSnapshot": CvDto, "coverLetter": "...", "status": "PENDING",
  "statusHistory": [ { "from": null, "to": "PENDING", "changedByName": "...", "note": "", "changedAt": "..." } ],
  "allowedNextStatuses": ["REVIEWING","SHORTLISTED","INTERVIEW","ACCEPTED","REJECTED"],
  "canWithdraw": true, "createdAt": "...", "updatedAt": "..." }
```
Danh sách có thể bỏ `cvSnapshot`, `statusHistory` (để nhẹ). `allowedNextStatuses` tính theo người gọi (ứng viên: `[]`).

### NotificationDto
```json
{ "id": "...", "type": "APPLICATION_STATUS", "title": "...", "content": "...", "link": "/candidate/applications", "read": false, "createdAt": "..." }
```

### CatalogItem
```json
{ "id": "...", "name": "Hà Nội", "code": "HN" }
```

## 3. Endpoints

Quyền: 🌐 công khai (JWT tùy chọn, nếu có sẽ tính `saved/applied/followed`) · C · E · A.

### Auth
| Method | Path | Quyền | Body → Response |
|---|---|---|---|
| POST | `/auth/register` | 🌐 | `{fullName*, email*, password* (>=8, có chữ & số), role* (CANDIDATE|EMPLOYER)}` → 201 `{token, user: UserDto}` |
| POST | `/auth/login` | 🌐 | `{email*, password*}` → 200 `{token, user: UserDto}` |

### Users
| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| GET | `/users/me` | C,E,A | → UserDto |
| PUT | `/users/me` | C,E,A | `{fullName*, phoneNumber, avatarUrl, dateOfBirth, address, summary}` → UserDto |
| PUT | `/users/me/password` | C,E,A | `{currentPassword*, newPassword*}` → 204 |

### Files
| POST | `/files/upload` | C,E,A | multipart `file` (jpg/png/webp ≤ 2MB) → `{url: "/uploads/abc.png"}` |

### Catalog
| GET | `/occupations` | 🌐 | → CatalogItem[] |
| GET | `/provinces` | 🌐 | → CatalogItem[] |

### Jobs
| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| GET | `/jobs` | 🌐 | Query: `keyword, provinceId, occupationId, salaryMin, salaryMax, experience, employmentType, companyId, sort (newest|salary_desc), page, size` → Page<JobSummaryDto>. Chỉ tin công khai. Lọc lương: tin có `salaryMax >= salaryMin(query)` và `salaryMin <= salaryMax(query)`; tin thỏa thuận chỉ hiện khi không lọc lương. Keyword không phân biệt hoa thường/dấu trên title, companyName, occupationName. |
| GET | `/jobs/{id}` | 🌐 | → JobDetailDto. Không công khai → 404 (trừ employer sở hữu / admin). Tăng viewCount với lượt xem công khai. |
| POST | `/jobs` | E | JobRequest → 201 JobDetailDto. Công ty phải ACTIVE (403 `COMPANY_NOT_ACTIVE`). |
| PUT | `/jobs/{id}` | E (sở hữu) | JobRequest → JobDetailDto. Không sửa được tin CLOSED. |
| PATCH | `/jobs/{id}/status` | E (sở hữu) | `{status}` → JobDetailDto |
| GET | `/employer/jobs` | E | Query `status, keyword, page, size` → Page<JobSummaryDto + applicationCount, viewCount> |
| GET | `/employer/dashboard` | E | → `{openJobs, totalJobs, totalApplications, pendingApplications}` |

### Companies
| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| GET | `/companies` | 🌐 | Query `keyword, provinceId, page, size` → Page<CompanyDto> (chỉ ACTIVE) |
| GET | `/companies/{id}` | 🌐 | → CompanyDto (không ACTIVE → 404, trừ chủ/admin) |
| GET | `/companies/{id}/jobs` | 🌐 | Page<JobSummaryDto> tin công khai của công ty |
| GET | `/employer/company` | E | → CompanyDto của mình, hoặc 404 nếu chưa tạo |
| POST | `/employer/company` | E | `{name*, description, address*, provinceId*, phoneNumber, email*, website, size, logoUrl, backgroundImage}` → 201 CompanyDto (status PENDING; đã có → 409) |
| PUT | `/employer/company` | E | như trên → CompanyDto |

### Applications
| Method | Path | Quyền | Mô tả |
|---|---|---|---|
| POST | `/applications` | C | `{jobId*, cvId*, coverLetter (<=2000)}` → 201 ApplicationDto |
| GET | `/applications/me` | C | Query `status, page, size` → Page<ApplicationDto> |
| PATCH | `/applications/{id}/withdraw` | C (sở hữu) | → ApplicationDto (chỉ khi PENDING) |
| GET | `/jobs/{id}/applications` | E (sở hữu), A | Query `status, keyword (tên/email), page, size` → Page<ApplicationDto> |
| GET | `/employer/applications` | E | Tất cả hồ sơ thuộc công ty, query `status, keyword, jobId, page, size` |
| GET | `/applications/{id}` | C chủ hồ sơ, E sở hữu tin, A | → ApplicationDto đầy đủ |
| PATCH | `/applications/{id}/status` | E (sở hữu), A | `{status*, note}` → ApplicationDto. Sai luồng → 400 `INVALID_STATUS_TRANSITION` |

### CV
| GET | `/cvs` | C | → CvDto[] |
| POST | `/cvs` | C | CvRequest → 201 CvDto (quá 5 → 400 `CV_LIMIT_REACHED`) |
| GET | `/cvs/{id}` | C (sở hữu) | → CvDto |
| PUT | `/cvs/{id}` | C (sở hữu) | CvRequest → CvDto |
| DELETE | `/cvs/{id}` | C (sở hữu) | → 204 (xóa mềm) |

### Saved jobs / Followed companies
| GET | `/saved-jobs` | C | Page<JobSummaryDto> (kể cả tin đã hết hạn, kèm status) |
| POST | `/saved-jobs/{jobId}` | C | → 204 (đã lưu → 204, idempotent) |
| DELETE | `/saved-jobs/{jobId}` | C | → 204 |
| GET | `/followed-companies` | C | Page<CompanyDto> |
| POST | `/followed-companies/{companyId}` | C | → 204 |
| DELETE | `/followed-companies/{companyId}` | C | → 204 |

### Notifications
| GET | `/notifications` | C,E,A | Page<NotificationDto> mới nhất trước |
| GET | `/notifications/unread-count` | C,E,A | → `{count: 3}` |
| PATCH | `/notifications/{id}/read` | C,E,A (của mình) | → 204 |
| PATCH | `/notifications/read-all` | C,E,A | → 204 |

Sự kiện tạo thông báo:
- Hồ sơ mới → tất cả owner công ty: type `NEW_APPLICATION`, link `/employer/applications/{id}`.
- Đổi trạng thái hồ sơ → ứng viên: `APPLICATION_STATUS`, link `/candidate/applications`, nội dung có note.
- Công ty được duyệt/đình chỉ → owner: `SYSTEM`, link `/employer/company`.
- Admin ẩn tin → owner: `SYSTEM`, link `/employer/jobs`.
- Công ty đang theo dõi đăng tin mới (tạo với OPEN) → follower: `NEW_JOB`, link `/jobs/{id}`.

### Admin (chỉ A)
| GET | `/admin/statistics` | → `{totalUsers, candidates, employers, admins, totalCompanies, pendingCompanies, activeCompanies, totalJobs, openJobs, totalApplications, applicationsByStatus: {PENDING: n,...}}` |
| GET | `/admin/users` | Query `keyword, role, status, page, size` → Page<UserDto> |
| PATCH | `/admin/users/{id}/status` | `{status}` → UserDto (không tự khóa mình → 400) |
| GET | `/admin/companies` | Query `keyword, status, page, size` → Page<CompanyDto> |
| PATCH | `/admin/companies/{id}/status` | `{status}` → CompanyDto |
| GET | `/admin/jobs` | Query `keyword, status, page, size` → Page<JobSummaryDto> (mọi tin, chưa xóa) |
| PATCH | `/admin/jobs/{id}/status` | `{status: HIDDEN|OPEN, reason}` → JobDetailDto |
| GET | `/admin/audit-logs` | Page<{id, actorName, action, targetType, targetId, detail, createdAt}> |

## 4. Dữ liệu seed (profile mặc định, chỉ khi DB trống)
- Admin: `admin@htqltd.vn` / `Admin@123`
- Employer: `employer1@htqltd.vn` … `employer5@htqltd.vn` / `Employer@123` (mỗi người 1 công ty ACTIVE; employer5 công ty PENDING)
- Candidate: `candidate1@htqltd.vn` … `candidate3@htqltd.vn` / `Candidate@123` (candidate1 có 2 CV và vài hồ sơ ứng tuyển)
- 63 tỉnh/thành, ~20 ngành nghề, ~60 tin tuyển dụng đa dạng.

## 5. Frontend routes
| Path | Trang | Quyền |
|---|---|---|
| `/` | Trang chủ | 🌐 |
| `/jobs` | Tìm việc | 🌐 |
| `/jobs/:id` | Chi tiết việc làm | 🌐 |
| `/companies`, `/companies/:id` | Công ty | 🌐 |
| `/login`, `/register` | Xác thực | 🌐 |
| `/account/profile`, `/account/password` | Tài khoản | C,E,A |
| `/notifications` | Thông báo | C,E,A |
| `/candidate/cvs`, `/candidate/cvs/new`, `/candidate/cvs/:id/edit` | CV | C |
| `/candidate/applications` | Hồ sơ đã ứng tuyển | C |
| `/candidate/saved-jobs`, `/candidate/followed-companies` | Đã lưu | C |
| `/employer` | Dashboard | E |
| `/employer/company` | Công ty | E |
| `/employer/jobs`, `/employer/jobs/new`, `/employer/jobs/:id/edit` | Tin | E |
| `/employer/jobs/:id/applications`, `/employer/applications`, `/employer/applications/:id` | Hồ sơ | E |
| `/admin`, `/admin/users`, `/admin/companies`, `/admin/jobs`, `/admin/audit-logs` | Quản trị | A |
