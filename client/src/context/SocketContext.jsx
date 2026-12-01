import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { momentsAPI } from '../services/api';
import { useToast } from './ToastContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { showToast } = useToast();
  const socketRef = useRef(null);
  const listenersRef = useRef({
    momentCreated: new Set(),
    reactionUpdated: new Set(),
    momentDeleted: new Set(),
  });

  const [connected, setConnected] = useState(false);
  const [shootingStarQueue, setShootingStarQueue] = useState([]);
  const [stats, setStats] = useState({
    totalMoments: 0,
    totalStarsShining: 0,
    totalReactions: 0,
    momentsToday: 0,
    onlineWatchers: 1,
  });

  const refreshStats = useCallback(async () => {
    try {
      const res = await momentsAPI.stats();
      if (res.stats) {
        setStats(res.stats);
      }
    } catch {
      // Initial stats retry will happen on reconnect
    }
  }, []);

  const triggerLocalShootingStar = useCallback((moment) => {
    const burstId = `${moment?.id || 'star'}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    setShootingStarQueue((prev) => [...prev.slice(-4), { burstId, moment }]);
    setTimeout(() => {
      setShootingStarQueue((prev) => prev.filter((item) => item.burstId !== burstId));
    }, 2600);
  }, []);

  useEffect(() => {
    refreshStats();

    const socketUrl = import.meta.env.VITE_API_URL || undefined;
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      refreshStats();
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('sky:watchers', ({ count }) => {
      setStats((prev) => ({ ...prev, onlineWatchers: count }));
    });

    socket.on('stats:updated', ({ stats: nextStats }) => {
      if (nextStats) {
        setStats(nextStats);
      }
    });

    socket.on('moment:created', ({ moment }) => {
      if (!moment) return;
      triggerLocalShootingStar(moment);
      showToast(
        `${moment.display_name}: "${moment.content.slice(0, 72)}${
          moment.content.length > 72 ? '...' : ''
        }"`,
        {
          type: 'star',
          title: 'A new shooting star lit up the sky!',
          duration: 4800,
        }
      );

      listenersRef.current.momentCreated.forEach((cb) => cb(moment));
    });

    socket.on('reaction:updated', (payload) => {
      listenersRef.current.reactionUpdated.forEach((cb) => cb(payload));
    });

    socket.on('moment:deleted', (payload) => {
      listenersRef.current.momentDeleted.forEach((cb) => cb(payload));
    });

    return () => {
      socket.disconnect();
    };
  }, [refreshStats, showToast, triggerLocalShootingStar]);

  const subscribe = useCallback((eventName, callback) => {
    const bucket = listenersRef.current[eventName];
    if (!bucket) return () => {};
    bucket.add(callback);
    return () => {
      bucket.delete(callback);
    };
  }, []);

  return (
    <SocketContext.Provider
      value={{
        connected,
        stats,
        refreshStats,
        shootingStarQueue,
        triggerLocalShootingStar,
        subscribe,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
