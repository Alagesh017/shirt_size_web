import React, { useContext, useEffect, useState } from "react";
import GlobalContext from "../connections/global_context";

function parseValue(val) {
  if (!val) return null;
  if (typeof val === "number") return val;
  return parseFloat(val.replace("cm", "").replace(" cm", "").trim());
}

// Professional sidebar menu
const Sidebar = ({ isOpen, onClose }) => (
  <aside
    className={`fixed top-0 left-0 z-40 w-64 h-screen bg-white border-r border-gray-200 transform transition-transform duration-300 ${
      isOpen ? "translate-x-0" : "-translate-x-full"
    } sm:translate-x-0`}
    aria-label="Sidebar"
  >
    <div className="h-full px-3 py-6 flex flex-col">
      <div className="text-2xl font-bold text-blue-600 mb-8 tracking-tight ml-2">MyDashboard</div>
      <ul className="space-y-2">
        <li>
          <a href="#" className="flex items-center px-3 py-2 text-blue-700 bg-blue-50 font-semibold rounded-md group hover:bg-blue-100 transition">
            <svg className="w-5 h-5 mr-3 text-blue-700" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 2a8 8 0 00-8 8v5a2 2 0 002 2h3v-5a1 1 0 112 0v5h2v-5a1 1 0 112 0v5h3a2 2 0 002-2v-5a8 8 0 00-8-8z" />
            </svg>
            Dashboard
          </a>
        </li>
        <li>
          <a href="#" className="flex items-center px-3 py-2 text-gray-700 rounded-md group hover:bg-gray-100 transition">
            <svg className="w-5 h-5 mr-3 text-gray-400 group-hover:text-blue-700" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 2a1 1 0 00-1 1v15a.997.997 0 00.553.894A1.015 1.015 0 003 19h14a1 1 0 001-1V3a1 1 0 00-1-1H3zm1 2h12v12H4V4z" />
            </svg>
            Reports
          </a>
        </li>
        <li>
          <a href="#" className="flex items-center px-3 py-2 text-gray-700 rounded-md group hover:bg-gray-100 transition">
            <svg className="w-5 h-5 mr-3 text-gray-400 group-hover:text-blue-700" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 3a1 1 0 011 1v7h3a1 1 0 010 2h-3a1 1 0 01-1-1V4a1 1 0 011-1z" />
            </svg>
            Settings
          </a>
        </li>
      </ul>
      <div className="flex-1"></div>
      <button
        className="sm:hidden text-gray-400 hover:text-gray-700 font-medium mt-10"
        onClick={onClose}
      >
        Close Sidebar
      </button>
    </div>
  </aside>
);

// Main Dashboard
export const Dashboard = () => {
  const { globalValue } = useContext(GlobalContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [records, setRecords] = useState([]);
  const [grandAccuracy, setGrandAccuracy] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => { fetchRecords(); }, []);

  // Fetch and process records
  const fetchRecords = async () => {
    try {
      const res = await fetch(`${globalValue}/upload/records`);
      const data = await res.json();
      setRecords(data);
      calculateGrandAccuracy(data);
    } catch (error) {
      setRecords([]);
      setGrandAccuracy(0);
    }
  };

  // Compare all measurement fields
  const accuracyFields = [
    "shoulder_width", "neck_width", "shirt_length", "half_sleeve_length", "full_sleeve_length",
    "front_wrist_distance_cm", "side_wrist_distance_cm"
  ];

  const calcFieldAccuracy = (predicted, actual) => {
    if (actual == null || predicted == null || actual === 0) return 0;
    return Math.max(0, 100 - (Math.abs(predicted - actual) / actual) * 100);
  };

  const calculateRecordAccuracy = (record) => {
    let total = 0, count = 0;
    for (const field of accuracyFields) {
      let pred = record.measurements?.[field] ?? record[field];
      let act = record.actual_values?.[field] ?? record[`${field.replace('_cm', '')}_actual`];
      // Handle wrist fields specially for "X_wrist_actual"
      if (field === "front_wrist_distance_cm") act = record.front_wrist_actual;
      if (field === "side_wrist_distance_cm") act = record.side_wrist_actual;
      pred = parseValue(pred);
      act = parseValue(act);
      if (pred != null && act != null) {
        total += calcFieldAccuracy(pred, act);
        count++;
      }
    }
    return count ? total / count : 0;
  };

  const calculateGrandAccuracy = (entries) => {
    if (!entries.length) { setGrandAccuracy(0); return; }
    const acc = entries.reduce((acc, r) => acc + calculateRecordAccuracy(r), 0) / entries.length;
    setGrandAccuracy(acc);
  };

  // Utility for modern colored progress bars
  const getAccuracyColor = (accuracy) => {
    if (accuracy > 90) return "bg-teal-500";
    if (accuracy > 75) return "bg-green-500";
    if (accuracy > 50) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getAccuracyTextColor = (accuracy) => {
    if (accuracy > 90) return "text-teal-600";
    if (accuracy > 75) return "text-green-600";
    if (accuracy > 50) return "text-yellow-600";
    return "text-red-600";
  };

  // UI
  return (
    <div className="bg-gray-50 min-h-screen w-full flex">
      {/* Sidebar and toggle */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 sm:ml-64">
        {/* Top nav for mobile */}
        <div className="sm:hidden sticky top-0 z-30 bg-white border-b">
          <button
            aria-label="Open sidebar"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center p-2 m-3 text-sm text-gray-500 rounded-lg hover:bg-blue-100 focus:outline-none transition"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path clipRule="evenodd" fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"></path>
            </svg>
            <span className="sr-only">Open sidebar</span>
          </button>
        </div>

        {/* HEADER */}
        <header className="pt-8 pb-4 px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-blue-800 tracking-tight">Measurement Dashboard</h1>
              <p className="text-gray-500 mt-1">Overview of predicted vs actual measurement accuracy</p>
            </div>
            <div className="flex gap-4 mt-3 sm:mt-0">
              <div className="bg-white shadow rounded-xl px-6 py-4 flex flex-col items-center min-w-[150px]">
                <span className="uppercase text-xs tracking-widest text-gray-400">Grand Accuracy</span>
                <span className={`text-3xl font-extrabold ${getAccuracyTextColor(grandAccuracy)}`}>{grandAccuracy.toFixed(2)}%</span>
                <div className="w-[100px] bg-gray-200 rounded-full h-2 mt-2">
                  <div className={`h-2 rounded-full ${getAccuracyColor(grandAccuracy)} transition-all`} style={{ width: `${grandAccuracy}%` }}></div>
                </div>
              </div>
              <div className="bg-white shadow rounded-xl px-6 py-4 flex flex-col items-center min-w-[150px]">
                <span className="uppercase text-xs tracking-widest text-gray-400">Total Entries</span>
                <span className="text-3xl font-extrabold text-blue-700">{records.length}</span>
              </div>
            </div>
          </div>
        </header>

        {/* RECORDS TABLE */}
        <div className="px-2 sm:px-6 lg:px-16 max-w-7xl mx-auto w-full py-4">
          <div className="bg-white shadow-lg rounded-2xl overflow-x-auto">
            <table className="min-w-full table-auto divide-y divide-gray-200">
              <thead className="bg-blue-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Height</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase">Accuracy</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {records.map((record, idx) => {
                  const accuracy = calculateRecordAccuracy(record);
                  return (
                    <React.Fragment key={record.id}>
                      <tr className="hover:bg-blue-50 cursor-pointer transition" onClick={() => setExpandedRow(expandedRow === record.id ? null : record.id)}>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-900">{record.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{record.height_cm} cm</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <span className={`font-bold ${getAccuracyTextColor(accuracy)}`}>{accuracy.toFixed(2)}%</span>
                            <div className="bg-gray-200 rounded-full w-28 h-2">
                              <div className={`${getAccuracyColor(accuracy)} h-2 rounded-full`} style={{ width: `${accuracy}%` }}></div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <svg className={`w-5 h-5 inline-block text-gray-400 transition-transform duration-200 ${expandedRow === record.id ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </td>
                      </tr>
                      {expandedRow === record.id && (
                        <tr>
                          <td colSpan="4" className="bg-gray-50 py-0 px-0">
                            <div className="w-full">
                              <div className="p-6">
                                <div className="mb-2 text-md font-semibold">Detailed Measurements</div>
                                <div className="overflow-x-auto">
                                  <table className="min-w-full divide-y divide-gray-100">
                                    <thead className="bg-gray-100">
                                      <tr>
                                        <th className="px-3 py-2 text-sm font-bold text-gray-500 uppercase text-left">Field</th>
                                        <th className="px-3 py-2 text-sm font-bold text-gray-500 uppercase text-left">Predicted</th>
                                        <th className="px-3 py-2 text-sm font-bold text-gray-500 uppercase text-left">Actual</th>
                                        <th className="px-3 py-2 text-sm font-bold text-gray-500 uppercase text-left">Accuracy</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {accuracyFields.map((field) => {
                                        let predicted = record.measurements?.[field] ?? record[field];
                                        let actual = record.actual_values?.[field] ?? record[`${field.replace('_cm', '')}_actual`];
                                        if (field === "front_wrist_distance_cm") actual = record.front_wrist_actual;
                                        if (field === "side_wrist_distance_cm") actual = record.side_wrist_actual;
                                        predicted = parseValue(predicted);
                                        actual = parseValue(actual);
                                        const fieldAccuracy = calcFieldAccuracy(predicted, actual);
                                        return (
                                          <tr key={field} className="hover:bg-blue-100/50 transition">
                                            <td className="capitalize text-left px-3 py-2">{field.replace(/_/g, " ")}</td>
                                            <td className="px-3 py-2 text-left">{predicted != null ? predicted + " cm" : <span className="text-gray-400">-</span>}</td>
                                            <td className="px-3 py-2 text-left">{actual != null ? actual + " cm" : <span className="text-gray-400">-</span>}</td>
                                            <td className="px-3 py-2 text-left">
                                              <div className="flex items-center gap-2">
                                                <span className={`font-bold ${getAccuracyTextColor(fieldAccuracy)}`}>{fieldAccuracy.toFixed(2)}%</span>
                                                <div className="bg-gray-200 rounded-full w-16 h-2">
                                                  <div className={`${getAccuracyColor(fieldAccuracy)} h-2 rounded-full`} style={{ width: `${fieldAccuracy}%` }}></div>
                                                </div>
                                              </div>
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
                {records.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center text-gray-400 py-8">No records available</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="text-center text-xs text-gray-400 pt-8 pb-4">© {new Date().getFullYear()} Measurement Dashboard</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
