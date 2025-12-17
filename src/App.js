import React, { useState, useRef, useEffect } from 'react';
import LandingPage from './LandingPage';
import RideBooking from './RideBooking';
import DriverRegistration from './DriverRegistration';
import GridTraffic from './components/GridTraffic';

function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'customer' | 'driver'
  const containerRef = useRef(null);

  // GLOBAL MOUSE TRACKING
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (containerRef.current) {
        const x = e.clientX;
        const y = e.clientY + window.scrollY;
        containerRef.current.style.setProperty("--mouse-x", `${x}px`);
        containerRef.current.style.setProperty("--mouse-y", `${y}px`);
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen relative overflow-hidden bg-slate-950 text-white">

      {/* 1. Cyber 3D Grid & Sky */}
      <div className="cyber-container">
        <div className="cyber-sky-glow" />
        <div className="cyber-grid-plane">
          <GridTraffic />
        </div>
      </div>

      {/* 2. Glow Spotlight */}
      <div className="spotlight" />

      {/* 3. Main Content Layer */}
      <div className="relative z-10">
        {view === 'landing' && <LandingPage onNavigate={setView} />}
        {view === 'customer' && <RideBooking onBack={() => setView('landing')} />}
        {view === 'driver' && <DriverRegistration onBack={() => setView('landing')} />}
      </div>
    </div>
  );
}

export default App;