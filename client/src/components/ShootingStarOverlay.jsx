import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSocket } from '../context/SocketContext';

export default function ShootingStarOverlay() {
  const { shootingStarQueue } = useSocket();

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <AnimatePresence>
        {shootingStarQueue.map((item) => {
          const targetX = item.moment?.star_x ?? 55;
          const targetY = item.moment?.star_y ?? 42;
          return (
            <motion.div
              key={item.burstId}
              initial={{
                left: '-12%',
                top: `${Math.max(4, targetY - 26)}%`,
                opacity: 0,
                scale: 0.7,
              }}
              animate={{
                left: `${targetX}%`,
                top: `${targetY}%`,
                opacity: [0, 1, 1, 0],
                scale: [0.8, 1.25, 1.4, 0.4],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'absolute',
                transform: 'translate(-50%, -50%)',
              }}
            >
              {/* Luminous trail */}
              <div
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  width: 220,
                  height: 3,
                  transform: 'translateY(-50%) rotate(18deg)',
                  transformOrigin: 'right center',
                  background:
                    'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(139,92,246,0.65) 55%, rgba(255,255,255,0.98) 100%)',
                  borderRadius: 999,
                  boxShadow: '0 0 18px rgba(56,189,248,0.85)',
                }}
              />
              {/* Star head */}
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#ffffff',
                  boxShadow:
                    '0 0 20px 6px rgba(255,255,255,0.95), 0 0 42px 14px rgba(56,189,248,0.85), 0 0 70px 22px rgba(244,114,182,0.55)',
                }}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
