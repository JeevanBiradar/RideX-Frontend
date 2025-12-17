import React from 'react';

const SedanIcon = ({ size = 24, className = "" }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        {/* Roof and body */}
        <path d="M5 12h14" /> {/* Door line */}
        <path d="M18.8 10.6c.8.2 1.5 1 1.5 1.9v3c0 .6-.4 1-1.1 1.1" /> {/* Rear bumper */}
        <path d="M2 15.5V12a4 4 0 0 1 2.2-3.6L5.6 7a2 2 0 0 1 1.4-.7h7.2a2 2 0 0 1 1.7.9l2.7 3.6" /> {/* Roof line */}
        <path d="M2.5 15.6a1 1 0 0 0 1.2.9" /> {/* Front bumper */}

        {/* Wheels */}
        <circle cx="7" cy="17" r="2.5" />
        <circle cx="17" cy="17" r="2.5" />
    </svg>
);

export default SedanIcon;
