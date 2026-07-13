import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileRef = useRef(null);


  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAppointments, setLoadingAppointments] = useState(true);
  const [notification, setNotification] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const [showAddAppointmentForm, setShowAddAppointmentForm] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    appointment_name: "",
    description: "",
    app_date: "",
    app_time: "",
    location: "",
  });

  const [showAddResultForm, setShowAddResultForm] = useState(false);
  const [newResult, setNewResult] = useState({
    results_name: "",
    description: "",
    status: "",
    leading_staff: "",
  });

  const [file, setFile] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState(null);
  const [predictLoading, setPredictLoading] = useState(false);

  const resultTypeMap = {
    1: "Imaging Results",
    2: "Biopsy Results",
    3: "Staging Results",
    4: "Genomic Test Results",
  };

  // Fetch patient details
  useEffect(() => {
    fetch(`http://localhost:5000/patientlist/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setPatient(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setNotification({ type: "error", message: "Failed to load patient details." });
        setLoading(false);
      });
  }, [id]);

  // Fetch appointments
  useEffect(() => {
    fetch(`http://localhost:5000/appointments/patient/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setAppointments(data || []);
        setLoadingAppointments(false);
      })
      .catch((err) => {
        console.error(err);
        setNotification({ type: "error", message: "Failed to load appointments." });
        setLoadingAppointments(false);
      });
  }, [id]);

  // Fetch patient results
  useEffect(() => {
    if (!patient) return;
    fetch(`http://localhost:5000/results/user/${patient.user_id}`)
      .then((res) => res.json())
      .then((data) => setResults(data))
      .catch((err) => console.error("Failed to fetch results:", err));
  }, [patient]);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return `${String(date.getDate()).padStart(2, "0")}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${date.getFullYear()}`;
  };

  const handleAppointmentChange = (e) => {
    const { name, value } = e.target;
    setNewAppointment((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddAppointment = async () => {
    try {
      const res = await fetch(`http://localhost:5000/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAppointment, user_id: patient.user_id }),
      });
      if (!res.ok) throw new Error("Failed to add appointment");
      const added = await res.json();
      setAppointments([...appointments, added]);
      setShowAddAppointmentForm(false);
      setNewAppointment({ appointment_name: "", description: "", app_date: "", app_time: "", location: "" });
      setNotification({ type: "success", message: "Appointment added successfully!" });
    } catch (err) {
      console.error(err);
      setNotification({ type: "error", message: err.message });
    }
  };

  const handleResultChange = (e) => {
    const { name, value } = e.target;
    setNewResult((prev) => ({ ...prev, [name]: value }));
  };

const handleAddResult = async () => {
  try {
    const res = await fetch(`http://localhost:5000/results`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        results_name: newResult.results_name,
        description: newResult.description,
        status: newResult.status,
        leading_staff: newResult.leading_staff,
        user_id: patient.user_id,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || data.message || "Failed to add result");
    }

    setResults((prev) => [...prev, data]);

    setShowAddResultForm(false);
    setNewResult({
      results_name: "",
      description: "",
      status: "",
      leading_staff: "",
    });

    setNotification({ type: "success", message: "Result added successfully!" });
  } catch (err) {
    console.error(err);
    setNotification({ type: "error", message: err.message });
  }
};

  const handleUpload = (e) => {
    setFile(e.target.files[0]);
    setPrediction(null);
    setError(null);
  };

const handlePredict = async () => {
  if (!file) {
    setError("Please select a file first");
    return;
  }
  setPredictLoading(true);
  setError(null);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", patient.user_id);

  try {
    const res = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Prediction failed");

    const data = await res.json();
    setPrediction(data);  // <-- fixed here
  } catch (err) {
    console.error(err);
    setError("Prediction failed.");
  } finally {
    setPredictLoading(false); // <-- fixed here
  }
};

  const handleConfirm = async () => {
    if (!prediction) return;

    try {
      const res = await fetch("http://localhost:5000/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: patient.user_id,
          results_name: newResult.results_name,
          description: newResult.description,
          status: newResult.status,
          leading_staff: newResult.leading_staff,
        }),
      });
      if (!res.ok) throw new Error("Failed to save result");
      const saved = await res.json();
      setResults([...results, saved.result]);
      setShowAddResultForm(false);
      setNewResult({ results_name: "", description: "", status: "", leading_staff: ""});
      setFile(null);
      setPrediction(null);
      setNotification({ type: "success", message: "Result saved successfully!" });
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    }
  };

  if (loading) return <p className="text-center mt-20">Loading...</p>;
  if (!patient) return <p className="text-center mt-20">Patient not found.</p>;

  return (
    <div className="mt-20 px-6 max-w-6xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="mb-8 -mt-7 flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black"
      >
        ← Return to Patient List
      </button>

      <div className="border-b border-gray-200 mb-6">
        <div className="flex space-x-4 w-64">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              activeTab === "overview" ? "border-[#608FAD]" : "border-transparent"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("appointments")}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              activeTab === "appointments" ? "border-[#608FAD]" : "border-transparent"
            }`}
          >
            Appointments
          </button>
          <button
            onClick={() => setActiveTab("results")}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              activeTab === "results" ? "border-[#608FAD]" : "border-transparent"
            }`}
          >
            Results
          </button>
        </div>
      </div>

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="max-w-2xl bg-white shadow rounded border p-6">
          <h2 className="text-lg font-bold mb-4">Patient Overview</h2>
          <div className="space-y-2">
            <p><strong>ID:</strong> {patient.user_id}</p>
            <p><strong>Name:</strong> {`${patient.user_fname} ${patient.user_mname || ""} ${patient.user_lname}`.trim()}</p>
            <p><strong>Email:</strong> {patient.user_email}</p>
            <p><strong>Phone:</strong> {patient.user_phone || "-"}</p>
            <p><strong>Date of Birth:</strong> {formatDate(patient.patient_dob)}</p>
            <p><strong>NHS Number:</strong> {patient.nhs_no || "-"}</p>
            <p><strong>Gender:</strong> {patient.gender || "-"}</p>
          </div>
        </div>
      )}

      {/* APPOINTMENTS */}
      {activeTab === "appointments" && (
        <div className="bg-white shadow rounded border p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Appointments</h2>
            <button
              onClick={() => setShowAddAppointmentForm(!showAddAppointmentForm)}
              className="bg-[#608FAD] text-black px-3 py-1.5 rounded-md text-sm font-bold hover:text-white transition-colors"
            >
              + Add
            </button>
          </div>

          {showAddAppointmentForm && (
            <div className="mb-4 p-4 bg-gray-50 rounded shadow">
              <input
                name="appointment_name"
                placeholder="Appointment Name"
                value={newAppointment.appointment_name}
                onChange={handleAppointmentChange}
                className="w-full mb-3 p-2 border rounded"
              />
              <input
                name="description"
                placeholder="Description"
                value={newAppointment.description}
                onChange={handleAppointmentChange}
                className="w-full mb-3 p-2 border rounded"
              />
              <input
                name="app_date"
                type="date"
                value={newAppointment.app_date}
                onChange={handleAppointmentChange}
                className="w-full mb-3 p-2 border rounded"
              />
              <input
                name="app_time"
                type="time"
                value={newAppointment.app_time}
                onChange={handleAppointmentChange}
                className="w-full mb-3 p-2 border rounded"
              />
              <input
                name="location"
                placeholder="Location"
                value={newAppointment.location}
                onChange={handleAppointmentChange}
                className="w-full mb-3 p-2 border rounded"
              />
              <button
                onClick={handleAddAppointment}
                className="px-4 py-2 bg-[#608FAD] text-black font-bold rounded hover:text-white"
              >
                Submit
              </button>
            </div>
          )}

          {loadingAppointments ? (
            <p>Loading appointments...</p>
          ) : appointments.length === 0 ? (
            <p className="text-gray-600">No appointments found.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2">Name</th>
                  <th className="py-2">Description</th>
                  <th className="py-2">Date / Time</th>
                  <th className="py-2">Location</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.app_id} className="border-b">
                    <td className="py-2">{a.appointment_name}</td>
                    <td className="py-2">{a.description}</td>
                    <td className="py-2">{formatDate(a.app_date)} {a.app_time?.slice(0,5)}</td>
                    <td className="py-2">{a.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* RESULTS */}
      {activeTab === "results" && (
        <div className="bg-white shadow rounded border p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold">Medical Results</h2>
            <button
              onClick={() => setShowAddResultForm(!showAddResultForm)}
              className="bg-[#608FAD] text-black px-3 py-1.5 rounded-md text-sm font-bold hover:text-white transition-colors"
            >
              + Add
            </button>
          </div>

          {showAddResultForm && (
  <div className="mb-4 p-4 bg-gray-50 rounded shadow">

    <input
      name="results_name"
      placeholder="Result Name"
      value={newResult.results_name}
      onChange={handleResultChange}
      className="w-full mb-3 p-2 border rounded"
    />

    <input
      name="description"
      placeholder="Description (e.g., Whether the result is benign or malignant, or any other relevant details)"
      value={newResult.description}
      onChange={handleResultChange}
      className="w-full mb-3 p-2 border rounded"
    />

    <select
      name="status"
      value={newResult.status}
      onChange={handleResultChange}
      className="w-full mb-3 p-2 border rounded"
    >
      <option value="">Select status</option>
      <option value="Pending">Pending</option>
      <option value="Complete">Completed</option>
      <option value="Failed">Failed</option>
    </select>

    <input
      name="leading_staff"
      placeholder="Leading Staff"
      value={newResult.leading_staff}
      onChange={handleResultChange}
      className="w-full mb-3 p-2 border rounded"
    />
<div className="w-1/2 text-center">
  <input type="file" onChange={handleUpload} ref={fileRef} />

  <button
    onClick={handlePredict}  // not handleSubmit
    className="px-4 py-2 bg-[#608FAD] text-black font-bold rounded hover:text-white"
  >
    {predictLoading ? "Processing..." : "Predict"}
  </button>

  {error && <p className="text-red-600 mt-3">{error}</p>}

  {prediction && (
    <div className="mt-6 p-4 bg-white rounded shadow">
      <h3>Prediction: {prediction.prediction}</h3>
      <p>
        Confidence:{" "}
        {typeof prediction.confidence === "number"
          ? prediction.confidence.toFixed(3)
          : "N/A"}
      </p>

      {prediction.gradcam && (
        <div className="mt-4">
          <h4 className="font-medium">Grad-CAM Visualisation:</h4>
          <img
            src={prediction.gradcam}
            alt="Grad-CAM"
            className="mt-2 mx-auto border rounded"
          />
        </div>
      )}
    </div>
  )}
</div>

    <button
      onClick={handleAddResult}
      className="px-4 py-2 bg-[#608FAD] text-black font-bold rounded hover:text-white mt-4"
    >
      Submit Result
    </button>
            </div>
          )}

          {results.length === 0 ? (
            <p className="text-gray-600">No results available. Add new results to view them.</p>
          ) : (
            <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Name</th>
                <th className="py-2">Description</th>
                <th className="py-2">Status</th>
                <th className="py-2">Leading Staff</th>
                <th className="py-2">Time</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.results_id} className="border-b">
                  <td className="py-2">{r.results_name}</td>
                  <td className="py-2">{r.description}</td>
                  <td className="py-2">{r.status}</td>
                  <td className="py-2">{r.leading_staff}</td>
                  <td className="py-2">{r.creation_time ? new Date(r.creation_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "-"}</td>
                  <td className="py-2">{formatDate(r.creation_time)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      )}

      {notification && (
        <div className={`mt-4 p-3 rounded ${notification.type === "error" ? "bg-red-200 text-red-800" : "bg-green-200 text-green-800"}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
};

export default PatientDetails;