import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle, Info, X } from 'lucide-react';

const icons = {
    success: <CheckCircle size={40} className="text-green-500" />,
    error: <XCircle size={40} className="text-red-500" />,
    warning: <AlertTriangle size={40} className="text-yellow-500" />,
    info: <Info size={40} className="text-blue-500" />
};

const colors = {
    success: 'border-green-500/30 bg-green-500/10',
    error: 'border-red-500/30 bg-red-500/10',
    warning: 'border-yellow-500/30 bg-yellow-500/10',
    info: 'border-blue-500/30 bg-blue-500/10'
};

const AlertModal = ({ isOpen, onClose, title, message, type = 'info', onConfirm, confirmText = 'Confirm' }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className={`relative w-full max-w-sm bg-gray-900 border ${colors[type].split(' ')[0]} rounded-3xl p-6 shadow-2xl overflow-hidden`}
                >
                    {/* Background Highlight */}
                    <div className={`absolute top-0 right-0 w-32 h-32 ${colors[type].replace('border', 'bg').replace('/30', '/20')} blur-[50px] rounded-full pointer-events-none -mr-10 -mt-10`}></div>

                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>

                    <div className="flex flex-col items-center text-center relative z-10">
                        <div className={`w-20 h-20 ${colors[type].split(' ')[1]} rounded-full flex items-center justify-center mb-4 animate-bounce-slow`}>
                            {icons[type]}
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                        <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                            {message}
                        </p>

                        <div className={`grid ${onConfirm ? 'grid-cols-2' : 'grid-cols-1'} gap-3 w-full`}>
                            {onConfirm && (
                                <button
                                    onClick={onClose}
                                    className="py-3 px-4 rounded-xl font-semibold bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    if (onConfirm) onConfirm();
                                    else onClose();
                                }}
                                className={`py-3 px-4 rounded-xl font-bold text-white transition-all shadow-lg ${type === 'error' ? 'bg-red-600 hover:bg-red-500 shadow-red-500/20' :
                                        type === 'warning' ? 'bg-yellow-600 hover:bg-yellow-500 shadow-yellow-500/20' :
                                            type === 'success' ? 'bg-green-600 hover:bg-green-500 shadow-green-500/20' :
                                                'bg-blue-600 hover:bg-blue-500 shadow-blue-500/20'
                                    }`}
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
