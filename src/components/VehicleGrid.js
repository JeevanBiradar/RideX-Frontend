import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Car, Clock, MapPin, Loader2 } from 'lucide-react';
import CustomPaymentDropdown from './PaymentDropdown';

const VehicleGrid = ({ setStep, formData, vehicles, paymentMethod, setPaymentMethod, handleBook, tripDistance, formatTime, loading }) => {
    const [selectedId, setSelectedId] = React.useState(null);
    const [isBooking, setIsBooking] = React.useState(false);

    const handleSelect = (id) => {
        if (isBooking) return; // Prevent selection while booking
        setSelectedId(id === selectedId ? null : id);
    };

    const selectedVehicle = vehicles.find(v => v.v.id === selectedId);

    const handleBookClick = async () => {
        if (!selectedVehicle || isBooking) return;
        setIsBooking(true);
        try {
            await handleBook(selectedVehicle);
        } finally {
            setIsBooking(false);
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto relative z-20 pb-32 px-3 sm:px-4">

            {/* Header Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-lg border border-slate-100 mb-4 sm:mb-6">
                <div className="flex items-center gap-3 sm:gap-4">
                    <button
                        onClick={() => setStep(1)}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600 shrink-0"
                    >
                        <ArrowLeft size={20} className="sm:w-6 sm:h-6" />
                    </button>
                    <div className="flex-1 min-w-0">
                        <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Your Route</p>
                        <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold">
                            <MapPin size={12} className="text-emerald-500 shrink-0 sm:w-3.5 sm:h-3.5" />
                            <span className="text-slate-700 truncate max-w-[80px] sm:max-w-[120px]">{formData.source}</span>
                            <span className="text-slate-300 shrink-0">→</span>
                            <span className="text-slate-700 truncate max-w-[80px] sm:max-w-[120px]">{formData.destination}</span>
                        </div>
                    </div>
                    <CustomPaymentDropdown selected={paymentMethod} onChange={setPaymentMethod} />
                </div>
            </div>

            {/* Vehicles Grid */}
            <div className="space-y-3 sm:space-y-4">
                {vehicles.map((item) => {
                    const isSelected = selectedId === item.v.id;
                    return (
                        <motion.div
                            key={item.v.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => handleSelect(item.v.id)}
                            className={`
                                relative p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300
                                bg-white ${isBooking ? 'opacity-60 pointer-events-none' : ''}
                                ${isSelected
                                    ? 'border-emerald-500 shadow-lg shadow-emerald-500/10'
                                    : 'border-slate-100 hover:border-slate-200 hover:shadow-md'
                                }
                            `}
                        >
                            {/* Selection Indicator - Absolute positioned top-right */}
                            <div className={`
                                absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                                ${isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}
                            `}>
                                {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>

                            {/* Card Content */}
                            <div className="flex items-start gap-3 sm:gap-4 pr-10">
                                {/* Car Icon */}
                                <div className={`
                                    w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center shrink-0 transition-all
                                    ${isSelected
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-slate-100 text-slate-400'
                                    }
                                `}>
                                    <Car size={28} className="sm:w-8 sm:h-8" />
                                </div>

                                {/* Vehicle Info */}
                                <div className="flex-1 min-w-0">
                                    {/* Name & Price */}
                                    <div className="flex items-baseline justify-between gap-2 mb-1">
                                        <h3 className="text-base sm:text-lg font-bold text-slate-800 truncate">
                                            {item.v.vname}
                                        </h3>
                                        <p className="text-lg sm:text-xl font-bold text-slate-800 shrink-0">
                                            ₹{Math.round(item.fare)}
                                        </p>
                                    </div>

                                    {/* Vehicle details */}
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-slate-500 mb-2">
                                        <span>{item.v.vtype}</span>
                                        <span className="text-slate-300">•</span>
                                        <span>{item.v.capacity} Seats</span>
                                        <span className="text-slate-300">•</span>
                                        <span className="flex items-center gap-1">
                                            <Clock size={10} className="sm:w-3 sm:h-3" />
                                            {formatTime(item.estimationTIme)}
                                        </span>
                                    </div>

                                    {/* Tags */}
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="bg-slate-100 px-2 py-1 rounded-lg text-slate-500 font-medium">
                                            {Math.round(tripDistance)} km
                                        </span>
                                        <span className="bg-slate-100 px-2 py-1 rounded-lg text-slate-500 font-medium">
                                            ~{item.v.averagespeed || 40} km/h
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Sticky Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-3 sm:p-4 z-50 bg-gradient-to-t from-slate-100 via-slate-100/95 to-transparent pt-10 sm:pt-12 pointer-events-none">
                <div className="max-w-md mx-auto pointer-events-auto">
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{
                            opacity: selectedId ? 1 : 0.5,
                            y: selectedId ? 0 : 10
                        }}
                        disabled={!selectedId || isBooking || loading}
                        onClick={handleBookClick}
                        className={`btn-primary shadow-xl flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base ${isBooking ? 'opacity-80 cursor-not-allowed' : ''}`}
                    >
                        {isBooking ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                <span>Booking...</span>
                            </>
                        ) : (
                            <>
                                <span>{selectedId ? `Book ${selectedVehicle?.v.vname}` : 'Select a Ride'}</span>
                                {selectedId && (
                                    <span className="bg-white/20 px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm font-bold">
                                        ₹{Math.round(selectedVehicle?.fare)}
                                    </span>
                                )}
                            </>
                        )}
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default VehicleGrid;

