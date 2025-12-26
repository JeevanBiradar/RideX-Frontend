import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, MapPin, Navigation, User, Car, CreditCard } from 'lucide-react';

const SuccessStep = ({ bookingDetails, tripDistance, setStep, setBookingDetails, setActiveBooking, activeBooking }) => {

    const handleTrack = () => {
        const activeRide = {
            bookingId: bookingDetails.bookingId,
            customername: "You",
            customermobileno: 0,
            source: bookingDetails.source,
            destination: bookingDetails.destination,
            drivername: bookingDetails.driverName,
            vehicleNo: bookingDetails.vehicleNo,
            status: bookingDetails.status,
            fare: bookingDetails.fare,
            paymentType: 'Loading...'
        };
        setActiveBooking(activeRide);
        setStep(4);
    };

    return (
        <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-lg mx-auto w-full bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100"
        >
            {/* Success Header */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-8 text-center">
                <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/30">
                    <CheckCircle className="text-white" size={40} />
                </div>
                <h2 className="text-3xl font-bold text-slate-800">
                    {bookingDetails.status === 'PENDING_APPROVAL' ? 'Request Sent!' : 'Ride Confirmed!'}
                </h2>
                <p className="text-emerald-600 font-medium text-sm mt-2">
                    Booking ID: #{bookingDetails.bookingId}
                </p>
            </div>

            {/* Details */}
            <div className="p-6 space-y-4">

                {/* Status Bar */}
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl">
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Status</p>
                        <p className="text-emerald-600 font-bold">
                            {bookingDetails.status && bookingDetails.status.replace('_', ' ')}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400 uppercase tracking-wider">Payment</p>
                        <p className="text-amber-600 font-bold">{bookingDetails.paymentStatus}</p>
                    </div>
                </div>

                {/* Route */}
                <div className="bg-slate-50 rounded-xl p-4">
                    <div className="flex items-start gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                            <MapPin size={16} className="text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Pickup</p>
                            <p className="text-slate-700 font-medium">{bookingDetails.source}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                            <Navigation size={16} className="text-slate-600" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 uppercase">Destination</p>
                            <p className="text-slate-700 font-medium">{bookingDetails.destination}</p>
                        </div>
                    </div>
                </div>

                {/* Driver & Vehicle */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <User size={14} className="text-slate-400" />
                            <p className="text-xs text-slate-400 uppercase">Driver</p>
                        </div>
                        <p className="text-slate-700 font-semibold">{bookingDetails.driverName}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <Car size={14} className="text-slate-400" />
                            <p className="text-xs text-slate-400 uppercase">Vehicle</p>
                        </div>
                        <p className="text-slate-700 font-semibold">{bookingDetails.vehicleNo}</p>
                    </div>
                </div>

                {/* Total */}
                <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <CreditCard size={18} className="text-slate-400" />
                        <span className="text-lg font-semibold text-slate-600">Total Amount</span>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">
                        ₹{bookingDetails.totalFare || bookingDetails.fare}
                    </span>
                </div>

                {/* CTA */}
                <button
                    onClick={handleTrack}
                    className="btn-primary w-full mt-2"
                >
                    Track Your Ride
                </button>
            </div>
        </motion.div>
    );
};

export default SuccessStep;
