import React, { useState, useEffect } from "react";
import AnimatedButton from "./parts/AnimatedButton";
import { createHealthModel, predictDiseaseRisks, generateHealthRecommendations, generateHealthSummary } from "../utils/healthAIModel";

export default function AITracker() {
  const [model, setModel] = useState(null);
  const [activeTab, setActiveTab] = useState("input");
  const [loading, setLoading] = useState(false);

  // Patient data form state
  const [patientData, setPatientData] = useState({
    age: 35,
    height: 170,
    weight: 75,
    smoking: false,
    alcohol: 0,
    exercise: true,
    sedentary: false,
    sleepHours: 7,
    stressLevel: 5,
    familyHistoryDiabetes: false,
    familyHistoryHypertension: false,
    familyHistoryHeartDisease: false,
    familyHistoryStroke: false,
    hasHypertension: false,
    hasDiabetes: false,
    hasHighCholesterol: false,
    fatigue: false,
    chest_pain: false,
    shortness_of_breath: false,
    joint_pain: false,
    frequent_headaches: false,
    highSodiumDiet: false,
    poorDiet: false,
    airPollutionExposure: false,
  });

  const [results, setResults] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [summary, setSummary] = useState(null);

  // Initialize the AI model on component mount
  useEffect(() => {
    const initModel = async () => {
      const healthModel = createHealthModel();
      setModel(healthModel);
      console.log("AI Health Model initialized");
    };
    initModel();

    return () => {
      if (model) {
        model.dispose();
      }
    };
  }, [model]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPatientData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? parseFloat(value) : value,
    }));
  };

  // Run health analysis
  const handleAnalyzeHealth = async (e) => {
    e.preventDefault();
    if (!model) {
      alert("AI Model is still loading. Please wait...");
      return;
    }

    setLoading(true);
    try {
      // Predict disease risks
      const diseaseRisks = predictDiseaseRisks(model, patientData);
      setResults(diseaseRisks);

      // Generate recommendations
      const recs = generateHealthRecommendations(diseaseRisks, patientData);
      setRecommendations(recs);

      // Generate summary
      const healthSummary = generateHealthSummary(diseaseRisks, patientData);
      setSummary(healthSummary);

      setActiveTab("results");
    } catch (err) {
      console.error("Error analyzing health:", err);
      alert("Error during analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-blue-900 mb-2">AI Health Tracker</h1>
        <p className="text-gray-700 mb-6">Advanced health risk assessment powered by TensorFlow AI</p>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6 border-b-2 border-gray-300">
          <button
            onClick={() => setActiveTab("input")}
            className={`px-4 py-2 font-semibold transition ${
              activeTab === "input"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            Health Profile
          </button>
          {results && (
            <>
              <button
                onClick={() => setActiveTab("results")}
                className={`px-4 py-2 font-semibold transition ${
                  activeTab === "results"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Risk Assessment
              </button>
              <button
                onClick={() => setActiveTab("recommendations")}
                className={`px-4 py-2 font-semibold transition ${
                  activeTab === "recommendations"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Recommendations
              </button>
            </>
          )}
        </div>

        {/* Input Tab - Health Profile Form */}
        {activeTab === "input" && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Health Profile</h2>
            <form onSubmit={handleAnalyzeHealth}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Demographics */}
                <section>
                  <h3 className="text-xl font-semibold text-gray-700 mb-4">Demographics</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Age (years)</label>
                      <input
                        type="number"
                        name="age"
                        value={patientData.age}
                        onChange={handleInputChange}
                        min="1"
                        max="120"
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Height (cm)</label>
                      <input
                        type="number"
                        name="height"
                        value={patientData.height}
                        onChange={handleInputChange}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Weight (kg)</label>
                      <input
                        type="number"
                        name="weight"
                        value={patientData.weight}
                        onChange={handleInputChange}
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                </section>

                {/* Lifestyle */}
                <section>
                  <h3 className="text-xl font-semibold text-gray-700 mb-4">Lifestyle</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="smoking"
                        checked={patientData.smoking}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Smoker</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="exercise"
                        checked={patientData.exercise}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Regular Exercise</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="sedentary"
                        checked={patientData.sedentary}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Sedentary Lifestyle</span>
                    </label>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Alcohol drinks/week</label>
                      <input
                        type="number"
                        name="alcohol"
                        value={patientData.alcohol}
                        onChange={handleInputChange}
                        min="0"
                        max="30"
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Sleep hours/night</label>
                      <input
                        type="number"
                        name="sleepHours"
                        value={patientData.sleepHours}
                        onChange={handleInputChange}
                        min="0"
                        max="12"
                        step="0.5"
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Stress Level (1-10)</label>
                      <input
                        type="number"
                        name="stressLevel"
                        value={patientData.stressLevel}
                        onChange={handleInputChange}
                        min="1"
                        max="10"
                        className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                      />
                    </div>
                  </div>
                </section>

                {/* Family History */}
                <section>
                  <h3 className="text-xl font-semibold text-gray-700 mb-4">Family History</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="familyHistoryDiabetes"
                        checked={patientData.familyHistoryDiabetes}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Diabetes</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="familyHistoryHypertension"
                        checked={patientData.familyHistoryHypertension}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Hypertension</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="familyHistoryHeartDisease"
                        checked={patientData.familyHistoryHeartDisease}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Heart Disease</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="familyHistoryStroke"
                        checked={patientData.familyHistoryStroke}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Stroke</span>
                    </label>
                  </div>
                </section>

                {/* Medical History */}
                <section>
                  <h3 className="text-xl font-semibold text-gray-700 mb-4">Medical History</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasHypertension"
                        checked={patientData.hasHypertension}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">High Blood Pressure</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasDiabetes"
                        checked={patientData.hasDiabetes}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Diabetes</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="hasHighCholesterol"
                        checked={patientData.hasHighCholesterol}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">High Cholesterol</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="highSodiumDiet"
                        checked={patientData.highSodiumDiet}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">High Sodium Diet</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="poorDiet"
                        checked={patientData.poorDiet}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Poor Diet Habits</span>
                    </label>
                  </div>
                </section>

                {/* Symptoms */}
                <section className="md:col-span-2">
                  <h3 className="text-xl font-semibold text-gray-700 mb-4">Current Symptoms</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="fatigue"
                        checked={patientData.fatigue}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Fatigue</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="chest_pain"
                        checked={patientData.chest_pain}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Chest Pain</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="shortness_of_breath"
                        checked={patientData.shortness_of_breath}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Shortness of Breath</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="joint_pain"
                        checked={patientData.joint_pain}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Joint Pain</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="frequent_headaches"
                        checked={patientData.frequent_headaches}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Frequent Headaches</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        name="airPollutionExposure"
                        checked={patientData.airPollutionExposure}
                        onChange={handleInputChange}
                        className="mr-3"
                      />
                      <span className="text-gray-700">Air Pollution Exposure</span>
                    </label>
                  </div>
                </section>
              </div>

              <div className="mt-8 flex gap-4">
                <AnimatedButton type="submit" disabled={loading}>
                  {loading ? "Analyzing..." : "Analyze Health"}
                </AnimatedButton>
              </div>
            </form>
          </div>
        )}

        {/* Results Tab - Disease Risk Assessment */}
        {activeTab === "results" && results && summary && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Health Risk Assessment</h2>

            {/* Health Summary Card */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg p-6 mb-8">
              <h3 className="text-xl font-bold mb-4">Overall Health Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm opacity-80">Age</p>
                  <p className="text-2xl font-bold">{summary.age} yrs</p>
                </div>
                <div>
                  <p className="text-sm opacity-80">BMI</p>
                  <p className="text-2xl font-bold">{summary.bmi}</p>
                </div>
                <div>
                  <p className="text-sm opacity-80">Overall Risk</p>
                  <p className="text-2xl font-bold">{summary.overallHealthRisk}%</p>
                </div>
                <div>
                  <p className="text-sm opacity-80">Last Updated</p>
                  <p className="text-lg font-semibold">{summary.lastUpdated}</p>
                </div>
              </div>
            </div>

            {/* Disease Risk Cards */}
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Disease Risk Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(() => {
                // Compute min/max to scale bars so small numeric differences become visually clearer
                const scores = Object.values(results).map((r) => r.risk_score || 0);
                const min = Math.min(...scores);
                const max = Math.max(...scores);
                const range = Math.max(1, max - min);

                return Object.entries(results).map(([disease, data]) => {
                  const scaledScore = Math.round(((data.risk_score - min) / range) * 100);
                  // Color by scaledScore for visual contrast, but show original score numerically
                  const colorClass =
                    scaledScore < 30
                      ? "green"
                      : scaledScore < 60
                      ? "yellow"
                      : scaledScore < 80
                      ? "orange"
                      : "red";

                  const bgMap = {
                    green: "border-green-500 bg-green-50",
                    yellow: "border-yellow-500 bg-yellow-50",
                    orange: "border-orange-500 bg-orange-50",
                    red: "border-red-500 bg-red-50",
                  };

                  const textColor = {
                    green: "text-green-600",
                    yellow: "text-yellow-600",
                    orange: "text-orange-600",
                    red: "text-red-600",
                  };

                  const barColor = {
                    green: "bg-green-600",
                    yellow: "bg-yellow-600",
                    orange: "bg-orange-600",
                    red: "bg-red-600",
                  };

                  return (
                    <div key={disease} className={`border-l-4 rounded-lg p-6 ${bgMap[colorClass]}`}>
                      <h4 className="text-lg font-bold text-gray-800 mb-2">{data.name}</h4>
                      <div className="mb-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-sm font-semibold">Risk Score</span>
                          <span className={`font-bold text-lg ${textColor[colorClass]}`}>
                            {data.risk_score}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${barColor[colorClass]}`}
                            style={{ width: `${scaledScore}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Visual scale (relative differences highlighted)</div>
                      </div>
                      <p className={`font-semibold mb-3 ${
                        colorClass === 'green'
                          ? 'text-green-700'
                          : colorClass === 'yellow'
                          ? 'text-yellow-700'
                          : colorClass === 'orange'
                          ? 'text-orange-700'
                          : 'text-red-700'
                      }`}>
                        Risk Level: {data.risk_level}
                      </p>
                      {data.risk_factors.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold text-gray-700 mb-2">Contributing Factors:</p>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {data.risk_factors.map((factor, idx) => (
                              <li key={idx} className="flex items-center">
                                <span className="text-red-500 mr-2">•</span>
                                {factor.replace(/_/g, " ")}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex gap-4">
              <AnimatedButton onClick={() => setActiveTab("recommendations")}>
                View Recommendations
              </AnimatedButton>
              <AnimatedButton onClick={() => setActiveTab("input")} className="bg-gray-600">
                Update Profile
              </AnimatedButton>
            </div>
          </div>
        )}

        {/* Recommendations Tab */}
        {activeTab === "recommendations" && recommendations && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Personalized Health Recommendations</h2>

            <div className="space-y-4">
              {recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className={`border-l-4 rounded-lg p-6 ${
                    rec.priority === "Critical"
                      ? "border-red-500 bg-red-50"
                      : rec.priority === "High"
                      ? "border-orange-500 bg-orange-50"
                      : "border-blue-500 bg-blue-50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-gray-800">{rec.category}</h4>
                      <p className="text-gray-700 mt-2">{rec.advice}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-bold ${
                        rec.priority === "Critical"
                          ? "bg-red-600 text-white"
                          : rec.priority === "High"
                          ? "bg-orange-600 text-white"
                          : "bg-blue-600 text-white"
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex gap-4">
              <AnimatedButton onClick={() => setActiveTab("results")}>
                Back to Results
              </AnimatedButton>
              <AnimatedButton onClick={() => setActiveTab("input")} className="bg-gray-600">
                Update Profile
              </AnimatedButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

