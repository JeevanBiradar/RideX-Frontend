import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Smartphone, Lock, MapPin, Car } from 'lucide-react';

const LoginStep = ({
    onBack,
    mobile,
    setMobile,
    password,
    setPassword,
    handleCheckStatus,
    loading,
    errorMsg,
    isDriver = false,
    onSignUp  // NEW: Handler for navigating to registration
}) => {

    // Theme colors based on user type
    const theme = isDriver ? {
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        gradient: 'from-orange-500 to-orange-600',
        accent: 'text-orange-600',
        hoverAccent: 'hover:text-orange-700',
        inputClass: 'driver',
        btnClass: 'driver'
    } : {
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600',
        gradient: 'from-emerald-500 to-emerald-600',
        accent: 'text-emerald-600',
        hoverAccent: 'hover:text-emerald-700',
        inputClass: '',
        btnClass: ''
    };

    const Icon = isDriver ? Car : MapPin;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto w-full bg-white rounded-3xl p-8 shadow-xl border border-slate-100"
        >
            {/* Back Button */}
            <button
                onClick={onBack}
                className="mb-6 text-slate-400 hover:text-slate-600 flex items-center gap-2 transition-colors text-sm font-medium"
            >
                <ArrowLeft size={16} /> Back
            </button>

            {/* Icon */}
            <div className="flex justify-center mb-6">
                <div className={`w-20 h-20 bg-gradient-to-tr ${theme.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                    <Icon className="text-white" size={40} />
                </div>
            </div>

            {/* Title */}
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-slate-800">
                    {isDriver ? 'Driver Portal' : 'RideX'}
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                    {isDriver ? 'Manage your rides & earnings' : 'Book your ride in seconds'}
                </p>
            </div>

            <h2 className="text-xl font-bold mb-2 text-slate-800">Welcome Back</h2>
            <p className="text-slate-500 mb-6 text-sm">Enter your credentials to continue</p>

            {/* Form */}
            <form onSubmit={handleCheckStatus} className="space-y-4">
                {/* Mobile Input */}
                <div className="relative">
                    <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="number"
                        placeholder="Mobile Number"
                        required
                        autoFocus
                        className={`input-field ${theme.inputClass} pl-12 text-lg tracking-wide`}
                        value={mobile}
                        onChange={e => setMobile(e.target.value)}
                    />
                </div>

                {/* Password Input */}
                <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="password"
                        placeholder="Password"
                        required
                        className={`input-field ${theme.inputClass} pl-12 text-lg`}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />
                </div>

                {/* Error Message */}
                {errorMsg && (
                    <p className="text-red-500 text-sm text-center bg-red-50 p-3 rounded-xl border border-red-100">
                        {errorMsg}
                    </p>
                )}

                {/* Submit Button */}
                <button
                    disabled={loading}
                    className={`btn-primary ${theme.btnClass} mt-2`}
                >
                    {loading ? 'Verifying...' : 'Continue'}
                </button>
            </form>

            {/* Footer - Sign Up Link */}
            <p className="text-center text-slate-400 text-sm mt-6">
                Don't have an account?{' '}
                <button
                    type="button"
                    onClick={onSignUp}
                    className={`${theme.accent} ${theme.hoverAccent} font-semibold transition-colors`}
                >
                    Sign up
                </button>
            </p>
        </motion.div>
    );
};

export default LoginStep;

