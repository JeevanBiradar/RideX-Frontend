import React, { useState } from 'react';
import { getAvailableVehicles, bookRide, registerCustomer, checkCustomerStatus } from './services/api';
import LoginStep from './components/LoginStep';
import SearchStep from './components/SearchStep';
import VehicleGrid from './components/VehicleGrid';
import SuccessStep from './components/SuccessStep';
import TrackingStep from './components/TrackingStep';
import RegistrationStep from './components/RegistrationStep';
import AlertModal from './components/AlertModal';

const STEPS = {
  LOGIN: 0,
  SEARCH: 1,
  VEHICLES: 2,
  SUCCESS: 3,
  TRACKING: 4,
  REGISTER: 5
};

const RideBooking = ({ onBack }) => {
  const [step, setStep] = useState(STEPS.LOGIN);
  const [loading, setLoading] = useState(false);

  // Data States
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [formData, setFormData] = useState({ source: '', destination: '' });

  // Registration Data
  const [regData, setRegData] = useState({
    name: '', age: '', gender: 'Male', email: '',
    latitude: '', longitude: '', locationName: '', password: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [vehicles, setVehicles] = useState([]);
  const [tripDistance, setTripDistance] = useState(0);

  const [activeBooking, setActiveBooking] = useState(null);
  const [fetchedCustomerId, setFetchedCustomerId] = useState(null);

  const [errorMsg, setErrorMsg] = useState('');
  const [bookingDetails, setBookingDetails] = useState(null);

  // Modal State
  const [modal, setModal] = useState({
    open: false,
    type: 'info',
    title: '',
    message: '',
    onConfirm: null,
    confirmText: 'Okay'
  });

  const closeModal = () => setModal(prev => ({ ...prev, open: false }));
  const showModal = (type, title, message, onConfirm = null, confirmText = 'Okay') => {
    setModal({ open: true, type, title, message, onConfirm, confirmText });
  };

  // --- HELPER: Auto-Detect Location ---
  const detectLocation = () => {
    if (navigator.geolocation) {
      setRegData(prev => ({ ...prev, locationName: "Locating..." }));
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await response.json();
          const address = data.address;
          const detectedName = address.city || address.town || address.village || address.suburb || "Unknown Location";
          setRegData(prev => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            locationName: detectedName
          }));
        } catch (e) {
          showModal('error', 'Location Failed', "Could not detect address. Coordinates saved.");
          setRegData(prev => ({ ...prev, latitude: lat, longitude: lng, locationName: "" }));
        }
      }, () => {
        showModal('error', 'Permission Denied', "Please enter address manually.");
        setRegData(prev => ({ ...prev, locationName: "" }));
      });
    }
  };

  // --- HELPER: Detect Source Location & Convert to Name ---
  const detectSourceLocation = () => {
    if (!navigator.geolocation) {
      showModal('error', 'Error', "Geolocation not supported");
      return;
    }

    setFormData(prev => ({ ...prev, source: "Locating..." }));

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
          );

          const data = await response.json();
          const address = data.address;
          const detectedName = address.city || address.town || address.village || address.suburb || "Unknown Location";

          setFormData(prev => ({
            ...prev,
            source: detectedName
          }));

        } catch (error) {
          console.error("Reverse Geocoding Failed:", error);
          setFormData(prev => ({ ...prev, source: "" }));
          showModal('warning', 'City Not Found', "Found coordinates, but could not find city name. Please type manually.");
        }
      },
      (error) => {
        console.error("Geo Error:", error);
        setFormData(prev => ({ ...prev, source: "" }));
        showModal('error', 'Location Error', "Could not detect location. Please check browser permissions.");
      },
      { enableHighAccuracy: true }
    );
  };

  const formatTime = (timeInHours) => {
    if (!timeInHours) return "0m";
    const hrs = Math.floor(timeInHours);
    const mins = Math.round((timeInHours - hrs) * 60);
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins} mins`;
  };

  // --- 1. NEW: CHECK STATUS (LOGIN) ---
  const handleCheckStatus = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      // 1. Login Logic
      const { loginUser } = require('./services/api');
      const loginRes = await loginUser(mobile, password);
      const token = loginRes.data.data;
      localStorage.setItem('token', token); // Save Token

      // 2. Fetch Profile
      const response = await checkCustomerStatus(mobile);
      const data = response.data.data;

      if (data.name) setCustomerName(data.name);

      // 3. Check Active Booking
      if (data.activeBooking) {
        setActiveBooking(data.activeBooking);
        setStep(STEPS.TRACKING);
        return;
      }

      // 4. Check Recent Rejection or Pre-fill Data
      if (data.recentBooking && data.recentBooking.status === 'REJECTED') {
        showModal('warning', 'Booking Rejected', "Your previous driver rejected the request. Please choose another vehicle.");
        setFormData({
          source: data.recentBooking.source,
          destination: data.recentBooking.destination
        });
      } else if (data.recentBooking) {
        // Pre-fill from last booking if available
        setFormData({
          source: data.recentBooking.source,
          destination: data.recentBooking.destination
        });
      } else if (data.currentLocation) {
        // Pre-fill from current location
        setFormData(prev => ({ ...prev, source: data.currentLocation }));
      }

      setStep(STEPS.SEARCH);

    } catch (err) {
      console.error(err);
      const status = err.response?.status;
      const message = err.response?.data?.message || '';

      // Clear any invalid token
      if (status === 401 || status === 403) {
        localStorage.removeItem('token');
      }

      if (status === 404 || message.toLowerCase().includes('not found')) {
        // User Not Found -> Redirect to Register
        setRegData(prev => ({ ...prev, mobileNo: mobile, password: password }));
        setStep(STEPS.REGISTER);
      } else if (status === 401) {
        // Check if it's "user not found" vs "bad credentials"
        if (message.toLowerCase().includes('not found') || message.toLowerCase().includes('register')) {
          setRegData(prev => ({ ...prev, mobileNo: mobile, password: password }));
          setStep(STEPS.REGISTER);
        } else {
          setErrorMsg("Invalid mobile number or password");
        }
      } else if (status === 403) {
        setErrorMsg("Access denied. Please check your credentials.");
      } else {
        setErrorMsg('Network error or server unavailable.');
      }
    } finally {
      setLoading(false);
    }
  };

  // --- 2. SEARCH RIDES ---
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // SAFETY CHECK: Verify no active booking before searching
    try {
      const statusRes = await checkCustomerStatus(mobile);
      if (statusRes.data.data.activeBooking) {
        setActiveBooking(statusRes.data.data.activeBooking);
        setStep(STEPS.TRACKING);
        return; // STOP SEARCH
      }
    } catch (err) {
      // Ignore error here, proceed to search
    }

    try {
      const response = await getAvailableVehicles(mobile, formData.destination, formData.source);
      // ... existing code ...
      const backendData = response.data.data;
      const list = backendData?.availabeVehicles || backendData?.availableVehicles;

      if (list && list.length > 0) {
        setVehicles(list);
        setTripDistance(backendData.distance);
        if (backendData.c?.id) setFetchedCustomerId(backendData.c.id);
        setStep(STEPS.VEHICLES);
      } else {
        setErrorMsg('No vehicles found for this route.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'No vehicles found.');
    } finally {
      setLoading(false);
    }
  };

  // ...

  // Render part

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      await registerCustomer({
        name: regData.name,
        age: parseInt(regData.age),
        gender: regData.gender,
        mobileNo: parseInt(mobile),
        email: regData.email,
        password: regData.password,
        latitude: parseFloat(regData.latitude || 0),
        longitude: parseFloat(regData.longitude || 0),
        locationName: regData.locationName
      });

      setStep(STEPS.SEARCH);
    } catch (err) {
      console.error(err);
      setErrorMsg('Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  // --- 4. BOOKING ---
  const handleBook = async (vehicleItem) => {
    setLoading(true);
    try {
      const payload = {
        customerId: fetchedCustomerId,
        driverId: vehicleItem.v.id,
        vehicleId: vehicleItem.v.id,
        sourceLocation: formData.source || 'Current Location',
        destinationLocation: formData.destination,
        paymentMethod: paymentMethod
      };

      const response = await bookRide(payload);
      setBookingDetails(response.data.data || response.data);
      setStep(STEPS.SUCCESS);
    } catch (err) {
      const msg = err.response?.data?.message || 'Booking failed. Driver might be busy.';
      showModal('error', 'Booking Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {step === STEPS.LOGIN && (
        <LoginStep
          onBack={onBack}
          mobile={mobile}
          setMobile={setMobile}
          password={password}
          setPassword={setPassword}
          handleCheckStatus={handleCheckStatus}
          loading={loading}
          errorMsg={errorMsg}
        />
      )}
      {step === STEPS.SEARCH && (
        <SearchStep
          setStep={setStep}
          mobile={mobile}
          customerName={customerName}
          formData={formData}
          setFormData={setFormData}
          handleSearch={handleSearch}
          loading={loading}
          errorMsg={errorMsg}
          detectSourceLocation={detectSourceLocation}
        />
      )}
      {step === STEPS.VEHICLES && (
        <VehicleGrid
          setStep={setStep}
          formData={formData}
          vehicles={vehicles}
          paymentMethod={paymentMethod}
          setPaymentMethod={setPaymentMethod}
          handleBook={handleBook}
          tripDistance={tripDistance}
          formatTime={formatTime}
        />
      )}
      {step === STEPS.SUCCESS && (
        <SuccessStep
          bookingDetails={bookingDetails}
          tripDistance={tripDistance}
          setStep={setStep}
          setBookingDetails={setBookingDetails}
          setActiveBooking={setActiveBooking}
        />
      )}
      {step === STEPS.TRACKING && (
        <TrackingStep
          activeBooking={activeBooking}
          setStep={setStep}
          setActiveBooking={setActiveBooking}
        />
      )}
      {step === STEPS.REGISTER && (
        <RegistrationStep
          mobile={mobile}
          regData={regData}
          setRegData={setRegData}
          handleRegister={handleRegister}
          detectLocation={detectLocation}
          loading={loading}
          onBack={() => setStep(STEPS.LOGIN)}
        />
      )}

      <AlertModal
        isOpen={modal.open}
        onClose={closeModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
      />
    </div>
  );
};

export default RideBooking;