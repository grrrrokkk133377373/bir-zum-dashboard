# Tizimga kirish

Beautiful login system with phone number and OTP verification.

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or pnpm

### Installation
```bash
npm install
# or
pnpm install
```

### Environment Configuration

Create a `.env.local` file in the root directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8080

# Development settings
NODE_ENV=development
```

### Running the Application

```bash
npm run dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
sulton-market/
├── app/                    # Next.js app directory
│   ├── login/             # Login page with OTP
│   ├── dashboard/         # Dashboard pages
│   └── layout.tsx         # Root layout
├── components/            # Reusable UI components
├── lib/                   # Utility functions
│   ├── config.ts         # API configuration
│   └── utils.ts          # Helper functions
└── public/               # Static assets
```

## 🔧 API Configuration

The API configuration is centralized in `lib/config.ts`:

- **Base URL**: Configurable via `NEXT_PUBLIC_API_URL` environment variable
- **Endpoints**: All API endpoints are defined in one place
- **Headers**: Default headers and authentication helpers
- **Timeout**: Request timeout settings

### Available Endpoints

- `POST /api/buyer/auth/login` - Send OTP to phone number
- `POST /api/buyer/auth/verify` - Verify OTP code
- `POST /api/buyer/auth/refresh` - Refresh access token
- `POST /api/buyer/auth/logout` - Logout user

## 🎨 Features

- **Two-step authentication** (Phone + OTP)
- **Beautiful animations** with Framer Motion
- **Responsive design** for all devices
- **Toast notifications** for user feedback
- **Automatic phone formatting** (+998 xx-xxx-xx-xx)
- **Token management** with localStorage

## 🛠️ Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Radix UI** - Accessible components
- **Sonner** - Toast notifications 