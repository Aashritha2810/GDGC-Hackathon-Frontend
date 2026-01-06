import * as tf from "@tensorflow/tfjs";

/**
 * Health AI Model for predicting disease risk based on genetics, symptoms, and health metrics
 */

// Define disease risk categories and their associated factors
// NOTE: factor keys must match those used in matchRiskFactor to evaluate correctly
const DISEASES = {
  diabetes: { name: "Type 2 Diabetes", risk_factors: ["obesity", "family_history", "age_50plus", "sedentary"] },
  hypertension: { name: "Hypertension", risk_factors: ["age_40plus", "family_history", "high_sodium", "stress"] },
  heart_disease: { name: "Coronary Heart Disease", risk_factors: ["smoking", "high_cholesterol", "family_history", "obesity"] },
  stroke: { name: "Stroke", risk_factors: ["hypertension", "smoking", "high_cholesterol", "age_60plus"] },
  cancer: { name: "Cancer Risk", risk_factors: ["smoking", "age_50plus", "family_history", "alcohol"] },
  kidney_disease: { name: "Chronic Kidney Disease", risk_factors: ["diabetes", "hypertension", "age_60plus", "family_history"] },
  copd: { name: "COPD", risk_factors: ["smoking", "age_40plus", "air_pollution"] },
  obesity: { name: "Obesity", risk_factors: ["sedentary", "poor_diet", "family_history"] },
};

// Build and train a simple neural network for disease risk prediction
export const createHealthModel = () => {
  const model = tf.sequential({
    layers: [
      // Input layer: 20 features (age, weight, symptoms, genetics, lifestyle, etc.)
      tf.layers.dense({ units: 64, activation: "relu", inputShape: [20] }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 32, activation: "relu" }),
      tf.layers.dropout({ rate: 0.2 }),
      tf.layers.dense({ units: 16, activation: "relu" }),
      // Output layer: 8 disease risk scores (sigmoid for multi-label classification)
      tf.layers.dense({ units: 8, activation: "sigmoid" }),
    ],
  });

  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: "binaryCrossentropy",
    metrics: ["accuracy"],
  });

  return model;
};

// Encode patient data into a feature vector for the model
export const encodePatientData = (patientData) => {
  const features = new Array(20).fill(0);

  // Age (0-1 normalized)
  const age = patientData.age || 30;
  features[0] = Math.min(age / 100, 1);

  // BMI (0-1 normalized)
  const height = patientData.height || 170;
  const weight = patientData.weight || 70;
  const bmi = weight / ((height / 100) ** 2);
  features[1] = Math.min(bmi / 40, 1);

  // Lifestyle factors
  features[2] = patientData.smoking ? 1 : 0; // smoking
  features[3] = patientData.alcohol ? (patientData.alcohol / 7) : 0; // alcohol (drinks/week, normalized to 7)
  features[4] = patientData.exercise ? 1 : 0; // exercise habit
  features[5] = patientData.sedentary ? 1 : 0; // sedentary lifestyle

  // Family history
  features[6] = patientData.familyHistoryDiabetes ? 1 : 0;
  features[7] = patientData.familyHistoryHypertension ? 1 : 0;
  features[8] = patientData.familyHistoryHeartDisease ? 1 : 0;
  features[9] = patientData.familyHistoryStroke ? 1 : 0;

  // Medical history
  features[10] = patientData.hasHypertension ? 1 : 0;
  features[11] = patientData.hasDiabetes ? 1 : 0;
  features[12] = patientData.hasHighCholesterol ? 1 : 0;
  features[13] = patientData.stressLevel ? (patientData.stressLevel / 10) : 0; // 0-10 scale normalized
  features[14] = patientData.sleepHours ? Math.min(patientData.sleepHours / 8, 1) : 0.5; // ideal is 8 hours

  // Symptoms (encoded as binary presence)
  features[15] = patientData.fatigue ? 1 : 0;
  features[16] = patientData.chest_pain ? 1 : 0;
  features[17] = patientData.shortness_of_breath ? 1 : 0;
  features[18] = patientData.joint_pain ? 1 : 0;
  features[19] = patientData.frequent_headaches ? 1 : 0;

  return features;
};

// Predict disease risks for a patient
export const predictDiseaseRisks = (model, patientData) => {
  const features = encodePatientData(patientData);
  const inputTensor = tf.tensor2d([features]);

  // Make prediction
  const predictions = model.predict(inputTensor);
  const riskScores = Array.from(predictions.dataSync());

  // Clean up tensors
  inputTensor.dispose();
  predictions.dispose();

  // Calibrate predictions using simple rule-based modifiers to increase sensitivity
  const calibrated = calibrateRisks(riskScores, patientData);

  // Map predictions to diseases
  const diseaseNames = Object.keys(DISEASES);
  const risks = {};

  diseaseNames.forEach((disease, idx) => {
    const score = calibrated[idx];
    risks[disease] = {
      name: DISEASES[disease].name,
      risk_score: Math.round(score * 100), // 0-100
      risk_level: getRiskLevel(score),
      risk_factors: DISEASES[disease].risk_factors.filter((factor) => matchRiskFactor(factor, patientData)),
    };
  });

  return risks;
};

// Calibrate raw model outputs with deterministic rule-based multipliers
const calibrateRisks = (rawScores, patientData) => {
  const adjusted = [...rawScores];

  // Compute derived metrics
  const age = patientData.age || 30;
  const height = patientData.height || 170;
  const weight = patientData.weight || 70;
  const bmi = weight / ((height / 100) ** 2);

  // Multipliers array for the diseases in the same order as Object.keys(DISEASES)
  const multipliers = new Array(adjusted.length).fill(1);

  // Age related adjustments
  if (age >= 60) {
    // amplify age-related risks moderately
    ['diabetes', 'hypertension', 'heart_disease', 'stroke', 'kidney_disease', 'cancer'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.18;
    });
  } else if (age >= 50) {
    ['diabetes', 'hypertension', 'heart_disease', 'cancer'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.08;
    });
  }

  // BMI adjustments
  if (bmi >= 30) {
    ['diabetes', 'heart_disease', 'obesity'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.22;
    });
  } else if (bmi >= 25) {
    ['diabetes', 'heart_disease', 'obesity'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.08;
    });
  }

  // Smoking adjustments
  if (patientData.smoking) {
    ['copd', 'heart_disease', 'stroke', 'cancer'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.25;
    });
  }

  // Family history adjustments (disease-specific)
  if (patientData.familyHistoryDiabetes) {
    const idx = Object.keys(DISEASES).indexOf('diabetes');
    if (idx >= 0) multipliers[idx] *= 1.25;
  }
  if (patientData.familyHistoryHeartDisease) {
    const idx = Object.keys(DISEASES).indexOf('heart_disease');
    if (idx >= 0) multipliers[idx] *= 1.25;
  }
  if (patientData.familyHistoryHypertension) {
    const idx = Object.keys(DISEASES).indexOf('hypertension');
    if (idx >= 0) multipliers[idx] *= 1.18;
  }

  // Existing diagnosed conditions weight the related risks up
  if (patientData.hasDiabetes) {
    const idx = Object.keys(DISEASES).indexOf('diabetes');
    if (idx >= 0) multipliers[idx] *= 1.35;
  }
  if (patientData.hasHypertension) {
    const idx = Object.keys(DISEASES).indexOf('hypertension');
    if (idx >= 0) multipliers[idx] *= 1.30;
  }
  if (patientData.hasHighCholesterol) {
    ['heart_disease', 'stroke'].forEach((disease) => {
      const idx = Object.keys(DISEASES).indexOf(disease);
      if (idx >= 0) multipliers[idx] *= 1.18;
    });
  }

  // Apply multipliers and clamp between 0 and 0.999 to avoid exact 1 values
  for (let i = 0; i < adjusted.length; i++) {
    adjusted[i] = Math.min(0.999, adjusted[i] * multipliers[i]);
  }

  // Stretching differences: apply simple min-max stretch to increase variance
  const min = Math.min(...adjusted);
  const max = Math.max(...adjusted);
  const span = Math.max(0.001, max - min);
  for (let i = 0; i < adjusted.length; i++) {
    adjusted[i] = (adjusted[i] - min) / span; // normalized 0-1
    // small re-scaling back to probability range
    adjusted[i] = Math.min(0.999, adjusted[i] * 0.95 + 0.025);
  }

  return adjusted;
};

// Determine risk level based on score
const getRiskLevel = (score) => {
  if (score < 0.3) return "Low";
  if (score < 0.6) return "Moderate";
  if (score < 0.8) return "High";
  return "Very High";
};

// Check if a risk factor applies to the patient
const matchRiskFactor = (factor, patientData) => {
  const mappings = {
    obesity: () => {
      const height = patientData.height || 170;
      const weight = patientData.weight || 70;
      const bmi = weight / ((height / 100) ** 2);
      return bmi > 30;
    },
    family_history: () => patientData.familyHistoryDiabetes || patientData.familyHistoryHeartDisease,
    age_50plus: () => patientData.age >= 50,
    age_60plus: () => patientData.age >= 60,
    age_40plus: () => patientData.age >= 40,
    sedentary: () => patientData.sedentary,
    smoking: () => patientData.smoking,
    high_cholesterol: () => patientData.hasHighCholesterol,
    hypertension: () => patientData.hasHypertension,
    stress: () => patientData.stressLevel > 7,
    alcohol: () => (patientData.alcohol || 0) > 2,
    high_sodium: () => patientData.highSodiumDiet,
    air_pollution: () => patientData.airPollutionExposure,
    poor_diet: () => patientData.poorDiet,
  };

  return (mappings[factor] || (() => false))();
};

// Generate health recommendations based on disease risks
export const generateHealthRecommendations = (diseaseRisks, patientData) => {
  const recommendations = [];

  // Filter high-risk diseases (score > 50)
  const highRiskDiseases = Object.entries(diseaseRisks)
    .filter(([_, data]) => data.risk_score > 50)
    .sort((a, b) => b[1].risk_score - a[1].risk_score);

  if (highRiskDiseases.length === 0) {
    recommendations.push({
      priority: "Low",
      category: "General",
      advice: "Maintain current healthy lifestyle and regular checkups.",
    });
  } else {
    // Lifestyle recommendations
    if (!patientData.exercise) {
      recommendations.push({
        priority: "High",
        category: "Exercise",
        advice: "Aim for 150 minutes of moderate aerobic activity per week. Reduce disease risk by 20-30%.",
      });
    }

    if (patientData.smoking) {
      recommendations.push({
        priority: "Critical",
        category: "Smoking Cessation",
        advice: "Quitting smoking significantly reduces risk of heart disease, stroke, and cancer. Consult a health professional.",
      });
    }

    if (patientData.stressLevel > 7) {
      recommendations.push({
        priority: "High",
        category: "Stress Management",
        advice: "Practice meditation, yoga, or deep breathing exercises daily. High stress increases disease risk.",
      });
    }

    // Diet recommendations
    if (patientData.poorDiet || patientData.highSodiumDiet) {
      recommendations.push({
        priority: "High",
        category: "Diet",
        advice: "Switch to a Mediterranean or DASH diet. Reduce sodium intake to <2300mg/day. Increase vegetables and fruits.",
      });
    }

    // Weight management
    const bmi = patientData.weight / ((patientData.height / 100) ** 2);
    if (bmi > 25) {
      recommendations.push({
        priority: "High",
        category: "Weight Management",
        advice: `Your BMI is ${bmi.toFixed(1)}. Aim for a healthy BMI (18.5-24.9) through diet and exercise.`,
      });
    }

    // Sleep recommendations
    if ((patientData.sleepHours || 0) < 7) {
      recommendations.push({
        priority: "Medium",
        category: "Sleep",
        advice: "Aim for 7-9 hours of quality sleep per night. Poor sleep increases disease risk.",
      });
    }

    // Disease-specific recommendations
    highRiskDiseases.forEach(([disease, risk]) => {
      if (disease === "diabetes" && risk.risk_score > 60) {
        recommendations.push({
          priority: "High",
          category: "Diabetes Prevention",
          advice: "Get HbA1c and fasting glucose tests. Reduce refined carbohydrates and sugary drinks.",
        });
      }

      if (disease === "heart_disease" && risk.risk_score > 60) {
        recommendations.push({
          priority: "High",
          category: "Heart Health",
          advice: "Check cholesterol levels. Consult cardiologist for risk assessment. Consider aspirin therapy if appropriate.",
        });
      }

      if (disease === "hypertension" && risk.risk_score > 60) {
        recommendations.push({
          priority: "High",
          category: "Blood Pressure",
          advice: "Monitor blood pressure regularly. Reduce sodium and alcohol intake. Manage stress.",
        });
      }
    });
  }

  return recommendations;
};

// Generate summary health profile
export const generateHealthSummary = (diseaseRisks, patientData) => {
  const overallRisk = calculateOverallRisk(diseaseRisks);
  const topRisks = Object.entries(diseaseRisks)
    .sort((a, b) => b[1].risk_score - a[1].risk_score)
    .slice(0, 3)
    .map(([disease, data]) => ({
      disease: data.name,
      score: data.risk_score,
      level: data.risk_level,
    }));

  return {
    age: patientData.age,
    bmi: (patientData.weight / ((patientData.height / 100) ** 2)).toFixed(1),
    overallHealthRisk: overallRisk,
    topDiseaseRisks: topRisks,
    lastUpdated: new Date().toLocaleDateString(),
  };
};

// Calculate overall health risk score
const calculateOverallRisk = (diseaseRisks) => {
  const scores = Object.values(diseaseRisks).map((d) => d.risk_score);
  const avgRisk = scores.reduce((a, b) => a + b, 0) / scores.length;
  return Math.round(avgRisk);
};
