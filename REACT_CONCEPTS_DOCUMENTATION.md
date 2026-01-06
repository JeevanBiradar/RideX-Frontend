# RideX Frontend - React Concepts Documentation

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Core React Concepts](#2-core-react-concepts)
3. [Advanced React Patterns](#3-advanced-react-patterns)
4. [State Management](#4-state-management)
5. [Component Architecture](#5-component-architecture)
6. [Styling & CSS](#6-styling--css)
7. [API Integration](#7-api-integration)
8. [Third-Party Libraries](#8-third-party-libraries)
9. [Best Practices Implemented](#9-best-practices-implemented)
10. [Code Examples with Explanations](#10-code-examples-with-explanations)

---

## 1. Project Overview

### What is RideX?
RideX is a **full-stack ride-booking application** similar to Uber/Ola. The frontend is built using **React 19** with a modern tech stack including Framer Motion for animations, Axios for API calls, and TailwindCSS for styling.

### Tech Stack
| Technology | Purpose |
|------------|---------|
| React 19 | Frontend Framework |
| Axios | HTTP Client for API requests |
| Framer Motion | Animations & Transitions |
| Lucide React | Icon Library |
| TailwindCSS | Utility-first CSS Framework |
| React Router DOM | Client-side Routing |

### Project Structure
```
src/
├── App.js                    # Root component with routing logic
├── index.js                  # React entry point
├── index.css                 # Global styles with CSS variables
├── LandingPage.js            # Home/Welcome page
├── RideBooking.js            # Main customer flow controller
├── DriverRegistration.js     # Driver portal with dashboard
├── services/
│   └── api.js                # Centralized API service layer
└── components/
    ├── LoginStep.js          # Login form component
    ├── RegistrationStep.js   # User registration form
    ├── SearchStep.js         # Location search interface
    ├── VehicleGrid.js        # Vehicle selection grid
    ├── SuccessStep.js        # Booking confirmation
    ├── TrackingStep.js       # Real-time ride tracking
    ├── BookingHistoryStep.js # Past rides history
    ├── AlertModal.js         # Reusable modal component
    └── PaymentDropdown.js    # Custom dropdown component
```

---

## 2. Core React Concepts

### 2.1 Functional Components
All components in RideX are **functional components** - the modern way to write React.

```jsx
// Example from LandingPage.js
const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col">
      {/* JSX content */}
    </div>
  );
};

export default LandingPage;
```

**Key Points:**
- Arrow function syntax for component definition
- Props destructuring directly in parameters
- Default export for component

---

### 2.2 JSX (JavaScript XML)
JSX allows writing HTML-like syntax in JavaScript. It compiles to `React.createElement()` calls.

```jsx
// JSX with dynamic expressions
<button
  onClick={() => onNavigate('customer')}
  className="flex items-center gap-2"
>
  Get Started
  <ArrowRight className="w-4 h-4" />
</button>
```

**Key JSX Features Used:**
- **Expressions in curly braces**: `{variable}` or `{function()}`
- **Conditional rendering**: `{condition && <Component />}`
- **Ternary operators**: `{isLoading ? 'Loading...' : 'Submit'}`
- **Array mapping**: `{array.map(item => <Item key={item.id} />)}`

---

### 2.3 Props (Properties)
Props are the way to pass data from parent to child components.

```jsx
// Parent (RideBooking.js) passing props to child
<LoginStep
  onBack={onBack}
  mobile={mobile}
  setMobile={setMobile}
  password={password}
  setPassword={setPassword}
  handleCheckStatus={handleCheckStatus}
  loading={loading}
  errorMsg={errorMsg}
  onSignUp={() => setStep(STEPS.REGISTER)}
/>
```

```jsx
// Child (LoginStep.js) receiving props
const LoginStep = ({
  onBack,
  mobile,
  setMobile,
  password,
  setPassword,
  handleCheckStatus,
  loading,
  errorMsg,
  isDriver = false,  // Default prop value
  onSignUp
}) => {
  // Use props in component
};
```

**Props Patterns Used:**
- **Prop drilling**: Passing props through multiple component levels
- **Default props**: `isDriver = false`
- **Callback props**: Functions passed as props like `onBack`, `setMobile`
- **Destructuring**: Extracting props in function parameters

---

### 2.4 useState Hook
`useState` is the primary hook for managing component state.

```jsx
// From RideBooking.js - Multiple state declarations
const [step, setStep] = useState(STEPS.LOGIN);           // Current step
const [loading, setLoading] = useState(false);           // Loading state
const [mobile, setMobile] = useState('');                // User input
const [vehicles, setVehicles] = useState([]);            // API data
const [formData, setFormData] = useState({               // Object state
  source: '', 
  destination: '' 
});

// Complex object state
const [modal, setModal] = useState({
  open: false,
  type: 'info',
  title: '',
  message: '',
  onConfirm: null,
  confirmText: 'Okay'
});
```

**State Update Patterns:**
```jsx
// Simple update
setLoading(true);

// Object update (spread operator)
setFormData({ ...formData, source: e.target.value });

// Functional update (when new state depends on previous)
setRegData(prev => ({ ...prev, mobileNo: mobile }));

// Array update
setVehicles([...vehicles, newVehicle]);
```

---

### 2.5 useEffect Hook
`useEffect` handles side effects like API calls, subscriptions, or DOM manipulations.

```jsx
// From PaymentDropdown.js - Click outside detection
useEffect(() => {
  function handleClickOutside(event) {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  }
  
  // Add event listener
  document.addEventListener("mousedown", handleClickOutside);
  
  // Cleanup function (runs on unmount or before next effect)
  return () => document.removeEventListener("mousedown", handleClickOutside);
}, [dropdownRef]); // Dependency array
```

**useEffect Patterns:**
- **Empty dependency array `[]`**: Runs once on mount
- **With dependencies `[value]`**: Runs when `value` changes
- **Cleanup function**: Prevents memory leaks

---

### 2.6 useRef Hook
`useRef` provides a mutable reference that persists across renders.

```jsx
// From PaymentDropdown.js
const dropdownRef = useRef(null);

return (
  <div className="relative" ref={dropdownRef}>
    {/* Dropdown content */}
  </div>
);
```

**Use Cases:**
- Accessing DOM elements directly
- Storing mutable values without triggering re-renders
- Storing previous values

---

## 3. Advanced React Patterns

### 3.1 Conditional Rendering
Multiple patterns for showing/hiding UI based on conditions.

```jsx
// Pattern 1: Logical AND (&&)
{errorMsg && (
  <p className="text-red-500">{errorMsg}</p>
)}

// Pattern 2: Ternary operator
{loading ? 'Verifying...' : 'Continue'}

// Pattern 3: Switch-like rendering (from RideBooking.js)
{step === STEPS.LOGIN && <LoginStep {...props} />}
{step === STEPS.SEARCH && <SearchStep {...props} />}
{step === STEPS.VEHICLES && <VehicleGrid {...props} />}
{step === STEPS.SUCCESS && <SuccessStep {...props} />}
{step === STEPS.TRACKING && <TrackingStep {...props} />}
{step === STEPS.REGISTER && <RegistrationStep {...props} />}
{step === STEPS.HISTORY && <BookingHistoryStep {...props} />}

// Pattern 4: Early return
if (!isOpen) return null;
```

---

### 3.2 Controlled Components
Form inputs whose values are controlled by React state.

```jsx
// Controlled input from LoginStep.js
<input
  type="number"
  placeholder="Mobile Number"
  required
  autoFocus
  className="input-field pl-12"
  value={mobile}                              // Controlled by state
  onChange={e => setMobile(e.target.value)}   // Updates state
/>
```

**Two-way Data Binding Flow:**
1. `value={mobile}` - State → Input
2. `onChange={e => setMobile(e.target.value)}` - Input → State

---

### 3.3 Lifting State Up
When multiple components need to share state, lift it to their common ancestor.

```jsx
// Parent: App.js holds the view state
function App() {
  const [view, setView] = useState('landing');

  return (
    <div>
      {view === 'landing' && <LandingPage onNavigate={setView} />}
      {view === 'customer' && <RideBooking onBack={() => setView('landing')} />}
      {view === 'driver' && <DriverRegistration onBack={() => setView('landing')} />}
    </div>
  );
}

// Child: LandingPage.js uses the callback to change parent state
const LandingPage = ({ onNavigate }) => {
  return (
    <div onClick={() => onNavigate('customer')}>
      Book a Ride
    </div>
  );
};
```

---

### 3.4 Component Composition
Building complex UIs by combining smaller, reusable components.

```jsx
// RideBooking.js composes multiple step components
const RideBooking = ({ onBack }) => {
  return (
    <div>
      {/* Each step is a self-contained component */}
      {step === STEPS.LOGIN && <LoginStep {...loginProps} />}
      {step === STEPS.VEHICLES && <VehicleGrid {...vehicleProps} />}
      
      {/* Shared modal component used across all steps */}
      <AlertModal
        isOpen={modal.open}
        onClose={closeModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onConfirm={modal.onConfirm}
      />
    </div>
  );
};
```

---

### 3.5 Render Props Pattern
Passing data to children through a function (seen in dynamic icon rendering).

```jsx
// From BookingHistoryStep.js
const getStatusBadge = (status) => {
  const statusMap = {
    'COMPLETED': { icon: CheckCircle },
    'CANCELLED': { icon: XCircle },
    // ...
  };
  return statusMap[status];
};

// Usage - Component as variable
const StatusIcon = statusStyle.icon;
<StatusIcon size={12} />
```

---

### 3.6 Higher-Order Patterns with Constants
Using constants for magic strings/numbers.

```jsx
// From RideBooking.js - Step constants
const STEPS = {
  LOGIN: 0,
  SEARCH: 1,
  VEHICLES: 2,
  SUCCESS: 3,
  TRACKING: 4,
  REGISTER: 5,
  HISTORY: 6
};

// Usage
setStep(STEPS.SEARCH);
if (step === STEPS.VEHICLES) { ... }
```

**Benefits:**
- Avoids magic numbers
- Centralized step definitions
- Easy refactoring
- Better IDE autocomplete

---

## 4. State Management

### 4.1 Local Component State
Each component manages its own local state.

```jsx
// TrackingStep.js - Local state for this component only
const [refreshing, setRefreshing] = useState(false);
const [modal, setModal] = useState({
  open: false,
  type: 'info',
  title: '',
  message: '',
  onConfirm: null,
  confirmText: 'Confirm'
});
```

---

### 4.2 State Lifting Pattern
Parent component (RideBooking.js) manages all shared state.

```jsx
const RideBooking = ({ onBack }) => {
  // ===== ALL STATE CENTRALIZED HERE =====
  
  // UI State
  const [step, setStep] = useState(STEPS.LOGIN);
  const [loading, setLoading] = useState(false);
  
  // Form Data
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [formData, setFormData] = useState({ source: '', destination: '' });
  
  // API Data
  const [vehicles, setVehicles] = useState([]);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);
  
  // Pass down as props to children
  return (
    <SearchStep
      formData={formData}
      setFormData={setFormData}  // Child can update parent state
      /* ...more props */
    />
  );
};
```

---

### 4.3 State Update Functions
Helper functions to update complex state.

```jsx
// Modal helper functions
const closeModal = () => setModal(prev => ({ ...prev, open: false }));

const showModal = (type, title, message, onConfirm = null, confirmText = 'Okay') => {
  setModal({ 
    open: true, 
    type, 
    title, 
    message, 
    onConfirm, 
    confirmText 
  });
};

// Usage
showModal('error', 'Booking Failed', msg);
showModal('warning', 'Cancel Ride?', 'Are you sure?', confirmCancel, 'Yes, Cancel');
```

---

### 4.4 Persisting State with localStorage
Token storage for authentication.

```jsx
// api.js - Axios interceptor adds token to every request
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login flow - Save token
const loginRes = await loginUser(mobile, password);
const token = loginRes.data.data;
localStorage.setItem('token', token);

// Logout/Error - Clear token
localStorage.removeItem('token');
```

---

## 5. Component Architecture

### 5.1 Container/Presentational Pattern

**Container Components** (Smart/Stateful):
- `RideBooking.js` - Manages booking flow state and logic
- `DriverRegistration.js` - Manages driver portal state and logic

**Presentational Components** (Dumb/Stateless):
- `LoginStep.js` - Receives props, renders UI
- `VehicleGrid.js` - Displays vehicle list from props
- `AlertModal.js` - Generic modal, fully controlled by props

---

### 5.2 Component Props Interface

```jsx
// AlertModal.js - Well-defined props interface
const AlertModal = ({ 
  isOpen,           // Boolean: visibility
  onClose,          // Function: close handler
  title,            // String: modal title
  message,          // String: modal message
  type = 'info',    // String: 'success'|'error'|'warning'|'info'
  onConfirm,        // Function: confirm handler (optional)
  confirmText = 'Confirm'  // String: confirm button text
}) => {
  // Component logic
};
```

---

### 5.3 Reusable Component Design

```jsx
// LoginStep.js - Reusable for both Customer and Driver
const LoginStep = ({
  isDriver = false,  // Toggle between themes
  onSignUp           // Different navigation per user type
}) => {
  // Theme based on user type
  const theme = isDriver ? {
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    gradient: 'from-orange-500 to-orange-600',
    accent: 'text-orange-600',
    btnClass: 'driver'
  } : {
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    gradient: 'from-emerald-500 to-emerald-600',
    accent: 'text-emerald-600',
    btnClass: ''
  };

  const Icon = isDriver ? Car : MapPin;
  
  return (
    <div className={theme.iconBg}>
      <Icon className={theme.iconColor} />
    </div>
  );
};
```

---

## 6. Styling & CSS

### 6.1 TailwindCSS Utility Classes

```jsx
// Combination of utilities for responsive, interactive UI
<button className="
  hidden md:flex           /* Responsive - hidden on mobile, flex on desktop */
  items-center gap-2       /* Flexbox alignment */
  px-5 py-2.5              /* Padding */
  rounded-full             /* Border radius */
  bg-slate-900             /* Background */
  text-white text-sm       /* Typography */
  font-medium              /* Font weight */
  hover:bg-slate-800       /* Hover state */
  transition-colors        /* Smooth transition */
">
```

---

### 6.2 CSS Custom Properties (Design Tokens)

```css
/* index.css - CSS Variables for theming */
:root {
  /* Background & Surfaces */
  --bg-primary: #F5F7FA;
  --bg-card: #FFFFFF;
  
  /* Customer Theme (Green) */
  --customer-primary: #10B981;
  --customer-gradient: linear-gradient(135deg, #10B981, #34D399);
  
  /* Driver Theme (Orange) */
  --driver-primary: #F97316;
  --driver-gradient: linear-gradient(135deg, #F97316, #FB923C);
  
  /* Shadows */
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07);
}
```

---

### 6.3 Custom Component Classes (@layer)

```css
@layer components {
  .input-field {
    @apply w-full bg-white border rounded-xl py-4 px-5 
           text-slate-800 placeholder-slate-400 
           transition-all duration-300 outline-none;
    border-color: var(--border-medium);
  }

  .input-field:focus {
    border-color: var(--customer-primary);
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
  }

  .btn-primary {
    @apply w-full py-4 rounded-xl font-semibold text-lg 
           text-white transition-all duration-300;
    background: var(--customer-gradient);
    box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3);
  }

  .btn-primary.driver {
    background: var(--driver-gradient);
  }
}
```

---

### 6.4 CSS Animations

```css
/* Keyframe animation definition */
@keyframes float {
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-15px) rotate(2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
}

/* Animation utility class */
.animate-float {
  animation: float 6s ease-in-out infinite;
}

/* Flowing dots background animation */
@keyframes wave-flow {
  0% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(-2%, 3%) rotate(1deg); }
  50% { transform: translate(0, 5%) rotate(0deg); }
  75% { transform: translate(2%, 3%) rotate(-1deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
}
```

---

### 6.5 Dynamic Styling

```jsx
// Conditional class names based on state
<div className={`
  w-6 h-6 rounded-full border-2 flex items-center justify-center
  ${isSelected 
    ? 'border-emerald-500 bg-emerald-500' 
    : 'border-slate-300'
  }
`}>
  {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
</div>

// Dynamic theming based on flow
<div className={`dots-container ${getDotsTheme()}`}>
  {/* Changes dot colors based on customer/driver view */}
</div>
```

---

## 7. API Integration

### 7.1 Centralized API Service (api.js)

```javascript
import axios from 'axios';

// Environment-aware API URL
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// Named exports for each API endpoint
export const checkCustomerStatus = async (mobile) => {
  return axios.get(`${API_URL}/bookings/customer/status`, {
    params: { mobileNo: mobile }
  });
};

export const getAvailableVehicles = async (mobile, destination, source) => {
  return axios.get(`${API_URL}/driver/available-vehicles`, {
    params: { mobileno: mobile, destination, source }
  });
};

export const bookRide = async (bookingData) => {
  return axios.post(`${API_URL}/bookings/book`, bookingData);
};

export const registerCustomer = async (customerData) => {
  return axios.post(`${API_URL}/auth/register/customer`, customerData);
};
```

---

### 7.2 Axios Interceptors

```javascript
// Automatically attach JWT token to all requests
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }, 
  error => {
    return Promise.reject(error);
  }
);
```

---

### 7.3 Async/Await Pattern

```jsx
// From RideBooking.js - Login flow
const handleCheckStatus = async (e) => {
  if (e) e.preventDefault();
  setLoading(true);
  setErrorMsg('');

  try {
    // 1. Login and get token
    const loginRes = await loginUser(mobile, password);
    const token = loginRes.data.data;
    localStorage.setItem('token', token);

    // 2. Fetch profile
    const response = await checkCustomerStatus(mobile);
    const data = response.data.data;

    if (data.name) setCustomerName(data.name);

    // 3. Handle active booking
    if (data.activeBooking) {
      setActiveBooking(data.activeBooking);
      setStep(STEPS.TRACKING);
      return;
    }

    setStep(STEPS.SEARCH);

  } catch (err) {
    // Error handling with response parsing
    const status = err.response?.status;
    const message = err.response?.data?.message || '';

    if (status === 404 || message.toLowerCase().includes('not found')) {
      setStep(STEPS.REGISTER);
    } else if (status === 401) {
      setErrorMsg("Invalid mobile number or password");
    } else {
      setErrorMsg('Network error or server unavailable.');
    }
  } finally {
    setLoading(false);  // Always runs
  }
};
```

---

### 7.4 Environment Variables

```javascript
// .env.development
REACT_APP_API_URL=http://localhost:8080

// .env.production
REACT_APP_API_URL=https://ridex.up.railway.app

// Usage in code
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
```

---

## 8. Third-Party Libraries

### 8.1 Framer Motion (Animations)

```jsx
import { motion, AnimatePresence } from 'framer-motion';

// Basic animation on mount
<motion.div
  initial={{ opacity: 0, y: 20 }}    // Starting state
  animate={{ opacity: 1, y: 0 }}     // Ending state
  className="card"
>
  Content animates in
</motion.div>

// Scale animation
<motion.div
  initial={{ scale: 0.95, opacity: 0 }}
  animate={{ scale: 1, opacity: 1 }}
>
  Modal content
</motion.div>

// Exit animations with AnimatePresence
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}     // Exit animation
    >
      Dropdown content
    </motion.div>
  )}
</AnimatePresence>

// Staggered list animation
{bookings.map((booking, index) => (
  <motion.div
    key={booking.bookingId}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: index * 0.05 }}  // Stagger effect
  >
    {booking.destination}
  </motion.div>
))}
```

---

### 8.2 Lucide React (Icons)

```jsx
import { 
  Car, MapPin, ArrowRight, ArrowLeft, 
  User, Phone, Lock, Mail, Check,
  AlertTriangle, CheckCircle, XCircle 
} from 'lucide-react';

// Usage with props
<Car className="w-5 h-5 text-white" />
<MapPin size={20} className="text-emerald-600" />
<ArrowRight className="w-4 h-4" />

// Dynamic icon selection
const icons = {
  success: <CheckCircle size={40} className="text-emerald-500" />,
  error: <XCircle size={40} className="text-red-500" />,
  warning: <AlertTriangle size={40} className="text-amber-500" />,
};
```

---

### 8.3 Axios (HTTP Client)

```javascript
import axios from 'axios';

// GET request with query params
axios.get(`${API_URL}/bookings/customer/status`, {
  params: { mobileNo: mobile }
});

// POST request with body
axios.post(`${API_URL}/auth/login`, { 
  mobileNo: mobile, 
  password 
});

// POST request with query params (no body)
axios.post(`${API_URL}/bookings/book`, bookingData);

// PUT request
axios.put(`${API_URL}/driver/status`, null, {
  params: { mobileNo: mobile, isOnline }
});
```

---

## 9. Best Practices Implemented

### 9.1 Error Handling

```jsx
// Comprehensive error handling pattern
try {
  const response = await apiCall();
  // Success handling
} catch (err) {
  console.error(err);
  
  const status = err.response?.status;
  const message = err.response?.data?.message || '';
  
  // Clear invalid token on auth errors
  if (status === 401 || status === 403) {
    localStorage.removeItem('token');
  }
  
  // Specific error handling
  if (status === 404) {
    // Handle not found
  } else if (status === 400 && err.response?.data?.data) {
    // Handle validation errors
    setFieldErrors(err.response.data.data);
  } else {
    // Generic error
    setErrorMsg('Something went wrong');
  }
} finally {
  setLoading(false);  // Always cleanup
}
```

---

### 9.2 Form Validation with Field Errors

```jsx
// State for field-level errors
const [fieldErrors, setFieldErrors] = useState({});

// Dynamic input class based on error
const getInputClass = (fieldName) => {
  const hasError = fieldErrors[fieldName];
  const baseClass = 'input-field';
  return hasError 
    ? `${baseClass} border-red-400 focus:border-red-500` 
    : baseClass;
};

// Clear error on input change
const handleChange = (fieldName, value) => {
  setRegData({ ...regData, [fieldName]: value });
  if (fieldErrors[fieldName] && setFieldErrors) {
    setFieldErrors(prev => ({ ...prev, [fieldName]: null }));
  }
};

// Error display component
const FieldError = ({ field }) => {
  if (!fieldErrors[field]) return null;
  return (
    <div className="flex items-center gap-1 mt-1 text-red-500 text-xs">
      <AlertCircle size={12} />
      <span>{fieldErrors[field]}</span>
    </div>
  );
};
```

---

### 9.3 Loading States

```jsx
// Button with loading state
<button disabled={loading} className="btn-primary">
  {loading ? 'Verifying...' : 'Continue'}
</button>

// Loading spinner component
{loading && (
  <div className="flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-emerald-500 
                    border-t-transparent rounded-full animate-spin">
    </div>
    <p className="text-slate-500">Loading...</p>
  </div>
)}
```

---

### 9.4 Accessibility Patterns

```jsx
// Semantic button types
<button type="button" onClick={onSignUp}>Sign up</button>
<button type="submit">Submit Form</button>

// Required inputs with labels
<label className="text-xs uppercase font-bold">Pickup Location</label>
<input type="text" required placeholder="Enter pickup location" />

// Disabled state handling
<button disabled={loading || !selectedId}>
  {selectedId ? 'Book Ride' : 'Select a Ride'}
</button>
```

---

### 9.5 Code Organization

```javascript
// Constants at top of file
const STEPS = {
  LOGIN: 0,
  SEARCH: 1,
  // ...
};

// Component definition
const RideBooking = ({ onBack }) => {
  // 1. State declarations
  const [step, setStep] = useState(STEPS.LOGIN);
  
  // 2. Helper functions
  const formatTime = (timeInHours) => { ... };
  const showModal = (type, title, message) => { ... };
  
  // 3. Event handlers / API calls
  const handleCheckStatus = async (e) => { ... };
  const handleSearch = async (e) => { ... };
  
  // 4. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

// Export
export default RideBooking;
```

---

## 10. Code Examples with Explanations

### 10.1 Complete Modal Implementation

```jsx
// AlertModal.js - Reusable modal component
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle, Info, X } from 'lucide-react';

// Icon mapping by type
const icons = {
  success: <CheckCircle size={40} className="text-emerald-500" />,
  error: <XCircle size={40} className="text-red-500" />,
  warning: <AlertTriangle size={40} className="text-amber-500" />,
  info: <Info size={40} className="text-blue-500" />
};

// Color mapping by type
const colors = {
  success: { bg: 'bg-emerald-50', border: 'border-emerald-200', btn: 'bg-emerald-500' },
  error: { bg: 'bg-red-50', border: 'border-red-200', btn: 'bg-red-500' },
  warning: { bg: 'bg-amber-50', border: 'border-amber-200', btn: 'bg-amber-500' },
  info: { bg: 'bg-blue-50', border: 'border-blue-200', btn: 'bg-blue-500' }
};

const AlertModal = ({ isOpen, onClose, title, message, type = 'info', onConfirm, confirmText = 'Confirm' }) => {
  // Early return if not open
  if (!isOpen) return null;

  const theme = colors[type];

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100]">
        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-sm bg-white border ${theme.border} rounded-3xl p-6`}
        >
          {/* Close button */}
          <button onClick={onClose} className="absolute top-4 right-4">
            <X size={20} />
          </button>

          {/* Content */}
          <div className="flex flex-col items-center text-center">
            {/* Dynamic icon */}
            <div className={`w-20 h-20 ${theme.bg} rounded-full flex items-center justify-center mb-4`}>
              {icons[type]}
            </div>

            <h3 className="text-xl font-bold mb-2">{title}</h3>
            <p className="text-slate-500 text-sm mb-6">{message}</p>

            {/* Dynamic buttons */}
            <div className={`grid ${onConfirm ? 'grid-cols-2' : 'grid-cols-1'} gap-3 w-full`}>
              {onConfirm && (
                <button onClick={onClose} className="py-3 bg-slate-100">
                  Cancel
                </button>
              )}
              <button
                onClick={() => { onConfirm ? onConfirm() : onClose(); }}
                className={`py-3 rounded-xl font-bold text-white ${theme.btn}`}
              >
                {onConfirm ? confirmText : 'Okay'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AlertModal;
```

---

### 10.2 Custom Dropdown with Outside Click Detection

```jsx
// PaymentDropdown.js
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Wallet, Banknote, CreditCard } from 'lucide-react';

const CustomPaymentDropdown = ({ selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const options = [
    { value: 'UPI', icon: <Wallet size={16} className="text-purple-500" /> },
    { value: 'CASH', icon: <Banknote size={16} className="text-emerald-500" /> },
    { value: 'CARD', icon: <CreditCard size={16} className="text-blue-500" /> }
  ];

  const selectedOption = options.find(o => o.value === selected);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger button */}
      <button onClick={() => setIsOpen(!isOpen)} className="flex items-center gap-2">
        {selectedOption?.icon}
        <span>{selected}</span>
        <ChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown menu with animation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg"
          >
            {options.map((opt) => (
              <div
                key={opt.value}
                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  {opt.icon}
                  <span>{opt.value}</span>
                </div>
                {selected === opt.value && <Check size={14} className="text-emerald-500" />}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CustomPaymentDropdown;
```

---

### 10.3 Geolocation Integration

```jsx
// Location detection with reverse geocoding
const detectSourceLocation = () => {
  // Check browser support
  if (!navigator.geolocation) {
    showModal('error', 'Error', "Geolocation not supported");
    return;
  }

  // Show loading state
  setFormData(prev => ({ ...prev, source: "Locating..." }));

  // Request user's position
  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      try {
        // Reverse geocoding using OpenStreetMap Nominatim API
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
        );
        const data = await response.json();
        const address = data.address;
        
        // Extract city/area name
        const detectedName = address.city || address.town || 
                            address.village || address.suburb || 
                            "Unknown Location";

        setFormData(prev => ({ ...prev, source: detectedName }));

      } catch (error) {
        console.error("Reverse Geocoding Failed:", error);
        setFormData(prev => ({ ...prev, source: "" }));
        showModal('warning', 'City Not Found', 
                 "Found coordinates, but could not find city name.");
      }
    },
    (error) => {
      // Handle permission denied or other errors
      console.error("Geo Error:", error);
      setFormData(prev => ({ ...prev, source: "" }));
      showModal('error', 'Location Error', 
               "Could not detect location. Please check browser permissions.");
    },
    { enableHighAccuracy: true }  // Options
  );
};
```

---

## Summary

This RideX project demonstrates proficiency in:

### Core React
- ✅ Functional Components
- ✅ JSX syntax and expressions
- ✅ useState and useEffect hooks
- ✅ useRef for DOM access
- ✅ Props and prop drilling
- ✅ Controlled components

### Advanced Patterns
- ✅ Conditional rendering (4+ patterns)
- ✅ Lifting state up
- ✅ Component composition
- ✅ Reusable component design
- ✅ Container/Presentational pattern

### State Management
- ✅ Local state management
- ✅ Complex object state
- ✅ Functional state updates
- ✅ localStorage integration

### API & Async
- ✅ Axios for HTTP requests
- ✅ Interceptors for auth tokens
- ✅ Environment variables
- ✅ Error handling patterns
- ✅ Try/catch/finally

### Styling
- ✅ TailwindCSS utilities
- ✅ CSS custom properties
- ✅ Custom component classes
- ✅ CSS animations
- ✅ Dynamic/conditional styling

### Third-Party
- ✅ Framer Motion animations
- ✅ Lucide React icons
- ✅ Axios HTTP client

### Best Practices
- ✅ Error handling
- ✅ Loading states
- ✅ Form validation
- ✅ Code organization
- ✅ Accessibility considerations

---

**Good luck with your interview! 🚀**
