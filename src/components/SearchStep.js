import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, MapPin, Crosshair, Navigation } from 'lucide-react';

const SearchStep = ({ setStep, mobile, customerName, formData, setFormData, handleSearch, loading, errorMsg, detectSourceLocation }) => {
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
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-200">
                    <User size={12} className="text-emerald-600" />
                    <span className="text-xs text-emerald-700 font-medium">{customerName || mobile}</span>
                </div>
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

            {/* Recent Locations Placeholder */}
            <div className="mt-8 pt-6 border-t border-slate-100">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-3">Recent</p>
                <div className="space-y-2">
                    <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                            <MapPin size={16} className="text-slate-400" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-700">City Center Mall</p>
                            <p className="text-xs text-slate-400">Main Street, Downtown</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default SearchStep;
