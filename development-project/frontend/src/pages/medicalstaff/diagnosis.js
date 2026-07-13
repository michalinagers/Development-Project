import React, { useState, useContext, useRef } from "react";
import { AuthContext } from "../../context/authContext";

function Diagnosis() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  const [formData, setFormData] = useState({
    user_fname: "",
    user_lname: "",
    nhs_no: "",
    user_id: "",
    result_type: "",
    description: "",
    status: "",
    leading_staff: "",
  });

  const { user } = useContext(AuthContext);

  //results map for the dropdown 
  const resultTypeMap = {
    1: "Imaging Results",
    2: "Biopsy Results",
    3: "Staging Results",
    4: "Genomic Test Results",
  };

  //handling image upload and handle change for the form data
  const handleUpload = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  //validation to check if all form fields are filled out before allowing prediction
  const isFormValid = () => {
    return (
      formData.user_fname &&
      formData.user_lname &&
      formData.nhs_no &&
      formData.user_id &&
      formData.result_type &&
      formData.status &&
      formData.leading_staff
    );
  };

  //prediction handler, form must be filled out and file must be uploaded before this can be run
  const handleSubmit = async () => {
    if (!isFormValid()) {
      setError("Complete all fields before predicting.");
      return;
    }

    if (!file) {
      setError("Upload an image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formDataUpload = new FormData();
    formDataUpload.append("file", file);

    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        body: formDataUpload,
      });

      if (!res.ok) throw new Error("Prediction failed");

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  //confirm button to save the result to the database
  const handleConfirm = async () => {
    if (!result) {
      alert("Run prediction first.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/results", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          results_name: resultTypeMap[formData.result_type],
          description: formData.description,
          user_id: parseInt(formData.user_id, 10),
          status: formData.status,
          leading_staff: formData.leading_staff,
        }),
      });

      if (!res.ok) throw new Error("Save failed");

      alert("Saved successfully");

      //reset form and result after saving
      setFormData({
        user_fname: "",
        user_lname: "",
        nhs_no: "",
        user_id: "",
        result_type: "",
        description: "",
        status: "",
        leading_staff: "",
      });
      setResult(null);
      setFile(null);

      //reset image input after submission
      if (fileRef.current) {
        fileRef.current.value = null;
      }

    } catch (err) {
      console.error(err);
      alert("Error saving");
    }
  };

  return (
    <section className="min-h-screen pt-24 px-4 bg-gray-100">
      <div className="max-w-6xl mx-auto">

        <h2 className="text-3xl font-bold text-center">
          Diagnose Patients
        </h2>

        <div className="mt-10 flex gap-10">

          {/*left side of the page for the patient form to be filled out */}
          <div className="w-1/2 bg-white p-6 rounded shadow">

            <input name="user_fname" placeholder="First Name"
              value={formData.user_fname} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            <input name="user_lname" placeholder="Last Name"
              value={formData.user_lname} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            <input name="nhs_no" placeholder="NHS Number"
              value={formData.nhs_no} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            <input name="user_id" placeholder="User ID"
              value={formData.user_id} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            {/*drop down for the result name type */}
            <select name="result_type"
              value={formData.result_type}
              onChange={handleChange}
              className="w-full mb-3 p-2 border rounded"
            >
              <option value="">Select Result Type</option>
              {Object.entries(resultTypeMap).map(([key, value]) => (
                <option key={key} value={key}>{value}</option>
              ))}
            </select>

            <input name="description" placeholder="Description"
              value={formData.description} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            <input name="status" placeholder="Status (Pending/Confirmed/Failed)"
              value={formData.status} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />

            <input name="leading_staff" placeholder="Leading Staff"
              value={formData.leading_staff} onChange={handleChange}
              className="w-full mb-3 p-2 border rounded" />
          </div>

          {/*right side of the page for the AI model prediction*/}
          <div className="w-1/2 text-center">
            <input type="file" onChange={handleUpload} ref={fileRef} />

            <button onClick={handleSubmit}
              className="mt-4 px-6 py-2 bg-blue-500 text-white rounded">
              {loading ? "Processing..." : "Predict"}
            </button>

            {error && <p className="text-red-600 mt-3">{error}</p>}

            {result && (
              <div className="mt-6 p-4 bg-white rounded shadow">
                <h3>Prediction: {result.prediction}</h3>

                <p>
                  Confidence:{" "}
                  {typeof result.confidence === "number"
                    ? result.confidence.toFixed(3)
                    : "N/A"}
                </p>

                {/*grad cam visualisation*/}
                {result.gradcam && (
                  <div className="mt-4">
                    <h4 className="font-medium">Grad-CAM Visualisation:</h4>
                    <img
                      src={result.gradcam}
                      alt="Grad-CAM"
                      className="mt-2 mx-auto border rounded"
                    />
                  </div>
                )}

                {/*after prediction, confirm button appears*/}
                <button
                  onClick={handleConfirm}
                  className="mt-4 px-6 py-2 bg-green-500 text-white rounded"
                >
                  Confirm & Save
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}

export default Diagnosis;