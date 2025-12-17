import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, MapPin, Crosshair, Navigation } from 'lucide-react';
import { LiaCarSideSolid } from "react-icons/lia";

const SearchStep = ({ setStep, mobile, formData, setFormData, handleSearch, loading, errorMsg, detectSourceLocation }) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-md mx-auto w-full bg-gray-900/60 backdrop-blur-xl border border-gray-700 rounded-3xl p-8 shadow-2xl relative z-20">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => setStep(0)} className="text-gray-400 hover:text-white flex items-center gap-2"><ArrowLeft size={16} /> Back</button>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full border border-blue-500/30">
                    <User size={12} className="text-blue-400" />
                    <span className="text-xs text-blue-300 font-mono">{mobile}</span>
                </div>
            </div>

            <h1 className="text-4xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Where to?</h1>

            <form onSubmit={handleSearch} className="space-y-5">
                <div className="relative group">
                    <MapPin className="absolute left-4 top-3.5 text-gray-500 z-30" size={20} />
                    <input type="text" placeholder="Pickup Location" required className="input-field pl-12" value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value })} />
                    <button
                        type="button"
                        onClick={detectSourceLocation}
                        className="absolute right-2 top-2 bottom-2 px-3 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 z-40">
                        <Crosshair size={14} /> Detect
                    </button>
                </div>
                <div className="relative group">
                    <Navigation className="absolute left-4 top-3.5 text-gray-500 z-30" size={20} />
                    <input type="text" placeholder="Destination" required className="input-field pl-12" value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} />
                </div>
                {errorMsg && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                <button disabled={loading} className="btn-primary">{loading ? 'Searching...' : 'Find Rides'}</button>

                {/* Car Animation Container */}
                <div className="relative w-full h-12 overflow-hidden mt-4">
                    {/* Moving Wrapper */}
                    <div className="animate-drive-across top-1 flex items-center">
                        {/* Trail */}
                        <div className="car-trail"></div>

                        {/* Dust Particles */}
                        <div className="absolute">
                            <div className="dust-particle dust-1"></div>
                            <div className="dust-particle dust-2"></div>
                            <div className="dust-particle dust-3"></div>
                        </div>
                        {/* Car Icon */}
                        <LiaCarSideSolid className="text-blue-400 relative z-10" size={28} />
                    </div>
                </div>
            </form>
        </motion.div>
    );
};

export default SearchStep;
