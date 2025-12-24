import axios from 'axios';

const API_URL = 'http://localhost:8080';

export const checkCustomerStatus = async (mobile) => {
  // Matches the Controller logic
  return axios.get(`${API_URL}/bookings/customer/status`, {
    params: { mobileNo: mobile }
  });
};

export const getAvailableVehicles = async (mobile, destination, source) => {
  return axios.get(`${API_URL}/available-vehicles`, {
    params: { mobileno: mobile, destination, source }
  });
};

export const registerCustomer = async (customerData) => {
  return axios.post(`${API_URL}/registercustomer`, customerData);
};

export const registerDriver = async (driverData) => {
  // Matches @PostMapping("/registerdriver")
  return axios.post(`${API_URL}/registerdriver`, driverData);
};

export const bookRide = async (bookingData) => {
  return axios.post(`${API_URL}/bookings/book`, bookingData);
};

export const checkDriverStatus = async (mobile) => {
  return axios.get(`${API_URL}/bookings/driver/status`, {
    params: { mobileNo: mobile }
  });
};

// toggle availability
export const toggleDriverAvailability = async (mobile, isOnline) => {
  return axios.post(`${API_URL}/updateDriverStatus`, null, {
    params: { mobno: mobile, isOnline }
  });
}

export const respondToBooking = async (bookingId, accepted) => {
  return axios.post(`${API_URL}/bookings/respond`, null, {
    params: { bookingId, accepted }
  });
};

export const completeRide = async (bookingId) => {
  // UPDATED: Matches your new @PostMapping("/bookings/completebooking")
  return axios.post(`${API_URL}/bookings/completebooking`, null, {
    params: { bookingId }
  });
};

export const generateUpiQr = async (bookingId) => {
  return axios.get(`${API_URL}/bookings/payment/upi`, {
    params: { bookingId }
  });
};

export const cancelBooking = async (bookingId) => {
  return axios.post(`${API_URL}/bookings/cancel`, null, {
    params: { bookingId }
  });
};

export const verifyOtp = async (bookingId, otp) => {
  return axios.post(`${API_URL}/bookings/verify-otp`, null, {
    params: { bookingId, otp }
  });
};