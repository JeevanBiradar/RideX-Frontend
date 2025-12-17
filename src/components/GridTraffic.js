import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LiaCarSideSolid } from "react-icons/lia";
import { FaUser, FaBus, FaMotorcycle } from "react-icons/fa";

const ICONS = [
    { Icon: LiaCarSideSolid, color: 'text-blue-400', size: 28, type: 'car', minDur: 8, maxDur: 15 },
    { Icon: FaUser, color: 'text-purple-400', size: 20, type: 'person', minDur: 25, maxDur: 40 }, // Slower
    { Icon: FaBus, color: 'text-yellow-400', size: 32, type: 'bus', minDur: 12, maxDur: 20 },
    { Icon: FaMotorcycle, color: 'text-green-400', size: 24, type: 'bike', minDur: 5, maxDur: 10 } // Faster
];

const GridTraffic = () => {
    const [elements, setElements] = useState([]);

    useEffect(() => {
        // Initial population: Start scattered across the screen
        const initialElements = Array.from({ length: 15 }).map((_, i) => generateElement(i, true));
        setElements(initialElements);
        // No interval needed anymore, relying on onAnimationComplete
    }, []);

    const respawnElement = (oldId) => {
        setElements(prev => prev.map(el =>
            el.id === oldId ? generateElement(Math.random(), false) : el
        ));
    };

    const generateElement = (id, isInitial = false) => {
        const item = ICONS[Math.floor(Math.random() * ICONS.length)];
        const isLeftToRight = Math.random() > 0.5;

        // If initial, spawn randomly on screen (-20 to 120 range). Else spawn at edge.
        const startX = isInitial
            ? Math.random() * 140 - 20
            : (isLeftToRight ? -20 : 120);

        const endX = isLeftToRight ? 120 : -20;

        // Random duration based on vehicle type
        const duration = Math.random() * (item.maxDur - item.minDur) + item.minDur;

        return {
            id: `traffic-${id}-${Date.now()}`,
            ...item,
            top: Math.random() * 80 + 10,
            duration: duration,
            delay: 0,
            startX,
            endX,
            isInitial
        };
    };

    return (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            {elements.map((el) => (
                <motion.div
                    key={el.id}
                    initial={{ left: `${el.startX}%`, top: `${el.top}%`, opacity: isNaN(el.startX) ? 0 : 1 }}
                    animate={{
                        left: `${el.endX}%`,
                        opacity: 1
                    }}
                    transition={{
                        duration: el.isInitial ? (el.duration * (Math.abs(el.endX - el.startX) / 140)) : el.duration,
                        ease: "linear",
                        repeat: 0 // Run once, then respawn
                    }}
                    onAnimationComplete={() => respawnElement(el.id)}
                    className={`absolute ${el.color}`}
                    style={{
                        transform: `${el.startX > el.endX ? 'scaleX(-1)' : 'none'} rotateX(-60deg)`,
                        transformOrigin: 'bottom center',
                        filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))',
                        willChange: 'transform, left' // Hardware acceleration hint
                    }}
                >
                    <el.Icon size={el.size} />
                </motion.div>
            ))}
        </div>
    );
};


export default GridTraffic;
