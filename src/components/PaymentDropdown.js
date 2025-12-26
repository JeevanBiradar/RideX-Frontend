import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, ChevronDown, Check, Wallet, Banknote } from 'lucide-react';

const CustomPaymentDropdown = ({ selected, onChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [dropdownRef]);

    const options = [
        { value: 'UPI', icon: <Wallet size={16} className="text-purple-500" /> },
        { value: 'CASH', icon: <Banknote size={16} className="text-emerald-500" /> },
        { value: 'CARD', icon: <CreditCard size={16} className="text-blue-500" /> }
    ];

    const selectedOption = options.find(o => o.value === selected);

    return (
        <div className="relative z-50" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 transition-colors min-w-[140px] justify-between shadow-sm"
            >
                <div className="flex items-center gap-2">
                    {selectedOption?.icon}
                    <span className="font-semibold text-sm text-slate-700">{selected}</span>
                </div>
                <ChevronDown size={14} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 top-full mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
                    >
                        {options.map((opt) => (
                            <div
                                key={opt.value}
                                onClick={() => { onChange(opt.value); setIsOpen(false); }}
                                className={`flex items-center justify-between px-4 py-3 hover:bg-slate-50 cursor-pointer text-sm transition-colors ${selected === opt.value ? 'bg-slate-50' : ''}`}
                            >
                                <div className="flex items-center gap-2">
                                    {opt.icon}
                                    <span className="text-slate-700">{opt.value}</span>
                                </div>
                                {selected === opt.value && <Check size={14} className="text-emerald-500" />}
                            </div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CustomPaymentDropdown;
