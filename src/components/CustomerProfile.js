import React, { useState, useEffect } from 'react';
import { updateCustomerProfile, getCustomerProfile, getCustomerBookingHistory } from '../services/api';
import { Car, Star, CreditCard, Pencil, MapPin, Mail, User } from 'lucide-react';

const CustomerProfile = ({ customerData, onBack, onUpdate, mobile }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        age: '',
        gender: 'Male',
        currentLoc: ''
    });

    const [statsData, setStatsData] = useState({
        totalRides: 0,
        cancelCount: 0,
        penaltyAmount: 0
    });

    // Initialize form with data (Fetch from backend to be sure)
    useEffect(() => {
        const fetchProfile = async () => {
            setPageLoading(true);
            try {
                // Parallel Fetch: Profile + Booking History
                const [profileRes, historyRes] = await Promise.all([
                    getCustomerProfile(mobile),
                    getCustomerBookingHistory(mobile).catch(e => ({ data: { data: [] } })) // specific catch for history
                ]);

                const data = profileRes.data.data || profileRes.data;
                const history = historyRes.data.data || [];

                // Calculate completed rides
                const completedRidesCount = history.filter(ride => ride.status === 'COMPLETED').length;

                setFormData({
                    name: data.name || '',
                    email: data.mail || '', 
                    age: data.age || '',
                    gender: data.gender || 'Male',
                    currentLoc: data.currentLoc || ''
                });

                setStatsData({
                    totalRides: completedRidesCount, // Set from history
                    cancelCount: data.cancelCount || 0,
                    penaltyAmount: data.penaltyAmount || 0
                });

            } catch (err) {
                console.error("Failed to fetch profile", err);
                // Fallback to props if fetch fails
                if (customerData) {
                    setFormData({
                        name: customerData.name || '',
                        email: customerData.mail || '',
                        age: customerData.age || '',
                        gender: customerData.gender || 'Male',
                        currentLoc: customerData.currentLoc || ''
                    });
                }
            } finally {
                setPageLoading(false);
            }
        };

        if (mobile) {
            fetchProfile();
        } else if (customerData) {
            // If no mobile prop but data passed (fallback)
            setFormData({
                name: customerData.name || '',
                email: customerData.mail || '',
                age: customerData.age || '',
                gender: customerData.gender || 'Male',
                currentLoc: customerData.currentLoc || ''
            });
            setPageLoading(false);
        }
    }, [mobile, customerData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            // Backend expects DTO structure
            const updateData = {
                name: formData.name,
                email: formData.email,
                age: parseInt(formData.age),
                gender: formData.gender,
                locationName: formData.currentLoc,
                mobileNo: mobile // key for identification
            };

            const res = await updateCustomerProfile(updateData);

            if (res.data) {
                setMessage({ type: 'success', text: 'Profile updated successfully!' });
                setIsEditing(false);
                if (onUpdate) onUpdate(); // Refresh parent data
            }
        } catch (err) {
            console.error("Update failed", err);
            const errorText = err.response?.data?.message || 'Failed to update profile. Please try again.';
            setMessage({ type: 'error', text: errorText });
        } finally {
            setLoading(false);
        }
    };

    // Stats for the user with Lucide Icons
    const stats = [
        { label: 'Total Rides', value: statsData.totalRides, icon: <Car size={24} className="text-emerald-500" /> },
        { label: 'Reliability', value: statsData.cancelCount > 5 ? 'Low' : 'High', icon: <Star size={24} className="text-yellow-500" /> },
        { label: 'Wallet', value: `₹${statsData.penaltyAmount} `, icon: <CreditCard size={24} className="text-blue-500" /> },
    ];

    if (pageLoading) {
        return (
            <div className="flex justify-center items-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto p-4 animate-fade-in-up pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={onBack}
                    className="p-2 rounded-full hover:bg-slate-100 transition-colors"
                >
                    <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
                <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
                <div className="w-10"></div> {/* Spacer for center alignment */}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column: Avatar & Quick Stats */}
                <div className="md:col-span-1 space-y-6">
                    <div className="card flex flex-col items-center text-center p-8">
                        <div className="relative mb-4">
                            <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center text-3xl font-bold text-emerald-600 border-4 border-white shadow-lg">
                                {formData.name ? formData.name.charAt(0).toUpperCase() : <User size={40} />}
                            </div>
                            <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white pulse-ring"></div>
                        </div>

                        <h2 className="text-xl font-bold text-slate-800">{formData.name || 'User'}</h2>
                        <p className="text-slate-500 text-sm mb-4">{mobile}</p>

                        <div className="badge badge-customer px-4 py-1.5">
                            Verified Customer
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 gap-3">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="stat-card flex items-center justify-between p-4">
                                <div className="flex items-center gap-3">
                                    <span className="p-2 bg-slate-50 rounded-full border border-slate-100">
                                        {stat.icon}
                                    </span>
                                    <span className="text-slate-500 text-sm font-medium">{stat.label}</span>
                                </div>
                                <span className="text-lg font-bold text-slate-800">{stat.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column: Details & Edit Form */}
                <div className="md:col-span-2">
                    <div className="card h-full">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800">Personal Details</h3>
                            {!isEditing && (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors text-sm flex items-center gap-1"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                    </svg>
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {message.text && (
                            <div className={`p - 4 rounded - xl mb - 6 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'} `}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Name */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Full Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        disabled={!isEditing}
                                        value={formData.name}
                                        onChange={handleChange}
                                        className={`input-field ${!isEditing ? 'bg-slate-50 border-slate-200 text-slate-800 font-semibold' : ''}`}
                                        placeholder="Enter full name"
                                        required
                                    />
                                </div>

                                {/* Email */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Email Address</label>
                                    <input
                                        type="email"
                                        name="email"
                                        disabled={!isEditing}
                                        value={formData.email}
                                        onChange={handleChange}
                                        className={`input-field ${!isEditing ? 'bg-slate-50 border-slate-200 text-slate-800 font-semibold' : ''}`}
                                        placeholder="Enter email"
                                        required
                                    />
                                </div>

                                {/* Age */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Age</label>
                                    <input
                                        type="number"
                                        name="age"
                                        disabled={!isEditing}
                                        value={formData.age}
                                        onChange={handleChange}
                                        className={`input-field ${!isEditing ? 'bg-slate-50 border-slate-200 text-slate-800 font-semibold' : ''}`}
                                        placeholder="Age"
                                        min="18"
                                        max="100"
                                        required
                                    />
                                </div>

                                {/* Gender */}
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Gender</label>
                                    <select
                                        name="gender"
                                        disabled={!isEditing}
                                        value={formData.gender}
                                        onChange={handleChange}
                                        className={`input-field ${!isEditing ? 'bg-slate-50 border-slate-200 text-slate-800 font-semibold' : ''}`}
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Current Location */}
                                <div className="col-span-1 md:col-span-2 space-y-1.5">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">Current City</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="currentLoc"
                                            disabled={!isEditing}
                                            value={formData.currentLoc}
                                            onChange={handleChange}
                                            // Added !pl-12 to force padding override
                                            className={`input-field !pl-12 ${!isEditing ? 'bg-slate-50 border-slate-200 text-slate-800 font-semibold' : ''}`}
                                            placeholder="City Name"
                                        />
                                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                                            <MapPin size={20} className={!isEditing ? 'text-slate-500' : 'text-emerald-500'} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {isEditing && (
                                <div className="flex gap-4 pt-4 mt-6 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsEditing(false);
                                            // Reset logic if needed
                                        }}
                                        className="btn-secondary w-full"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn-primary w-full flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Changes'
                                        )}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerProfile;
