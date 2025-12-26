import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle, Info, X } from 'lucide-react';

const icons = {
    success: <CheckCircle size={40} className="text-emerald-500" />,
    error: <XCircle size={40} className="text-red-500" />,
    warning: <AlertTriangle size={40} className="text-amber-500" />,
    info: <Info size={40} className="text-blue-500" />
};

const colors = {
    success: { bg: 'bg-emerald-50', border: 'border-emerald-200', btn: 'bg-emerald-500 hover:bg-emerald-600' },
    error: { bg: 'bg-red-50', border: 'border-red-200', btn: 'bg-red-500 hover:bg-red-600' },
    warning: { bg: 'bg-amber-50', border: 'border-amber-200', btn: 'bg-amber-500 hover:bg-amber-600' },
    info: { bg: 'bg-blue-50', border: 'border-blue-200', btn: 'bg-blue-500 hover:bg-blue-600' }
};

const AlertModal = ({ isOpen, onClose, title, message, type = 'info', onConfirm, confirmText = 'Confirm' }) => {
    if (!isOpen) return null;

    const theme = colors[type];

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    className={`relative w-full max-w-sm bg-white border ${theme.border} rounded-3xl p-6 shadow-2xl overflow-hidden`}
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X size={20} />
                    </button>

                    {/* Content */}
                    <div className="flex flex-col items-center text-center">
                        {/* Icon */}
                        <div className={`w-20 h-20 ${theme.bg} rounded-full flex items-center justify-center mb-4`}>
                            {icons[type]}
                        </div>

                        {/* Title */}
                        <h3 className="text-xl font-bold text-slate-800 mb-2">{title}</h3>

                        {/* Message */}
                        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
                            {message}
                        </p>

                        {/* Buttons */}
                        <div className={`grid ${onConfirm ? 'grid-cols-2' : 'grid-cols-1'} gap-3 w-full`}>
                            {onConfirm && (
                                <button
                                    onClick={onClose}
                                    className="py-3 px-4 rounded-xl font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    if (onConfirm) onConfirm();
                                    else onClose();
                                }}
                                className={`py-3 px-4 rounded-xl font-bold text-white transition-all ${theme.btn}`}
                            >
                                {onConfirm ? confirmText : 'Okay'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AlertModal;
