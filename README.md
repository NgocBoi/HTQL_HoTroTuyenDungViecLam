# HT_QLTD – Hướng dẫn Clone & Chạy dự án (Backend + Frontend)

Tài liệu hướng dẫn thành viên trong nhóm cài đặt môi trường, clone mã nguồn và khởi chạy đầy đủ **MongoDB**, **Backend (Spring Boot)** và **Frontend (React + Vite)** trên máy cá nhân.

---

## 1. Cấu trúc thư mục

```text
HT_QLTD/
├── backend/              # Java 17 + Spring Boot 3 (Maven, cổng 8080)
├── frontend/             # React 19 + Vite 8 + Tailwind CSS v4 (cổng 5173)
├── docs/                 # PRD, PLAN, TASKS, API contract, Schema, Test cases
└── docker-compose.yml    # Container MongoDB 7 (cổng 27017)
```

---

## 2. Yêu cầu môi trường (cài đặt trước)

| Công cụ | Phiên bản khuyến nghị | Kiểm tra nhanh trong Terminal |
|---|---|---|
| **Git** | Mới nhất | `git --version` |
| **Java JDK** | **JDK 17** (Temurin / Oracle / Corretto) | `java -version` |
| **Node.js & npm** | **Node 18+** (khuyến nghị Node 20/22) & npm 9+ | `node -v` và `npm -v` |
| **MongoDB** | **Docker Desktop** *(khuyên dùng)* hoặc cài trực tiếp **MongoDB 7** | `docker --version` |

> **Lưu ý:** Không bắt buộc cài Maven rời vì thư mục `backend/` đã có sẵn **Maven Wrapper** (`mvnw.cmd` cho Windows và `mvnw` cho macOS/Linux).

---

## 3. Bước 1 – Clone repository

Mở Terminal / PowerShell tại thư mục muốn lưu dự án và chạy:

```bash
git clone <LINK_GIT_REPOSITORY_CUA_NHOM>
cd HT_QLTD
```

*(Nếu nhóm đang làm việc trên nhánh `develop`, chuyển nhánh trước khi code:)*

```bash
git checkout develop
```

---

## 4. Bước 2 – Khởi động cơ sở dữ liệu MongoDB

Chọn **1 trong 2 cách** dưới đây:

### Cách 1: Dùng Docker Compose *(khuyên dùng)*
Tại thư mục gốc `HT_QLTD/`:

```bash
docker compose up -d
```

*(Nếu máy dùng Docker Compose bản cũ thì chạy `docker-compose up -d`.)*

Kiểm tra container `htqltd-mongo` đã chạy ở cổng `27017`:

```bash
docker ps
```

### Cách 2: Dùng MongoDB cài trực tiếp trên máy
- Cài **MongoDB Community Server 7.x** và bật dịch vụ MongoDB chạy ở địa chỉ mặc định `mongodb://localhost:27017`.
- Database `htqltd` sẽ được Backend tự động tạo khi khởi chạy lần đầu.

---

## 5. Bước 3 – Chạy Backend (Spring Boot)

Mở **Terminal 1** và di chuyển vào thư mục `backend/`:

```bash
cd backend
```

### Cấu hình biến môi trường *(tùy chọn)*
Backend đã có cấu hình mặc định chạy local trong `src/main/resources/application.yml` (kết nối `mongodb://localhost:27017/htqltd`, cổng `8080`, tự seed dữ liệu mẫu khi DB trống).

Nếu cần đổi cấu hình (cổng, `MONGO_URI`, `JWT_SECRET`...), tham khảo file `backend/.env.example`:

| Biến môi trường | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `8080` | Cổng chạy Backend |
| `MONGO_URI` | `mongodb://localhost:27017/htqltd` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | *(dev key ≥ 256-bit)* | Khóa ký JWT |
| `JWT_EXPIRATION_MS` | `86400000` (24 giờ) | Thời hạn token |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Origin Frontend được phép gọi API |
| `UPLOAD_DIR` | `uploads` | Thư mục lưu ảnh tải lên |
| `SEED_ENABLED` | `true` | Tự tạo dữ liệu mẫu khi DB còn trống |

### Khởi chạy Backend

- **Windows (PowerShell / CMD):**
  ```powershell
  .\mvnw.cmd spring-boot:run
  ```
- **macOS / Linux:**
  ```bash
  chmod +x mvnw
  ./mvnw spring-boot:run
  ```

*(Lần chạy đầu tiên Maven sẽ tự tải các thư viện Java về máy, mất khoảng 1–2 phút.)*

Khi khởi chạy thành công:
- **API Base URL:** `http://localhost:8080/api`
- **Swagger UI (tài liệu & test API):** `http://localhost:8080/swagger-ui.html`
- **Dữ liệu mẫu:** Tự động seed 63 tỉnh/thành, 20 ngành nghề, 9 tài khoản mẫu, 5 công ty và 60 tin tuyển dụng (khởi động lại lần 2 không bị trùng).

### Chạy kiểm thử tự động Backend *(không cần MongoDB ngoài)*
```powershell
# Windows
.\mvnw.cmd test

# macOS / Linux
./mvnw test
```

---

## 6. Bước 4 – Chạy Frontend (React + Vite)

Mở **Terminal 2** (giữ Terminal 1 chạy Backend) và di chuyển vào thư mục `frontend/`:

```bash
cd frontend
```

1. **Tạo file `.env` từ file mẫu:**
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```
   Nội dung mặc định của `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080/api
   ```

2. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

3. **Khởi chạy dev server:**
   ```bash
   npm run dev
   ```

Mở trình duyệt và truy cập: **`http://localhost:5173`**

### Các lệnh hữu ích khác ở `frontend/`
- `npm run lint`: kiểm tra lỗi code bằng `oxlint`
- `npm run build`: build bản production vào thư mục `frontend/dist/`
- `npm run preview`: xem trước bản build production

---

## 7. Tài khoản demo có sẵn (sau khi Backend seed)

| Vai trò | Email | Mật khẩu | Ghi chú |
|---|---|---|---|
| **Admin** | `admin@htqltd.vn` | `Admin@123` | Quản trị toàn hệ thống |
| **Nhà tuyển dụng (ACTIVE)** | `employer1@htqltd.vn` … `employer4@htqltd.vn` | `Employer@123` | Đã có công ty được duyệt và tin tuyển dụng |
| **Nhà tuyển dụng (PENDING)** | `employer5@htqltd.vn` | `Employer@123` | Công ty đang chờ Admin duyệt (dùng để test luồng duyệt) |
| **Ứng viên** | `candidate1@htqltd.vn` | `Candidate@123` | Có sẵn 2 CV, 4 hồ sơ ứng tuyển, tin đã lưu & thông báo |
| **Ứng viên khác** | `candidate2@htqltd.vn`, `candidate3@htqltd.vn` | `Candidate@123` | Tài khoản ứng viên sạch để test đăng tin / nộp hồ sơ |

---

## 8. Lỗi thường gặp & cách xử lý

1. **`npm error ENOENT ... backend\package.json`**
   - **Nguyên nhân:** Chạy lệnh `npm` nhầm trong thư mục `backend/`.
   - **Cách sửa:** `backend/` chạy bằng Maven (`.\mvnw.cmd spring-boot:run`); chỉ chạy `npm` bên trong thư mục `frontend/`.

2. **Lỗi không tìm thấy `java` hoặc sai phiên bản Java**
   - **Cách sửa:** Cài **JDK 17** và thiết lập biến môi trường `JAVA_HOME` trỏ tới thư mục JDK 17, sau đó mở lại Terminal.

3. **Backend báo lỗi kết nối MongoDB (`Connection refused: localhost:27017`)**
   - **Cách sửa:** Kiểm tra Docker Desktop đã bật chưa và chạy lại `docker compose up -d` tại thư mục gốc `HT_QLTD/`.

4. **Frontend không gọi được API / lỗi CORS**
   - **Cách sửa:** Đảm bảo Backend đang chạy ở cổng `8080`, file `frontend/.env` có `VITE_API_BASE_URL=http://localhost:8080/api`, và truy cập đúng địa chỉ `http://localhost:5173`.

5. **Cổng `8080` hoặc `5173` đã bị ứng dụng khác chiếm**
   - **Cách sửa:** Tắt tiến trình đang chiếm cổng hoặc đổi cổng Backend qua biến môi trường `PORT` (đồng thời cập nhật lại `VITE_API_BASE_URL` trong `frontend/.env`).
