import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import HealthEntry from './pages/HealthEntry';
import Reports from './pages/Reports';
import RiskAnalysis from './pages/RiskAnalysis';
import Recommendations from './pages/Recommendations';
import Reminders from './pages/Reminders';
import Insights from './pages/Insights';
import SOS from './pages/SOS';
import Info from './pages/Info';

function App() {
  const { loading } = useContext(AuthContext);

  if (loading) {
    return <div className="flex justify-center items-center h-screen text-primary-500">Loading...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes inside Layout */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/health-entry" element={<HealthEntry />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/risk" element={<RiskAnalysis />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/reminders" element={<Reminders />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/sos" element={<SOS />} />
          <Route path="/info" element={<Info />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
