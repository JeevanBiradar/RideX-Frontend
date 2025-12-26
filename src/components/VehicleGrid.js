import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Car, Clock, MapPin } from 'lucide-react';
import CustomPaymentDropdown from './PaymentDropdown';

const VehicleGrid = ({ setStep, formData, vehicles, paymentMethod, setPaymentMethod, handleBook, tripDistance, formatTime }) => {
    const [selectedId, setSelectedId] = React.useState(null);

    const handleSelect = (id) => {
        setSelectedId(id === selectedId ? null : id);
    };

    const selectedVehicle = vehicles.find(v => v.v.id === selectedId);

    return (
        <div className="w-full max-w-4xl mx-auto relative z-20 pb-32 px-4">

            {/* Header Card */}
            <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-100 mb-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setStep(1)}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex-1">
                        <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Your Route</p>
                        <div className="flex items-center gap-2 text-sm md:text-base font-semibold">
                            <MapPin size={14} className="text-emerald-500" />
                            <span className="text-slate-700 truncate max-w-[120px]">{formData.source}</span>
                            <span className="text-slate-300">→</span>
                            <span className="text-slate-700 truncate max-w-[120px]">{formData.destination}</span>
                        </div>
                    </div>
                    <CustomPaymentDropdown selected={paymentMethod} onChange={setPaymentMethod} />
                </div>
            </div>

            {/* Vehicles Grid */}
            <div className="space-y-4">
                {vehicles.map((item) => {
                    const isSelected = selectedId === item.v.id;
                    return (
                        <motion.div
                            key={item.v.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => handleSelect(item.v.id)}
                            className={`
                                relative p-5 rounded-2xl border-2 cursor-pointer transition-all duration-300
                                flex items-center gap-4 group bg-white
                                ${isSelected
                                    ? 'border-emerald-500 shadow-lg shadow-emerald-500/10'
                                    : 'border-slate-100 hover:border-slate-200 hover:shadow-md'
                                }
                            `}
                        >
                            {/* Car Icon */}
                            <div className={`
                                w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 transition-all
                                ${isSelected
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'
                                }
                            `}>
                                <Car size={40} />
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                    <h3 className="text-xl font-bold text-slate-800">
                                        {item.v.vname}
                                    </h3>
                                    <p className="text-2xl font-bold text-slate-800">₹{Math.round(item.fare)}</p>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-slate-500 mb-2">
                                    <span>{item.v.vtype}</span>
                                    <span className="text-slate-300">•</span>
                                    <span>{item.v.capacity} Seats</span>
                                    <span className="text-slate-300">•</span>
                                    <span className="flex items-center gap-1">
                                        <Clock size={12} />
                                        {formatTime(item.estimationTIme)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="bg-slate-100 px-2 py-1 rounded-lg text-slate-500 font-medium">
                                        {Math.round(tripDistance)} km
                                    </span>
                                    <span className="bg-slate-100 px-2 py-1 rounded-lg text-slate-500 font-medium">
                                        ~{item.v.averagespeed || 40} km/h
                                    </span>
                                </div>
                            </div>

                            {/* Selection Indicator */}
                            <div className={`
                                w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all
                                ${isSelected ? 'border-emerald-500 bg-emerald-500' : 'border-slate-300'}
                            `}>
                                {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Sticky Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 z-50 bg-gradient-to-t from-slate-100 via-slate-100/95 to-transparent pt-12 pointer-events-none">
                <div className="max-w-md mx-auto pointer-events-auto">
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{
                            opacity: selectedId ? 1 : 0.5,
                            y: selectedId ? 0 : 10
                        }}
                        disabled={!selectedId}
                        onClick={() => selectedVehicle && handleBook(selectedVehicle)}
                        className="btn-primary shadow-xl flex items-center justify-center gap-3"
                    >
                        <span>{selectedId ? `Book ${selectedVehicle?.v.vname}` : 'Select a Ride'}</span>
                        {selectedId && (
                            <span className="bg-white/20 px-3 py-1 rounded-lg text-sm font-bold">
                                ₹{Math.round(selectedVehicle?.fare)}
                            </span>
                        )}
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default VehicleGrid;
