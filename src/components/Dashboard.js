import React from "react";
import AnimatedButton from "./parts/AnimatedButton";
import { motion } from "framer-motion";

function Dashboard() {
  return (
    <motion.div className="min-h-screen bg-gray-50 py-10 px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">HealthCare Hub Dashboard</h2>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-xl mb-2">Upcoming Checkups</h3>
          <ul className="text-gray-700 space-y-1">
            <li>- John Doe: 10 Nov, General Physician</li>
            <li>- Jane Smith: 15 Nov, Dermatologist</li>
          </ul>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-xl mb-2">Medication</h3>
          <ul className="text-gray-700 space-y-1">
            <li>Prescription: Amoxicillin 500mg</li>
            <AnimatedButton className="bg-blue-400 hover:bg-blue-500 px-4 py-2 mt-3 rounded font-semibold">Refill Prescription</AnimatedButton>
          </ul>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-xl mb-2">Active Medicine Deliveries</h3>
          <ul className="text-gray-700 space-y-1">
            <li>- Order #12345: Out for delivery</li>
            <li>- Order #12346: Delivered</li>
          </ul>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-xl mb-2">Ambulance Status</h3>
          <ul className="text-gray-700 space-y-1">
            <h4 className="font-semibold">Available Units:</h4>
            <li>- Raj Kumar: En route</li>
            <li>- Priya Singh: At base</li>
          </ul>
          <AnimatedButton className="bg-blue-400 hover:bg-blue-500 px-4 py-2 mt-3 rounded font-semibold">Book Ambulance</AnimatedButton>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="font-semibold text-xl mb-2">AI Health Predictor</h3>
          <p className="text-gray-700">Log your symptoms for instant risk assessment.</p>
          <AnimatedButton className="bg-blue-400 hover:bg-blue-500 px-4 py-2 mt-3 rounded font-semibold">Predict Now</AnimatedButton>
        </div>
      </div>
    </motion.div>
  );
}
export default Dashboard;
