import React, { useState } from "react";
import AnimatedButton from "./parts/AnimatedButton";

export default function Medicine() {
  const [stage, setStage] = useState("menu"); // menu, upload, success, calling
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle prescription file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type (PDF, JPG, PNG)
    const validTypes = ["application/pdf", "image/jpeg", "image/png"];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a valid prescription (PDF, JPG, or PNG)");
      return;
    }

    setLoading(true);
    try {
      // Simulate prescription upload and order placement
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setUploadedFile(file);
      setStage("success");
    } catch (err) {
      alert("Error uploading prescription. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Call on-duty doctor
  const handleCallDoctor = () => {
    setStage("calling");
    // Simulate phone call initiation
    window.open("tel:+919876543210");
    setTimeout(() => {
      setStage("menu");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold text-green-900 mb-2">Medicine Delivery</h1>
        <p className="text-gray-700 mb-8">Order medicines directly with your prescription</p>

        {/* Menu View - Initial State */}
        {stage === "menu" && (
          <div className="bg-white rounded-lg shadow-lg p-8 space-y-6">
            <p className="text-center text-gray-600 text-lg mb-8">Choose an option to proceed</p>

            <div className="space-y-4">
              <AnimatedButton
                onClick={() => setStage("upload")}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold rounded-lg transition"
              >
                📋 Order Medicine (Upload Prescription)
              </AnimatedButton>

              <AnimatedButton
                onClick={handleCallDoctor}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold rounded-lg transition"
              >
                ☎️ Call On-Duty Doctor
              </AnimatedButton>
            </div>
          </div>
        )}

        {/* Upload Prescription View */}
        {stage === "upload" && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Upload Your Prescription</h2>

            <div className="border-2 border-dashed border-green-400 rounded-lg p-8 text-center bg-green-50">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileUpload}
                disabled={loading}
                className="hidden"
                id="prescription-upload"
              />
              <label
                htmlFor="prescription-upload"
                className={`cursor-pointer block ${loading ? "opacity-50" : ""}`}
              >
                <div className="text-5xl mb-4">📄</div>
                <p className="text-lg font-semibold text-gray-800 mb-2">
                  {loading ? "Uploading..." : "Click to upload prescription"}
                </p>
                <p className="text-sm text-gray-600">
                  Supported formats: PDF, JPG, PNG
                </p>
              </label>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-300 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <strong>Tip:</strong> Make sure your prescription clearly shows:
              </p>
              <ul className="text-sm text-blue-700 mt-2 ml-4 space-y-1">
                <li>✓ Medicine names and dosage</li>
                <li>✓ Duration of treatment</li>
                <li>✓ Doctor's signature and stamp</li>
                <li>✓ Date of prescription</li>
              </ul>
            </div>

            <div className="mt-8 flex gap-4">
              <AnimatedButton
                onClick={() => setStage("menu")}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold"
              >
                Back
              </AnimatedButton>
              {uploadedFile && (
                <AnimatedButton
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
                  onClick={() => setStage("success")}
                >
                  Continue
                </AnimatedButton>
              )}
            </div>
          </div>
        )}

        {/* Success View - Order Confirmation */}
        {stage === "success" && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-3xl font-bold text-green-600 mb-2">Order Confirmed!</h2>
            <p className="text-gray-700 mb-4">
              Your prescription has been uploaded successfully.
            </p>

            <div className="bg-green-50 border border-green-300 rounded-lg p-6 mb-6 text-left">
              <h3 className="font-bold text-gray-800 mb-3">Order Details:</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <strong>Prescription:</strong>{" "}
                  {uploadedFile?.name || "prescription.pdf"}
                </p>
                <p>
                  <strong>File Size:</strong>{" "}
                  {uploadedFile ? (uploadedFile.size / 1024).toFixed(2) : "0"} KB
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className="text-green-600 font-semibold">Processing</span>
                </p>
                <p>
                  <strong>Estimated Delivery:</strong> 2-4 hours
                </p>
              </div>
            </div>

            <p className="text-gray-600 mb-6">
              Our pharmacist will verify your prescription and confirm the order within 30 minutes.
            </p>

            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                📱 Track your order: You'll receive updates via SMS and email
              </p>
              <p className="text-sm text-gray-600">
                💬 Need help? Call our support: +91-98765 43210
              </p>
            </div>

            <div className="mt-8 flex gap-4">
              <AnimatedButton
                onClick={() => {
                  setStage("menu");
                  setUploadedFile(null);
                }}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
              >
                Back to Menu
              </AnimatedButton>
              <AnimatedButton
                onClick={() => window.open("tel:+919876543210")}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
              >
                Call Support
              </AnimatedButton>
            </div>
          </div>
        )}

        {/* Calling Doctor View */}
        {stage === "calling" && (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="animate-bounce text-6xl mb-4">☎️</div>
            <h2 className="text-3xl font-bold text-red-600 mb-2">Calling On-Duty Doctor...</h2>
            <p className="text-gray-700 mb-6">
              Please wait, connecting you to the nearest available doctor.
            </p>

            <div className="inline-flex items-center gap-2 text-gray-600 mb-6">
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
              <span>Call initiated</span>
            </div>

            <p className="text-sm text-gray-600 mb-8">
              If the call doesn't start automatically, dial: <strong>+91-98765 43210</strong>
            </p>

            <AnimatedButton
              onClick={() => setStage("menu")}
              className="bg-gray-600 hover:bg-gray-700 text-white py-3 px-6 rounded-lg font-semibold"
            >
              Back to Menu
            </AnimatedButton>
          </div>
        )}
      </div>
    </div>
  );
}

