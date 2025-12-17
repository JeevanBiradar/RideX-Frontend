import React from 'react';
import { motion } from 'framer-motion';
import { Car, MapPin, Shield, ChevronRight, User, Briefcase } from 'lucide-react';

const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">



      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center max-w-2xl z-10"
      >
        <span className="px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-semibold tracking-wider uppercase mb-6 inline-block">
          The Future of Mobility
        </span>

        <h1 className="text-6xl md:text-7xl font-extrabold mb-6 tracking-tight">
          Ride<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">X</span>
        </h1>

        <p className="text-xl text-gray-400 mb-12 leading-relaxed">
          Experience the smoothest ride of your life.
          Real-time tracking, verified drivers, and transparent pricing.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg mx-auto">
          {/* Customer Button */}
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "rgba(30, 64, 175, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('customer')}
            className="group flex flex-col items-center p-6 bg-gray-900/20 backdrop-blur-md border border-gray-700/50 hover:border-blue-500 rounded-2xl transition-all shadow-none"
          >
            <div className="p-3 bg-blue-500/20 rounded-full text-blue-400 mb-3 group-hover:scale-110 transition-transform">
              <User size={28} />
            </div>
            <span className="text-lg font-bold">I'm a Passenger</span>
            <span className="text-sm text-gray-500 mt-1">Book a ride instantly</span>
          </motion.button>

          {/* Driver Button */}
          <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "rgba(147, 51, 234, 0.2)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onNavigate('driver')}
            className="group flex flex-col items-center p-6 bg-gray-900/20 backdrop-blur-md border border-gray-700/50 hover:border-purple-500 rounded-2xl transition-all shadow-none"
          >
            <div className="p-3 bg-purple-500/20 rounded-full text-purple-400 mb-3 group-hover:scale-110 transition-transform">
              <Briefcase size={28} />
            </div>
            <span className="text-lg font-bold">I'm a Driver</span>
            <span className="text-sm text-gray-500 mt-1">Earn on your schedule</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Footer Features */}
      <div className="absolute bottom-8 flex gap-8 text-gray-500 text-sm">
        <div className="flex items-center gap-2"><Shield size={14} /> Secure Payments</div>
        <div className="flex items-center gap-2"><MapPin size={14} /> Live Tracking</div>
        <div className="flex items-center gap-2"><Car size={14} /> Premium Fleet</div>
      </div>
    </div>
  );
};

export default LandingPage;