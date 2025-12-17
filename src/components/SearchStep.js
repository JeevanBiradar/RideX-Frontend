import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, User, MapPin, Crosshair, Navigation } from 'lucide-react';

const SearchStep = ({ setStep, mobile, customerName, formData, setFormData, handleSearch, loading, errorMsg, detectSourceLocation }) => {
    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="max-w-md mx-auto w-full bg-gray-900/60 backdrop-blur-xl border border-gray-700 rounded-3xl p-8 shadow-2xl relative z-20">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => setStep(0)} className="text-gray-400 hover:text-white flex items-center gap-2"><ArrowLeft size={16} /> Back</button>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-500/20 rounded-full border border-blue-500/30">
                    <User size={12} className="text-blue-400" />
                    <span className="text-xs text-blue-300 font-mono">{customerName || mobile}</span>
                </div>
            </div>

            <h1 className="text-4xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Where to?</h1>

            <form onSubmit={handleSearch} className="space-y-5">
                {/* Source Selection - Compact if pre-filled */}
                <div className="relative group">
                    <div className="flex justify-between items-center mb-1 px-1">
                        <label className="text-xs text-gray-500 uppercase font-bold tracking-wider">Pickup Location</label>
                        <button type="button" onClick={detectSourceLocation} className="text-blue-400 text-xs flex items-center gap-1 hover:text-blue-300">
                            <Crosshair size={12} /> Update / Detect
                        </button>
                    </div>
                    <div className="relative">
                        <MapPin className="absolute left-4 top-3.5 text-green-500 z-30" size={20} />
                        <input type="text" placeholder="Pickup Location" required className="input-field pl-12 border-green-500/30 focus:border-green-500" value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value })} />
                    </div>
                </div>

                <div className="relative group">
                    <label className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1 px-1 block">Destination</label>
                    <div className="relative">
                        <Navigation className="absolute left-4 top-3.5 text-purple-500 z-30" size={20} />
                        <input type="text" placeholder="Where to?" required className="input-field pl-12 border-purple-500/30 focus:border-purple-500" value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} autoFocus />
                    </div>
                </div>

                {errorMsg && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                <button disabled={loading} className="btn-primary">{loading ? 'Searching...' : 'Find Rides'}</button>
            </form>
        </motion.div>
    );
};

export default SearchStep;
