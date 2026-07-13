import React, { useEffect, useState } from "react";
import Notification from "./Notifications";

function AppointmentsTable() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/appointments")
      .then((res) => res.json())
      .then((data) => {
        console.log("Fetched appointments:", data); // Debug
        setAppointments(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching appointments:", err);
        setLoading(false);
      });
  }, []);

  const formatDateTime = (dateString, timeString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const cleanTime = timeString.slice(0, 5);
    return `${cleanTime}, ${day}-${month}-${year}`;
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this appointment?")) return;

    try {
      const res = await fetch(`http://localhost:5000/appointments/${id}`, { method: "DELETE" });
      if (res.ok) {
        setAppointments((prev) => prev.filter((a) => a.app_id !== id));
        setNotification({ type: "success", message: "Appointment deleted successfully." });
      } else {
        setNotification({ type: "error", message: "Failed to delete appointment." });
      }
    } catch (err) {
      console.error(err);
      setNotification({ type: "error", message: "Server error while deleting appointment." });
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!appointments.length) return <p>No appointments found.</p>;

  return (
<div className="flex justify-center mt-10 px-4">
  <div className="w-full overflow-x-auto rounded border border-gray-300 shadow-sm bg-white">
    <table className="w-full min-w-full divide-y-2 divide-gray-200">
      <thead>
        <tr>
          <th className="px-4 py-2 text-left">ID</th>
          <th className="px-4 py-2 text-left">Name</th>
          <th className="px-4 py-2 text-left">Description</th>
          <th className="px-4 py-2 text-left">User ID</th>
          <th className="px-4 py-2 text-left">Date / Time</th>
          <th className="px-4 py-2 text-left">Location</th>
          <th className="px-4 py-2 text-left">Action</th>
        </tr>
      </thead>
      <tbody>
        {appointments.map((a) => (
          <tr key={a.app_id}>
            <td className="px-4 py-2 text-left">{a.app_id}</td>
            <td className="px-4 py-2 text-left">{a.appointment_name}</td>
            <td className="px-4 py-2 text-left">{a.description}</td>
            <td className="px-4 py-2 text-left">{a.user_id}</td>
            <td className="px-4 py-2 text-left">{formatDateTime(a.app_date, a.app_time)}</td>
            <td className="px-4 py-2 text-left">{a.location}</td>
            <td className="px-4 py-2 text-left">
              <button
                onClick={() => handleDelete(a.app_id)}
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

export default AppointmentsTable;