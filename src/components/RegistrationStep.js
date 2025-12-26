import React from 'react';
import { motion } from 'framer-motion';
import { Crosshair, User, Mail, Lock, MapPin, ArrowLeft } from 'lucide-react';

const RegistrationStep = ({ mobile, regData, setRegData, handleRegister, detectLocation, loading, onBack, isDriver = false }) => {

    const theme = isDriver ? {
        accent: 'text-orange-600',
        accentBg: 'bg-orange-50',
        accentBorder: 'border-orange-200',
        btnClass: 'driver'
    } : {
        accent: 'text-emerald-600',
        accentBg: 'bg-emerald-50',
        accentBorder: 'border-emerald-200',
        btnClass: ''
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100"
        >
            {/* Header */}
            <button
                onClick={onBack}
                className="mb-4 text-slate-400 hover:text-slate-600 flex items-center gap-2 text-sm font-medium transition-colors"
            >
                <ArrowLeft size={16} /> Back to Login
            </button>

            <div className="flex items-center gap-3 mb-6">
                <div className={`w-12 h-12 rounded-xl ${theme.accentBg} flex items-center justify-center`}>
                    <User className={theme.accent} size={24} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Create Account</h2>
                    <p className="text-slate-500 text-sm">
                        Registering: <span className={`${theme.accent} font-semibold`}>{mobile}</span>
                    </p>
                </div>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
                {/* Name */}
                <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Full Name"
                        required
                        className={`input-field ${theme.btnClass} pl-12`}
                        value={regData.name}
                        onChange={e => setRegData({ ...regData, name: e.target.value })}
                    />
                </div>

                {/* Age & Gender */}
                <div className="flex gap-4">
                    <input
                        type="number"
                        placeholder="Age"
                        required
                        className={`input-field ${theme.btnClass} w-1/3`}
                        value={regData.age}
                        onChange={e => setRegData({ ...regData, age: e.target.value })}
                    />
                    <select
                        className={`input-field ${theme.btnClass} w-2/3`}
                        value={regData.gender}
                        onChange={e => setRegData({ ...regData, gender: e.target.value })}
                    >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                {/* Email */}
                <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="email"
                        placeholder="Email Address"
                        required
                        className={`input-field ${theme.btnClass} pl-12`}
                        value={regData.email}
                        onChange={e => setRegData({ ...regData, email: e.target.value })}
                    />
                </div>

                {/* Password */}
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="password"
                        placeholder="Create Password"
                        required
                        className={`input-field ${theme.btnClass} pl-12`}
                        value={regData.password}
                        onChange={e => setRegData({ ...regData, password: e.target.value })}
                    />
                </div>

                {/* Location */}
                <div className={`${theme.accentBg} p-4 rounded-xl ${theme.accentBorder} border`}>
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                            <MapPin size={16} className={theme.accent} />
                            <span className="text-sm font-medium text-slate-700">Home Location</span>
                        </div>
                        <button
                            type="button"
                            onClick={detectLocation}
                            className={`${theme.accent} text-xs flex items-center gap-1 hover:opacity-80 font-medium`}
                        >
                            <Crosshair size={12} /> Auto-Detect
                        </button>
                    </div>
                    <input
                        type="text"
                        placeholder="City or Area (e.g. Indiranagar)"
                        required
                        className={`input-field ${theme.btnClass} w-full bg-white`}
                        value={regData.locationName}
                        onChange={e => setRegData({ ...regData, locationName: e.target.value })}
                    />
                </div>

                {/* Submit */}
                <button disabled={loading} className={`btn-primary ${theme.btnClass} mt-2`}>
                    {loading ? 'Creating Profile...' : 'Create Account'}
                </button>
            </form>
        </motion.div>
    );
};

export default RegistrationStep;
