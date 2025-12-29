import React from 'react';
import { motion } from 'framer-motion';
import { Crosshair, User, Mail, Lock, MapPin, ArrowLeft, AlertCircle, Smartphone } from 'lucide-react';

const RegistrationStep = ({
    regData,
    setRegData,
    handleRegister,
    detectLocation,
    loading,
    onBack,
    isDriver = false,
    fieldErrors = {},
    setFieldErrors
}) => {

    const theme = isDriver ? {
        accent: 'text-orange-600',
        accentBg: 'bg-orange-50',
        accentBorder: 'border-orange-200',
        btnClass: 'driver',
        errorBorder: 'border-red-400 focus:border-red-500 focus:ring-red-200'
    } : {
        accent: 'text-emerald-600',
        accentBg: 'bg-emerald-50',
        accentBorder: 'border-emerald-200',
        btnClass: '',
        errorBorder: 'border-red-400 focus:border-red-500 focus:ring-red-200'
    };

    // Helper to get input class with error styling
    const getInputClass = (fieldName) => {
        const hasError = fieldErrors[fieldName];
        const baseClass = `input-field ${theme.btnClass}`;
        return hasError ? `${baseClass} ${theme.errorBorder}` : baseClass;
    };

    // Helper to clear error when user types
    const handleChange = (fieldName, value) => {
        setRegData({ ...regData, [fieldName]: value });
        // Clear error for this field when user starts typing
        if (fieldErrors[fieldName] && setFieldErrors) {
            setFieldErrors(prev => ({ ...prev, [fieldName]: null }));
        }
    };

    // Error message component
    const FieldError = ({ field }) => {
        if (!fieldErrors[field]) return null;
        return (
            <div className="flex items-center gap-1 mt-1 text-red-500 text-xs">
                <AlertCircle size={12} />
                <span>{fieldErrors[field]}</span>
            </div>
        );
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
                    <p className="text-slate-500 text-sm">Fill in your details to get started</p>
                </div>
            </div>

            {/* Show general error if any */}
            {Object.keys(fieldErrors).length > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>Please fix the errors below to continue.</span>
                </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
                {/* Mobile Number - NEW */}
                <div>
                    <div className="relative">
                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="number"
                            placeholder="Mobile Number (10 digits)"
                            className={`${getInputClass('mobileNo')} pl-12`}
                            value={regData.mobileNo || ''}
                            onChange={e => handleChange('mobileNo', e.target.value)}
                        />
                    </div>
                    <FieldError field="mobileNo" />
                </div>

                {/* Name */}
                <div>
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Full Name"
                            className={`${getInputClass('name')} pl-12`}
                            value={regData.name}
                            onChange={e => handleChange('name', e.target.value)}
                        />
                    </div>
                    <FieldError field="name" />
                </div>

                {/* Age & Gender */}
                <div className="flex gap-4">
                    <div className="w-1/3">
                        <input
                            type="number"
                            placeholder="Age"
                            className={getInputClass('age')}
                            value={regData.age}
                            onChange={e => handleChange('age', e.target.value)}
                        />
                        <FieldError field="age" />
                    </div>
                    <div className="w-2/3">
                        <select
                            className={getInputClass('gender')}
                            value={regData.gender}
                            onChange={e => handleChange('gender', e.target.value)}
                        >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        <FieldError field="gender" />
                    </div>
                </div>

                {/* Email */}
                <div>
                    <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="email"
                            placeholder="Email Address"
                            className={`${getInputClass('email')} pl-12`}
                            value={regData.email}
                            onChange={e => handleChange('email', e.target.value)}
                        />
                    </div>
                    <FieldError field="email" />
                </div>

                {/* Password */}
                <div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="password"
                            placeholder="Create Password (min 6 characters)"
                            className={`${getInputClass('password')} pl-12`}
                            value={regData.password}
                            onChange={e => handleChange('password', e.target.value)}
                        />
                    </div>
                    <FieldError field="password" />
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
                        className={`${getInputClass('locationName')} w-full bg-white`}
                        value={regData.locationName}
                        onChange={e => handleChange('locationName', e.target.value)}
                    />
                    <FieldError field="locationName" />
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
