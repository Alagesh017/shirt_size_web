import React, { useContext, useEffect, useState } from "react";
import GlobalContext from "../connections/global_context";

function parseValue(val) {
  if (!val) return null;
  if (typeof val === "number") return val;
  return parseFloat(val.replace("cm", "").replace(" cm", "").trim());
}

const accuracyFields = [
  "shoulder_width", "neck_width", "shirt_length",
  "half_sleeve_length", "full_sleeve_length",
  "front_wrist_distance_cm", "side_wrist_distance_cm"
];

const calcFieldAccuracy = (predicted, actual) => {
  if (actual == null || predicted == null || actual === 0) return 0;
  return Math.max(0, 100 - (Math.abs(predicted - actual) / actual) * 100);
};

const getAccuracyColor = (accuracy, theme) => {
  if (accuracy > 90) return theme === "dark" ? "bg-teal-400" : "bg-teal-500";
  if (accuracy > 75) return theme === "dark" ? "bg-green-400" : "bg-green-500";
  if (accuracy > 50) return theme === "dark" ? "bg-yellow-400" : "bg-yellow-500";
  return theme === "dark" ? "bg-red-400" : "bg-red-500";
};

const getTextColor = (accuracy, theme) => {
  if (accuracy > 90) return theme === "dark" ? "text-teal-200" : "text-teal-600";
  if (accuracy > 75) return theme === "dark" ? "text-green-200" : "text-green-600";
  if (accuracy > 50) return theme === "dark" ? "text-yellow-300" : "text-yellow-600";
  return theme === "dark" ? "text-red-300" : "text-red-600";
};

const calculateRecordAccuracy = (record) => {
  let total = 0, count = 0;
  for (const field of accuracyFields) {
    let pred = record.measurements?.[field] ?? record[field];
    let act = record.actual_values?.[field] ?? record[`${field.replace('_cm', '')}_actual`];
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

const Sidebar = ({ theme, isOpen, toggleSidebar }) => (
  <>
    {/* Hamburger toggle button - only visible on small */}
    <button
      type="button"
      aria-label="Toggle sidebar"
      onClick={toggleSidebar}
      className="fixed inline-flex items-center p-2 mt-2 ml-3 text-sm text-gray-500 rounded-lg sm:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600 z-[100]"
    >
      <svg
        className="w-6 h-6"
        aria-hidden="true"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          clipRule="evenodd"
          fillRule="evenodd"
          d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
        />
      </svg>
    </button>

    {/* Sidebar */}
    <aside
      id="sidebar"
      className={`fixed top-0 left-0 z-40 w-64 h-screen overflow-y-auto transition-transform bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } sm:translate-x-0`}
      aria-label="Sidebar"
    >
      <div className="h-full px-3 py-4 font-medium">
        <ul className="space-y-2">
          <li>
            <a
              href="#"
              className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
            >
              <svg
                className="w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 22 21"
              >
                <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
              </svg>
              <span className="ms-3">Dashboard</span>
            </a>
          </li>
          {/* ...add other sidebar items here as per your HTML... */}
          <li>
            <a
              href="#"
              className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group"
            >
              <svg
                className="shrink-0 w-5 h-5 text-gray-500 transition duration-75 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor"
                viewBox="0 0 18 18"
              >
                <path d="M6.143 0H1.857A1.857 1.857 0 0 0 0 1.857v4.286C0 7.169.831 8 1.857 8h4.286A1.857 1.857 0 0 0 8 6.143V1.857A1.857 1.857 0 0 0 6.143 0Zm10 0h-4.286A1.857 1.857 0 0 0 10 1.857v4.286C10 7.169 10.831 8 11.857 8h4.286A1.857 1.857 0 0 0 18 6.143V1.857A1.857 1.857 0 0 0 16.143 0Zm-10 10H1.857A1.857 1.857 0 0 0 0 11.857v4.286C0 17.169.831 18 1.857 18h4.286A1.857 1.857 0 0 0 8 16.143v-4.286A1.857 1.857 0 0 0 6.143 10Zm10 0h-4.286A1.857 1.857 0 0 0 10 11.857v4.286c0 1.026.831 1.857 1.857 1.857h4.286A1.857 1.857 0 0 0 18 16.143v-4.286A1.857 1.857 0 0 0 16.143 10Z" />
              </svg>
              <span className="flex-1 ms-3 whitespace-nowrap">Kanban</span>
              <span className="inline-flex items-center justify-center px-2 ms-3 text-sm font-medium text-gray-800 bg-gray-100 rounded-full dark:bg-gray-700 dark:text-gray-300">
                Pro
              </span>
            </a>
          </li>
          {/* Add more items as needed... */}
        </ul>
      </div>
    </aside>
  </>
);

function DetailPanel({ record, accuracy, onClose, theme }) {
  return (
    <div
      className={`fixed top-0 right-0 w-full max-w-full sm:w-[400px] h-screen z-50 shadow-2xl transition-transform duration-300 flex flex-col border-l ${
        record ? "translate-x-0" : "translate-x-full"
      } ${theme === "dark" ? "bg-gray-900 border-gray-700 text-gray-200" : "bg-white border-gray-200 text-gray-800"}`}
    >
      <div className="flex justify-between items-center px-6 py-5 border-b border-gray-300 dark:border-gray-700">
        <div>
          <div className="font-bold text-xl text-blue-700 dark:text-blue-300">{record?.name}</div>
          <div className="text-gray-500 dark:text-gray-400 text-sm">Height: {record?.height_cm} cm</div>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition"
          aria-label="Close detail panel"
        >
          ✕
        </button>
      </div>
      {record && (
        <div className="py-4 px-6 overflow-y-auto flex-1">
          <div className="font-bold mb-2 text-lg">
            Accuracy: <span className={getTextColor(accuracy, theme)}>{accuracy.toFixed(2)}%</span>
          </div>
          <div className="mb-5 w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2">
            <div className={`${getAccuracyColor(accuracy, theme)} h-2 rounded-full`} style={{ width: `${accuracy}%` }}></div>
          </div>
          <div className="text-sm font-bold mb-3 text-blue-800 dark:text-blue-200">Measurement Details</div>
          <table className="min-w-full text-sm divide-y divide-gray-300 dark:divide-gray-700">
            <thead>
              <tr className="bg-gray-100 dark:bg-gray-800">
                <th className="py-2 px-2 text-left font-semibold">Field</th>
                <th className="py-2 px-2 text-left font-semibold">Predicted</th>
                <th className="py-2 px-2 text-left font-semibold">Actual</th>
                <th className="py-2 px-2 text-left font-semibold">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {accuracyFields.map(field => {
                let predicted = record.measurements?.[field] ?? record[field];
                let actual = record.actual_values?.[field] ?? record[`${field.replace('_cm', '')}_actual`];
                if (field === "front_wrist_distance_cm") actual = record.front_wrist_actual;
                if (field === "side_wrist_distance_cm") actual = record.side_wrist_actual;
                predicted = parseValue(predicted);
                actual = parseValue(actual);
                const fieldAccuracy = calcFieldAccuracy(predicted, actual);
                return (
                  <tr key={field} className="hover:bg-blue-50 dark:hover:bg-blue-950 transition">
                    <td className="capitalize py-2 text-left px-2">{field.replace(/_/g, " ")}</td>
                    <td className="py-2 px-2">{predicted != null ? predicted + " cm" : "-"}</td>
                    <td className="py-2 px-2">{actual != null ? actual + " cm" : "-"}</td>
                    <td className={`py-2 px-2 font-bold ${getTextColor(fieldAccuracy, theme)}`}>
                      {fieldAccuracy.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ThemeToggle({ theme, toggleTheme }) {
  return (
    <button
      className="fixed bottom-6 right-6 z-50 bg-black dark:bg-white text-white dark:text-black p-3 rounded-full shadow-lg border border-gray-300 dark:border-gray-700 transition-colors duration-300"
      onClick={toggleTheme}
      aria-label="Toggle Theme"
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}

export const Dashboard = () => {
  const { globalValue } = useContext(GlobalContext);
  const [records, setRecords] = useState([]);
  const [grandAccuracy, setGrandAccuracy] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem("uiTheme") || "light");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync dark mode classes
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.body.classList.add("bg-gray-900");
      document.body.classList.remove("bg-gray-50");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.add("bg-gray-50");
      document.body.classList.remove("bg-gray-900");
    }
    localStorage.setItem("uiTheme", theme);
  }, [theme]);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const res = await fetch(`${globalValue}/upload/records`);
      const data = await res.json();
      setRecords(data);
      calculateGrandAccuracy(data);
    } catch {
      setRecords([]);
      setGrandAccuracy(0);
    }
  };

  const calculateGrandAccuracy = (entries) => {
    if (!entries.length) return setGrandAccuracy(0);
    const avg =
      entries.reduce((acc, r) => acc + calculateRecordAccuracy(r), 0) /
      entries.length;
    setGrandAccuracy(avg);
  };

  const mainContentMargin =
    selectedRecord ? "sm:mr-[400px]" : "";
  const sidebarMargin = sidebarOpen ? "" : "-translate-x-full sm:translate-x-0";

  return (
    <div
      className={`min-h-screen flex transition-colors duration-300 ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}
    >
      {/* Sidebar & Hamburger */}
      <>
        <button
          type="button"
          aria-label="Toggle Sidebar"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="fixed top-2 left-2 z-50 inline-flex items-center p-2 text-sm text-gray-500 rounded-lg sm:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
        >
          <span className="sr-only">Open sidebar</span>
          <svg
            className="w-6 h-6"
            aria-hidden="true"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              clipRule="evenodd"
              fillRule="evenodd"
              d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zm0 10.5a.75.75 0 01.75-.75h7.5a.75.75 0 010 1.5h-7.5a.75.75 0 01-.75-.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10z"
            />
          </svg>
        </button>

        <aside
          className={`fixed top-0 left-0 z-40 w-64 h-screen border-r bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 font-medium transition-transform duration-300 ${
            sidebarMargin
          }`}
        >
          <div className="h-full px-3 py-4">
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <svg
                    className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 22 21"
                  >
                    <path d="M16.975 11H10V4.025a1 1 0 0 0-1.066-.998 8.5 8.5 0 1 0 9.039 9.039.999.999 0 0 0-1-1.066h.002Z" />
                    <path d="M12.5 0c-.157 0-.311.01-.565.027A1 1 0 0 0 11 1.02V10h8.975a1 1 0 0 0 1-.935c.013-.188.028-.374.028-.565A8.51 8.51 0 0 0 12.5 0Z" />
                  </svg>
                  Dashboard
                </a>
              </li>
              {/* Your other sidebar items here */}
            </ul>
          </div>
        </aside>
      </>

      {/* Main content area */}
      <div
        className={`flex-1 sm:ml-64 relative transition-all duration-300 ${
          mainContentMargin
        }`}
      >
        {/* HEADER */}
        <header className="pt-8 pb-4 px-6 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1
                className={`text-3xl font-semibold tracking-tight ${
                  theme === "dark" ? "text-white" : "text-black"
                }`}
              >
                Measurement Dashboard
              </h1>
              <p
                className={`mt-1 ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Overview of predicted vs actual measurement accuracy
              </p>
            </div>
            <div className="flex gap-4">
              <div
                className={`shadow rounded-xl px-6 py-4 flex flex-col items-center min-w-[150px] ${
                  theme === "dark" ? "bg-gray-800" : "bg-white"
                }`}
              >
                <span className="uppercase text-xs tracking-widest text-gray-400 dark:text-gray-500">
                  Grand Accuracy
                </span>
                <span
                  className={`text-3xl font-extrabold ${getTextColor(
                    grandAccuracy,
                    theme
                  )}`}
                >
                  {grandAccuracy.toFixed(2)}%
                </span>
                <div
                  className={`w-[100px] rounded-full h-2 ${
                    theme === "dark" ? "bg-gray-700" : "bg-gray-300"
                  }`}
                >
                  <div
                    className={`${getAccuracyColor(grandAccuracy, theme)} h-2 rounded-full`}
                    style={{ width: `${grandAccuracy}%` }}
                  />
                </div>
              </div>
              <div
                className={`shadow rounded-xl px-6 py-4 flex flex-col items-center min-w-[150px] ${
                  theme === "dark" ? "bg-gray-800" : "bg-white"
                }`}
              >
                <span className="uppercase text-xs tracking-widest text-gray-400 dark:text-gray-500">
                  Total Entries
                </span>
                <span
                  className={`text-3xl font-extrabold ${
                    theme === "dark" ? "text-blue-300" : "text-blue-700"
                  }`}
                >
                  {records.length}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Table */}
        <div className="px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto w-full py-6">
          <div
            className={`shadow-lg rounded-2xl overflow-x-auto ${
              theme === "dark" ? "bg-gray-800" : "bg-white"
            }`}
          >
            <table
              className={`min-w-full table-auto divide-y ${
                theme === "dark" ? "divide-gray-700" : "divide-gray-200"
              }`}
            >
              <thead
                className={`sticky top-0 z-10 ${
                  theme === "dark" ? "bg-gray-900" : "bg-blue-50"
                }`}
              >
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-300 dark:text-gray-300">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-300 dark:text-gray-300">
                    Height
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-300 dark:text-gray-300">
                    Accuracy
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 && (
                  <tr>
                    <td
                      colSpan="3"
                      className={`text-center py-8 ${
                        theme === "dark" ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      No records available
                    </td>
                  </tr>
                )}
                {records.map((record) => {
                  const accuracy = calculateRecordAccuracy(record);
                  return (
                    <tr
                      key={record.id}
                      className={`cursor-pointer transition hover:${
                        theme === "dark" ? "bg-blue-950" : "bg-blue-50"
                      }`}
                      onClick={() => setSelectedRecord(record)}
                    >
                      <td
                        className={`px-6 py-4 font-medium ${
                          theme === "dark" ? "text-white" : "text-blue-900"
                        }`}
                      >
                        {record.name}
                      </td>
                      <td
                        className={`px-6 py-4 ${
                          theme === "dark" ? "text-gray-200" : "text-black"
                        }`}
                      >
                        {record.height_cm} cm
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-bold ${getTextColor(accuracy, theme)}`}
                          >
                            {accuracy.toFixed(2)}%
                          </span>
                          <div
                            className={`rounded-full h-2 w-28 ${
                              theme === "dark" ? "bg-gray-700" : "bg-gray-300"
                            }`}
                          >
                            <div
                              className={`${getAccuracyColor(
                                accuracy,
                                theme
                              )} h-2 rounded-full`}
                              style={{ width: `${accuracy}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div
            className={`text-center text-xs py-4 ${
              theme === "dark" ? "text-gray-400" : "text-gray-500"
            }`}
          >
            © {new Date().getFullYear()} Measurement Dashboard
          </div>
        </div>

        <DetailPanel
          record={selectedRecord}
          accuracy={selectedRecord ? calculateRecordAccuracy(selectedRecord) : 0}
          onClose={() => setSelectedRecord(null)}
          theme={theme}
        />

        <ThemeToggle
          theme={theme}
          toggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
        />
      </div>
    </div>
  );
};

// function ThemeToggle({ theme, toggleTheme }) {
//   return (
//     <button
//       className="fixed bottom-6 right-6 z-50 bg-black dark:bg-white text-white dark:text-black p-3 rounded-full shadow-lg border border-gray-300 dark:border-gray-700 transition-colors duration-300"
//       onClick={toggleTheme}
//       aria-label="Toggle Theme"
//     >
//       {theme === "dark" ? "☀️" : "🌙"}
//     </button>
//   );
// }

export default Dashboard;
