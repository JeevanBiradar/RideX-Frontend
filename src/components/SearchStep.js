import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, MapPin, Crosshair, Navigation, History, Clock } from 'lucide-react';

const SearchStep = ({
    setStep,
    mobile,
    customerName,
    formData,
    setFormData,
    handleSearch,
    loading,
    errorMsg,
    detectSourceLocation,
    lastRide,           // NEW: Last completed ride
    onViewHistory,       // NEW: Handler to view booking history
    onProfileClick
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100"
        >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <button
                    onClick={() => setStep(0)}
                    className="text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <ArrowLeft size={16} /> Back
                </button>
                <button
                    onClick={onProfileClick}
                    className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                    <User size={12} className="text-emerald-600" />
                    <span className="text-xs text-emerald-700 font-medium">{customerName || 'Guest'}</span>
                </button>
            </div>

            {/* Title */}
            <h1 className="text-4xl font-bold mb-8 text-slate-800">
                Where to?
            </h1>

            {/* Form */}
            <form onSubmit={handleSearch} className="space-y-5">

                {/* Source (Pickup) */}
                <div>
                    <div className="flex justify-between items-center mb-2 px-1">
                        <label className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                            Pickup Location
                        </label>
                        <button
                            type="button"
                            onClick={detectSourceLocation}
                            className="text-emerald-600 text-xs flex items-center gap-1 hover:text-emerald-700 font-medium"
                        >
                            <Crosshair size={12} /> Detect Location
                        </button>
                    </div>
                    <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-500" size={20} />
                        <input
                            type="text"
                            placeholder="Enter pickup location"
                            required
                            className="input-field pl-12"
                            value={formData.source}
                            onChange={e => setFormData({ ...formData, source: e.target.value })}
                        />
                    </div>
                </div>

                {/* Destination */}
                <div>
                    <label className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2 px-1 block">
                        Destination
                    </label>
                    <div className="relative">
                        <Navigation className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Where are you going?"
                            required
                            className="input-field pl-12"
                            value={formData.destination}
                            onChange={e => setFormData({ ...formData, destination: e.target.value })}
                            autoFocus
                        />
                    </div>
                </div>

                {/* Error Message */}
                {errorMsg && (
                    <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-xl border border-red-100">
                        {errorMsg}
                    </p>
                )}

                {/* Submit */}
                <button disabled={loading} className="btn-primary">
                    {loading ? 'Searching...' : 'Find Rides'}
                </button>
            </form>

            {/* Recent Location / Last Ride */}
            <div className="mt-8 pt-6 border-t border-slate-100">
                <div className="flex justify-between items-center mb-3">
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Recent</p>
                    {onViewHistory && (
                        <button
                            onClick={onViewHistory}
                            className="text-emerald-600 text-xs flex items-center gap-1 hover:text-emerald-700 font-medium"
                        >
                            <History size={12} /> View All
                        </button>
                    )}
                </div>

                {lastRide ? (
                    <div
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors border border-slate-100"
                        onClick={() => setFormData({ ...formData, destination: lastRide.destination })}
                    >
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                            <Clock size={16} className="text-emerald-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">{lastRide.destination}</p>
                            <p className="text-xs text-slate-400 truncate">From: {lastRide.source}</p>
                        </div>
                        <div className="text-xs text-slate-400">
                            ₹{lastRide.fare}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-4 text-slate-400 text-sm">
                        No recent rides
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default SearchStep;
