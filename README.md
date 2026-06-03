# Employee Management System

Hệ thống quản lý nhân viên được xây dựng nhằm hỗ trợ doanh nghiệp quản lý thông tin nhân viên, tài khoản, phòng ban, vai trò, phân quyền và dữ liệu lương.
Dự án tập trung vào các chức năng quản lý nhân sự kết hợp với các kỹ thuật bảo mật cơ sở dữ liệu.

## Mục tiêu dự án

* Xây dựng hệ thống quản lý nhân viên theo nhiều vai trò người dùng.
* Áp dụng phân quyền truy cập dữ liệu theo vai trò.
* Bảo vệ dữ liệu nhạy cảm như mật khẩu, lương và mã số thuế.
* Ghi nhận lịch sử thay đổi các thông tin quan trọng của nhân viên.
* Xây dựng backend API phục vụ cho frontend quản lý nhân sự.

## Công nghệ sử dụng

### Backend

* Node.js
* Express.js
* TypeScript
* JWT Authentication
* Middleware Authorization
* Redis

### Database

* SQL Server
* Stored Procedure
* Trigger
* Session Context
* AES-256-CBC Encryption
* SHA-256 Password Hashing

### Frontend

* Vue 3
* TypeScript
* TailwindCSS

### Tools

* Git / GitHub
* Postman
* SQL Server Management Studio
* Visual Studio Code

## Chức năng chính

### Authentication

* Đăng nhập bằng email và mật khẩu.
* Xác thực người dùng bằng JWT Access Token.
* Sử dụng Refresh Token để cấp lại Access Token.
* Lưu Refresh Token trong Redis.
* Bắt buộc đổi mật khẩu ở lần đăng nhập đầu tiên.
* Tự động yêu cầu đăng nhập lại khi quyền tài khoản thay đổi.

### Quản lý nhân viên

* Tạo tài khoản nhân viên mới.
* Xem danh sách nhân viên theo quyền của từng vai trò.
* Cập nhật thông tin nhân viên.
* Thay đổi trạng thái tài khoản nhân viên.
* Upload và cập nhật ảnh đại diện nhân viên.
* Xem thông tin cá nhân của người dùng hiện tại.

### Phân quyền người dùng

Hệ thống sử dụng mô hình phân quyền theo vai trò và quyền hạn.

Các vai trò chính:

* HR Manager
* HR Staff
* Accountant
* Department Manager
* Employee

Các quyền chính:

* CREATE_EMPLOYEE
* UPDATE_EMPLOYEE
* VIEW_EMPLOYEE
* VIEW_SALARY
* VIEW_BASIC_INFO

Một số quy tắc phân quyền:

* HR Manager có quyền quản lý toàn bộ nhân viên.
* HR Staff được xem và cập nhật thông tin nhân viên theo phạm vi được cho phép.
* Accountant được xem thông tin lương phục vụ nghiệp vụ kế toán.
* Department Manager được xem nhân viên thuộc phòng ban mình quản lý.
* Employee chỉ được xem thông tin cơ bản và thông tin cá nhân của chính mình.

## Bảo mật cơ sở dữ liệu

Dự án tập trung vào các kỹ thuật bảo mật dữ liệu trong SQL Server.

### Mã hóa mật khẩu

Mật khẩu người dùng được hash bằng SHA-256 trước khi lưu vào cơ sở dữ liệu.

### Mã hóa dữ liệu nhạy cảm

Các dữ liệu nhạy cảm như:

* Salary
* TaxCode

được mã hóa bằng AES-256-CBC trước khi lưu trữ.

### Phân quyền truy cập dữ liệu

Hệ thống kiểm soát quyền truy cập thông qua:

* Role
* Permission
* Middleware kiểm tra quyền
* Stored Procedure xử lý nghiệp vụ
* Trigger kiểm tra thao tác cập nhật
* Session Context để xác định người dùng hiện tại

### Ghi log thay đổi

Hệ thống ghi nhận lịch sử thay đổi đối với các thông tin quan trọng như:

* Email
* Chức vụ
* Phòng ban
* Lương
* Mã số thuế
* Trạng thái tài khoản

Việc ghi log giúp theo dõi thao tác thay đổi dữ liệu và hỗ trợ kiểm tra khi cần thiết.

## Cấu trúc thư mục

```bash
employee-management-system/
│
├── Backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── config/
│   │   └── utils/
│   ├── package.json
│   └── .env
│
├── Frontend/
│   ├── src/
│   ├── package.json
│   └── .env
│
└── Database/
    ├── QL_NVIEN_NHOM1.sql
    ├── seed_data_Nhom1.sql
    └── procedures_Nhom1.sql
```

## Một số API chính

### Authentication

```http
POST /api/auth/login
POST /api/auth/refresh-token
GET /api/auth/me
POST /api/auth/change-first-password
```

### Employee Management

```http
POST /api/employees/create
GET /api/employees
PUT /api/employees/:id
PUT /api/employees/:id/status
```

### Payroll

```http
GET /api/payroll/accountant
```

### Logs

```http
GET /api/logs
```

### Profile

```http
PUT /api/profile/avatar
```

## Cài đặt và chạy dự án

### Yêu cầu

Cần cài đặt:

* Node.js
* SQL Server
* SQL Server Management Studio
* Redis
* Visual Studio Code

### 1. Clone repository

```bash
git clone https://github.com/tranhuyvui/employee-management-system.git
cd employee-management-system
```

### 2. Cài đặt Backend

```bash
cd Backend
npm install
```

Tạo file `.env` trong thư mục `Backend` và cấu hình các biến môi trường cần thiết.

Ví dụ:

```env
PORT=3000
DB_SERVER=localhost
DB_DATABASE=QL_NVIEN_NHOM1
DB_USER=your_database_user
DB_PASSWORD=your_database_password

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

REDIS_HOST=localhost
REDIS_PORT=6379

AES_SECRET_KEY=your_aes_secret_key
```

Chạy Backend:

```bash
npm run dev
```

### 3. Cài đặt Frontend

```bash
cd Frontend
npm install
```

Tạo file `.env` trong thư mục `Frontend`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Chạy Frontend:

```bash
npm run dev
```

### 4. Khởi tạo Database

Mở SQL Server Management Studio và chạy lần lượt các file SQL trong thư mục `Database`:

```txt
QL_NVIEN_NHOM1.sql
seed_data_Nhom1.sql
procedures_Nhom1.sql
```

Sau đó kiểm tra lại database `QL_NVIEN_NHOM1` đã được tạo đầy đủ bảng, dữ liệu mẫu và stored procedure.

## Tài khoản demo

```txt
Email: hanhtt@company.com
Password: 123456

Email: minhlv@company.com
Password: 123456

Email: lanpt@company.com
Password: 123456
```

Lưu ý: Một số tài khoản demo có thể yêu cầu đổi mật khẩu ở lần đăng nhập đầu tiên.

## Điểm nổi bật của dự án

* Phân quyền chi tiết theo vai trò và quyền hạn.
* Bảo vệ dữ liệu nhạy cảm bằng mã hóa.
* Sử dụng Redis để quản lý Refresh Token và trạng thái đăng xuất bắt buộc.
* Ghi log thay đổi dữ liệu quan trọng.
* Kết hợp Stored Procedure, Trigger và Middleware để kiểm soát nghiệp vụ.
* Xây dựng API theo hướng tách lớp Controller, Service, Middleware và Validator.

## Tác giả

**Trần Huy Vui**

* GitHub: [github.com/tranhuyvui](https://github.com/tranhuyvui)
* Email: [tranhuyvui714@gmail.com](mailto:tranhuyvui714@gmail.com)
* Portfolio: [tranhuyvui.github.io](https://tranhuyvui.github.io)
