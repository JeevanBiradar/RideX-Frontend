import React, { useState, useEffect, useCallback, useRef } from 'react';
import { getAvailableVehicles, bookRide, registerCustomer, checkCustomerStatus, getCustomerBookingHistory, getCityFromCoordinates } from './services/api';
import CustomerProfile from './components/CustomerProfile';
import LoginStep from './components/LoginStep';
import SearchStep from './components/SearchStep';
import VehicleGrid from './components/VehicleGrid';
import SuccessStep from './components/SuccessStep';
import TrackingStep from './components/TrackingStep';
import RegistrationStep from './components/RegistrationStep';
import BookingHistoryStep from './components/BookingHistoryStep';
import AlertModal from './components/AlertModal';

const STEPS = {
  LOGIN: 0,
  SEARCH: 1,
  VEHICLES: 2,
  SUCCESS: 3,
  TRACKING: 4,
  REGISTER: 5,
  HISTORY: 6,
  PROFILE: 7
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
    name: '', age: '', gender: 'Male', email: '', mobileNo: '',
    latitude: '', longitude: '', locationName: '', password: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [vehicles, setVehicles] = useState([]);
  const [tripDistance, setTripDistance] = useState(0);

  const [activeBooking, setActiveBooking] = useState(null);
  const [fetchedCustomerId, setFetchedCustomerId] = useState(null);

  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [bookingDetails, setBookingDetails] = useState(null);
  const [customerProfileData, setCustomerProfileData] = useState(null); // Full customer object

  // Booking History State
  const [bookingHistory, setBookingHistory] = useState([]);
  const [lastRide, setLastRide] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);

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

  // ============ TRACKING POLLING (runs in parent to avoid stale closures) ============
  const [isPolling, setIsPolling] = useState(false);

  // Use ref to track booking ID to prevent infinite loops
  const activeBookingIdRef = useRef(null);

  // Track if user initiated cancellation (to avoid showing 'Ride Ended' popup)
  const userCancelledRef = useRef(false);

  // Refresh booking data - used by both polling and manual refresh
  const refreshBooking = useCallback(async () => {
    if (!mobile) return;

    try {
      const res = await checkCustomerStatus(mobile);
      const data = res.data?.data;

      if (data?.activeBooking) {
        setActiveBooking(data.activeBooking);
        activeBookingIdRef.current = data.activeBooking.id || data.activeBooking.bookingId;
      } else {
        // No active booking - ride ended
        setActiveBooking(null);
        activeBookingIdRef.current = null;
        setStep(STEPS.SEARCH);
        // Only show popup if user didn't cancel it themselves
        if (!userCancelledRef.current) {
          showModal('info', 'Ride Ended', 'Your ride has been completed.');
        }
        userCancelledRef.current = false; // Reset the flag
      }
    } catch (err) {
      console.error('Refresh error:', err);
    }
  }, [mobile]);

  // Polling effect - runs when on TRACKING step
  useEffect(() => {
    // Only poll when on TRACKING step and we have an active booking
    if (step !== STEPS.TRACKING || !activeBooking || !mobile) {
      setIsPolling(false);
      return;
    }

    // Only poll for active statuses
    const status = activeBooking.status;
    const shouldPoll = status === 'PENDING_APPROVAL' || status === 'CONFIRMED' || status === 'IN_TRIP';

    if (!shouldPoll) {
      setIsPolling(false);
      return;
    }

    // Store booking ID in ref for comparison
    activeBookingIdRef.current = activeBooking.id || activeBooking.bookingId;
    setIsPolling(true);

    const poll = async () => {
      try {
        const res = await checkCustomerStatus(mobile);
        const data = res.data?.data;

        if (data?.activeBooking) {
          // Only update if data actually changed (compare by ID and status)
          const newBooking = data.activeBooking;

          // Update state - React will only re-render if values changed
          setActiveBooking(prev => {
            // Deep compare to avoid unnecessary re-renders
            if (JSON.stringify(prev) !== JSON.stringify(newBooking)) {
              return newBooking;
            }
            return prev;
          });
        } else {
          // Ride ended
          setActiveBooking(null);
          activeBookingIdRef.current = null;
          setStep(STEPS.SEARCH);
          // Only show popup if user didn't cancel it themselves
          if (!userCancelledRef.current) {
            showModal('info', 'Ride Ended', 'Your ride has been completed.');
          }
          userCancelledRef.current = false; // Reset the flag
        }
      } catch (err) {
        console.error('Polling error:', err);
      }
    };

    // Start polling after initial delay (don't poll immediately to avoid double fetch)
    const intervalId = setInterval(poll, 5000);

    return () => {
      clearInterval(intervalId);
      setIsPolling(false);
    };
    // Only re-create interval when step, mobile, or booking ID changes (not the whole object)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, mobile, activeBooking?.id, activeBooking?.bookingId, activeBooking?.status]);
  // ============ END TRACKING POLLING ============


  // --- HELPER: Auto-Detect Location ---
  const detectLocation = () => {
    if (navigator.geolocation) {
      setRegData(prev => ({ ...prev, locationName: "Locating..." }));
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const response = await getCityFromCoordinates(lat, lng);
          const city = response.data.data;
          setRegData(prev => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            locationName: city || "Location Detected"
          }));
        } catch (e) {
          // Fallback: Backend will still convert lat/lng during registration
          showModal('warning', 'Location Detected', "Coordinates saved. Backend will resolve city.");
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
          // Use backend API instead of calling Nominatim directly
          const response = await getCityFromCoordinates(lat, lng);
          const city = response.data.data;

          setFormData(prev => ({
            ...prev,
            source: city || "Current Location"
          }));

        } catch (error) {
          console.error("Reverse Geocoding Failed:", error);
          setFormData(prev => ({ ...prev, source: "" }));
          showModal('warning', 'City Not Found', "Could not detect city name. Please type manually.");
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
      setCustomerProfileData(data); // Store full profile data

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

      // Fetch last ride for "Recent" section
      try {
        const historyRes = await getCustomerBookingHistory(mobile);
        const history = historyRes.data.data || [];
        if (history.length > 0) {
          // Find the most recent completed ride
          const completedRide = history.find(b => b.status === 'COMPLETED');
          setLastRide(completedRide || history[0]);
        }
      } catch (histErr) {
        console.log('Could not fetch history:', histErr);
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

  // 2. SEARCH RIDES 
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    // Verify no active booking before searching
    try {
      const statusRes = await checkCustomerStatus(mobile);
      if (statusRes.data.data.activeBooking) {
        setActiveBooking(statusRes.data.data.activeBooking);
        setStep(STEPS.TRACKING);
        return;
      }
    } catch (err) {
      // Ignore error here, proceed to search
    }

    try {
      const response = await getAvailableVehicles(mobile, formData.destination, formData.source);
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



  // Render part
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setFieldErrors({});  // Clear previous errors

    try {
      await registerCustomer({
        name: regData.name,
        age: parseInt(regData.age),
        gender: regData.gender,
        mobileNo: parseInt(regData.mobileNo),
        email: regData.email,
        password: regData.password,
        latitude: parseFloat(regData.latitude || 0),
        longitude: parseFloat(regData.longitude || 0),
        locationName: regData.locationName
      });

      // Set customer name from registration data
      setCustomerName(regData.name);

      // Pre-fill source location with user's registered location
      if (regData.locationName) {
        setFormData(prev => ({ ...prev, source: regData.locationName }));
      }

      // Also set mobile for future API calls
      setMobile(regData.mobileNo);

      setStep(STEPS.SEARCH);
    } catch (err) {
      console.error(err);
      const status = err.response?.status;
      const data = err.response?.data;

      // Handle validation errors (400 Bad Request)
      if (status === 400 && data?.data) {
        // data.data contains field-specific errors like { name: "...", age: "..." }
        setFieldErrors(data.data);
      } else {
        // Generic error message
        setErrorMsg(data?.message || 'Registration failed. Please check your details.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 4. BOOKING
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
          onSignUp={() => {
            // Pre-fill mobile in regData if user entered it on login page
            if (mobile) {
              setRegData(prev => ({ ...prev, mobileNo: mobile }));
            }
            setStep(STEPS.REGISTER);
          }}
        />
      )}
      {step === STEPS.PROFILE && (
        <CustomerProfile
          customerData={customerProfileData}
          mobile={mobile}
          onBack={() => setStep(STEPS.SEARCH)}
          onUpdate={async () => {
            // Refresh profile data after update
            try {
              const res = await checkCustomerStatus(mobile);
              setCustomerProfileData(res.data.data);
              setCustomerName(res.data.data.name); // update name if changed
            } catch (e) { console.error(e); }
          }}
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
          lastRide={lastRide}
          onProfileClick={() => setStep(STEPS.PROFILE)}
          onViewHistory={async () => {
            setHistoryLoading(true);
            setStep(STEPS.HISTORY);
            try {
              const res = await getCustomerBookingHistory(mobile);
              const history = res.data.data || [];
              setBookingHistory(history);
              // Set last ride for quick access
              if (history.length > 0) {
                setLastRide(history[0]);
              }
            } catch (err) {
              console.error('Failed to load history:', err);
              setBookingHistory([]);
            } finally {
              setHistoryLoading(false);
            }
          }}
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
          loading={loading}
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
          isPolling={isPolling}
          onRefresh={refreshBooking}
          onUserCancel={() => { userCancelledRef.current = true; }}
        />
      )}
      {step === STEPS.REGISTER && (
        <RegistrationStep
          regData={regData}
          setRegData={setRegData}
          handleRegister={handleRegister}
          detectLocation={detectLocation}
          loading={loading}
          onBack={() => setStep(STEPS.LOGIN)}
          fieldErrors={fieldErrors}
          setFieldErrors={setFieldErrors}
        />
      )}
      {step === STEPS.HISTORY && (
        <BookingHistoryStep
          bookings={bookingHistory}
          loading={historyLoading}
          onBack={() => setStep(STEPS.SEARCH)}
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