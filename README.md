<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React 19"/>
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Framer%20Motion-12-FF0055?style=for-the-badge&logo=framer" alt="Framer Motion"/>
  <img src="https://img.shields.io/badge/Axios-HTTP-5A29E4?style=for-the-badge&logo=axios" alt="Axios"/>
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel" alt="Vercel"/>
</p>

<h1 align="center">🚗 RideX — Frontend</h1>

<p align="center">
  <b>A modern, animated ride-hailing web app built with React 19, Tailwind CSS, and Framer Motion. Deployed on Vercel.</b>
</p>

---

## 📖 Overview

RideX Frontend is the user-facing web application for the RideX ride-hailing platform. It provides a polished, mobile-responsive experience for both **customers** (booking rides) and **drivers** (registering & managing trips). The UI features a flowing dots background, glassmorphism cards, smooth page transitions, and a multi-step booking flow — all powered by React 19 and Framer Motion.

---

## ✨ Features

| Category | Feature |
|---|---|
| **🏠 Landing Page** | Hero section with animated floating cards, CTA for customer & driver flows |
| **🔐 Auth Flow** | Login with mobile & password, customer/driver registration with validation |
| **📍 Ride Booking** | Multi-step flow: Login → Search (source/destination) → Vehicle Selection → Tracking → Success |
| **🚘 Vehicle Selection** | Grid of available vehicles with fare, distance, and ETA details |
| **📡 Real-time Tracking** | Live booking status polling — waiting for driver, OTP verification, on-trip |
| **💳 UPI Payments** | QR code generation for seamless UPI payments |
| **📜 Booking History** | Full ride history with status badges and fare details |
| **👤 Customer Profile** | View & edit profile (name, email, address) |
| **🚗 Driver Registration** | Complete driver + vehicle registration form |
| **🎨 Premium UI** | Flowing dots background, glassmorphism, micro-animations, responsive design |
| **🔔 Alert Modals** | Context-aware modals for errors, success, and confirmations |

---

## 🏗️ Project Structure

```
ridex-frontend/
├── public/
│   └── index.html
│
├── src/
│   ├── App.js                    # Root — state-based routing (landing/customer/driver)
│   ├── App.css                   # App-level styles
│   ├── index.js                  # React entry point
│   ├── index.css                 # Global styles — dots background, animations, glassmorphism
│   │
│   ├── LandingPage.js            # Hero section with floating cards & CTAs
│   ├── RideBooking.js            # Multi-step customer booking flow
│   ├── DriverRegistration.js     # Driver + vehicle registration form
│   │
│   ├── components/
│   │   ├── LoginStep.js          # Login form (mobile + password)
│   │   ├── RegistrationStep.js   # Customer registration form
│   │   ├── SearchStep.js         # Source/destination search with geolocation
│   │   ├── VehicleGrid.js        # Available vehicles display grid
│   │   ├── TrackingStep.js       # Real-time ride tracking with status updates
│   │   ├── SuccessStep.js        # Ride completion with receipt
│   │   ├── BookingHistoryStep.js # Past rides list with details
│   │   ├── CustomerProfile.js    # Profile view & edit
│   │   ├── PaymentDropdown.js    # UPI QR payment modal
│   │   ├── AlertModal.js         # Reusable alert/confirmation modal
│   │   └── ReceiptRow.js         # Receipt line item component
│   │
│   └── services/
│       └── api.js                # Axios API layer — all backend calls + JWT interceptor
│
├── .env.development              # Local API URL (http://localhost:8080)
├── .env.production               # Production API URL (Render)
├── tailwind.config.js            # Tailwind CSS configuration
├── postcss.config.js             # PostCSS config
└── package.json                  # Dependencies & scripts
```

---

## 🧭 Application Flow

```mermaid
graph TD
    A[Landing Page] -->|Book a Ride| B[Customer Flow]
    A -->|Join as Driver| C[Driver Registration]

    B --> D{Logged In?}
    D -->|No| E[Login / Register]
    D -->|Yes| F[Search Step]

    E --> F
    F -->|Enter Source & Destination| G[Vehicle Grid]
    G -->|Select Vehicle| H[Booking Created]
    H --> I[Tracking Step]

    I -->|Driver Accepts| J[OTP Verification]
    J --> K[On Trip]
    K --> L[Ride Completed]
    L --> M[Payment / Receipt]
    M --> N[Success Step]

    I -->|Driver Rejects| O[Reassign / Cancel]

    C --> P[Driver + Vehicle Form]
    P --> Q[Registration Complete]
```

---

## 🔌 API Integration

All API calls are centralized in `src/services/api.js` using **Axios** with a JWT interceptor. Auth endpoints (`/auth/*`) skip the token to allow login/register without authentication.

| Function | Endpoint | Description |
|----------|----------|-------------|
| `loginUser` | `POST /auth/login` | Login → receive JWT |
| `registerCustomer` | `POST /auth/register/customer` | Create customer account |
| `registerDriver` | `POST /auth/register/driver` | Create driver + vehicle |
| `checkCustomerStatus` | `GET /bookings/customer/status` | Poll active booking status |
| `getAvailableVehicles` | `GET /driver/available-vehicles` | Fetch route vehicles & fares |
| `bookRide` | `POST /bookings/book` | Create a new booking |
| `respondToBooking` | `POST /bookings/respond` | Driver accept/reject |
| `verifyOtp` | `POST /bookings/verify-otp` | Verify ride start OTP |
| `completeRide` | `POST /bookings/completebooking` | Mark ride complete |
| `cancelBooking` | `POST /bookings/cancel` | Cancel active booking |
| `generateUpiQr` | `GET /bookings/payment/upi` | Get UPI QR for payment |
| `getCustomerBookingHistory` | `GET /bookings/history/customer` | Fetch ride history |
| `getCityFromCoordinates` | `GET /api/location/reverse` | Reverse geocode location |
| `getCustomerProfile` | `GET /customer/profile` | Get profile details |
| `updateCustomerProfile` | `PUT /customer/update` | Update profile |
| `checkDriverStatus` | `GET /bookings/driver/status` | Poll driver booking status |
| `toggleDriverAvailability` | `PUT /driver/status` | Set online/offline |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** and **npm**
- RideX backend running (see [RideX Backend](https://github.com/JeevanBiradar/RideX))

### 1. Clone the Repository

```bash
git clone https://github.com/JeevanBiradar/RideX-Frontend.git
cd RideX-Frontend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

The app uses environment-specific API URLs:

| File | URL | Used When |
|------|-----|-----------|
| `.env.development` | `http://localhost:8080` | `npm start` |
| `.env.production` | `https://ridexwebservice.onrender.com` | `npm run build` |

To change the API URL, edit the appropriate `.env.*` file:

```env
REACT_APP_API_URL=http://localhost:8080
```

### 4. Start Development Server

```bash
npm start
```

The app will open at **`http://localhost:3000`**

### 5. Build for Production

```bash
npm run build
```

The optimized build will be output to the `build/` directory.

---

## 🎨 Design System

### Styling Stack

- **Tailwind CSS 3.4** — Utility-first styling
- **Custom CSS** (`index.css`) — Flowing dots background, glassmorphism cards, gradients
- **Framer Motion** — Page transitions, card animations, micro-interactions
- **Lucide React** — Consistent icon library (Car, MapPin, ArrowRight, etc.)

### Key Visual Elements

| Element | Implementation |
|---------|----------------|
| **Flowing Dots Background** | 3-layer animated dot grid with theme-based colors |
| **Glassmorphism Cards** | `backdrop-blur`, semi-transparent backgrounds, subtle borders |
| **Gradient Text** | Custom `text-gradient-customer` and driver variants |
| **Floating Cards** | CSS `@keyframes` float animation with staggered delays |
| **Theme Switching** | Dynamic dot colors: green (customer), orange (driver), neutral (landing) |

---

## ☁️ Deployment

The frontend is deployed on **[Vercel](https://vercel.com)**:

- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Framework**: Create React App

**Live URL**: `https://ride-x-frontend-htc5.vercel.app`

---

## 🤝 Related Repositories

| Project | Link |
|---------|------|
| **RideX Backend** | [github.com/JeevanBiradar/RideX](https://github.com/JeevanBiradar/RideX) |

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ by <b>Jeevan Biradar</b>
</p>
