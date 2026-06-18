# BÁO CÁO HỆ THỐNG ĐẶT LỊCH KHÁM BỆNH

## 1. GIỚI THIỆU

Dự án "Hospital Appointment Scheduling System" là một nền tảng toàn diện để quản lý đặt lịch khám bệnh trực tuyến. Hệ thống cung cấp các tính năng hiện đại bao gồm:
- Đặt lịch khám nhanh chóng
- Thanh toán trực tuyến (VNPay, MoMo)
- Chat và video tư vấn trực tiếp với bác sĩ
- Quản lý hồ sơ bệnh nhân
- Tích hợp xác thực OAuth
- Công nghệ real-time với WebSocket

---

## 2. KIẾN TRÚC HỆ THỐNG

### 2.1 Tổng quan kiến trúc (5 lớp)

```
┌─────────────────────────────────────────────────┐
│          CLIENT LAYER (Frontend)                │
│  Web Browser, Mobile App, Third-party APIs      │
└────────────────────┬────────────────────────────┘
                     │
┌─────────────────────────────────────────────────┐
│      PRESENTATION LAYER (API Gateway)           │
│  REST Endpoints, WebSocket Connections,         │
│  Request Validation, Authentication Middleware  │
└────────────────────┬────────────────────────────┘
                     │
┌─────────────────────────────────────────────────┐
│       BUSINESS LOGIC LAYER (Services)           │
│  User Management, Appointment Logic,            │
│  Payment Processing, Notification Service       │
└────────────────────┬────────────────────────────┘
                     │
┌─────────────────────────────────────────────────┐
│      DATA ACCESS LAYER (ORM & Repositories)     │
│  Prisma ORM, Database Connections,              │
│  Query Optimization, Caching Layer (Redis)      │
└────────────────────┬────────────────────────────┘
                     │
┌─────────────────────────────────────────────────┐
│      DATABASE LAYER (PostgreSQL & MongoDB)      │
│  Relational Data, NoSQL Collections,            │
│  Event Logs, Real-time Data                     │
└─────────────────────────────────────────────────┘
```

### 2.2 Các Module Chính

**1. Authentication Module**
- Login/Register với Email & Password
- OAuth Google Integration
- JWT Token Generation
- Role-based Access Control (RBAC)

**2. User Management Module**
- Profile Management (Patient, Doctor, Admin)
- User Settings & Preferences
- Account Verification

**3. Doctor Module**
- Doctor Profile Management
- Specialization Management
- Availability Schedule
- Rating & Review System

**4. Hospital Module**
- Hospital Information Management
- Department Management
- Hospital Resources
- Staff Management

**5. Appointment Module**
- Schedule Management
- Appointment Booking
- Appointment Status Tracking
- Appointment History

**6. Payment Module**
- VNPay Payment Gateway Integration
- MoMo Payment Gateway Integration
- Payment Status Tracking
- Invoice Generation

**7. Chat Module**
- Real-time Chat with WebSocket
- Message History
- File Sharing
- Chat Notifications

**8. Video Module**
- Video Call Signaling
- Room Management
- Call Recording (Optional)
- Meeting History

**9. Patient Profile Module**
- Medical History
- Prescriptions
- Lab Reports
- Health Records

**10. Services Module**
- Service Catalog
- Pricing Management
- Service Booking

**11. Email Module**
- Appointment Notifications
- Payment Confirmations
- System Alerts
- User Communications

---

## 3. LƯỢC ĐỒ USE CASE

### 3.1 Các Actor Chính

1. **Patient (Bệnh nhân)**
   - Người dùng thường xuyên sử dụng dịch vụ
   - Có thể đặt lịch, thanh toán, tư vấn trực tuyến

2. **Doctor (Bác sĩ)**
   - Người cung cấp dịch vụ y tế
   - Quản lý lịch khám, tư vấn bệnh nhân

3. **Hospital Admin (Quản trị viên bệnh viện)**
   - Quản lý thông tin bệnh viện
   - Quản lý bác sĩ và tài nguyên

4. **System Admin (Quản trị viên hệ thống)**
   - Quản lý toàn bộ hệ thống
   - Xử lý sự cố và bảo trì

### 3.2 Các Use Case Chính

**Từ Bệnh nhân:**
- Register / Login
- View Doctor Profile
- Browse Hospitals
- Check Available Appointments
- Book Appointment
- Make Payment
- View Appointment History
- Cancel Appointment
- Rate Doctor/Service
- Chat with Doctor (Real-time)
- Video Consultation
- View Medical Records
- Update Profile

**Từ Bác sĩ:**
- Login
- Manage Availability Schedule
- View Appointments
- Update Appointment Status
- Chat with Patient
- Video Consultation
- View Patient Medical History
- Update Profile

**Từ Admin:**
- Manage Users
- Manage Doctors
- Manage Hospitals
- View Reports
- System Monitoring

---

## 4. LƯỢC ĐỒ LỚP (Class Diagram)

### 4.1 Entity Relationships

**Core Entities:**

1. **User**
   - id: UUID
   - email: string (unique)
   - password: string (hashed)
   - firstName, lastName: string
   - phone: string
   - role: enum (PATIENT, DOCTOR, ADMIN, HOSPITAL_ADMIN)
   - isActive: boolean
   - createdAt, updatedAt: timestamp

2. **Doctor** (extends User)
   - specialization: string
   - licenseNumber: string (unique)
   - experience: integer (years)
   - rating: decimal (1-5)
   - hospitalId: foreign key
   - availableSchedules: relationship

3. **Hospital**
   - id: UUID
   - name: string
   - address: string
   - phone: string
   - email: string
   - rating: decimal
   - departments: relationship
   - doctors: relationship

4. **Patient** (extends User)
   - dateOfBirth: date
   - gender: enum (MALE, FEMALE, OTHER)
   - address: string
   - medicalHistory: relationship
   - appointments: relationship

5. **Appointment**
   - id: UUID
   - patientId: foreign key
   - doctorId: foreign key
   - date: timestamp
   - duration: integer (minutes)
   - status: enum (PENDING, CONFIRMED, COMPLETED, CANCELLED)
   - notes: text
   - paymentStatus: enum (PENDING, PAID, REFUNDED)

6. **Payment**
   - id: UUID
   - appointmentId: foreign key
   - amount: decimal
   - currency: string (VND)
   - method: enum (VNPAY, MOMO)
   - status: enum (PENDING, SUCCESS, FAILED)
   - transactionCode: string

7. **MedicalRecord**
   - id: UUID
   - patientId: foreign key
   - doctorId: foreign key
   - appointmentId: foreign key
   - diagnosis: text
   - prescription: text
   - createdAt: timestamp

8. **Chat**
   - id: UUID
   - participantIds: array
   - messages: relationship
   - createdAt: timestamp

9. **Message**
   - id: UUID
   - chatId: foreign key
   - senderId: foreign key
   - content: text
   - timestamp: timestamp
   - isRead: boolean

10. **Schedule**
    - id: UUID
    - doctorId: foreign key
    - dayOfWeek: enum (MON-SUN)
    - startTime: time
    - endTime: time
    - slotDuration: integer (minutes)

11. **Service**
    - id: UUID
    - name: string
    - description: text
    - price: decimal
    - hospitalId: foreign key

12. **Review**
    - id: UUID
    - appointmentId: foreign key
    - rating: integer (1-5)
    - comment: text
    - createdAt: timestamp

13. **Department**
    - id: UUID
    - hospitalId: foreign key
    - name: string
    - description: text

14. **Notification**
    - id: UUID
    - userId: foreign key
    - type: enum (APPOINTMENT, PAYMENT, SYSTEM)
    - message: text
    - isRead: boolean
    - createdAt: timestamp

### 4.2 Quan hệ giữa các Entity

```
User (1) ──────┬────────── (Many) Appointment
               ├────────── (Many) Chat
               ├────────── (Many) Notification
               └────────── (Many) Review

Doctor (Many) ──────── (1) Hospital

Patient (Many) ──────── (Many) MedicalRecord ──────── (1) Doctor

Appointment (1) ──────┬────────── (Many) Payment
                      ├────────── (1) MedicalRecord
                      └────────── (1) Review

Chat (1) ──────────── (Many) Message

Schedule (Many) ──────── (1) Doctor

Service (Many) ──────── (1) Hospital

Department (Many) ──────── (1) Hospital
```

---

## 5. CÔNG NGHỆ VÀ STACK

### 5.1 Backend Technologies

| Thành phần | Công nghệ | Phiên bản |
|-----------|-----------|----------|
| Framework | NestJS | Latest |
| Runtime | Node.js | v18+ |
| Language | TypeScript | Latest |
| ORM | Prisma | v5+ |
| Database | PostgreSQL | v14+ |
| Database | MongoDB | v5+ |
| Cache | Redis | v7+ |
| Real-time | Socket.io | v4+ |
| Message Queue | Bull, Kafka | Latest |
| Authentication | JWT, Passport | Latest |
| Payment | VNPay, MoMo SDK | Official |
| Media | Cloudinary | API v1 |

### 5.2 Database Connections

**PostgreSQL:**
- Chứa dữ liệu chính (Users, Doctors, Appointments, etc.)
- Đảm bảo tính ACID
- Hỗ trợ constraints và relationships

**MongoDB:**
- Lưu logs và events
- NoSQL cho dữ liệu không có cấu trúc
- Hỗ trợ real-time data streams

**Redis:**
- Caching layer cho appointments và user sessions
- Message broker cho real-time features
- Session storage

---

## 6. TÍNH NĂNG CHÍNH

### 6.1 Quản lý Bệnh nhân
✓ Đăng ký tài khoản với xác minh email
✓ Quản lý hồ sơ sức khỏe
✓ Lịch sử khám bệnh
✓ Xem kết quả xét nghiệm
✓ Nhận hóa đơn và báo cáo y tế

### 6.2 Đặt lịch Khám
✓ Tìm kiếm bác sĩ theo chuyên khoa
✓ Xem lịch disponible của bác sĩ
✓ Đặt lịch một cách nhanh chóng
✓ Nhận xác nhận tự động qua email
✓ Thay đổi hoặc hủy lịch

### 6.3 Thanh toán Trực tuyến
✓ Tích hợp VNPay
✓ Tích hợp MoMo
✓ Hoàn tiền tự động
✓ Lịch sử giao dịch
✓ Biên lai thanh toán

### 6.4 Tư vấn Trực tuyến
✓ Chat real-time với bác sĩ
✓ Video call trực tiếp
✓ Chia sẻ tài liệu y tế
✓ Lưu lịch sử cuộc trò chuyện
✓ Thông báo tự động

### 6.5 Quản lý Bác sĩ
✓ Quản lý lịch khám
✓ Xem danh sách bệnh nhân
✓ Cập nhật tình trạng cuộc hẹn
✓ Ghi chép y tế điện tử
✓ Xem đánh giá từ bệnh nhân

### 6.6 Quản lý Bệnh viện
✓ Quản lý thông tin bệnh viện
✓ Quản lý phòng ban
✓ Quản lý nhân sự
✓ Báo cáo thống kê
✓ Quản lý các dịch vụ cung cấp

---

## 7. GIAO DIỆN API ENDPOINTS

### 7.1 Authentication APIs
```
POST   /api/auth/register           - Đăng ký tài khoản mới
POST   /api/auth/login              - Đăng nhập
POST   /api/auth/refresh            - Làm mới token
POST   /api/auth/logout             - Đăng xuất
POST   /api/auth/google             - OAuth Google
```

### 7.2 User APIs
```
GET    /api/users/profile           - Lấy hồ sơ người dùng
PUT    /api/users/profile           - Cập nhật hồ sơ
GET    /api/users/:id               - Lấy thông tin người dùng
DELETE /api/users/:id               - Xóa tài khoản
```

### 7.3 Doctor APIs
```
GET    /api/doctors                 - Danh sách bác sĩ
GET    /api/doctors/:id             - Chi tiết bác sĩ
GET    /api/doctors/:id/schedule    - Lịch khám
PUT    /api/doctors/:id/schedule    - Cập nhật lịch khám
GET    /api/doctors/:id/appointments - Danh sách cuộc hẹn
```

### 7.4 Appointment APIs
```
GET    /api/appointments            - Danh sách cuộc hẹn
POST   /api/appointments            - Đặt lịch mới
GET    /api/appointments/:id        - Chi tiết cuộc hẹn
PUT    /api/appointments/:id        - Cập nhật cuộc hẹn
DELETE /api/appointments/:id        - Hủy cuộc hẹn
```

### 7.5 Payment APIs
```
POST   /api/payments/vnpay          - Thanh toán VNPay
POST   /api/payments/momo           - Thanh toán MoMo
GET    /api/payments/history        - Lịch sử thanh toán
```

### 7.6 Chat APIs (WebSocket + REST)
```
WS     /socket.io/chat              - Chat real-time (WebSocket)
GET    /api/chat/messages/:chatId   - Lấy lịch sử tin nhắn
POST   /api/chat/send               - Gửi tin nhắn
```

### 7.7 Hospital APIs
```
GET    /api/hospitals               - Danh sách bệnh viện
GET    /api/hospitals/:id           - Chi tiết bệnh viện
GET    /api/hospitals/:id/doctors   - Danh sách bác sĩ
GET    /api/hospitals/:id/services  - Danh sách dịch vụ
```

---

## 8. HỆ THỐNG BẢO MẬT

### 8.1 Authentication & Authorization
- **JWT Tokens**: Được cấp khi login, có hạn sử dụng
- **Refresh Tokens**: Để gia hạn JWT
- **Role-Based Access Control (RBAC)**:
  - PATIENT: Quyền cơ bản
  - DOCTOR: Quản lý lịch khám
  - HOSPITAL_ADMIN: Quản lý bệnh viện
  - ADMIN: Quản lý hệ thống

### 8.2 Data Protection
- **Password Hashing**: Bcrypt với salt rounds = 10
- **Data Encryption**: Thông tin nhạy cảm được mã hóa
- **SSL/TLS**: Tất cả kết nối đều dùng HTTPS

### 8.3 Input Validation
- **DTO Validation**: Class Validator kiểm tra tất cả inputs
- **SQL Injection Prevention**: Prisma ORM tự động escape
- **XSS Prevention**: DOMPurify cho frontend

---

## 9. TRIỂN KHAI VÀ SCALING

### 9.1 Deployment Stack
- **Infrastructure**: Railway.app (Cloud Platform)
- **CI/CD**: GitHub Actions
- **Containerization**: Docker
- **Database Hosting**: Managed PostgreSQL & MongoDB

### 9.2 Scaling Strategies
1. **Horizontal Scaling**:
   - Load Balancer cho multiple instances
   - Redis cho session sharing

2. **Vertical Scaling**:
   - Database optimization
   - Query caching
   - Connection pooling

3. **Performance Optimization**:
   - CDN cho static files
   - Message queue cho background jobs
   - Database indexing

---

## 10. QUY TRÌNH VÀ WORKFLOWS

### 10.1 Luồng Đặt Lịch Khám

```
1. Bệnh nhân đăng nhập
   ↓
2. Tìm kiếm bác sĩ / bệnh viện
   ↓
3. Xem lịch khám disponible
   ↓
4. Chọn slot thời gian
   ↓
5. Điền thông tin cuộc hẹn
   ↓
6. Xác nhận thanh toán
   ↓
7. Thực hiện thanh toán (VNPay/MoMo)
   ↓
8. Nhận xác nhận qua email
   ↓
9. Lưu vào lịch sử bệnh nhân
```

### 10.2 Luồng Tư Vấn Trực tuyến

```
1. Bệnh nhân tạo yêu cầu chat
   ↓
2. Bác sĩ nhận thông báo
   ↓
3. Bác sĩ chấp nhận yêu cầu
   ↓
4. Kết nối chat real-time (WebSocket)
   ↓
5. Trao đổi tin nhắn & tài liệu
   ↓
6. Bác sĩ có thể khởi tạo video call
   ↓
7. Lưu lịch sử cuộc trò chuyện
```

### 10.3 Luồng Thanh Toán

```
1. Chọn phương thức thanh toán
   ↓
2. Xác nhận số tiền
   ↓
3. Chuyển hướng đến cổng thanh toán
   ↓
4. Nhập thông tin thanh toán
   ↓
5. Xác thực OTP/2FA
   ↓
6. Xử lý thanh toán
   ↓
7. Quay lại ứng dụng với kết quả
   ↓
8. Cập nhật trạng thái cuộc hẹn
```

---

## 11. CÔNG NGHỆ CỤ THỂ

### 11.1 Real-time Communication
- **Socket.io**: WebSocket server cho chat và video signaling
- **Redis Adapter**: Dùng cho multi-instance deployments
- **Message Broadcasting**: Các sự kiện real-time được broadcast

### 11.2 Background Jobs
- **Bull Queue**: Xử lý email, notifications, reports
- **Kafka**: Event streaming cho logging & analytics
- **Job Retry Logic**: Tự động thử lại nếu thất bại

### 11.3 Caching Strategy
- **Redis Cache**: 
  - Doctor availability (TTL: 1 hour)
  - User sessions (TTL: 24 hours)
  - Hospital info (TTL: 6 hours)
  - Service pricing (TTL: 12 hours)

---

## 12. MONITORING VÀ LOGGING

### 12.1 Logging
- **Application Logs**: Winston logger
- **Database Logs**: Prisma Query Logging
- **API Request Logs**: Request/Response logging middleware

### 12.2 Error Handling
- **Global Exception Filter**: Tất cả lỗi được handle centralized
- **Custom Error Codes**: Mã lỗi rõ ràng cho client
- **Error Notifications**: Critical errors gửi alert

### 12.3 Monitoring Metrics
- **API Response Time**: Tracking performance
- **Database Performance**: Query execution time
- **User Metrics**: Active users, session duration

---

## 13. HƯỚNG DẪN SỬ DỤNG TOOL GENERATE DIAGRAM

### 13.1 Chạy Tool
```bash
node generate-diagrams.js
```

### 13.2 Output Files
```
diagrams/
├── 01_Architecture.mmd      # System Architecture Diagram
├── 02_UseCases.mmd          # Use Case Diagram
├── 03_ClassDiagram.mmd      # Class Diagram
├── 04_ERD.mmd               # Entity Relationship Diagram
├── index.html               # Interactive HTML Viewer
└── README.md                # Usage Documentation
```

### 13.3 Export to Images
1. **Trên Browser**: Sử dụng diagrams/index.html → rightclick → Save as image
2. **CLI Tool**: Sử dụng mmdc (Mermaid CLI):
   ```bash
   npm install -g @mermaid-js/mermaid-cli
   mmdc -i diagrams/01_Architecture.mmd -o diagrams/01_Architecture.png
   ```

---

## 14. TÓMNÓM VỀ DỰ ÁN

| Khía cạnh | Chi tiết |
|-----------|---------|
| **Loại dự án** | Web Application (Healthcare Technology) |
| **Target Users** | Patients, Doctors, Hospitals, System Admins |
| **Tech Stack** | NestJS, TypeScript, Prisma, PostgreSQL, MongoDB, Redis |
| **Core Features** | Appointment booking, Online consultation, Payment, Real-time chat |
| **Scalability** | Designed for horizontal scaling, Cloud-ready |
| **Security** | JWT Auth, RBAC, Password hashing, Data encryption |
| **Deployment** | Railway.app, Docker, CI/CD ready |

---

## 15. DANH SÁCH TÀI LIỆU ĐÍNH KÈM

1. ✅ **System Architecture Diagram** - diagrams/01_Architecture.mmd
2. ✅ **Use Case Diagram** - diagrams/02_UseCases.mmd
3. ✅ **Class Diagram** - diagrams/03_ClassDiagram.mmd
4. ✅ **Entity Relationship Diagram** - diagrams/04_ERD.mmd
5. ✅ **Interactive HTML Viewer** - diagrams/index.html
6. ✅ **Code Documentation** - README.md in project root

---

**Ngày tạo báo cáo**: 2024  
**Phiên bản**: 1.0  
**Trạng thái**: Hoàn thành  

Mọi thắc mắc về hệ thống, vui lòng liên hệ với nhóm phát triển.
