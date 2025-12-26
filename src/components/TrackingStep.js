import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, ShieldCheck, RefreshCw, MapPin, Navigation } from 'lucide-react';
import { checkCustomerStatus } from '../services/api';
import AlertModal from './AlertModal';

const TrackingStep = ({ activeBooking, setStep, setActiveBooking }) => {
    const [refreshing, setRefreshing] = useState(false);

    // Modal State
    const [modal, setModal] = useState({
        open: false,
        type: 'info',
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
            const res = await checkCustomerStatus(activeBooking.customermobileno);
            if (res.data.data.activeBooking) {
                setActiveBooking(res.data.data.activeBooking);
            } else {
                showModal('info', 'Ride Ended', 'The ride has been completed.', () => {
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
            'Are you sure? Frequent cancellations may incur a penalty.',
            confirmCancel,
            'Yes, Cancel'
        );
    };

    const confirmCancel = async () => {
        try {
            const { cancelBooking } = require('../services/api');
            const res = await cancelBooking(activeBooking.bookingId || activeBooking.id);
            showModal('success', 'Cancelled', res.data.data, () => {
                setStep(1);
                setActiveBooking(null);
            }, 'Okay');
        } catch (e) {
            showModal('error', 'Cancellation Failed', e.response?.data?.message || e.message);
        }
    };

    // Status Display
    const getStatusDisplay = () => {
        const s = activeBooking?.status;
        if (s === 'PENDING_APPROVAL') return { text: 'Finding Driver...', color: 'bg-amber-500' };
        if (s === 'CONFIRMED') return { text: 'Driver Coming', color: 'bg-emerald-500' };
        if (s === 'IN_TRIP') return { text: 'On Trip', color: 'bg-blue-500' };
        if (s === 'COMPLETED') return { text: 'Ride Ended', color: 'bg-slate-500' };
        return { text: s || 'Active', color: 'bg-emerald-500' };
    };

    const status = getStatusDisplay();

    return (
        <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md mx-auto w-full bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100"
        >

            {/* Header */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 relative">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Ride Status</p>
                        <div className="flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${status.color} opacity-75`}></span>
                                <span className={`relative inline-flex rounded-full h-3 w-3 ${status.color}`}></span>
                            </span>
                            <h2 className="text-xl font-bold text-slate-800">{status.text}</h2>
                        </div>
                    </div>
                    <button
                        onClick={handleRefresh}
                        className={`p-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200 shadow-sm ${refreshing ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={18} className="text-emerald-600" />
                    </button>
                </div>
            </div>

            <div className="p-6 space-y-5">

                {/* Driver Card */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                    <div className="w-14 h-14 bg-slate-200 rounded-full flex items-center justify-center">
                        <User size={28} className="text-slate-500" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-800">{activeBooking?.drivername || 'Finding Driver...'}</h3>
                        <p className="text-sm text-slate-500">{activeBooking?.vehicleNo}</p>
                        <div className="flex items-center gap-1 mt-1">
                            <ShieldCheck size={12} className="text-emerald-500" />
                            <span className="text-xs text-emerald-600 font-medium">Verified Driver</span>
                        </div>
                    </div>
                    <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center cursor-pointer hover:bg-emerald-200 transition-colors">
                        <Phone size={18} className="text-emerald-600" />
                    </div>
                </div>

                {/* Route */}
                <div className="space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                            <MapPin size={18} className="text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Pickup</p>
                            <p className="text-slate-700 font-medium">{activeBooking?.pickupLocation || activeBooking?.source}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                            <Navigation size={18} className="text-slate-500" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Destination</p>
                            <p className="text-slate-700 font-medium">{activeBooking?.dropLocation || activeBooking?.destination}</p>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl text-center border border-slate-100">
                        <p className="text-slate-400 text-xs uppercase mb-1">Est. Fare</p>
                        <p className="text-2xl font-bold text-slate-800">₹{activeBooking?.fare}</p>
                    </div>
                    {activeBooking?.otp && (
                        <div className="bg-amber-50 p-4 rounded-xl text-center border border-amber-200">
                            <p className="text-amber-600 text-xs uppercase mb-1">Start OTP</p>
                            <p className="text-2xl font-bold text-amber-600 tracking-widest">{activeBooking.otp}</p>
                        </div>
                    )}
                </div>

                {/* Actions */}
                <button
                    onClick={() => { setStep(0); setActiveBooking(null); }}
                    className="w-full py-3 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 border border-slate-200 transition-colors"
                >
                    End Session / Book New
                </button>

                {(activeBooking?.status === 'PENDING_APPROVAL' || activeBooking?.status === 'CONFIRMED') && (
                    <button
                        onClick={handleCancelClick}
                        className="w-full py-3 rounded-xl text-sm font-bold text-red-500 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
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
