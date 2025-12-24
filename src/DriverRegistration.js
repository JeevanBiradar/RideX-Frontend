import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Car, Power, MapPin, Crosshair, ArrowLeft, Navigation, AlertTriangle, CheckCircle, Wallet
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
      const response = await checkDriverStatus(mobile);
      const data = response.data.data;

      setDriverData(data);
      setIsOnline(data.online);

      if (data.currentRide) {
        setStep(1); // Stay on Dashboard (Unified View)
      } else {
        setStep(1); // Go to Dashboard
      }

    } catch (err) {
      if (err.response?.status === 404) {
        // Driver not found -> Pre-fill mobile and go to Register
        setFormData(prev => ({ ...prev, mobileNo: mobile }));
        setStep(3);
      } else {
        setError('Connection failed. Server might be down.');
      }
    } finally {
      setLoading(false);
    }
  };

  // --- 3. HELPERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await res.json();
            const address = data.address;
            const placeName = address.city || address.town || address.village || address.suburb || "Unknown";

            setFormData(prev => ({
              ...prev,
              latitude: lat,
              longitude: lng,
              locationName: placeName
            }));
          } catch (e) {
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
    try {
      const payload = {
        ...formData,
        licenceNo: formData.licenseNo, // Key match fix for backend
        age: parseInt(formData.age),
        mobileNo: parseInt(formData.mobileNo),
        capacity: parseInt(formData.capacity),
        pricePerKm: parseFloat(formData.pricePerKm),
        averageSpeed: parseInt(formData.averageSpeed),
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        locationName: formData.locationName
      };

      await registerDriver(payload);
      setStep(4); // Success
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERERS ---

  // STEP 0: LOGIN
  const renderLogin = () => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full glass-panel p-8 relative">
      <button onClick={onBack} className="absolute top-6 left-6 text-gray-400 hover:text-white"><ArrowLeft size={20} /></button>
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Car className="text-purple-400" size={32} />
        </div>
        <h2 className="text-2xl font-bold">Driver Portal</h2>
        <p className="text-gray-400">Login to manage rides</p>
      </div>
      <form onSubmit={handleCheckStatus} className="space-y-4">
        <input
          type="number"
          placeholder="Mobile Number"
          className="input-field text-center text-lg tracking-widest"
          value={mobile}
          onChange={e => setMobile(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="input-field text-center text-lg tracking-widest"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        <button disabled={loading} className="btn-primary bg-gradient-to-r from-purple-600 to-blue-600">
          {loading ? 'Verifying...' : 'Continue'}
        </button>
      </form>
    </motion.div>
  );

  // STEP 1: DASHBOARD (Unified View)
  const renderDashboard = () => {
    const ride = driverData?.currentRide;
    const isUpi = ride?.paymentType === 'UPI';

    return (
      <div className="max-w-lg w-full space-y-4 relative">
        {/* Header */}
        <button
          onClick={() => setStep(0)}
          className="absolute -top-12 left-0 text-gray-400 hover:text-white flex items-center gap-2">
          <ArrowLeft size={20} /> Logout
        </button>

        <div className="glass-panel p-6 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">{driverData?.name}</h2>
            <p className="text-gray-400 text-sm">{driverData?.vechileno || 'Vehicle Not Found'}</p>
          </div>
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-red-500'}`} />
        </div>

        {/* --- DYNAMIC MIDDLE SECTION --- */}
        {ride ? (
          ride.status === 'PENDING_APPROVAL' ? (
            /* CASE A: NEW REQUEST */
            <div className="w-full bg-blue-600/20 border border-blue-500 rounded-3xl p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white">New Ride Request</h3>
                  <p className="text-blue-300 text-sm">Action Required</p>
                </div>
                <div className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded">PENDING</div>
              </div>

              <div className="space-y-2 mb-6 text-sm">
                <p className="text-gray-300"><span className="text-gray-500">Pickup:</span> {ride.source}</p>
                <p className="text-gray-300"><span className="text-gray-500">Drop:</span> {ride.destination}</p>
                <p className="text-gray-300"><span className="text-gray-500">Fare:</span> ₹{ride.fare}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleRespond(ride.bookingId, false)}
                  className="py-3 rounded-xl font-bold bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30">
                  Reject
                </button>
                <button
                  onClick={() => handleRespond(ride.bookingId, true)}
                  className="py-3 rounded-xl font-bold bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-500/20">
                  Accept
                </button>
              </div>
            </div>
          ) : (
            /* CASE B: ACTIVE RIDE (Embedded) */
            <div className="glass-panel border-purple-500/50 p-0 overflow-hidden">
              <div className="bg-purple-600 p-4 text-center">
                <h2 className="text-white font-bold text-lg">Current Passenger</h2>
              </div>

              <div className="p-4 space-y-4">
                {/* Route */}
                <div className="space-y-3 relative text-sm">
                  <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-gray-700 -z-10"></div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600 shrink-0">
                      <MapPin size={14} className="text-blue-400" />
                    </div>
                    <p className="text-white truncate">{ride?.pickupLocation || ride?.source}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center border border-gray-600 shrink-0">
                      <Navigation size={14} className="text-purple-400" />
                    </div>
                    <p className="text-white truncate">{ride?.dropLocation || ride?.destination}</p>
                  </div>
                </div>

                {/* Customer */}
                <div className="bg-gray-800/50 p-3 rounded-xl border border-gray-700 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <p className="text-gray-400">Customer</p>
                    <p className="text-white font-bold text-sm">{ride?.customername}</p>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-gray-400">Mobile</p>
                    <p className="text-white font-mono">{ride?.customermobileno}</p>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg">
                  <span className="text-gray-400 text-xs">Fare to Collect</span>
                  <span className="text-green-400 font-bold text-lg">₹{ride?.fare}</span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2">
                  {ride.status === 'CONFIRMED' ? (
                    <button
                      onClick={() => setShowOtpModal(true)}
                      disabled={loading}
                      className="col-span-2 bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold text-lg animate-pulse"
                    >
                      Start Ride (Enter OTP)
                    </button>
                  ) : (
                    <>
                      {isUpi ? (
                        <button onClick={handleShowQr} disabled={loading} className="bg-purple-600 hover:bg-purple-500 py-3 rounded-xl font-bold text-sm">Show QR / Collect</button>
                      ) : (
                        <button onClick={handleCompleteRide} disabled={loading} className="bg-green-600 hover:bg-green-500 py-3 rounded-xl font-bold text-sm">{loading ? '...' : 'Complete Ride'}</button>
                      )}
                      <button className="bg-gray-700 hover:bg-gray-600 py-3 rounded-xl font-bold text-sm text-gray-300">Navigate</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )
        ) : (
          /* CASE C: IDLE (Online/Offline) */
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
            className={`w-full py-8 rounded-3xl border transition-all flex flex-col items-center justify-center gap-2 ${isOnline
              ? 'bg-green-500/10 border-green-500/50 text-green-400 hover:bg-green-500/20'
              : 'bg-red-500/10 border-red-500/50 text-red-400 hover:bg-red-500/20'
              }`}
          >
            <Power size={48} />
            <span className="text-2xl font-bold">{isOnline ? 'YOU ARE ONLINE' : 'GO ONLINE'}</span>
            <span className="text-sm opacity-70">{isOnline ? 'Searching for rides...' : 'You are currently offline'}</span>
          </button>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-900/60 p-4 rounded-2xl border border-gray-700 text-center">
            <p className="text-gray-400 text-xs uppercase">Today's Earnings</p>
            <p className="text-2xl font-bold text-white">₹{driverData?.earnings || 0}</p>
          </div>
          <div className="bg-gray-900/60 p-4 rounded-2xl border border-gray-700 text-center">
            <p className="text-gray-400 text-xs uppercase">Rides Completed</p>
            <p className="text-2xl font-bold text-white">{driverData?.totalRides || 0}</p>
          </div>
        </div>
      </div>
    );
  };

  // STEP 3: REGISTRATION
  const renderRegistration = () => (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-lg w-full glass-panel p-8 relative h-[80vh] overflow-y-auto no-scrollbar">
      <button onClick={() => setStep(0)} className="mb-4 text-gray-400 hover:text-white flex items-center gap-2"><ArrowLeft size={16} /> Back to Login</button>
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <User className="text-purple-400" /> New Driver Registration
      </h2>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <input name="name" placeholder="Full Name" className="col-span-2 input-field" onChange={handleChange} value={formData.name} />
          <input name="age" placeholder="Age" type="number" className="input-field" onChange={handleChange} value={formData.age} />
          <select name="gender" className="input-field" onChange={handleChange} value={formData.gender}>
            <option value="Male" className="text-black">Male</option>
            <option value="Female" className="text-black">Female</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <input name="mobileNo" placeholder="Mobile" value={formData.mobileNo} className="input-field" onChange={handleChange} />
          <input name="mail" placeholder="Email" type="email" className="input-field" onChange={handleChange} value={formData.mail} />
          <input name="password" placeholder="Password" type="password" className="input-field" onChange={handleChange} value={formData.password} />
        </div>

        <input name="licenseNo" placeholder="License No" className="input-field" onChange={handleChange} value={formData.licenseNo} />
        <input name="upiId" placeholder="UPI ID" className="input-field" onChange={handleChange} value={formData.upiId} />

        <h3 className="text-lg font-bold pt-4 text-purple-300">Vehicle Details</h3>
        <div className="grid grid-cols-2 gap-4">
          <input name="vehicleName" placeholder="Vehicle Name" className="input-field" onChange={handleChange} value={formData.vehicleName} />
          <input name="model" placeholder="Model Year" className="input-field" onChange={handleChange} value={formData.model} />
          <input name="vehicleNo" placeholder="Plate No" className="input-field" onChange={handleChange} value={formData.vehicleNo} />
          <select name="type" className="input-field" onChange={handleChange} value={formData.type}>
            <option value="Sedan" className="text-black">Sedan</option>
            <option value="SUV" className="text-black">SUV</option>
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <input name="capacity" placeholder="Seats" type="number" className="input-field" onChange={handleChange} value={formData.capacity} />
          <input name="pricePerKm" placeholder="₹/km" type="number" className="input-field" onChange={handleChange} value={formData.pricePerKm} />
          <input name="averageSpeed" placeholder="Speed" type="number" className="input-field" onChange={handleChange} value={formData.averageSpeed} />
        </div>

        {/* Location */}
        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mt-4">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-gray-400 flex items-center gap-2"><MapPin size={14} /> Base Location</span>
            <button type="button" onClick={detectLocation} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
              <Crosshair size={12} /> Detect Me
            </button>
          </div>
          <div className="mt-2">
            <input name="locationName" placeholder="City or Base Location (e.g. Indiranagar)" className="input-field w-full" value={formData.locationName} onChange={handleChange} />
          </div>
        </div>

        <button onClick={handleSubmit} className="btn-primary mt-4">Submit Registration</button>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-20">
      {step === 0 && renderLogin()}
      {step === 1 && renderDashboard()}
      {step === 3 && renderRegistration()}
      {step === 4 && (
        <div className="text-center">
          <h2 className="text-2xl font-bold text-green-400 mb-4">Registration Successful!</h2>
          <button onClick={() => setStep(0)} className="btn-primary">Login Now</button>
        </div>
      )}

      {/* --- CONFIRMATION MODAL --- */}
      {showConfirmEnd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-6">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-gray-700 rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl">
            <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="text-yellow-500" size={32} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">End Trip?</h3>
            <p className="text-gray-400 text-sm mb-6">Are you sure you have reached the destination and collected payment?</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowConfirmEnd(false)}
                className="py-3 rounded-xl font-semibold bg-gray-800 text-gray-300 hover:bg-gray-700">
                Cancel
              </button>
              <button
                onClick={confirmEndRide}
                className="py-3 rounded-xl font-bold bg-green-600 text-white hover:bg-green-500 shadow-lg shadow-green-500/20">
                Yes, Complete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- SUCCESS MODAL --- */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gray-900 border border-green-500/30 rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_0_50px_rgba(34,197,94,0.2)] relative overflow-hidden"
          >
            {/* Confetti / Shine effect background */}
            <div className="absolute inset-0 bg-gradient-to-b from-green-500/10 to-transparent pointer-events-none"></div>

            <div className="relative z-10">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-500/40 animate-bounce">
                <CheckCircle className="text-white" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">Ride Completed!</h2>
              <p className="text-green-400 font-medium mb-6">Payment Verified</p>

              <div className="bg-gray-800/50 p-4 rounded-2xl border border-gray-700 mb-6">
                <p className="text-gray-400 text-xs uppercase mb-1">Earnings Added</p>
                <p className="text-3xl font-bold text-white flex items-center justify-center gap-2">
                  <Wallet size={24} className="text-gray-500" /> ₹{earnedAmount}
                </p>
              </div>

              <button
                onClick={closeSuccessModal}
                className="w-full py-4 rounded-xl font-bold bg-white text-black hover:bg-gray-200 shadow-xl transition-all"
              >
                Back to Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {/* --- QR MODAL --- */}
      {showQr && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center relative">
            <button onClick={() => setShowQr(false)} className="absolute top-2 right-2 text-gray-500 p-2 text-2xl">&times;</button>
            <h3 className="text-black text-xl font-bold mb-2">Scan to Pay</h3>
            {driverData?.currentRide?.fare && (
              <p className="text-gray-600 mb-4">Amount: <span className="font-bold">₹{driverData.currentRide.fare}</span></p>
            )}

            <div className="flex justify-center mb-4 min-h-[250px] items-center">
              {qrLoading ? (
                <div className="animate-spin w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full"></div>
              ) : (
                qrData?.qrCodeImage ? (
                  <img src={`data:image/png;base64,${qrData.qrCodeImage}`} alt="UPI QR" className="w-64 h-64 object-contain" />
                ) : <p className="text-red-500">Error Loading QR</p>
              )}
            </div>
            <button onClick={() => { setShowQr(false); handleCompleteRide(); }} className="w-full bg-green-600 text-white py-3 rounded-xl font-bold">Payment Received</button>
          </div>
        </div>
      )}

      {/* --- OTP MODAL --- */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-blue-500/50 rounded-3xl p-6 w-full max-w-sm text-center relative shadow-2xl">
            <button onClick={() => setShowOtpModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white">&times;</button>

            <h3 className="text-xl font-bold text-white mb-2">Enter OTP to Start</h3>
            <p className="text-gray-400 text-sm mb-6">Ask customer for the 4-digit code</p>

            <div className="flex justify-center mb-6">
              <input
                type="tel"
                maxLength={4}
                className="bg-gray-800 border border-gray-600 text-white text-3xl font-bold tracking-[1rem] text-center w-full py-4 rounded-xl focus:border-blue-500 outline-none"
                value={inputOtp}
                onChange={(e) => setInputOtp(e.target.value.replace(/[^0-9]/g, ''))}
                autoFocus
              />
            </div>

            <button
              onClick={handleVerifyOtp}
              disabled={loading || inputOtp.length !== 4}
              className="w-full bg-blue-600 disabled:bg-gray-700 disabled:text-gray-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-500 transition-all"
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