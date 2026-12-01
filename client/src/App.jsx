import React, { useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

import StarfieldBackground from './components/StarfieldBackground';
import ShootingStarOverlay from './components/ShootingStarOverlay';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ShareMomentModal from './components/ShareMomentModal';

import LandingPage from './pages/LandingPage';
import ExploreSkyPage from './pages/ExploreSkyPage';
import DailyReplayPage from './pages/DailyReplayPage';
import SharePage from './pages/SharePage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';

function AppShell() {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const location = useLocation();
  const isFullSky = location.pathname === '/sky';

  return (
    <>
      <StarfieldBackground density={150} />
      <ShootingStarOverlay />
      <Navbar onOpenShareModal={() => setShareModalOpen(true)} />

      <main className="page-shell">
        <Routes>
          <Route
            path="/"
            element={<LandingPage onOpenShareModal={() => setShareModalOpen(true)} />}
          />
          <Route
            path="/sky"
            element={<ExploreSkyPage onOpenShareModal={() => setShareModalOpen(true)} />}
          />
          <Route
            path="/replay"
            element={<DailyReplayPage onOpenShareModal={() => setShareModalOpen(true)} />}
          />
          <Route path="/share" element={<SharePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route
            path="/profile"
            element={<ProfilePage onOpenShareModal={() => setShareModalOpen(true)} />}
          />
          <Route
            path="/about"
            element={<AboutPage onOpenShareModal={() => setShareModalOpen(true)} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {!isFullSky && <Footer />}
      </main>

      <ShareMomentModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <AppShell />
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
