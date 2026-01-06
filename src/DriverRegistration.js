import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User, Car, Power, MapPin, Crosshair, ArrowLeft, Navigation, AlertTriangle, CheckCircle, Wallet, AlertCircle
} from 'lucide-react';
import { registerDriver, checkDriverStatus, completeRide } from './services/api';

const DriverPortal = ({ onBack }) => {
  // STEPS: 0=Login, 1=Dashboard, 2=ActiveRide, 3=Registration, 4=Success
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login State
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  // Dashboard State
  const [driverData, setDriverData] = useState(null);
  const [isOnline, setIsOnline] = useState(false);

  // Modal States
  const [showConfirmEnd, setShowConfirmEnd] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [earnedAmount, setEarnedAmount] = useState(0);

  // Registration Form Data
  const [formData, setFormData] = useState({
    name: '', age: '', gender: 'Male', mobileNo: '', mail: '', licenseNo: '', upiId: '',
    vehicleName: '', vehicleNo: '', type: 'Sedan', model: '',
    capacity: '', pricePerKm: '', averageSpeed: '',
    latitude: '', longitude: '', locationName: ''
  });

  // QR State
  const [showQr, setShowQr] = useState(false);
  const [qrData, setQrData] = useState(null);
  const [qrLoading, setQrLoading] = useState(false);

  // OTP State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [inputOtp, setInputOtp] = useState('');

  // Field Validation Errors
  const [fieldErrors, setFieldErrors] = useState({});

  // ============ REAL-TIME POLLING (runs in parent to avoid stale closures) ============
  const [isPolling, setIsPolling] = useState(false);

  useEffect(() => {
    // Only poll when on Dashboard (step 1) and logged in
    if (step !== 1 || !mobile) {
      setIsPolling(false);
      return;
    }

    // Poll when driver is online OR has an active ride
    const hasActiveRide = driverData?.currentRide != null;
    const shouldPoll = isOnline || hasActiveRide;

    if (!shouldPoll) {
      setIsPolling(false);
      return;
    }

    setIsPolling(true);

    const poll = async () => {
      try {
        const res = await checkDriverStatus(mobile);
        const data = res.data?.data;

        if (data) {
          // Only update driver data (ride info, earnings, etc.)
          // DON'T update isOnline - that should only change on manual toggle
          setDriverData(data);
        }
      } catch (err) {
        console.error('Driver polling error:', err);
      }
    };

    // Poll immediately, then every 5 seconds
    poll();
    const intervalId = setInterval(poll, 5000);

    return () => {
      clearInterval(intervalId);
      setIsPolling(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, mobile, isOnline, driverData?.currentRide?.status]);
  // ============ END POLLING ============


  // Helper for QR
  const handleShowQr = async () => {
    if (!driverData?.currentRide) return;
    const ride = driverData.currentRide;

    setQrLoading(true);
    setShowQr(true);
    try {
      const { generateUpiQr } = require('./services/api');
      const res = await generateUpiQr(ride.bookingId);
      setQrData(res.data.data);
    } catch (err) {
      alert("Failed to load QR code. Please collect Cash by checking payment status.");
      setShowQr(false);
    } finally {
      setQrLoading(false);
    }
  };

  // HANDLE OTP VERIFICATION
  const handleVerifyOtp = async () => {
    if (!inputOtp || inputOtp.length !== 4) {
      alert("Please enter a valid 4-digit OTP");
      return;
    }
    setLoading(true);
    try {
      const { verifyOtp } = require('./services/api');
      await verifyOtp(driverData.currentRide.bookingId, inputOtp);
      setShowOtpModal(false);
      setInputOtp('');
      // Refresh Status
      const response = await checkDriverStatus(mobile);
      setDriverData(response.data.data);
    } catch (err) {
      alert("Invalid OTP! Ask customer for the code.");
    } finally {
      setLoading(false);
    }
  };

  // --- 1. HANDLE COMPLETE RIDE ---
  // Trigger Confirmation Modal
  const handleCompleteRide = () => {
    if (!driverData?.currentRide) return;
    setShowConfirmEnd(true);
  };

  // Actual API Call after Confirmation
  const confirmEndRide = async () => {
    setLoading(true);
    setShowConfirmEnd(false); // Close confirm, show loader if needed
    try {
      const fare = driverData.currentRide.fare;
      await completeRide(driverData.currentRide.bookingId);

      // Update local state for success modal (show earnings)
      setEarnedAmount(fare);
      setShowSuccessModal(true);

      // Refresh Status in background
      const response = await checkDriverStatus(mobile);
      const data = response.data.data;
      setDriverData(data);
      setIsOnline(data.online);

    } catch (err) {
      alert("Failed to complete ride. Check network.");
    } finally {
      setLoading(false);
    }
  };

  const closeSuccessModal = () => {
    setShowSuccessModal(false);
    setStep(1); // Go to Dashboard
  };

  // --- 2. LOGIN / STATUS CHECK ---
  const handleCheckStatus = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Real Login Call
      const { loginUser, checkDriverStatus } = require('./services/api');
      const loginRes = await loginUser(mobile, password);
      const token = loginRes.data.data;

      // 2. Save Token
      localStorage.setItem('token', token);

      // 3. Get Driver Profile (Now Authenticated)
      const response = await checkDriverStatus(mobile);
      const data = response.data.data;

      setDriverData(data);
      setIsOnline(data.online);

      if (data.currentRide) {
        setStep(1);
      } else {
        setStep(1);
      }

    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message || '';

      // Clear any invalid token
      if (status === 401 || status === 403) {
        localStorage.removeItem('token');
      }

      if (status === 404 || message.toLowerCase().includes('not found')) {
        // Driver not found -> Pre-fill mobile and go to Register
        setFormData(prev => ({ ...prev, mobileNo: mobile, password: password }));
        setStep(3);
      } else if (status === 401) {
        // Check if it's "user not found" vs "bad credentials"
        if (message.toLowerCase().includes('not found') || message.toLowerCase().includes('register')) {
          setFormData(prev => ({ ...prev, mobileNo: mobile, password: password }));
          setStep(3);
        } else {
          setError("Invalid mobile number or password");
        }
      } else if (status === 403) {
        setError("Access denied. Please check your credentials.");
      } else {
        setError('Login failed. Check connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  // --- 3. HELPERS ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  // --- Helper for Respond (Accept/Reject)
  const handleRespond = async (bookingId, accepted) => {
    setLoading(true);
    try {
      const { respondToBooking } = require('./services/api');
      await respondToBooking(bookingId, accepted);

      // Refresh Status immediately
      const response = await checkDriverStatus(mobile);
      setDriverData(response.data.data);

    } catch (err) {
      alert("Failed to respond. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const detectLocation = () => {
    if (navigator.geolocation) {
      setFormData(prev => ({ ...prev, locationName: 'Locating...' }));
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          try {
            // Use backend API instead of calling Nominatim directly
            const { getCityFromCoordinates } = require('./services/api');
            const response = await getCityFromCoordinates(lat, lng);
            const city = response.data.data;

            setFormData(prev => ({
              ...prev,
              latitude: lat,
              longitude: lng,
              locationName: city || "Location Detected"
            }));
          } catch (e) {
            // Fallback: Backend will still convert lat/lng during registration
            setFormData(prev => ({ ...prev, latitude: lat, longitude: lng, locationName: "Coordinates Found" }));
          }
        },
        () => {
          alert("Location access denied. Please enter manually.");
          setFormData(prev => ({ ...prev, locationName: '' }));
        }
      );
    }
  };


  // --- 4. SUBMIT REGISTRATION ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setFieldErrors({});  // Clear previous errors

    try {
      const payload = {
        ...formData,
        licenceNo: formData.licenseNo, // Key match fix for backend
        age: parseInt(formData.age),
        mobileNo: parseInt(formData.mobileNo),
        capacity: parseInt(formData.capacity),
        pricePerKm: parseFloat(formData.pricePerKm),
        averageSpeed: parseInt(formData.averageSpeed),
        latitude: parseFloat(formData.latitude || 0),
        longitude: parseFloat(formData.longitude || 0),
        locationName: formData.locationName
      };

      await registerDriver(payload);
      setStep(4); // Success
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      // Handle validation errors (400 Bad Request)
      if (status === 400 && data?.data) {
        // Map backend field names to frontend field names if needed
        const mappedErrors = { ...data.data };
        if (mappedErrors.licenceNo) {
          mappedErrors.licenseNo = mappedErrors.licenceNo;
          delete mappedErrors.licenceNo;
        }
        setFieldErrors(mappedErrors);
      } else {
        setError(data?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERERS ---

  // STEP 0: LOGIN
  const renderLogin = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100 relative">
      <button onClick={onBack} className="absolute top-6 left-6 text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></button>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Car className="text-white" size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Driver Portal</h2>
        <p className="text-slate-500">Login to manage rides</p>
      </div>
      <form onSubmit={handleCheckStatus} className="space-y-4">
        <input
          type="number"
          placeholder="Mobile Number"
          className="input-field driver text-center text-lg tracking-widest"
          value={mobile}
          onChange={e => setMobile(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="input-field driver text-center text-lg"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-xl">{error}</p>}
        <button disabled={loading} className="btn-primary driver">
          {loading ? 'Verifying...' : 'Continue'}
        </button>
      </form>

      {/* Sign Up Link */}
      <p className="text-center text-slate-400 text-sm mt-6">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={() => {
            // Pre-fill mobile number if user entered it on login page
            if (mobile) {
              setFormData(prev => ({ ...prev, mobileNo: mobile }));
            }
            setStep(3);
          }}
          className="text-orange-600 hover:text-orange-700 font-semibold transition-colors"
        >
          Sign up
        </button>
      </p>
    </motion.div>
  );

  // STEP 1: DASHBOARD (Unified View)
  const renderDashboard = () => {
    const ride = driverData?.currentRide;
    const isUpi = ride?.paymentType === 'UPI';

    return (
      <div className="max-w-lg w-full space-y-4 relative">
        {/* Logout Button */}
        <button
          onClick={() => setStep(0)}
          className="absolute -top-12 left-0 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium">
          <ArrowLeft size={18} /> Logout
        </button>

        {/* Driver Header Card */}
        <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <User size={24} className="text-orange-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{driverData?.name}</h2>
              <p className="text-slate-500 text-sm">{driverData?.vechileno || 'Vehicle Not Found'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* LIVE Polling Indicator */}
            {isPolling && (
              <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 rounded-full mr-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-medium text-emerald-600">LIVE</span>
              </div>
            )}
            {/* Show different status based on ride state */}
            {ride ? (
              <>
                <span className="text-xs font-medium text-orange-600">On Trip</span>
                <div className="w-3 h-3 rounded-full bg-orange-500 animate-pulse" />
              </>
            ) : (
              <>
                <span className="text-xs text-slate-500">{isOnline ? 'Online' : 'Offline'}</span>
                <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-red-500'}`} />
              </>
            )}
          </div>
        </div>

        {/* --- DYNAMIC MIDDLE SECTION --- */}
        {ride ? (
          ride.status === 'PENDING_APPROVAL' ? (
            /* CASE A: NEW REQUEST */
            <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-200 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-center">
                <h3 className="text-xl font-bold text-white">🔔 New Ride Request</h3>
                <p className="text-orange-100 text-sm">Action Required</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Route Info with connector line */}
                <div className="relative">
                  {/* Vertical connector line */}
                  <div className="absolute left-5 top-10 bottom-10 w-0.5 bg-gradient-to-b from-emerald-400 to-orange-400"></div>

                  <div className="space-y-3 relative">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 z-10">
                        <MapPin size={18} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase font-medium">Pickup</p>
                        <p className="text-slate-700 font-medium">{ride.source}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center shrink-0 z-10">
                        <Navigation size={18} className="text-orange-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 uppercase font-medium">Drop</p>
                        <p className="text-slate-700 font-medium">{ride.destination}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fare */}
                <div className="bg-orange-50 p-4 rounded-xl border border-orange-200 flex justify-between items-center">
                  <span className="text-orange-600 font-medium">Estimated Fare</span>
                  <span className="text-2xl font-bold text-orange-600">₹{ride.fare}</span>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => handleRespond(ride.bookingId, false)}
                    className="py-4 rounded-xl font-bold bg-red-50 text-red-500 border border-red-200 hover:bg-red-100 transition-colors">
                    Reject
                  </button>
                  <button
                    onClick={() => handleRespond(ride.bookingId, true)}
                    className="py-4 rounded-xl font-bold bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg transition-colors">
                    Accept
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* CASE B: ACTIVE RIDE */
            <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-center">
                <h2 className="text-white font-bold text-lg">🚗 Current Passenger</h2>
              </div>

              <div className="p-5 space-y-4">
                {/* Route with connector line */}
                <div className="relative">
                  {/* Vertical connector line */}
                  <div className="absolute left-5 top-10 bottom-10 w-0.5 bg-gradient-to-b from-emerald-400 to-orange-400"></div>

                  <div className="space-y-3 relative">
                    {/* Pickup */}
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0 z-10">
                        <MapPin size={18} className="text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-400 uppercase font-medium">Pickup</p>
                        <p className="text-slate-700 font-medium">{ride?.pickupLocation || ride?.source}</p>
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center shrink-0 z-10">
                        <Navigation size={18} className="text-orange-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-400 uppercase font-medium">Destination</p>
                        <p className="text-slate-700 font-medium">{ride?.dropLocation || ride?.destination}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-400 uppercase">Customer</span>
                    <span className="text-slate-800 font-bold">{ride?.customername}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 uppercase">Mobile</span>
                    <a href={`tel:${ride?.customermobileno}`} className="text-orange-600 font-mono font-medium">
                      {ride?.customermobileno}
                    </a>
                  </div>
                </div>

                {/* Fare */}
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200 flex justify-between items-center">
                  <span className="text-emerald-700 font-medium">Fare to Collect</span>
                  <span className="text-2xl font-bold text-emerald-600">₹{ride?.fare}</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3">
                  {ride.status === 'CONFIRMED' ? (
                    <button
                      onClick={() => setShowOtpModal(true)}
                      disabled={loading}
                      className="col-span-2 bg-orange-500 hover:bg-orange-600 py-4 rounded-xl font-bold text-white text-lg shadow-lg transition-colors"
                    >
                      🔑 Start Ride (Enter OTP)
                    </button>
                  ) : (
                    <>
                      {isUpi ? (
                        <button
                          onClick={handleShowQr}
                          disabled={loading}
                          className="bg-orange-500 hover:bg-orange-600 py-3 rounded-xl font-bold text-white text-sm transition-colors"
                        >
                          Show QR / Collect
                        </button>
                      ) : (
                        <button
                          onClick={handleCompleteRide}
                          disabled={loading}
                          className="bg-emerald-500 hover:bg-emerald-600 py-3 rounded-xl font-bold text-white text-sm transition-colors"
                        >
                          {loading ? '...' : 'Complete Ride'}
                        </button>
                      )}
                      <button className="bg-slate-700 hover:bg-slate-800 py-3 rounded-xl font-bold text-white text-sm transition-colors">
                        Navigate
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        ) : (
          /* CASE C: IDLE (Online/Offline Toggle) */
          <button
            onClick={async () => {
              setLoading(true);
              try {
                const { toggleDriverAvailability } = require('./services/api');
                await toggleDriverAvailability(mobile, !isOnline);
                setIsOnline(!isOnline);
              } catch (e) {
                alert("Failed to update status");
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            className={`w-full py-10 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 bg-white shadow-lg ${isOnline
              ? 'border-emerald-400'
              : 'border-slate-200 hover:border-orange-300'
              }`}
          >
            <div className={`w-20 h-20 rounded-full flex items-center justify-center ${isOnline ? 'bg-emerald-100' : 'bg-slate-100'}`}>
              <Power size={40} className={isOnline ? 'text-emerald-500' : 'text-slate-400'} />
            </div>
            <span className={`text-2xl font-bold ${isOnline ? 'text-emerald-600' : 'text-slate-700'}`}>
              {isOnline ? 'YOU ARE ONLINE' : 'GO ONLINE'}
            </span>
            <span className="text-sm text-slate-400">
              {isOnline ? '🔍 Searching for rides...' : 'Tap to start accepting rides'}
            </span>
          </button>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-lg border border-slate-100 text-center">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Today's Earnings</p>
            <p className="text-2xl font-bold text-slate-800">₹{(driverData?.earnings || 0).toFixed(2)}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-lg border border-slate-100 text-center">
            <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Rides Completed</p>
            <p className="text-2xl font-bold text-slate-800">{driverData?.totalRides || 0}</p>
          </div>
        </div>
      </div>
    );
  };

  // STEP 3: REGISTRATION
  const renderRegistration = () => {
    // Helper for field error display
    const FieldError = ({ field }) => {
      if (!fieldErrors[field]) return null;
      return (
        <div className="flex items-center gap-1 mt-1 text-red-500 text-xs">
          <AlertCircle size={12} />
          <span>{fieldErrors[field]}</span>
        </div>
      );
    };

    // Helper for input class with error styling
    const getInputClass = (field, extraClass = '') => {
      const hasError = fieldErrors[field];
      const base = `input-field driver ${extraClass}`;
      return hasError ? `${base} border-red-400 focus:border-red-500 focus:ring-red-200` : base;
    };

    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-lg w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100 relative h-[80vh] overflow-y-auto no-scrollbar">
        <button onClick={() => setStep(0)} className="mb-4 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium"><ArrowLeft size={16} /> Back to Login</button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
            <User className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">New Driver</h2>
            <p className="text-slate-500 text-sm">Create your driver account</p>
          </div>
        </div>

        {/* Show general error banner if there are validation errors */}
        {Object.keys(fieldErrors).length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>Please fix the highlighted errors below to continue.</span>
          </div>
        )}

        <div className="space-y-4">
          {/* Personal Details Section */}
          <div className="flex items-center gap-2 mb-2">
            <User size={16} className="text-orange-500" />
            <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider">Personal Details</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <input name="name" placeholder="Full Name" className={getInputClass('name')} onChange={handleChange} value={formData.name} />
              <FieldError field="name" />
            </div>
            <div>
              <input name="age" placeholder="Age" type="number" className={getInputClass('age')} onChange={handleChange} value={formData.age} />
              <FieldError field="age" />
            </div>
            <div>
              <select name="gender" className={getInputClass('gender')} onChange={handleChange} value={formData.gender}>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <FieldError field="gender" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <input name="mobileNo" placeholder="Mobile Number" value={formData.mobileNo} className={getInputClass('mobileNo')} onChange={handleChange} />
              <FieldError field="mobileNo" />
            </div>
            <div>
              <input name="mail" placeholder="Email" type="email" className={getInputClass('mail')} onChange={handleChange} value={formData.mail} />
              <FieldError field="mail" />
            </div>
            <div className="col-span-2">
              <input name="password" placeholder="Password (min 6 characters)" type="password" className={getInputClass('password')} onChange={handleChange} value={formData.password} />
              <FieldError field="password" />
            </div>
          </div>

          <div>
            <input name="licenseNo" placeholder="Driving License No" className={getInputClass('licenseNo')} onChange={handleChange} value={formData.licenseNo} />
            <FieldError field="licenseNo" />
          </div>
          <div>
            <input name="upiId" placeholder="UPI ID (e.g. name@upi)" className={getInputClass('upiId')} onChange={handleChange} value={formData.upiId} />
            <FieldError field="upiId" />
          </div>

          {/* Vehicle Details Section */}
          <div className="flex items-center gap-2 mt-6 mb-2">
            <Car size={16} className="text-orange-500" />
            <h3 className="text-sm font-bold text-orange-600 uppercase tracking-wider">Vehicle Details</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <input name="vehicleName" placeholder="Vehicle Name (e.g. Swift)" className={getInputClass('vehicleName')} onChange={handleChange} value={formData.vehicleName} />
              <FieldError field="vehicleName" />
            </div>
            <div>
              <input name="model" placeholder="Model Year" className={getInputClass('model')} onChange={handleChange} value={formData.model} />
              <FieldError field="model" />
            </div>
            <div>
              <input name="vehicleNo" placeholder="Plate No (KA-01-AB-1234)" className={getInputClass('vehicleNo')} onChange={handleChange} value={formData.vehicleNo} />
              <FieldError field="vehicleNo" />
            </div>
            <div>
              <select name="type" className={getInputClass('type')} onChange={handleChange} value={formData.type}>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Auto">Auto</option>
              </select>
              <FieldError field="type" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <input name="capacity" placeholder="Seats" type="number" className={getInputClass('capacity')} onChange={handleChange} value={formData.capacity} />
              <FieldError field="capacity" />
            </div>
            <div>
              <input name="pricePerKm" placeholder="₹/km" type="number" className={getInputClass('pricePerKm')} onChange={handleChange} value={formData.pricePerKm} />
              <FieldError field="pricePerKm" />
            </div>
            <div>
              <input name="averageSpeed" placeholder="Avg Speed" type="number" className={getInputClass('averageSpeed')} onChange={handleChange} value={formData.averageSpeed} />
              <FieldError field="averageSpeed" />
            </div>
          </div>

          {/* Location Section */}
          <div className="bg-orange-50 p-4 rounded-xl border border-orange-200 mt-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-orange-700 font-medium flex items-center gap-2">
                <MapPin size={14} /> Base Location
              </span>
              <button type="button" onClick={detectLocation} className="text-xs text-orange-600 hover:text-orange-700 flex items-center gap-1 font-medium">
                <Crosshair size={12} /> Detect Me
              </button>
            </div>
            <input name="locationName" placeholder="City or Area (e.g. Indiranagar)" className={getInputClass('locationName', 'w-full bg-white')} value={formData.locationName} onChange={handleChange} />
            <FieldError field="locationName" />
          </div>

          {/* General Error */}
          {error && <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-xl">{error}</p>}

          {/* Submit Button */}
          <button onClick={handleSubmit} disabled={loading} className="btn-primary driver mt-4">
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-20">
      {step === 0 && renderLogin()}
      {step === 1 && renderDashboard()}
      {step === 3 && renderRegistration()}
      {step === 4 && (
        <div className="text-center bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-emerald-500" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Registration Successful!</h2>
          <p className="text-slate-500 mb-6">Your driver account has been created.</p>
          <button onClick={() => setStep(0)} className="btn-primary driver">Login Now</button>
        </div>
      )}

      {/* --- CONFIRMATION MODAL --- */}
      {showConfirmEnd && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl border border-slate-100">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="text-amber-500" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">End Trip?</h3>
            <p className="text-slate-500 text-sm mb-6">Are you sure you have reached the destination and collected payment?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowConfirmEnd(false)}
                className="py-3 rounded-xl font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                Cancel
              </button>
              <button
                onClick={confirmEndRide}
                className="py-3 rounded-xl font-bold bg-emerald-500 text-white hover:bg-emerald-600 transition-colors">
                Yes, Complete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- SUCCESS MODAL --- */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl border border-emerald-200 relative overflow-hidden"
          >
            <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <CheckCircle className="text-white" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Ride Completed!</h2>
            <p className="text-emerald-600 font-medium mb-6">Payment Verified</p>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 mb-6">
              <p className="text-slate-400 text-xs uppercase mb-1">Earnings Added</p>
              <p className="text-3xl font-bold text-slate-800 flex items-center justify-center gap-2">
                <Wallet size={24} className="text-emerald-500" /> ₹{earnedAmount}
              </p>
            </div>

            <button
              onClick={closeSuccessModal}
              className="w-full py-4 rounded-xl font-bold bg-slate-800 text-white hover:bg-slate-700 transition-colors"
            >
              Back to Dashboard
            </button>
          </motion.div>
        </div>
      )}

      {/* --- QR MODAL --- */}
      {showQr && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center relative shadow-2xl border border-slate-100">
            <button onClick={() => setShowQr(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-2xl">&times;</button>
            <h3 className="text-slate-800 text-xl font-bold mb-2">Scan to Pay</h3>
            {driverData?.currentRide?.fare && (
              <p className="text-slate-500 mb-4">Amount: <span className="font-bold text-emerald-600">₹{driverData.currentRide.fare}</span></p>
            )}

            <div className="flex justify-center mb-4 min-h-[250px] items-center">
              {qrLoading ? (
                <div className="animate-spin w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full"></div>
              ) : (
                qrData?.qrCodeImage ? (
                  <img src={`data:image/png;base64,${qrData.qrCodeImage}`} alt="UPI QR" className="w-64 h-64 object-contain" />
                ) : <p className="text-red-500">Error Loading QR</p>
              )}
            </div>
            <button onClick={() => { setShowQr(false); handleCompleteRide(); }} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold transition-colors">Payment Received</button>
          </div>
        </div>
      )}

      {/* --- OTP MODAL --- */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl p-6 w-full max-w-sm text-center relative shadow-2xl border border-orange-200">
            <button onClick={() => setShowOtpModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">&times;</button>

            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🔑</span>
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Enter OTP to Start</h3>
            <p className="text-slate-500 text-sm mb-6">Ask customer for the 4-digit code</p>

            <div className="flex justify-center mb-6">
              <input
                type="tel"
                maxLength={4}
                className="bg-slate-50 border-2 border-slate-200 text-slate-800 text-3xl font-bold tracking-[1rem] text-center w-full py-4 rounded-xl focus:border-orange-500 outline-none transition-colors"
                value={inputOtp}
                onChange={(e) => setInputOtp(e.target.value.replace(/[^0-9]/g, ''))}
                autoFocus
              />
            </div>

            <button
              onClick={handleVerifyOtp}
              disabled={loading || inputOtp.length !== 4}
              className="w-full bg-orange-500 disabled:bg-slate-200 disabled:text-slate-400 text-white py-4 rounded-xl font-bold text-lg hover:bg-orange-600 transition-colors"
            >
              {loading ? 'Verifying...' : 'Start Trip'}
            </button>
          </motion.div>
        </div>
      )}

    </div>
  );
};

export default DriverPortal;