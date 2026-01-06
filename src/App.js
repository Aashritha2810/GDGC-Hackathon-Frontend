import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import HomePage from "./components/HomePage";
import Dashboard from "./components/Dashboard";
import Ambulance from "./components/Ambulance";
import Medicine from "./components/Medicine";
import Prescription from "./components/Prescription";
import AITracker from "./components/AITracker";
import 'leaflet/dist/leaflet.css';
import Insurance from "./components/Insurance";
import Login from "./Login";

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  if (!loggedIn) {
    return <Login onLoggedIn={() => setLoggedIn(true)} />;
  }

  return (
    <Router>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/services/ambulance" element={<Ambulance />} />
        <Route path="/services/medicine" element={<Medicine />} />
        <Route path="/services/prescription" element={<Prescription />} />
        <Route path="/services/ai-tracker" element={<AITracker />} />
        <Route path="/services/insurance" element={<Insurance />} />
      </Routes>
    </Router>
  );
}
