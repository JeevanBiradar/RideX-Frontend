import React, { useState } from 'react';
import LandingPage from './LandingPage';
import RideBooking from './RideBooking';
import DriverRegistration from './DriverRegistration';

function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'customer' | 'driver'

  // Determine the theme class based on current view
  const getDotsTheme = () => {
    if (view === 'customer') return 'customer';
    if (view === 'driver') return 'driver';
    return ''; // Neutral for landing
  };

  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* 1. Flowing Dots Background */}
      <div className={`dots-container ${getDotsTheme()}`}>
        <div className="dots-layer" />
        <div className="dots-layer" />
        <div className="dots-layer" />
      </div>

      {/* 2. Main Content Layer */}
      <div className="relative z-10">
        {view === 'landing' && <LandingPage onNavigate={setView} />}
        {view === 'customer' && <RideBooking onBack={() => setView('landing')} />}
        {view === 'driver' && <DriverRegistration onBack={() => setView('landing')} />}
      </div>
    </div>
  );
}

export default App;