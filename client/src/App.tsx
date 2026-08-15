import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import PlanTripPage from './pages/PlanTripPage';
import JoinTripPage from './pages/JoinTripPage';
import AuthPage from './pages/AuthPage';
import TravelMatchPage from './pages/TravelMatch';
import ProfilePage from './pages/ProfilePage';
import TripDashboardPage from './pages/TripDashboardPage';
import ChatPage from './pages/ChatPage';
import DestinationsExplorerPage from './pages/DestinationsExplorerPage';
import SocialFeedPage from './pages/SocialFeedPage';
import AdminDashboard from './pages/AdminDashboard';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/ToastContainer';
import { useThemeStore } from './store/useThemeStore';
import './App.css';

const App: React.FC = () => {
  const theme = useThemeStore((state) => state.theme);

  return (
    <Router>
      <div className={`min-h-screen flex flex-col transition-colors duration-200 ${theme === 'dark' ? 'bg-mesh-dark text-slate-100' : 'bg-mesh-light text-slate-900'
        }`}>
        <Navbar />
        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />

            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/travel" element={<TravelMatchPage />} />
              <Route path="/plan-trip" element={<PlanTripPage />} />
              <Route path="/join-trip" element={<JoinTripPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/:id" element={<ProfilePage />} />
              <Route path="/travel-trip/:id" element={<TripDashboardPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/explorer" element={<DestinationsExplorerPage />} />
              <Route path="/social" element={<SocialFeedPage />} />
              <Route path="/admin-supervision" element={<AdminDashboard />} />
            </Route>

            {/* Fallback routing */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <ToastContainer />
      </div>
    </Router>
  );
};

export default App;
