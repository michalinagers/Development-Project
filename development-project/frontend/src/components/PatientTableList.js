import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Notification from "./Notifications";

function PatientsTableList() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/patientlist")
      .then((res) => res.json())
      .then((data) => {
        console.log("Fetched patients:", data);
        setPatients(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching patients:", err);
        setLoading(false);
      });
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this patient?"))
      return;

    try {
      const res = await fetch(
        `http://localhost:5000/patientlist/${userId}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        setPatients((prev) => prev.filter((p) => p.user_id !== userId));
        setNotification({
          type: "success",
          message: "Patient deleted successfully.",
        });
      } else {
        setNotification({
          type: "error",
          message: "Failed to delete patient.",
        });
      }
    } catch (err) {
      console.error(err);
      setNotification({
        type: "error",
        message: "Server error while deleting patient.",
      });
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!patients.length) return <p>No patients found.</p>;

  return (
    <div className="flex justify-center mt-10 px-4">
      <div className="w-full overflow-x-auto rounded border border-gray-300 shadow-sm bg-white">
        <table className="w-full min-w-full divide-y-2 divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 text-left">ID</th>
              <th className="px-4 py-2 text-left">Full Name</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Phone</th>
              <th className="px-4 py-2 text-left">Date of Birth</th>
              <th className="px-4 py-2 text-left">NHS Number</th>
              <th className="px-4 py-2 text-left">Gender</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr
                key={p.user_id}
                onClick={() => navigate(`/patients/${p.user_id}`)}
                style={{ cursor: "pointer" }}
                className="hover:bg-gray-100"
              >
                <td className="px-4 py-2 text-left">{p.user_id}</td>
                <td className="px-4 py-2 text-left">
                  {`${p.user_fname} ${p.user_mname || ""} ${p.user_lname}`.trim()}
                </td>
                <td className="px-4 py-2 text-left">{p.user_email}</td>
                <td className="px-4 py-2 text-left">
                  {p.user_phone || "-"}
                </td>
                <td className="px-4 py-2 text-left">
                  {formatDate(p.patient_dob)}
                </td>
                <td className="px-4 py-2 text-left">{p.nhs_no || "-"}</td>
                <td className="px-4 py-2 text-left">{p.gender || "-"}</td>
                <td className="px-4 py-2 text-left">
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // prevents row click navigation
                      handleDelete(p.user_id);
                    }}
                    className="rounded-md px-3 py-1.5 text-sm font-bold
                      bg-[#608FAD] text-black hover:text-white
                      transition-colors duration-300"
                  >
                    Archive
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
}

export default PatientsTableList;