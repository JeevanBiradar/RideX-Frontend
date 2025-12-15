import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Car } from 'lucide-react';
import CustomPaymentDropdown from './PaymentDropdown';

const VehicleGrid = ({ setStep, formData, vehicles, paymentMethod, setPaymentMethod, handleBook, tripDistance, formatTime }) => {
    const [selectedId, setSelectedId] = React.useState(null);

    const handleSelect = (id) => {
        setSelectedId(id === selectedId ? null : id);
    };

    const selectedVehicle = vehicles.find(v => v.v.id === selectedId);

    return (
        <div className="w-full max-w-4xl mx-auto relative z-20 pb-32">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8 glass-panel p-4">
                <button onClick={() => setStep(1)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><ArrowLeft size={24} /></button>
                <div className="flex-1">
                    <p className="text-gray-400 text-xs uppercase tracking-widest">Route</p>
                    <div className="flex items-center gap-2 text-sm md:text-base font-semibold truncate">
                        <span className="text-white">{formData.source}</span>
                        <span className="text-gray-600">→</span>
                        <span className="text-white">{formData.destination}</span>
                    </div>
                </div>
                <CustomPaymentDropdown selected={paymentMethod} onChange={setPaymentMethod} />
            </div>

            {/* Grid */}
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
                                relative p-4 rounded-3xl border cursor-pointer transition-all duration-300
                                flex items-center gap-4 group
                                ${isSelected
                                    ? 'bg-blue-600/20 border-blue-500 shadow-[0_0_30px_rgba(37,99,235,0.3)]'
                                    : 'bg-gray-900/60 border-gray-700/50 hover:bg-gray-800/80 hover:border-gray-600'
                                }
                            `}
                        >
                            {/* Car Icon/Image */}
                            <div className={`
                                w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 transition-colors
                                ${isSelected ? 'bg-blue-500 text-white' : 'bg-gray-800 text-gray-500 group-hover:bg-gray-700 group-hover:text-gray-300'}
                            `}>
                                <Car size={40} />
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                    <h3 className={`text-xl font-bold ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                                        {item.v.vname}
                                    </h3>
                                    <p className="text-2xl font-bold text-white">₹{Math.round(item.fare)}</p>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-400 mb-2">
                                    <span>{item.v.vtype}</span>
                                    <span>•</span>
                                    <span>{item.v.capacity} Seats</span>
                                    <span>•</span>
                                    <span>{formatTime(item.estimationTIme)} away</span>
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="bg-white/5 px-2 py-1 rounded border border-white/10 text-gray-400">
                                        {Math.round(tripDistance)} km
                                    </span>
                                    <span className="bg-white/5 px-2 py-1 rounded border border-white/10 text-gray-400">
                                        {item.v.averagespeed || 40} km/h
                                    </span>
                                </div>
                            </div>

                            {/* Selection Radio Indicator */}
                            <div className={`
                                w-6 h-6 rounded-full border-2 flex items-center justify-center
                                ${isSelected ? 'border-blue-500 bg-blue-500' : 'border-gray-600'}
                            `}>
                                {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Sticky Bottom Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 z-50 bg-gradient-to-t from-black via-black/90 to-transparent pt-12 pointer-events-none">
                <div className="max-w-md mx-auto pointer-events-auto">
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{
                            opacity: selectedId ? 1 : 0.5,
                            y: selectedId ? 0 : 20
                        }}
                        disabled={!selectedId}
                        onClick={() => selectedVehicle && handleBook(selectedVehicle)}
                        className="btn-primary shadow-2xl flex items-center justify-center gap-2"
                    >
                        <span>{selectedId ? `Book ${selectedVehicle?.v.vname}` : 'Select a Ride'}</span>
                        {selectedId && <span className="bg-white/20 px-2 py-0.5 rounded text-sm">₹{Math.round(selectedVehicle?.fare)}</span>}
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default VehicleGrid;
