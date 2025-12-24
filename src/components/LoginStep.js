import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Smartphone, Car } from 'lucide-react';
// ...
const LoginStep = ({ onBack, mobile, setMobile, password, setPassword, handleCheckStatus, loading, errorMsg }) => {
    return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="max-w-md mx-auto w-full glass-panel p-8">
            <button onClick={onBack} className="mb-6 text-gray-400 hover:text-white flex items-center gap-2 transition-colors"><ArrowLeft size={16} /> Back</button>

            <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-tr from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg animate-float">
                    <Car className="text-white" size={40} />
                </div>
            </div>

            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">RideX</h1>
                <p className="text-gray-500 text-sm">Premium Ride Experience</p>
            </div>

            <h2 className="text-xl font-bold mb-2 text-white">Welcome Back</h2>
            <p className="text-gray-400 mb-6 text-sm">Enter your mobile number to begin</p>

            <form onSubmit={handleCheckStatus} className="space-y-5">
                <div className="relative group">
                    <Smartphone className="absolute left-4 top-3.5 text-gray-500 z-30" size={20} />
                    <input
                        type="number"
                        placeholder="Mobile Number"
                        required
                        autoFocus
                        className="input-field pl-12 text-lg tracking-widest"
                        value={mobile}
                        onChange={e => setMobile(e.target.value)}
                    />
                </div>
                <div className="relative group">
                    <Smartphone className="absolute left-4 top-3.5 text-gray-500 z-30" size={20} />
                    <input
                        type="password"
                        placeholder="Password"
                        required
                        className="input-field pl-12 text-lg tracking-widest"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>
                {errorMsg && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded">{errorMsg}</p>}
                <button disabled={loading} className="btn-primary">
                    {loading ? 'Verifying...' : 'Continue'}
                </button>
            </form>
        </motion.div>
    );
};

export default LoginStep;
