# Enums & State Machines – HT_QLTD

Tham chiếu chuẩn với [api.md](./api.md) §1 và [PRD.md](../PRD.md) §6.

## 1. Danh sách Enum

### `Role`
- `CANDIDATE`: Ứng viên
- `EMPLOYER`: Nhà tuyển dụng
- `ADMIN`: Quản trị viên

### `UserStatus`
- `ACTIVE`: Hoạt động
- `LOCKED`: Đã khóa

### `CompanyStatus`
- `PENDING`: Chờ duyệt
- `ACTIVE`: Hoạt động
- `SUSPENDED`: Đình chỉ

### `JobStatus`
- `DRAFT`: Nháp
- `OPEN`: Đang tuyển
- `HIDDEN`: Tạm ẩn
- `CLOSED`: Đã đóng
- `EXPIRED`: Hết hạn

### `EmploymentType`
- `FULL_TIME`: Toàn thời gian
- `PART_TIME`: Bán thời gian
- `INTERNSHIP`: Thực tập
- `REMOTE`: Từ xa
- `FREELANCE`: Tự do

### `Experience`
- `NONE`: Không yêu cầu
- `LT_1Y`: Dưới 1 năm
- `Y1_3`: 1–3 năm
- `Y3_5`: 3–5 năm
- `GT_5Y`: Trên 5 năm

### `ApplicationStatus`
- `PENDING` (step 0): Chờ xử lý
- `REVIEWING` (step 1): Đang xem xét
- `SHORTLISTED` (step 2): Tiềm năng
- `INTERVIEW` (step 3): Mời phỏng vấn
- `ACCEPTED` (step 4, terminal): Được tuyển
- `REJECTED` (terminal): Không được tuyển
- `WITHDRAWN` (terminal): Đã rút

### `NotificationType`
- `APPLICATION_STATUS`: Thay đổi trạng thái hồ sơ
- `NEW_APPLICATION`: Có hồ sơ ứng tuyển mới
- `NEW_JOB`: Công ty đang theo dõi đăng tin mới
- `SYSTEM`: Thông báo hệ thống / quản trị

## 2. Chuyển trạng thái

### Hồ sơ ứng tuyển (`ApplicationStatus`)
- Employer / Admin:
  - Chuyển tiến (cho phép bỏ qua bước, không quay lui): `PENDING -> REVIEWING | SHORTLISTED | INTERVIEW | ACCEPTED`, `REVIEWING -> SHORTLISTED | INTERVIEW | ACCEPTED`, `SHORTLISTED -> INTERVIEW | ACCEPTED`, `INTERVIEW -> ACCEPTED`.
  - Chuyển từ chối: `PENDING | REVIEWING | SHORTLISTED | INTERVIEW -> REJECTED`.
  - Kết thúc (`ACCEPTED`, `REJECTED`, `WITHDRAWN`): không chuyển tiếp.
- Candidate:
  - Chỉ được rút (`WITHDRAWN`) khi ở trạng thái `PENDING`.

### Tin tuyển dụng (`JobStatus`)
- Employer:
  - `DRAFT -> OPEN | CLOSED`
  - `OPEN -> HIDDEN | CLOSED`
  - `HIDDEN -> OPEN | CLOSED`
  - `EXPIRED -> CLOSED` (nếu muốn mở lại: cập nhật `expiryDate` hợp lệ qua `PUT /jobs/{id}`)
  - `CLOSED -> (không)`
- Admin:
  - Mọi tin chưa `CLOSED` có thể chuyển `HIDDEN` (kèm lý do) hoặc `OPEN`.
