import React from 'react';
import { motion } from 'framer-motion';
import { Crosshair } from 'lucide-react';

const RegistrationStep = ({ mobile, regData, setRegData, handleRegister, detectLocation, loading, onBack }) => {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto w-full bg-gray-900/80 backdrop-blur-xl border border-purple-500/30 rounded-3xl p-8 shadow-2xl relative z-20">
            <h2 className="text-2xl font-bold text-center mb-6">New Customer</h2>
            <p className="text-gray-400 text-center mb-4 text-sm">Registering for: <span className="text-blue-400 font-mono text-lg">{mobile}</span></p>

            <form onSubmit={handleRegister} className="space-y-4">
                <input type="text" placeholder="Full Name" required className="input-field" value={regData.name} onChange={e => setRegData({ ...regData, name: e.target.value })} />

                <div className="flex gap-4">
                    <input type="number" placeholder="Age" required className="input-field w-1/3" value={regData.age} onChange={e => setRegData({ ...regData, age: e.target.value })} />
                    <select className="input-field w-2/3" value={regData.gender} onChange={e => setRegData({ ...regData, gender: e.target.value })}>
                        <option value="Male" className='text-black'>Male</option>
                        <option value="Female" className='text-black'>Female</option>
                    </select>
                </div>

                <input type="email" placeholder="Email" required className="input-field" value={regData.email} onChange={e => setRegData({ ...regData, email: e.target.value })} />
                <input type="password" placeholder="Password" required className="input-field" value={regData.password} onChange={e => setRegData({ ...regData, password: e.target.value })} />

                {/* Location Inputs */}
                <div className="bg-gray-800/50 p-3 rounded-xl border border-gray-700">
                    <div className="flex justify-between text-xs text-gray-400 px-1 mb-2">
                        <span>Home Location</span>
                        <button type="button" onClick={detectLocation} className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                            <Crosshair size={12} /> Auto-Detect
                        </button>
                    </div>
                    <div className="mt-2">
                        <input type="text" placeholder="City or Area Name (e.g. Indiranagar)" required className="input-field w-full" value={regData.locationName} onChange={e => setRegData({ ...regData, locationName: e.target.value })} />
                    </div>
                </div>

                <button disabled={loading} className="btn-primary mt-2">
                    {loading ? 'Creating Profile...' : 'Create Account'}
                </button>

                <button type="button" onClick={onBack} className="w-full py-3 mt-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors text-sm font-medium">
                    Back to Login
                </button>
            </form>
        </motion.div>
    );
};

export default RegistrationStep;
