import React, { useState } from "react";

export default function Insurance() {
  // Example data structure for insurances and people
  const [insurances] = useState([
    {
      id: 1,
      company: "HealthSecure",
      policyNumber: "HS123456789",
      coveredPeople: [
        { id: 101, name: "Alice Johnson", relation: "Self" },
        { id: 102, name: "Bob Johnson", relation: "Spouse" },
      ],
    },
    {
      id: 2,
      company: "WellCare Plus",
      policyNumber: "WC987654321",
      coveredPeople: [
        { id: 201, name: "Charlie Smith", relation: "Self" },
        { id: 202, name: "Diana Smith", relation: "Child" },
      ],
    },
  ]);

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h2 className="text-3xl font-bold mb-6">Your Insurance Policies</h2>
      <div className="max-w-4xl mx-auto space-y-6">
        {insurances.map(({ id, company, policyNumber, coveredPeople }) => (
          <div key={id} className="bg-white rounded shadow p-6">
            <h3 className="text-xl font-semibold">{company}</h3>
            <p className="text-gray-600 mb-3">Policy Number: {policyNumber}</p>
            <h4 className="font-semibold">Covered People:</h4>
            <ul className="list-disc list-inside">
              {coveredPeople.map(({ id, name, relation }) => (
                <li key={id}>{name} ({relation})</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
