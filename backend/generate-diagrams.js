#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Hospital Appointment Scheduling System - Diagram Generator
 * Generates Mermaid diagrams for System Architecture, Use Cases, and Class Diagrams
 */

const diagrams = {
  // ============================
  // 1. KIẾN TRÚC HỆ THỐNG
  // ============================
  architecture: `graph TB
    subgraph "Client Layer"
        FE["🖥️ Frontend<br/>(React)"]
        Mobile["📱 Mobile App"]
    end

    subgraph "API Gateway & Auth"
        Gateway["API Gateway"]
        Auth["🔐 Auth Guard<br/>(JWT + OAuth)"]
    end

    subgraph "NestJS Backend Services"
        UserMod["👤 User Module"]
        AuthMod["🔑 Auth Module"]
        DoctorMod["👨‍⚕️ Doctor Module"]
        HospitalMod["🏥 Hospital Module"]
        AppointMod["📅 Appointment Module"]
        PaymentMod["💳 Payment Module"]
        ChatMod["💬 Chat Module"]
        VideoMod["🎥 Video Module"]
        PatientMod["📋 Patient Profile"]
        ServicesMod["🛠️ Services Module"]
        EmailMod["📧 Email Service"]
        CloudMod["☁️ Cloudinary"]
    end

    subgraph "Database Layer"
        PostgreSQL["🗄️ PostgreSQL<br/>(Relational)"]
        MongoDB["🗂️ MongoDB<br/>(Document)"]
        Redis["⚡ Redis<br/>(Cache/Session)"]
    end

    subgraph "External Services"
        VNPay["🏦 VNPay<br/>(Payment)"]
        MoMo["📱 MoMo<br/>(Payment)"]
        Gmail["📧 Gmail<br/>(SMTP)"]
        Cloudinary["☁️ Cloudinary<br/>(Media)"]
        GoogleOAuth["🔵 Google OAuth"]
    end

    subgraph "Real-time Services"
        WebSocket["🔌 WebSocket<br/>(Socket.io)"]
        Kafka["📨 Kafka<br/>(Events)"]
        RabbitMQ["🐰 Bull Queue<br/>(Jobs)"]
    end

    FE --> Gateway
    Mobile --> Gateway
    Gateway --> Auth
    Auth --> UserMod
    Auth --> DoctorMod
    Auth --> HospitalMod
    Auth --> AppointMod
    Auth --> ChatMod
    
    UserMod --> PostgreSQL
    AuthMod --> PostgreSQL
    DoctorMod --> PostgreSQL
    HospitalMod --> PostgreSQL
    AppointMod --> PostgreSQL
    PatientMod --> PostgreSQL
    ServicesMod --> PostgreSQL
    
    ChatMod --> MongoDB
    ChatMod --> Redis
    VideoMod --> WebSocket
    ChatMod --> WebSocket
    
    PaymentMod --> VNPay
    PaymentMod --> MoMo
    EmailMod --> Gmail
    CloudMod --> Cloudinary
    AuthMod --> GoogleOAuth
    
    AppointMod --> RabbitMQ
    EmailMod --> RabbitMQ
    
    UserMod --> Redis
    AuthMod --> Redis
    
    style FE fill:#61dafb,color:#000
    style Mobile fill:#61dafb,color:#000
    style PostgreSQL fill:#336791,color:#fff
    style MongoDB fill:#13aa52,color:#fff
    style Redis fill:#dc382d,color:#fff`,

  // ============================
  // 2. LƯỢC ĐỒ USE CASE
  // ============================
  usecases: `actor Patient as "👤 Bệnh nhân"
actor Doctor as "👨‍⚕️ Bác sĩ"
actor Admin as "🔐 Admin"
actor Hospital as "🏥 Bệnh viện"

rectangle "Hospital Appointment System" {
    usecase UC1 as "Đăng ký / Đăng nhập"
    usecase UC2 as "Xem danh sách bác sĩ"
    usecase UC3 as "Xem danh sách bệnh viện"
    usecase UC4 as "Đặt lịch tái khám"
    usecase UC5 as "Đặt lịch khám"
    usecase UC6 as "Thanh toán"
    usecase UC7 as "Xác nhận lịch khám"
    usecase UC8 as "Chat thời gian thực"
    usecase UC9 as "Tư vấn video"
    usecase UC10 as "Đánh giá / Phản hồi"
    usecase UC11 as "Xem lịch công tác"
    usecase UC12 as "Cập nhật hồ sơ bệnh nhân"
    usecase UC13 as "Quản lý bệnh viện"
    usecase UC14 as "Quản lý bác sĩ"
    usecase UC15 as "Quản lý lịch khám"
    usecase UC16 as "Nhận thông báo"
    usecase UC17 as "Xem lịch sử thanh toán"
}

Patient --> UC1
Patient --> UC2
Patient --> UC3
Patient --> UC5
Patient --> UC6
Patient --> UC8
Patient --> UC9
Patient --> UC10
Patient --> UC12
Patient --> UC16
Patient --> UC17
Patient --> UC4

Doctor --> UC1
Doctor --> UC7
Doctor --> UC8
Doctor --> UC9
Doctor --> UC11
Doctor --> UC16

Hospital --> UC13
Hospital --> UC14
Hospital --> UC15

Admin --> UC13
Admin --> UC14
Admin --> UC15

UC6 .> UC5: includes
UC9 .> UC5: includes
UC8 .> UC5: extends
UC17 .> UC6: includes`,

  // ============================
  // 3. LƯỢC ĐỒ LỚP - CLASS DIAGRAM
  // ============================
  classdiagram: `class User {
    -userId: int
    -fullName: string
    -email: string
    -phone: string
    -password: string
    -role: RoleEnum
    -avatar: string
    -createdAt: DateTime
    +login()
    +logout()
    +updateProfile()
}

class Doctor {
    -doctorId: int
    -specialtyId: int
    -hospitalId: int
    -rating: float
    -yearsOfExperience: string
    -slotCapacity: int
    +getAvailableSlots()
    +updateSchedule()
    +getAppointments()
}

class Patient {
    -profileId: int
    -userId: int
    -allergies: string
    -chronicDiseases: string
    -medicationHistory: string
    +getMedicalHistory()
    +updateMedicalInfo()
}

class Hospital {
    -hospitalId: int
    -name: string
    -address: string
    -phone: string
    -rating: float
    +getDoctors()
    +getServices()
}

class Appointment {
    -appointmentId: int
    -doctorId: int
    -userId: int
    -serviceId: int
    -scheduledTime: DateTime
    -status: AppointmentStatus
    +book()
    +cancel()
    +reschedule()
    +complete()
}

class Specialty {
    -specialtyId: int
    -name: string
    -description: string
    +getDoctors()
}

class Service {
    -serviceId: int
    -name: string
    -price: int
    -duration: string
    -description: string[]
    +getPrice()
}

class Payment {
    -paymentId: int
    -appointmentId: int
    -price: float
    -paymentMethod: PaymentMethodEnum
    -paymentStatus: PaymentStatusEnum
    +process()
    +getStatus()
}

class Feedback {
    -feedbackId: int
    -appointmentId: int
    -rating: int
    -comment: string
    +submit()
    +update()
}

class DoctorSchedule {
    -scheduleId: int
    -doctorId: int
    -dayOfWeek: int
    -startTime: string
    -endTime: string
    +isAvailable()
}

class Notification {
    -notificationId: int
    -userId: int
    -type: NotificationType
    -title: string
    -content: string
    -sent: boolean
    +send()
    +markAsRead()
}

class FollowUp {
    -followUpId: int
    -appointmentId: int
    -nextDate: DateTime
    -reason: string
    +schedule()
}

class Chat {
    -chatId: int
    -senderId: int
    -receiverId: int
    -message: string
    -timestamp: DateTime
    +sendMessage()
    +getConversation()
}

class Video {
    -videoId: int
    -appointmentId: int
    -initiatorId: int
    -receiverId: int
    -status: string
    +initiate()
    +accept()
    +end()
}

User <|-- Doctor
User <|-- Patient
Doctor "*" -- "1" Hospital
Doctor "*" -- "1" Specialty
Doctor "1" -- "*" DoctorSchedule
Doctor "1" -- "*" Appointment
User "1" -- "*" Appointment
User "1" -- "*" Notification
Appointment "*" -- "1" Service
Appointment "1" -- "0..1" Feedback
Appointment "1" -- "*" FollowUp
Appointment "*" -- "1" Payment
Patient "1" -- "1" User
DoctorSchedule "1" -- "1" Doctor
User "1" -- "*" Chat
Appointment "1" -- "0..1" Video`,

  // ============================
  // 4. ERD DIAGRAM
  // ============================
  erd: `erDiagram
    USER ||--o{ DOCTOR : has
    USER ||--o{ APPOINTMENT : books
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ CHAT : participates
    USER ||--o{ TOKEN : owns
    USER ||--|| PATIENT_PROFILE : has
    DOCTOR ||--o{ APPOINTMENT : provides
    DOCTOR ||--o{ DOCTOR_SCHEDULE : has
    DOCTOR ||--o{ CERTIFICATION : has
    DOCTOR ||--o{ ACHIEVEMENT : earns
    DOCTOR }o--|| HOSPITAL : works_at
    DOCTOR }o--|| SPECIALTY : specializes_in
    APPOINTMENT ||--o{ PAYMENT : requires
    APPOINTMENT ||--o{ FEEDBACK : receives
    APPOINTMENT ||--o{ FOLLOW_UP : generates
    APPOINTMENT ||--o{ NOTIFICATION : triggers
    APPOINTMENT ||--|| SERVICE : uses
    HOSPITAL ||--o{ DOCTOR : employs
    HOSPITAL ||--o{ ACHIEVEMENT : earns
    
    USER : int userId PK
    USER : string fullName
    USER : string email UK
    USER : string phone
    USER : string password
    USER : enum role
    USER : datetime createdAt
    
    DOCTOR : int doctorId PK
    DOCTOR : int userId FK
    DOCTOR : int specialtyId FK
    DOCTOR : int hospitalId FK
    DOCTOR : float rating
    DOCTOR : string bio
    DOCTOR : int slotCapacity
    
    PATIENT_PROFILE : int profileId PK
    PATIENT_PROFILE : int userId FK
    PATIENT_PROFILE : string allergies
    PATIENT_PROFILE : string chronicDiseases
    
    APPOINTMENT : int appointmentId PK
    APPOINTMENT : int doctorId FK
    APPOINTMENT : int userId FK
    APPOINTMENT : int serviceId FK
    APPOINTMENT : datetime scheduledTime
    APPOINTMENT : enum status
    
    HOSPITAL : int hospitalId PK
    HOSPITAL : string name
    HOSPITAL : string address
    HOSPITAL : float rating
    
    SPECIALTY : int specialtyId PK
    SPECIALTY : string name
    SPECIALTY : string description
    
    SERVICE : int serviceId PK
    SERVICE : string name
    SERVICE : int price
    SERVICE : string duration
    
    PAYMENT : int paymentId PK
    PAYMENT : int appointmentId FK
    PAYMENT : float price
    PAYMENT : enum method
    PAYMENT : enum status
    
    FEEDBACK : int feedbackId PK
    FEEDBACK : int appointmentId FK
    FEEDBACK : int rating
    FEEDBACK : string comment
    
    FOLLOW_UP : int followUpId PK
    FOLLOW_UP : int appointmentId FK
    FOLLOW_UP : datetime nextDate
    FOLLOW_UP : string reason
    
    NOTIFICATION : int notificationId PK
    NOTIFICATION : int userId FK
    NOTIFICATION : enum type
    NOTIFICATION : string title
    NOTIFICATION : boolean sent
    
    DOCTOR_SCHEDULE : int scheduleId PK
    DOCTOR_SCHEDULE : int doctorId FK
    DOCTOR_SCHEDULE : int dayOfWeek
    DOCTOR_SCHEDULE : string startTime
    DOCTOR_SCHEDULE : string endTime
    
    TOKEN : int tokenId PK
    TOKEN : int userId FK
    TOKEN : string accessToken
    TOKEN : string refreshToken
    
    CERTIFICATION : int certificationId PK
    CERTIFICATION : int doctorId FK
    CERTIFICATION : string fileUrl
    
    ACHIEVEMENT : int achievementId PK
    ACHIEVEMENT : string title
    ACHIEVEMENT : int doctorId FK
    ACHIEVEMENT : int hospitalId FK
    
    CHAT : int chatId PK
    CHAT : int senderId FK
    CHAT : int receiverId FK
    CHAT : string message
    CHAT : datetime timestamp`
};

/**
 * Tạo các file diagram
 */
function generateDiagrams() {
  const outputDir = path.join(__dirname, 'diagrams');

  // Tạo thư mục nếu chưa tồn tại
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Tạo các file diagram
  const diagramFiles = [
    { name: '01_Architecture', content: diagrams.architecture, desc: '🏗️ Kiến trúc Hệ thống' },
    { name: '02_UseCases', content: diagrams.usecases, desc: '🎭 Lược đồ Use Case' },
    { name: '03_ClassDiagram', content: diagrams.classdiagram, desc: '📊 Lược đồ Lớp' },
    { name: '04_ERD', content: diagrams.erd, desc: '🗄️ Entity Relationship Diagram' }
  ];

  diagramFiles.forEach((file) => {
    const filePath = path.join(outputDir, `${file.name}.mmd`);
    fs.writeFileSync(filePath, file.content);
    console.log(`✅ Generated: ${file.name}.mmd - ${file.desc}`);
  });

  // Tạo file HTML viewer
  const htmlContent = `<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hospital Appointment System - Diagrams</title>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #333;
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
        }
        
        h1 {
            text-align: center;
            color: white;
            margin-bottom: 40px;
            font-size: 2.5em;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        
        .diagrams-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 30px;
            margin-bottom: 40px;
        }
        
        .diagram-card {
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            overflow: hidden;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .diagram-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 40px rgba(0,0,0,0.3);
        }
        
        .diagram-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px;
            font-size: 1.3em;
            font-weight: bold;
        }
        
        .diagram-content {
            padding: 30px;
            overflow-x: auto;
            background: #f9f9f9;
        }
        
        .mermaid {
            display: flex;
            justify-content: center;
            background: white;
            padding: 20px;
            border-radius: 8px;
        }
        
        .info-box {
            background: #e8f4f8;
            border-left: 4px solid #667eea;
            padding: 20px;
            border-radius: 4px;
            margin-bottom: 20px;
            color: #333;
        }
        
        .info-box h3 {
            color: #667eea;
            margin-bottom: 10px;
        }
        
        footer {
            text-align: center;
            color: white;
            margin-top: 40px;
            padding: 20px;
            border-top: 1px solid rgba(255,255,255,0.2);
        }
        
        .legend {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }
        
        .legend-item {
            background: white;
            padding: 15px;
            border-radius: 6px;
            border-left: 3px solid #667eea;
        }
        
        .legend-item strong {
            color: #667eea;
        }
        
        @media (max-width: 768px) {
            h1 {
                font-size: 1.8em;
            }
            
            .diagram-content {
                padding: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🏥 Hospital Appointment Scheduling System</h1>
        <h2 style="text-align: center; color: rgba(255,255,255,0.9); margin-bottom: 30px;">System Architecture & Design Documentation</h2>
        
        <div class="diagrams-grid">
            <!-- Architecture Diagram -->
            <div class="diagram-card">
                <div class="diagram-header">🏗️ 1. Kiến trúc Hệ thống (System Architecture)</div>
                <div class="diagram-content">
                    <div class="info-box">
                        <h3>Mô Tả:</h3>
                        <p>Thiết kế kiến trúc hệ thống với các lớp: Client, API Gateway, Backend Services, Database, External Services, và Real-time Services.</p>
                        <div class="legend">
                            <div class="legend-item"><strong>Frontend:</strong> React + Mobile App</div>
                            <div class="legend-item"><strong>Backend:</strong> NestJS Modules</div>
                            <div class="legend-item"><strong>Databases:</strong> PostgreSQL, MongoDB, Redis</div>
                            <div class="legend-item"><strong>External:</strong> VNPay, MoMo, Gmail, Cloudinary, Google OAuth</div>
                        </div>
                    </div>
                    <div class="mermaid">
${diagrams.architecture}
                    </div>
                </div>
            </div>
            
            <!-- Use Cases Diagram -->
            <div class="diagram-card">
                <div class="diagram-header">🎭 2. Lược đồ Use Case (Use Case Diagram)</div>
                <div class="diagram-content">
                    <div class="info-box">
                        <h3>Mô Tả:</h3>
                        <p>Các actors: Bệnh nhân, Bác sĩ, Admin, Bệnh viện và các use cases chính của hệ thống.</p>
                        <div class="legend">
                            <div class="legend-item"><strong>👤 Bệnh nhân:</strong> Đặt lịch, thanh toán, chat, tư vấn video</div>
                            <div class="legend-item"><strong>👨‍⚕️ Bác sĩ:</strong> Xác nhận lịch, chat, tư vấn</div>
                            <div class="legend-item"><strong>🔐 Admin:</strong> Quản lý hệ thống</div>
                            <div class="legend-item"><strong>🏥 Bệnh viện:</strong> Quản lý bác sĩ & lịch</div>
                        </div>
                    </div>
                    <div class="mermaid">
${diagrams.usecases}
                    </div>
                </div>
            </div>
            
            <!-- Class Diagram -->
            <div class="diagram-card">
                <div class="diagram-header">📊 3. Lược đồ Lớp (Class Diagram)</div>
                <div class="diagram-content">
                    <div class="info-box">
                        <h3>Mô Tả:</h3>
                        <p>Các lớp chính và mối quan hệ giữa chúng: User, Doctor, Patient, Appointment, Hospital, etc.</p>
                        <div class="legend">
                            <div class="legend-item"><strong>User:</strong> Người dùng hệ thống</div>
                            <div class="legend-item"><strong>Doctor:</strong> Thông tin bác sĩ</div>
                            <div class="legend-item"><strong>Appointment:</strong> Cuộc hẹn khám</div>
                            <div class="legend-item"><strong>Payment:</strong> Thanh toán</div>
                        </div>
                    </div>
                    <div class="mermaid">
${diagrams.classdiagram}
                    </div>
                </div>
            </div>
            
            <!-- ERD Diagram -->
            <div class="diagram-card">
                <div class="diagram-header">🗄️ 4. Sơ đồ Quan hệ Thực thể (Entity Relationship Diagram)</div>
                <div class="diagram-content">
                    <div class="info-box">
                        <h3>Mô Tả:</h3>
                        <p>Mối quan hệ giữa các bảng trong cơ sở dữ liệu PostgreSQL.</p>
                    </div>
                    <div class="mermaid">
${diagrams.erd}
                    </div>
                </div>
            </div>
        </div>
        
        <footer>
            <p>📋 Generated by Diagram Generator Tool</p>
            <p>🏥 Hospital Appointment Scheduling System</p>
            <p>✨ Created with Mermaid.js</p>
        </footer>
    </div>
    
    <script>
        mermaid.initialize({ startOnLoad: true, theme: 'default' });
        mermaid.contentLoaded();
    </script>
</body>
</html>`;

  const htmlPath = path.join(outputDir, 'index.html');
  fs.writeFileSync(htmlPath, htmlContent);
  console.log(`✅ Generated: index.html - HTML Viewer`);

  // Tạo file README
  const readmeContent = `# 🏥 Hospital Appointment Scheduling System - Diagrams

## 📊 Các Lược Đồ Được Tạo

### 1️⃣ Kiến trúc Hệ thống (System Architecture)
**File:** \`01_Architecture.mmd\`

Mô tả kiến trúc toàn bộ hệ thống với các lớp:
- **Client Layer:** Frontend (React) + Mobile App
- **API Gateway & Auth:** JWT + OAuth
- **Backend Services:** NestJS modules
- **Database Layer:** PostgreSQL, MongoDB, Redis
- **External Services:** VNPay, MoMo, Gmail, Cloudinary
- **Real-time Services:** WebSocket, Kafka, Bull Queue

### 2️⃣ Lược đồ Use Case (Use Case Diagram)
**File:** \`02_UseCases.mmd\`

Các actors và use cases chính:
- **👤 Bệnh nhân:** Đăng ký, đặt lịch, thanh toán, chat, tư vấn video, đánh giá
- **👨‍⚕️ Bác sĩ:** Xác nhận lịch, chat, tư vấn
- **🔐 Admin:** Quản lý hệ thống
- **🏥 Bệnh viện:** Quản lý bác sĩ và lịch

### 3️⃣ Lược đồ Lớp (Class Diagram)
**File:** \`03_ClassDiagram.mmd\`

Các lớp chính:
- User, Doctor, Patient, Hospital
- Appointment, Service, Payment, Feedback
- DoctorSchedule, Notification, FollowUp
- Chat, Video

### 4️⃣ Sơ đồ Quan hệ Thực thể (ERD)
**File:** \`04_ERD.mmd\`

Mối quan hệ giữa các bảng trong cơ sở dữ liệu PostgreSQL.

## 🚀 Cách Sử Dụng

### Xem Online
Mở file \`index.html\` trong trình duyệt để xem tất cả diagrams.

### Chỉnh sửa Diagrams
1. Mở file \`.mmd\` trong text editor
2. Chỉnh sửa Mermaid syntax
3. Mở \`index.html\` để preview

### Export thành Hình ảnh
Sử dụng các công cụ sau:

**Cách 1: Mermaid Live Editor**
- Truy cập: https://mermaid.live
- Copy nội dung file .mmd
- Export thành PNG/SVG/PDF

**Cách 2: VS Code Extension**
- Cài: "Markdown Preview Mermaid Support"
- Preview file .mmd trực tiếp
- Right-click → Export as Image

**Cách 3: CLI Tool**
\`\`\`bash
npm install -g @mermaid-js/mermaid-cli
mmdc -i 01_Architecture.mmd -o 01_Architecture.png
\`\`\`

## 📁 Cấu Trúc Thư Mục

\`\`\`
diagrams/
├── index.html                 # Viewer HTML
├── 01_Architecture.mmd        # Kiến trúc hệ thống
├── 02_UseCases.mmd            # Lược đồ use case
├── 03_ClassDiagram.mmd        # Lược đồ lớp
└── 04_ERD.mmd                 # Sơ đồ quan hệ thực thể
\`\`\`

## 🔄 Tạo Lại Diagrams

Chạy lệnh sau để tạo lại tất cả diagrams:

\`\`\`bash
node generate-diagrams.js
\`\`\`

## 📝 Mermaid Syntax

- **Flowchart:** \`graph TB\`, \`graph LR\`
- **Use Case:** \`actor\`, \`usecase\`, \`rectangle\`
- **Class Diagram:** \`class\`, \`--\`, \`||\`
- **ERD:** \`erDiagram\`, relationships

## 🎨 Công Cụ Liên Quan

- [Mermaid.js](https://mermaid.js.org) - Diagram as Code
- [Mermaid Live Editor](https://mermaid.live)
- [Draw.io](https://draw.io) - Alternative
- [Lucidchart](https://lucidchart.com) - Professional

---
Generated by Diagram Generator Tool ✨
`;

  const readmePath = path.join(outputDir, 'README.md');
  fs.writeFileSync(readmePath, readmeContent);
  console.log(`✅ Generated: README.md`);

  console.log('\n✨ Tất cả diagrams đã được tạo thành công!');
  console.log(`📁 Location: ${outputDir}`);
  console.log(`🌐 Open: ${path.join(outputDir, 'index.html')} in your browser`);
}

// Run generator
try {
  generateDiagrams();
} catch (error) {
  console.error('❌ Error generating diagrams:', error.message);
  process.exit(1);
}
