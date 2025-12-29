import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Navigation, Calendar, Clock, CheckCircle, XCircle, AlertCircle, IndianRupee } from 'lucide-react';

const BookingHistoryStep = ({ bookings, loading, onBack }) => {

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    // Get status badge styling
    const getStatusBadge = (status) => {
        const statusMap = {
            'COMPLETED': { bg: 'bg-emerald-100', text: 'text-emerald-700', icon: CheckCircle },
            'CANCELLED': { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
            'REJECTED': { bg: 'bg-red-100', text: 'text-red-700', icon: XCircle },
            'IN_TRIP': { bg: 'bg-blue-100', text: 'text-blue-700', icon: Clock },
            'CONFIRMED': { bg: 'bg-amber-100', text: 'text-amber-700', icon: AlertCircle },
            'PENDING_APPROVAL': { bg: 'bg-amber-100', text: 'text-amber-700', icon: Clock }
        };
        return statusMap[status] || { bg: 'bg-slate-100', text: 'text-slate-700', icon: AlertCircle };
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto w-full bg-white rounded-3xl p-6 shadow-xl border border-slate-100 max-h-[85vh] overflow-hidden flex flex-col"
        >
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                >
                    <ArrowLeft size={20} className="text-slate-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Ride History</h1>
                    <p className="text-slate-500 text-sm">Your past bookings</p>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-500">Loading history...</p>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!loading && (!bookings || bookings.length === 0) && (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Calendar size={32} className="text-slate-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700 mb-1">No rides yet</h3>
                        <p className="text-slate-500 text-sm">Your booking history will appear here</p>
                    </div>
                </div>
            )}

            {/* Bookings List */}
            {!loading && bookings && bookings.length > 0 && (
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {bookings.map((booking, index) => {
                        const statusStyle = getStatusBadge(booking.status);
                        const StatusIcon = statusStyle.icon;

                        return (
                            <motion.div
                                key={booking.bookingId || index}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:shadow-md transition-shadow"
                            >
                                {/* Date & Status Row */}
                                <div className="flex justify-between items-center mb-3">
                                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                                        <Calendar size={12} />
                                        <span>{formatDate(booking.bookingTime)}</span>
                                    </div>
                                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${statusStyle.bg} ${statusStyle.text} text-xs font-medium`}>
                                        <StatusIcon size={12} />
                                        <span>{booking.status?.replace('_', ' ')}</span>
                                    </div>
                                </div>

                                {/* Route */}
                                <div className="relative mb-3">
                                    {/* Vertical line */}
                                    <div className="absolute left-[11px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-emerald-400 to-orange-400"></div>

                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center z-10">
                                                <MapPin size={12} className="text-emerald-600" />
                                            </div>
                                            <p className="text-sm text-slate-700 truncate flex-1">{booking.source || 'N/A'}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center z-10">
                                                <Navigation size={12} className="text-orange-600" />
                                            </div>
                                            <p className="text-sm text-slate-700 truncate flex-1">{booking.destination || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Fare & Distance */}
                                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                                    <div className="flex items-center gap-1 text-slate-600">
                                        <IndianRupee size={14} />
                                        <span className="font-bold text-lg">{booking.fare || 0}</span>
                                    </div>
                                    <div className="text-slate-400 text-xs">
                                        {booking.distanceKm ? `${booking.distanceKm} km` : ''}
                                        {booking.estimatedTime ? ` • ${booking.estimatedTime}` : ''}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </motion.div>
    );
};

export default BookingHistoryStep;
