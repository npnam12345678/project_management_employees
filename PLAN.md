# Kế hoạch triển khai: Tích hợp JWT Auth Backend & Xây dựng Giao diện Frontend

Kế hoạch này mô tả chi tiết các bước triển khai **JWT Authentication** cho backend FastAPI hiện có và xây dựng toàn bộ ứng dụng **Frontend (React + TypeScript + Vite + Vanilla CSS)** với giao diện cao cấp, hiện đại, kết nối đầy đủ các API quản lý nhân sự.

---

## 1. Kiến trúc tổng thể (Architecture Overview)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as Frontend (React + Vite)
    participant AuthContext as Auth Context / State
    participant BE as Backend (FastAPI)
    participant DB as PostgreSQL

    User->>FE: Nhập Email & Mật khẩu
    FE->>BE: POST /api/auth/login
    BE->>DB: Query Account & Verify Password
    BE-->>FE: Trả về access_token (JWT) + User Profile
    FE->>AuthContext: Lưu token & user vào localStorage/State
    FE->>FE: Chuyển hướng sang Dashboard
    FE->>BE: GET /departments, GET /employees (Header: Authorization: Bearer <token>)
    BE-->>FE: Trả về dữ liệu và render giao diện quản lý
```

---

## 2. Chi tiết các bước thực hiện

### Phần A: Backend - Tích hợp JWT Auth & CORS (`employees_be`)

1. **Cài đặt thư viện JWT**:
   - Bổ sung `pyjwt==2.9.0` vào [requirements.txt](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/requirements.txt).
2. **Nâng cấp tầng bảo mật ([app/core/security.py](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/app/core/security.py))**:
   - Thêm hàm tạo token `create_access_token(data, expires_delta)`.
   - Thêm hàm giải mã / xác thực token `decode_access_token(token)`.
3. **Mở rộng Schemas ([app/schema/schemas.py](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/app/schema/schemas.py))**:
   - Bổ sung `TokenResponse` (`access_token`, `token_type: "bearer"`, `user: AccountRead`).
4. **Tạo Auth Dependency ([app/api/deps.py](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/app/api/deps.py))**:
   - Khởi tạo hàm dependency `get_current_user` để trích xuất token từ header và xác thực tài khoản.
5. **Cập nhật Auth Endpoints ([app/api/routes.py](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/app/api/routes.py))**:
   - Endpoint `POST /api/auth/login`: Khi login đúng, sinh và trả về JWT `access_token` cùng thông tin người dùng.
   - Endpoint `GET /api/auth/me`: Trả về thông tin người dùng hiện tại đang đăng nhập.
6. **Kích hoạt CORS ([app/main.py](file:///c:/Tài%20liệu%20của%20Nam/Nam%20học%20làm%20Dev/project_management_employees/employees_be/app/main.py))**:
   - Cấu hình `CORSMiddleware` cho phép ứng dụng Frontend gọi API mà không bị chặn bởi trình duyệt.

---

### Phần B: Frontend - Xây dựng Giao diện Ứng dụng (`employees_fe`)

1. **Cấu trúc dự án Frontend (React 18 + Vite + TypeScript)**:
   - `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`.
2. **Design System & Styling (Vanilla CSS)**:
   - File `src/styles/index.css` định nghĩa toàn bộ Design Tokens: Dark/Light Palette, Typography, Glassmorphism, Micro-animations, Buttons, Inputs, Tables, Modals, Badges.
3. **Core Services & State Management**:
   - `src/services/api.ts`: Cấu hình Axios kèm Request Interceptor (tự động gắn `Authorization: Bearer <token>`) và Response Interceptor (xử lý 401 tự động logout).
   - `src/context/AuthContext.tsx`: Quản lý trạng thái `user`, `token`, `login()`, `logout()`, `isAuthenticated`.
   - `src/services/`: `authService.ts`, `departmentService.ts`, `employeeService.ts`, `positionService.ts`, `accountService.ts`.
4. **Components & Layouts**:
   - `src/components/Layout/DashboardLayout.tsx`: Master layout có Sidebar & Header.
   - `src/components/Layout/Sidebar.tsx`: Navigation menu mượt mà, hỗ trợ thu gọn/mở rộng, icon trực quan.
   - `src/components/Layout/Header.tsx`: Breadcrumb, chế độ Dark/Light, profile menu, nút Logout.
   - `src/components/Common/Modal.tsx`: Hộp thoại Popup linh hoạt cho các form Thêm/Sửa.
   - `src/components/Common/ConfirmDialog.tsx`: Hộp thoại xác nhận trước khi xóa (tránh thao tác nhầm).
   - `src/components/Common/Toast.tsx`: Thông báo nổi thông minh khi thành công/thất bại.
   - `src/components/Auth/ProtectedRoute.tsx`: Bảo vệ các route nội bộ khỏi truy cập trái phép.
5. **Các trang chức năng (Pages)**:
   - **`LoginPage.tsx`**: Trang đăng nhập hiện đại với hiệu ứng gradient nền, card login nổi bật và form validation.
   - **`DashboardOverviewPage.tsx`**: Trang tổng quan với các thẻ KPI thống kê (Tổng nhân viên, phòng ban, chức vụ, tài khoản) và bảng nhân viên mới nhất.
   - **`DepartmentsPage.tsx`**: Quản lý phòng ban (Xem bảng, tìm kiếm, Thêm/Sửa phòng ban, xem danh sách nhân viên thuộc phòng ban, Xóa phòng ban có kiểm tra ràng buộc).
   - **`EmployeesPage.tsx`**: Quản lý nhân viên (Bảng dữ liệu chi tiết, tìm kiếm đa năng theo Tên/Email/CCCD, lọc theo phòng ban, Thêm/Sửa nhân viên với form validation đầy đủ, Xóa nhân viên).
   - **`PositionsPage.tsx`**: Quản lý danh mục chức vụ và cấp bậc.
   - **`AccountsPage.tsx`**: Quản lý danh sách tài khoản hệ thống.

---

## 3. Kế hoạch xác thực (Verification)

1. Kiểm thử backend với bộ test tự động (xác nhận `POST /api/auth/login` cấp token hợp lệ và `GET /api/auth/me` hoạt động).
2. Kiểm thử Frontend:
   - Luồng đăng nhập -> Nhận JWT -> Lưu trạng thái -> Chuyển vào Dashboard.
   - Thao tác đầy đủ CRUD Nhân viên, Phòng ban, Chức vụ, Tài khoản.
   - Kiểm tra xử lý lỗi validation và thông báo phản hồi người dùng.
