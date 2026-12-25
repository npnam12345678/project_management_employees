# Hướng dẫn Khởi chạy Ứng dụng Quản lý Nhân sự (Full-Stack)

Dự án gồm 2 phần: Backend (FastAPI + PostgreSQL + JWT) và Frontend (React + Vite + TypeScript).

---

## 1. Khởi chạy Backend (`employees_be`)

### Bước 1: Kích hoạt môi trường ảo & cài đặt thư viện
Mở Terminal tại thư mục `employees_be`:
```bash
cd employees_be
# Kích hoạt venv (trên Windows)
.venv\Scripts\activate

# Cài đặt / cập nhật các thư viện (đã bổ sung pyjwt)
pip install -r requirements.txt
```

### Bước 2: Chạy Server FastAPI với Uvicorn
```bash
uvicorn app.main:app --reload --port 8000
```
- API Docs (Swagger UI): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

---

## 2. Khởi chạy Frontend (`employees_fe`)

### Bước 1: Cài đặt dependencies
Mở Terminal mới tại thư mục `employees_fe`:
```bash
cd employees_fe
npm install
```

### Bước 2: Chạy ứng dụng giao diện
```bash
npm run dev
```
- Ứng dụng Web sẽ chạy tại: `http://localhost:5173`

---

## 3. Các tính năng chính đã tích hợp

1. **Xác thực JWT (JSON Web Token)**:
   - Đăng nhập bảo mật tại `/login`.
   - Tự động đính kèm `Bearer <token>` vào mọi yêu cầu API.
   - Tự động chuyển hướng khi hết hạn phiên đăng nhập.
2. **Giao diện Quản trị Chuyên nghiệp**:
   - **Bảng Điều Khiển Tổng Quan**: Xem số liệu thống kê thời gian thực và danh sách nhân viên mới nhất.
   - **Quản Lý Phòng Ban**: Thêm, sửa, xóa, tìm kiếm và xem danh sách nhân viên trực thuộc từng phòng ban.
   - **Quản Lý Nhân Viên**: Danh sách chi tiết, tìm kiếm đa tiêu chí (tên, email, CCCD), lọc theo phòng ban, thêm/sửa/xóa hồ sơ nhân sự.
   - **Quản Lý Chức Vụ**: Quản lý danh mục chức vụ và cấp bậc (Level).
   - **Quản Lý Tài Khoản**: Quản lý người dùng hệ thống có quyền truy cập.
3. **Chế độ Sáng / Tối (Dark / Light Theme)**: Chuyển đổi giao diện tức thì với 1 click.
