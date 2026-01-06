import axios from 'axios';

// Environment-aware API URL
// Development (npm start): http://localhost:8080
// Production (npm run build): https://ridex.up.railway.app
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// Log current environment (only in development)
if (process.env.NODE_ENV === 'development') {
  console.log('Development Mode');
  console.log('API URL:', API_URL);
} else {
  console.log('Production Mode');
  console.log('API URL:', API_URL);
}

//check customer status
export const checkCustomerStatus = async (mobile) => {
  return axios.get(`${API_URL}/bookings/customer/status`, {
    params: { mobileNo: mobile }
  });
};

//Get available vehicles
export const getAvailableVehicles = async (mobile, destination, source) => {
  return axios.get(`${API_URL}/driver/available-vehicles`, {
    params: { mobileno: mobile, destination, source }
  });
};

//Register customer
export const registerCustomer = async (customerData) => {
  return axios.post(`${API_URL}/auth/register/customer`, customerData);
};

//Register driver
export const registerDriver = async (driverData) => {
  return axios.post(`${API_URL}/auth/register/driver`, driverData);
};

//Book ride
export const bookRide = async (bookingData) => {
  return axios.post(`${API_URL}/bookings/book`, bookingData);
};

//Check driver status
export const checkDriverStatus = async (mobile) => {
  return axios.get(`${API_URL}/bookings/driver/status`, {
    params: { mobileNo: mobile }
  });
};

// toggle availability
export const toggleDriverAvailability = async (mobile, isOnline) => {
  return axios.put(`${API_URL}/driver/status`, null, {
    params: { mobileNo: mobile, isOnline }
  });
}

//Respond to booking
export const respondToBooking = async (bookingId, accepted) => {
  return axios.post(`${API_URL}/bookings/respond`, null, {
    params: { bookingId, accepted }
  });
};

//Complete ride
export const completeRide = async (bookingId) => {
  // UPDATED: Matches your new @PostMapping("/bookings/completebooking")
  return axios.post(`${API_URL}/bookings/completebooking`, null, {
    params: { bookingId }
  });
};

//Generate UPI QR
export const generateUpiQr = async (bookingId) => {
  return axios.get(`${API_URL}/bookings/payment/upi`, {
    params: { bookingId }
  });
};

//Cancel booking
export const cancelBooking = async (bookingId) => {
  return axios.post(`${API_URL}/bookings/cancel`, null, {
    params: { bookingId }
  });
};

// Get customer booking history
export const getCustomerBookingHistory = async (mobileNo) => {
  return axios.get(`${API_URL}/bookings/history/customer`, {
    params: { mobileNo }
  });
};

//Attach token to request (except for auth endpoints)
axios.interceptors.request.use(config => {
  // Don't attach token to auth endpoints (login, register)
  const isAuthEndpoint = config.url && config.url.includes('/auth/');

  if (!isAuthEndpoint) {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, error => {
  return Promise.reject(error);
});

//Verify OTP
export const verifyOtp = async (bookingId, otp) => {
  return axios.post(`${API_URL}/bookings/verify-otp`, null, {
    params: { bookingId, otp }
  });
};

export const loginUser = async (mobile, password) => {
  return axios.post(`${API_URL}/auth/login`, { mobileNo: mobile, password });
};

// Reverse geocoding - get city name from coordinates
export const getCityFromCoordinates = async (lat, lng) => {
  return axios.get(`${API_URL}/api/location/reverse`, {
    params: { lat, lng }
  });
};

// Update Customer Profile
export const updateCustomerProfile = async (customerData) => {
  return axios.put(`${API_URL}/customer/update`, customerData);
};

// Get Customer Profile (Direct Entity)
export const getCustomerProfile = async (mobile) => {
  return axios.get(`${API_URL}/customer/profile`, {
    params: { mobileNo: mobile }
  });
};
