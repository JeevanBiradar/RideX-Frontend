import React from 'react';
import { Car, MapPin, ArrowRight } from 'lucide-react';

const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen flex flex-col">

      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
            <Car className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-slate-800">RideX</span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-slate-600">
          <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
          <a href="#safety" className="hover:text-slate-900 transition-colors">Safety</a>
          <a href="#about" className="hover:text-slate-900 transition-colors">About</a>
        </div>

        <button
          onClick={() => onNavigate('customer')}
          className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          Get Started
          <ArrowRight className="w-4 h-4" />
        </button>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative">

        {/* Floating Decorative Cards */}
        <div className="absolute top-20 left-[10%] floating-card hidden lg:block animate-float">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Pickup Location</p>
              <p className="text-sm font-semibold text-slate-700">Market Road, City</p>
            </div>
          </div>
        </div>

        <div className="absolute top-32 right-[8%] floating-card hidden lg:block animate-float-delayed">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <Car className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Driver Arriving</p>
              <p className="text-sm font-semibold text-slate-700">2 mins away</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-32 left-[12%] floating-card hidden lg:block animate-float" style={{ animationDelay: '2s' }}>
          <div className="text-center px-2">
            <p className="text-2xl font-bold text-slate-800">4.9★</p>
            <p className="text-xs text-slate-500">Trusted by 10k+ users</p>
          </div>
        </div>

        {/* Main Hero Content */}
        <div className="text-center max-w-3xl mx-auto animate-fade-in-up">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-sm font-medium text-emerald-700">Now Available in Your City</span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-tight mb-6">
            Your Ride,
            <br />
            <span className="text-gradient-customer">On Demand</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-slate-500 max-w-xl mx-auto mb-10">
            Book rides in seconds. Track in real-time. Pay seamlessly.
            Experience the future of urban mobility.
          </p>

          {/* CTA Cards */}
          <div className="flex flex-col md:flex-row gap-6 justify-center max-w-2xl mx-auto">

            {/* Customer Card */}
            <div
              onClick={() => onNavigate('customer')}
              className="group flex-1 bg-white p-8 rounded-2xl cursor-pointer border-2 border-transparent hover:border-emerald-500 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <MapPin className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Book a Ride</h2>
              <p className="text-slate-500 text-sm mb-4">
                Fast, reliable rides at your fingertips
              </p>
              <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm group-hover:gap-3 transition-all">
                Get Started <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Driver Card */}
            <div
              onClick={() => onNavigate('driver')}
              className="group flex-1 bg-white p-8 rounded-2xl cursor-pointer border-2 border-transparent hover:border-orange-500 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Car className="w-7 h-7 text-orange-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Join as Driver</h2>
              <p className="text-slate-500 text-sm mb-4">
                Earn on your schedule, be your own boss
              </p>
              <div className="flex items-center gap-2 text-orange-600 font-semibold text-sm group-hover:gap-3 transition-all">
                Register Now <ArrowRight className="w-4 h-4" />
              </div>
            </div>

          </div>
        </div>

        {/* Bottom Stats */}
        <div className="mt-16 flex items-center gap-8 md:gap-16 text-center">
          <div>
            <p className="text-3xl font-bold text-slate-800">50K+</p>
            <p className="text-sm text-slate-500">Rides Completed</p>
          </div>
          <div className="w-px h-10 bg-slate-200"></div>
          <div>
            <p className="text-3xl font-bold text-slate-800">2K+</p>
            <p className="text-sm text-slate-500">Active Drivers</p>
          </div>
          <div className="w-px h-10 bg-slate-200"></div>
          <div>
            <p className="text-3xl font-bold text-slate-800">4.9</p>
            <p className="text-sm text-slate-500">User Rating</p>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-400 text-sm">
        © 2025 RideX. All rights reserved.
      </footer>

    </div>
  );
};

export default LandingPage;
