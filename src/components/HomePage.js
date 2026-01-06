import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="min-h-screen flex flex-col items-center justify-center bg-blue-100 p-10"
    >
      <h1 className="text-6xl font-extrabold text-black mb-8 text-center drop-shadow-lg">
        Welcome to SmartCare
      </h1>
      <p className="text-black text-xl mb-12 max-w-xl text-center drop-shadow">
        Get AI-powered healthcare: ambulance live tracking, medicine delivery,
        e-prescriptions, instant health risk analysis, and more!
      </p>
      <div className="flex flex-wrap gap-6 justify-center">
        {[
          { to: "/services/ambulance", label: "Ambulance Tracking", color: "bg-purple-600" },
          { to: "/services/medicine", label: "Order Medicines", color: "bg-green-600" },
          { to: "/services/prescription", label: "E-Prescriptions", color: "bg-yellow-600" },
          { to: "/services/ai-tracker", label: "AI Health Tracker", color: "bg-pink-600" },
          {to: "/services/insurance", label: "Insurance", color: "bg-blue-600"},

        ].map(({to, label, color}) => {
          const MotionLink = motion(Link);
          return (
            <MotionLink
              key={label}
              to={to}
              whileHover={{scale: 1.1}}
              whileTap={{scale: 0.95}}
              className={`${color} text-white px-8 py-4 rounded-lg shadow-lg transition duration-300`}
            >
              {label}
            </MotionLink>
          );
        })}
      </div>
    </motion.div>
  );
}
