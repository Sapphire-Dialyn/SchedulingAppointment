# Hospital Appointment Scheduling - Frontend UI

A modern, responsive Next.js application for hospital appointment scheduling with advanced features including real-time chat, video consultation, payment integration, and interactive maps.

## 🚀 Features

- 🏥 **Hospital & Doctor Discovery**: Advanced search with location-based filtering
- 🗺️ **Interactive Maps**: Goong Maps integration for hospital location services
- 📅 **Smart Booking System**: Multi-step appointment booking with real-time availability
- 💳 **Payment Integration**: VNPay and MoMo payment gateways
- 💬 **Real-time Chat**: Patient-doctor communication with WebSocket
- 🎥 **Video Consultation**: WebRTC-based telemedicine capabilities
- 📱 **Mobile-First Design**: Responsive UI with touch-friendly interactions
- 🔐 **Authentication**: JWT-based auth with Google OAuth integration
- 🌙 **Dark Mode**: Modern UI with light/dark theme support
- 📊 **Admin Dashboard**: Comprehensive management interface
- 🔔 **Real-time Notifications**: Push notifications for appointments and messages
- 📈 **Analytics**: User engagement and appointment tracking

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Backend API** running on port 3000

## 🛠️ Environment Setup

Create a `.env.local` file in the root directory with the following configuration:

```env
# Backend API Configuration
NEXT_PUBLIC_URL_SERVER=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:3000

# Goong Maps Configuration (Required for map features)
# Get your keys from https://docs.goong.io/
NEXT_PUBLIC_MAP_GOONG_KEY="dhaUsBs8zusC9czIQ1HwGQe5yFWuvrWEN4jAJCcy"
NEXT_PUBLIC_API_GOONG_KEY="X6rtuQJDkhO46mWvFUy9WUiOkZXINXPSVJ8ws20K"

# Development Configuration
NODE_ENV=development
NEXT_PUBLIC_FRONTEND_URL=http://localhost:4000
```

### 🗺️ Goong Maps Setup

1. Visit [Goong.io](https://docs.goong.io/) and create an account
2. Generate two API keys:
   - **Map Key** (`NEXT_PUBLIC_MAP_GOONG_KEY`): For displaying interactive maps
   - **API Key** (`NEXT_PUBLIC_API_GOONG_KEY`): For geocoding and place search services
3. Add these keys to your `.env.local` file

## 🚀 Installation & Running

```bash
# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Type checking
npm run type-check
```

The application will be available at: **http://localhost:4000**

## 🏗️ Project Structure

```
src/
├── app/                        # Next.js 15 App Router
│   ├── admin/                  # Admin dashboard pages
│   │   ├── appointments/       # Appointment management
│   │   ├── doctors/           # Doctor management
│   │   ├── hospitals/         # Hospital management
│   │   ├── users/             # User management
│   │   └── settings/          # System settings
│   ├── auth/                   # Authentication pages
│   │   ├── login/             # Login page
│   │   ├── register/          # Registration page
│   │   └── google-callback/   # Google OAuth callback
│   ├── booking/               # Appointment booking flow
│   │   ├── payment-step/      # Payment processing
│   │   └── page.tsx           # Main booking page
│   ├── consultation/          # Video consultation
│   ├── messages/              # Chat interface
│   ├── profile/               # User profile management
│   └── payment-success/       # Payment confirmation
├── components/
│   ├── ui/                    # Reusable UI components
│   │   ├── goong-map.tsx     # Interactive map components
│   │   ├── calendar.tsx      # Date picker
│   │   ├── button.tsx        # Button variants
│   │   └── [+40 components]   # Shadcn/ui components
│   ├── layout/               # Layout components
│   │   ├── header.tsx        # Navigation header
│   │   └── footer.tsx        # Footer
│   ├── booking/              # Booking flow components
│   │   ├── specialty-selection.tsx
│   │   ├── datetime-selection.tsx
│   │   ├── payment-step.tsx
│   │   └── booking-confirmation.tsx
│   ├── chat/                 # Real-time messaging
│   ├── admin/                # Admin interface components
│   └── payment/              # Payment integration
├── services/                 # RTK Query API services
│   ├── appointmentService.ts
│   ├── doctorService.ts
│   ├── hospitalService.ts
│   ├── userService.ts
│   ├── chatService.ts
│   └── paymentService.ts
├── lib/                      # Utilities and configuration
│   ├── store.ts             # Redux store configuration
│   ├── slices/              # Redux state slices
│   ├── utils.ts             # Utility functions
│   └── googleAuth.ts        # Google OAuth utilities
├── hooks/                    # Custom React hooks
│   ├── useAuth.ts           # Authentication hook
│   ├── useSocket.ts         # WebSocket hook
│   └── usePatientProfile.ts # Patient profile management
├── contexts/                 # React contexts
│   ├── SocketContext.tsx    # WebSocket context
│   ├── ChatContext.tsx      # Chat state management
│   └── NotificationContext.tsx
└── types/                    # TypeScript definitions
    ├── chat.ts
    ├── hospital.ts
    ├── patient-profile.ts
    └── [+5 more types]
```

## 🎨 Key Components & Features

### 🗺️ Interactive Maps
```typescript
// Goong Map with hospital markers
<GoongMap
  hospitals={hospitals}
  center={userLocation}
  onMarkerClick={handleHospitalSelect}
  zoom={14}
/>

// Address picker for forms
<GoongMapAddressPicker
  onAddressSelect={handleAddressSelect}
  defaultValue={currentAddress}
/>
```

### 📅 Booking Flow
- **Step 1**: Specialty Selection with search and filtering
- **Step 2**: Doctor selection with availability calendar
- **Step 3**: Date & time slot selection
- **Step 4**: Service and package selection
- **Step 5**: Payment processing (VNPay/MoMo)

### 💬 Real-time Chat
```typescript
// WebSocket integration
const { sendMessage, messages, isConnected } = useSocket()

// Send message
sendMessage({
  conversationId: 123,
  content: "Hello doctor!",
  type: "text"
})
```

### 💳 Payment Integration
```typescript
// VNPay payment
const initiateVNPayPayment = async (appointmentData) => {
  const paymentUrl = await createVNPayPayment({
    amount: appointmentData.totalPrice,
    appointmentId: appointmentData.id,
    returnUrl: `${window.location.origin}/payment-success`
  })
  
  window.location.href = paymentUrl
}
```

## 🌐 API Integration

The frontend communicates with the backend through RTK Query services:

### Key API Endpoints Used
```typescript
// Appointments
const { data: appointments } = useGetAppointmentsQuery()
const [createAppointment] = useCreateAppointmentMutation()

// Doctors
const { data: doctors } = useGetDoctorsQuery({ specialty: "cardiology" })

// Hospitals
const { data: hospitals } = useGetHospitalsQuery({ location: userLocation })

// Chat
const { data: conversations } = useGetConversationsQuery()
const [sendMessage] = useSendMessageMutation()

// Payments
const [createVNPayPayment] = useCreateVNPayPaymentMutation()
const [createMoMoPayment] = useCreateMoMoPaymentMutation()
```

## 🔐 Authentication Flow

### JWT Authentication
```typescript
// Login with email/password
const [login] = useLoginMutation()
await login({ email, password })

// Google OAuth
const handleGoogleLogin = () => {
  window.location.href = `${API_URL}/auth/google`
}

// Token management
const { user, isAuthenticated } = useAuth()
```

### Route Protection
```typescript
// Protected routes
if (!isAuthenticated) {
  redirect('/auth/login')
}

// Role-based access
if (user?.role !== 'ADMIN') {
  redirect('/unauthorized')
}
```

## 📱 Responsive Design

- **Mobile-First**: Optimized for mobile devices with touch interactions
- **Breakpoints**: Tailwind CSS responsive design system
- **Touch Gestures**: Swipe navigation and touch-friendly buttons
- **PWA Ready**: Service worker and manifest for app-like experience

## 🎨 UI/UX Features

### Design System
- **Components**: Shadcn/ui component library
- **Styling**: Tailwind CSS with custom design tokens
- **Icons**: Lucide React icon library
- **Typography**: Modern font stack with Vietnamese support
- **Animations**: Framer Motion for smooth transitions

### Accessibility
- **ARIA Labels**: Screen reader support
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG AA compliant colors
- **Focus Management**: Proper focus indicators

## 🧪 Testing & Quality

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage

# E2E tests with Playwright
npm run test:e2e

# Type checking
npm run type-check

# Linting
npm run lint
```

## 🚀 Deployment

### Production Build
```bash
# Build the application
npm run build

# Start production server
npm start
```

### Environment Variables for Production
Update the following for production:
```env
NEXT_PUBLIC_URL_SERVER=https://your-api-domain.com
NEXT_PUBLIC_SOCKET_URL=https://your-api-domain.com
NEXT_PUBLIC_FRONTEND_URL=https://your-frontend-domain.com
```

### Deployment Platforms
- **Vercel**: Optimized for Next.js applications
- **Railway**: Full-stack deployment with backend integration


## 🔧 Performance Optimizations

- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js Image component with lazy loading
- **Bundle Analysis**: Webpack bundle analyzer for optimization
- **Caching**: Redis-based caching for API responses
- **CDN**: Asset delivery through CDN networks

## 🤝 Contributing

1. **Fork** the repository
2. **Create** your feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Use ESLint and Prettier for code formatting
- Write tests for new components
- Follow component naming conventions
- Use semantic commit messages

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


## 🔗 Related Projects

- **Backend API**: [Hospital Appointment Backend]( https://bookingserver.devtri.xyz/api )
- **Mobile App**: Coming soon...
- **Admin Panel**: Integrated in `/admin` routes

## 🏆 Technology Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui, Lucide Icons
- **State Management**: Redux Toolkit, RTK Query
- **Authentication**: NextAuth.js, JWT tokens
- **Maps**: Goong Maps API for Vietnam
- **Real-time**: Socket.io client
- **Payment**: VNPay
- **Media**: Cloudinary for image management
- **Testing**: Jest, React Testing Library, Playwright
- **Development**: ESLint, Prettier, Husky

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies**

## 📸 Screenshots

### 🏠 Homepage
![Homepage](public/home.png)

### 🗺️ Hospital Map
![Hospital Map](public/hospital-map.png)

### 📅 Booking Flow
![Booking Flow](public/booking-flow.png)

### 💬 Chat Interface
![Chat Interface](public/chat.png)

### 🎨 Admin Dashboard
![Admin Dashboard](public/dashboard-admin.png)
