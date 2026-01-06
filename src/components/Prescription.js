import React, { useEffect, useState } from "react";
import AnimatedButton from "./parts/AnimatedButton";
import axios from "axios";
import html2pdf from "html2pdf.js";

export default function Prescription() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [showCallButton, setShowCallButton] = useState(false);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        setLoading(true);
        setError("");
        const token = localStorage.getItem("token"); // JWT from login

        const res = await axios.get("http://localhost:5000/api/prescriptions", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setPrescriptions(res.data); // expecting an array
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load prescriptions");
      } finally {
        setLoading(false);
      }
    };

    fetchPrescriptions();
  }, []);

  const requestPrescription = () => {
    setShowCallButton(true);
  };

  // helpers
  const getMeds = (s) => {
    if (!s) return [];
    if (Array.isArray(s.medicines) && s.medicines.length) return s.medicines;
    if (Array.isArray(s.items) && s.items.length) return s.items;
    if (s.medicine) return [{ name: s.medicine, dose: s.dose || s.dosage || "", frequency: s.frequency || "", duration: s.duration || "" }];
    return [];
  };

  const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randomDose = () => randomFrom(["250 mg", "500 mg", "5 ml", "10 ml", "1 tablet"]);
  const randomFrequency = () => randomFrom(["Once a day", "Twice a day", "Thrice a day", "Every 8 hours"]);
  const randomDate = () => {
    const days = Math.floor(Math.random() * 30);
    const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  };

  // Print selected prescription in a new window while preserving styles
  const printPrescription = (p) => {
    if (!p) return;
    const printable = document.getElementById("prescription-printable");
    if (!printable) {
      window.print();
      return;
    }

    const html = printable.innerHTML;
    const newWin = window.open("", "_blank", "width=800,height=900");
    newWin.document.open();
    newWin.document.write('<!doctype html><html><head><title>Prescription</title>');

    // clone styles
    Array.from(document.querySelectorAll("link[rel=\"stylesheet\"], style")).forEach((node) => {
      try {
        newWin.document.head.appendChild(node.cloneNode(true));
      } catch (e) {
        // ignore
      }
    });

    newWin.document.write("</head><body>");
    newWin.document.write(html);
    newWin.document.write("</body></html>");
    newWin.document.close();
    newWin.focus();
    setTimeout(() => {
      newWin.print();
    }, 500);
  };

  // Download a styled PDF client-side (captures the printable DOM with styles)
  const downloadStyledPdf = async (p) => {
    try {
      const element = document.getElementById("prescription-printable");
      if (!element) {
        alert("Printable content not found");
        return;
      }

      const opt = {
        margin: 0.5,
        filename: `prescription-${p.id}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error("Styled PDF generation failed:", err);
      alert("Failed to generate styled PDF. Try using Print instead.");
    }
  };

  if (loading) return <div className="text-center p-8">Loading prescriptions...</div>;
  if (error) return <div className="text-center p-8 text-red-600">Error: {error}</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gray-50 p-8">
      <h2 className="text-3xl font-bold mb-6">Your E-Prescriptions</h2>

      <div className="w-full max-w-lg">
        <ul>
          {prescriptions.map((p) => (
            <li key={p.id} className="bg-white rounded-lg shadow mb-4 px-4 py-3 transition hover:scale-105">
              <div>
                <strong>Doctor:</strong> {p.doctor}
              </div>

              <div>
                <strong>Date:</strong> {p.date || randomDate()}
              </div>

              <div>
                <strong>Medicine:</strong> {p.medicine || (getMeds(p)[0] && (getMeds(p)[0].name || getMeds(p)[0].medicine)) || "—"}
              </div>

              <div>
                <strong>Notes:</strong> {p.notes || "—"}
              </div>

              <div className="mt-2 flex items-center gap-4">
                <button onClick={() => setSelected(p)} className="text-sm bg-blue-600 text-white px-3 py-1 rounded">
                  View / Print
                </button>
              </div>
            </li>
          ))}
        </ul>

        <AnimatedButton onClick={requestPrescription}>Request New Prescription</AnimatedButton>

        {showCallButton && (
          <div className="mt-4">
            <button
              onClick={() => window.open("tel:+919876543210")}
              className="bg-red-600 text-white px-4 py-2 rounded"
            >
              Call On-Duty Doctor
            </button>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-start justify-center p-6 z-50">
          <div className="bg-white w-full max-w-3xl shadow-lg rounded-lg border border-slate-300 p-6 overflow-auto max-h-[90vh]">
            <div className="flex justify-end items-center gap-2">
              <button onClick={() => setSelected(null)} className="text-sm text-slate-600 mr-2">
                Close
              </button>
              <button onClick={() => downloadStyledPdf(selected)} className="text-sm bg-green-600 text-white px-3 py-1 rounded">
                Download Styled PDF
              </button>
              <button onClick={() => printPrescription(selected)} className="text-sm bg-blue-600 text-white px-3 py-1 rounded">
                Print
              </button>
            </div>

            <div id="prescription-printable" className="min-h-screen bg-white flex items-start justify-center py-6">
              <div className="bg-white w-full max-w-3xl shadow-none rounded-none border p-6">
                <div className="flex justify-between items-start border-b border-slate-300 pb-4 mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-800">SmartCare Clinic</h1>
                    <p className="text-sm text-slate-600">123 Health Street, City · +91-98765 43210</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-800">{selected.doctor}</p>
                    <p className="text-xs text-slate-600">MBBS, MD (Internal Medicine)</p>
                    <p className="text-xs text-slate-600">Reg. No: ABCD1234</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <div>
                    <p>
                      <span className="font-semibold">Patient:</span> {selected.patientName || selected.patient || "—"}
                    </p>
                    <p>
                      <span className="font-semibold">Age/Sex:</span> {selected.age || "—"} / {selected.gender || "—"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p>
                      <span className="font-semibold">Date:</span> {selected.date || randomDate()}
                    </p>
                    <p>
                      <span className="font-semibold">Prescription ID:</span> #{selected.id}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl font-bold text-blue-600">℞</span>
                  <span className="h-px flex-1 bg-slate-300" />
                </div>

                <table className="w-full text-sm border-t border-b border-slate-300 mb-4">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left py-2 px-2 border-b border-slate-200">Medicine</th>
                      <th className="text-left py-2 px-2 border-b border-slate-200">Dose</th>
                      <th className="text-left py-2 px-2 border-b border-slate-200">Frequency</th>
                      <th className="text-left py-2 px-2 border-b border-slate-200">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getMeds(selected).map((m, idx) => (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className="py-2 px-2">{m.name || m.medicine || "—"}</td>
                        <td className="py-2 px-2">{m.dose || m.dosage || randomDose()}</td>
                        <td className="py-2 px-2">{m.frequency || randomFrequency()}</td>
                        <td className="py-2 px-2">{m.duration || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mb-8 text-sm">
                  <p className="font-semibold mb-1">Instructions:</p>
                  <p className="text-slate-700 whitespace-pre-line">{selected.instructions || selected.notes || "—"}</p>
                </div>

                <div className="flex justify-between items-end mt-8">
                  <p className="text-xs text-slate-500">Note: Take medicines as directed. Contact clinic if symptoms persist or worsen.</p>
                  <div className="text-right">
                    <div className="h-10" />
                    <p className="text-sm font-semibold text-slate-800">{selected.doctor}</p>
                    <p className="text-xs text-slate-600">Signature</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

