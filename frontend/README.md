# HT_QLTD Frontend

Giao diện web React + Tailwind CSS cho Hệ thống Quản lý Tuyển dụng Việc làm.

## Yêu cầu môi trường
- Node.js 18+ (đã kiểm thử với Node 22)
- npm 9+

## Cài đặt & chạy
```bash
cp .env.example .env
npm install
npm run dev
```
Ứng dụng chạy mặc định tại `http://localhost:5173` và gọi API tới `VITE_API_BASE_URL` (mặc định `http://localhost:8080/api`).

## Scripts
- `npm run dev`: chạy dev server
- `npm run build`: build production vào thư mục `dist/`
- `npm run lint`: kiểm tra mã nguồn bằng `oxlint`
- `npm run preview`: xem trước bản build production

## Tài khoản demo (khi backend seed dữ liệu)
| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | `admin@htqltd.vn` | `Admin@123` |
| Nhà tuyển dụng | `employer1@htqltd.vn` | `Employer@123` |
| Ứng viên | `candidate1@htqltd.vn` | `Candidate@123` |
