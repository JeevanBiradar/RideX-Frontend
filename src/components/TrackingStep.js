import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, ShieldCheck, RefreshCw } from 'lucide-react';
import { checkCustomerStatus } from '../services/api';
import AlertModal from './AlertModal';

const TrackingStep = ({ activeBooking, setStep, setActiveBooking }) => {
    const [refreshing, setRefreshing] = useState(false);

    // Modal State
    const [modal, setModal] = useState({
        open: false,
        type: 'info', // success, error, warning, info
        title: '',
        message: '',
        onConfirm: null,
        confirmText: 'Confirm'
    });

    const closeModal = () => setModal(prev => ({ ...prev, open: false }));

    const showModal = (type, title, message, onConfirm = null, confirmText = 'Okay') => {
        setModal({ open: true, type, title, message, onConfirm, confirmText });
    };

    // Manual Refresh Handler
    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            const res = await checkCustomerStatus(activeBooking.customermobileno); // Assuming we have mobile or id
            if (res.data.data.activeBooking) {
                setActiveBooking(res.data.data.activeBooking);
            } else {
                // Ride ended?
                showModal('info', 'Ride Ended', 'The ride seems to have ended.', () => {
                    setStep(1);
                    setActiveBooking(null);
                }, 'Go to Search');
            }
        } catch (err) {
            console.error(err);
        } finally {
            setRefreshing(false);
        }
    };

    // Cancel Ride Logic
    const handleCancelClick = () => {
        showModal(
            'warning',
            'Cancel Ride?',
            'Are you sure you want to cancel? Frequent cancellations may incur a penalty.',
            confirmCancel,
            'Yes, Cancel'
        );
    };

    const confirmCancel = async () => {
        try {
            const { cancelBooking } = require('../services/api');
            const res = await cancelBooking(activeBooking.bookingId || activeBooking.id);

            // Show Success Modal
            // We use setTimeout to allow opacity transition if needed, but direct update works with Framer AnimatePresence often.
            // Better to close current and open new one, or just update state.
            showModal('success', 'Cancelled', res.data.data, () => {
                setStep(1);
                setActiveBooking(null);
            }, 'Okay');

        } catch (e) {
            showModal('error', 'Cancellation Failed', e.response?.data?.message || e.message);
        }
    };

    return (
        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-md mx-auto w-full glass-panel overflow-hidden relative z-20">

            {/* Header / Map Placeholder */}
            <div className="h-32 bg-gray-800 relative w-full overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/0,0,10,0/600x200?access_token=YOUR_TOKEN')] bg-cover bg-center opacity-40 grayscale" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-900/90" />

                <div className="absolute bottom-4 left-6 right-6 flex justify-between items-end">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Status</p>
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            <h2 className="text-xl font-bold text-white shadow-black drop-shadow-lg">
                                {(() => {
                                    const s = activeBooking?.status;
                                    if (s === 'PENDING_APPROVAL') return 'Finding Driver...';
                                    if (s === 'CONFIRMED') return 'Driver Coming';
                                    if (s === 'IN_TRIP') return 'On Trip';
                                    if (s === 'COMPLETED') return 'Ride Ended';
                                    return s || 'ON TRIP';
                                })()}
                            </h2>
                        </div>
                    </div>
                    <button onClick={handleRefresh} className={`p-2 rounded-full bg-gray-800/80 hover:bg-gray-700 border border-gray-600 ${refreshing ? 'animate-spin' : ''}`}>
                        <RefreshCw size={18} className="text-blue-400" />
                    </button>
                </div>
            </div>

            <div className="p-6 space-y-6">

                {/* Driver Card */}
                <div className="p-4 rounded-2xl bg-gray-800/40 border border-gray-700/50 flex items-center gap-4">
                    <div className="w-14 h-14 bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-600 overflow-hidden">
                        <User size={30} className="text-gray-400" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-white">{activeBooking?.drivername || 'Driver Assigned'}</h3>
                        <p className="text-sm text-gray-400">{activeBooking?.vehicleNo}</p>
                        <div className="flex items-center gap-1 mt-1">
                            <ShieldCheck size={12} className="text-green-500" />
                            <span className="text-xs text-green-500 font-medium">Verified Driver</span>
                        </div>
                    </div>
                    <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center cursor-pointer hover:bg-green-500/30">
                        <Phone size={18} className="text-green-500" />
                    </div>
                </div>

                {/* Timeline Visual */}
                <div className="relative pl-4 space-y-8">
                    <div className="absolute left-[23px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-gray-700 -z-10"></div>

                    {/* Pickup */}
                    <div className="flex items-start gap-4 group">
                        <div className="w-5 h-5 mt-1 rounded-full bg-blue-500 border-4 border-gray-900 shadow-[0_0_10px_rgba(59,130,246,0.5)] z-10 shrink-0" />
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Pickup</p>
                            <p className="text-white font-medium">{activeBooking?.pickupLocation || activeBooking?.source}</p>
                        </div>
                    </div>

                    {/* Drop */}
                    <div className="flex items-start gap-4 group">
                        <div className="w-5 h-5 mt-1 rounded-full bg-gray-700 border-4 border-gray-900 z-10 shrink-0 group-hover:bg-purple-500 transition-colors" />
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">Destination</p>
                            <p className="text-white font-medium">{activeBooking?.dropLocation || activeBooking?.destination}</p>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-800/30 p-3 rounded-xl border border-gray-700/30 text-center">
                        <p className="text-gray-500 text-xs uppercase mb-1">Est. Fare</p>
                        <p className="text-xl font-bold text-white">₹{activeBooking?.fare}</p>
                    </div>
                    {activeBooking?.otp && (
                        <div className="bg-gray-800/30 p-3 rounded-xl border border-gray-700/30 text-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-yellow-500/5 animate-pulse" />
                            <p className="text-gray-500 text-xs uppercase mb-1">Start OTP</p>
                            <p className="text-xl font-bold text-yellow-500 tracking-widest">{activeBooking.otp}</p>
                        </div>
                    )}
                </div>

                <button onClick={() => { setStep(0); setActiveBooking(null); }} className="w-full py-3 rounded-xl text-sm font-medium text-gray-500 hover:text-white hover:bg-gray-800 transition-colors">
                    End Session / Book New
                </button>

                {/* CANCEL BUTTON */}
                {(activeBooking?.status === 'PENDING_APPROVAL' || activeBooking?.status === 'CONFIRMED') && (
                    <button
                        onClick={handleCancelClick}
                        className="w-full py-3 rounded-xl text-sm font-bold text-red-500 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 transition-colors mt-2"
                    >
                        Cancel Ride
                    </button>
                )}
            </div>

            <AlertModal
                isOpen={modal.open}
                type={modal.type}
                title={modal.title}
                message={modal.message}
                onConfirm={modal.onConfirm}
                confirmText={modal.confirmText}
                onClose={closeModal}
            />
        </motion.div>
    );
};
export default TrackingStep;
