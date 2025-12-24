import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';
import ReceiptRow from './ReceiptRow';

const SuccessStep = ({ bookingDetails, tripDistance, setStep, setBookingDetails, setActiveBooking, activeBooking }) => {
    return (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-lg mx-auto w-full bg-gray-900/90 backdrop-blur-xl border border-gray-700 rounded-3xl overflow-hidden shadow-2xl relative z-20">
            <div className="bg-green-500/10 p-8 text-center border-b border-gray-800">
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <CheckCircle className="text-green-500" size={40} />
                </div>
                <h2 className="text-3xl font-bold text-white">
                    {bookingDetails.status === 'PENDING_APPROVAL' ? 'Request Sent!' : 'Ride Confirmed!'}
                </h2>
                <p className="text-gray-400 text-sm mt-2">ID: #{bookingDetails.bookingId}</p>
            </div>

            <div className="p-8 space-y-6">
                <div className="flex justify-between items-center bg-gray-800/50 p-4 rounded-xl border border-gray-700/50">
                    <div>
                        <p className="text-xs text-gray-400 uppercase">Booking Status</p>
                        <p className="text-green-400 font-bold tracking-wide">
                            {bookingDetails.status && bookingDetails.status.replace('_', ' ')}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase">Payment</p>
                        <p className="text-yellow-400 font-bold tracking-wide">{bookingDetails.paymentStatus}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <ReceiptRow label="Driver" value={bookingDetails.driverName} />
                    <ReceiptRow label="Vehicle" value={bookingDetails.vehicleNo} />
                    <ReceiptRow label="Distance" value={`${bookingDetails.totalDistance || bookingDetails.distanceTravelled || Math.round(tripDistance)} km`} />

                    <div className="border-t border-gray-700 my-4 pt-4 flex justify-between items-center">
                        <span className="text-lg font-semibold">Total Amount</span>
                        <span className="text-3xl font-bold text-white">
                            ₹{bookingDetails.totalFare || bookingDetails.fare}
                        </span>
                    </div>
                </div>

                <button onClick={() => {
                    /* Convert bookingDetails to ActiveBooking Structure */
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

                    // Reset to Step 4 (Tracking)
                    setStep(4);
                }} className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold transition-colors shadow-lg shadow-blue-500/30">
                    Track Your Ride
                </button>
            </div>
        </motion.div>
    );
};

export default SuccessStep;
