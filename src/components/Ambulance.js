import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Popup as LeafletPopup } from "react-leaflet";
import AnimatedButton from "./parts/AnimatedButton";

const initialPosition = [28.6139, 77.209];

export default function Ambulance() {
  const [stage, setStage] = useState("request"); // request, tracking, arrived, calling
  const [ambulancePosition, setAmbulancePosition] = useState([28.6139 - 0.01, 77.209 - 0.01]);
  const [userPosition, setUserPosition] = useState(initialPosition);
  const [eta, setEta] = useState(8);
  const [distance, setDistance] = useState(2.5);
  const [doctorCallActive, setDoctorCallActive] = useState(false);
  const [firstAidAdvice, setFirstAidAdvice] = useState("");
  const [severity, setSeverity] = useState("moderate");
  const [symptoms, setSymptoms] = useState("");

  // Simulate ambulance movement and ETA updates
  useEffect(() => {
    if (stage !== "tracking") return;

    const interval = setInterval(() => {
      setAmbulancePosition(([lat, lng]) => {
        const newLat = lat + 0.0008;
        const newLng = lng + 0.0008;

        // Calculate distance (simplified)
        const latDiff = Math.abs(newLat - initialPosition[0]);
        const lngDiff = Math.abs(newLng - initialPosition[1]);
        const newDistance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 111; // Convert to km

        setDistance(Math.max(0.1, newDistance));
        setEta(Math.max(1, Math.ceil((newDistance / 40) * 60))); // Assuming 40 km/h average speed

        // Check if ambulance reached
        if (newDistance < 0.2) {
          setStage("arrived");
          clearInterval(interval);
        }

        return [newLat, newLng];
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [stage]);

  // Handle ambulance request
  const handleRequestAmbulance = (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      alert("Please describe your symptoms");
      return;
    }
    setStage("tracking");
    setEta(8);
    setDistance(2.5);
  };

  // Handle doctor call for first aid advice
  const handleCallDoctor = () => {
    setDoctorCallActive(true);
    window.open("tel:+919876543210");

    // Simulated first aid advice based on severity
    const adviceMap = {
      critical: "Keep the person lying down with legs elevated. Loosen tight clothing. Monitor breathing. Be ready to perform CPR if needed.",
      severe: "Keep the person calm and still. Apply pressure to any bleeding wounds with clean cloth. Don't move the injured area.",
      moderate: "Ensure the person is in a comfortable position. Keep them warm with blankets. Avoid giving food or water.",
    };

    setFirstAidAdvice(adviceMap[severity]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-red-900 mb-2">Emergency Ambulance Service</h1>
        <p className="text-gray-700 mb-8">Fast and reliable emergency medical transport</p>

        {/* Request Stage */}
        {stage === "request" && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Request an Ambulance</h2>

            <form onSubmit={handleRequestAmbulance} className="space-y-6">
              {/* Severity Level */}
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-3">
                  Emergency Severity
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {["moderate", "severe", "critical"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSeverity(level)}
                      className={`p-4 rounded-lg font-semibold text-white transition ${
                        severity === level
                          ? level === "critical"
                            ? "bg-red-700"
                            : level === "severe"
                            ? "bg-orange-600"
                            : "bg-yellow-600"
                          : "bg-gray-400"
                      }`}
                    >
                      {level === "critical"
                        ? "🚨 Critical"
                        : level === "severe"
                        ? "⚠️ Severe"
                        : "⚠️ Moderate"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms Description */}
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-3">
                  Describe Your Symptoms/Condition
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="e.g., Chest pain, difficulty breathing, severe headache, accident..."
                  className="w-full p-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-red-500"
                  rows="4"
                />
              </div>

              {/* Location Info */}
              <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  📍 <strong>Current Location:</strong> New Delhi, India
                </p>
                <p className="text-sm text-blue-800 mt-2">
                  💡 Our ambulance will be dispatched to your current GPS location
                </p>
              </div>

              <AnimatedButton
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold rounded-lg"
              >
                🚑 Request Ambulance Now
              </AnimatedButton>
            </form>
          </div>
        )}

        {/* Tracking Stage */}
        {stage === "tracking" && (
          <div className="space-y-6">
            {/* ETA and Distance Card */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <div className="text-5xl mb-3">⏱️</div>
                <p className="text-gray-600 text-sm mb-1">Estimated Time of Arrival</p>
                <p className="text-4xl font-bold text-red-600">{eta} min</p>
              </div>
              <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                <div className="text-5xl mb-3">📍</div>
                <p className="text-gray-600 text-sm mb-1">Distance Away</p>
                <p className="text-4xl font-bold text-orange-600">{distance.toFixed(1)} km</p>
              </div>
            </div>

            {/* Live Map */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Live Ambulance Tracking</h3>
              <MapContainer
                center={initialPosition}
                zoom={13}
                style={{ height: "400px", width: "100%", borderRadius: "8px" }}
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                {/* User Location (Blue) */}
                <Marker position={userPosition}>
                  <Popup>Your Location</Popup>
                </Marker>

                {/* Ambulance Location (Red) */}
                <Marker position={ambulancePosition}>
                  <Popup>🚑 Ambulance - {eta} min away</Popup>
                </Marker>
              </MapContainer>
            </div>

            {/* Status Updates */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Status Updates</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-gray-700">
                    <strong>Ambulance Dispatched:</strong> Nearest ambulance assigned to your location
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
                  <span className="text-gray-700">
                    <strong>On the Way:</strong> Driver is following the fastest route
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-700">
                    <strong>Ambulance Details:</strong> Unit #234 | Driver: Raj Kumar
                  </span>
                </div>
              </div>
            </div>

            {/* Call Doctor Button */}
            <AnimatedButton
              onClick={handleCallDoctor}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-semibold rounded-lg"
            >
              ☎️ Call On-Duty Doctor for First Aid Advice
            </AnimatedButton>

            {/* First Aid Advice */}
            {firstAidAdvice && (
              <div className="bg-green-50 border-2 border-green-400 rounded-lg p-6">
                <h4 className="text-lg font-bold text-green-900 mb-3">💚 Doctor's First Aid Advice</h4>
                <p className="text-gray-800 leading-relaxed">{firstAidAdvice}</p>
                <p className="text-sm text-green-700 mt-4">
                  Follow these instructions until the ambulance arrives. Stay calm and keep the patient as comfortable as possible.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Arrived Stage */}
        {stage === "arrived" && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4 animate-bounce">✅</div>
            <h2 className="text-3xl font-bold text-green-600 mb-2">Ambulance Arrived!</h2>
            <p className="text-gray-700 mb-6">
              Our medical team is ready to assist you immediately.
            </p>

            <div className="bg-green-50 border border-green-300 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-bold text-gray-800 mb-3">Ambulance Details:</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <strong>Unit Number:</strong> #234
                </p>
                <p>
                  <strong>Driver:</strong> Raj Kumar
                </p>
                <p>
                  <strong>Paramedics:</strong> 2 trained medical professionals
                </p>
                <p>
                  <strong>Destination Hospital:</strong> Apollo Hospital, New Delhi
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-8">
              <p className="text-sm text-gray-600">
                📱 Emergency Contact: +91-98765 43210
              </p>
              <p className="text-sm text-gray-600">
                🏥 Estimated hospital arrival: 12 minutes
              </p>
            </div>

            {!doctorCallActive && (
              <AnimatedButton
                onClick={handleCallDoctor}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 text-lg font-semibold rounded-lg mb-4"
              >
                ☎️ Call Doctor for Any Last-Minute Advice
              </AnimatedButton>
            )}

            <AnimatedButton
              onClick={() => {
                setStage("request");
                setSeverity("moderate");
                setSymptoms("");
                setFirstAidAdvice("");
                setDoctorCallActive(false);
              }}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold"
            >
              Back to Home
            </AnimatedButton>
          </div>
        )}
      </div>
    </div>
  );
}
