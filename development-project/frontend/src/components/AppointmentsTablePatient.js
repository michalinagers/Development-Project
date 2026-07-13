import React, { useEffect, useState } from "react";
import Notification from "./Notifications";

function AppointmentsTablePatient({ user_id }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  
  useEffect(() => {
    if (!user_id) return;

    fetch(`http://localhost:5000/appointments/patient/${user_id}`)
      .then((res) => res.json())
      .then((data) => {
        setAppointments(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching appointments:", err);
        setLoading(false);
      });
  }, [user_id]);

  useEffect(() => {
  if (!user_id) {
    console.error("No user ID provided!");
    setLoading(false);
    return;
  }
    }, [user_id]);

  const formatDateTime = (dateString, timeString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const cleanTime = timeString?.slice(0, 5);
    return `${cleanTime}, ${day}/${month}/${year}`;
  };

  if (loading) return <p>Loading appointments...</p>;
  if (!appointments.length) return <p>No appointments found.</p>;

  return (
    <div className="flex justify-center mt-10 px-4 mb-10">
      <div className="w-full overflow-x-auto rounded border border-gray-300 shadow-sm bg-white">
        <table className="w-full min-w-full divide-y-2 divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2 ">Name</th>
              <th className="px-4 py-2 ">Description</th>
              <th className="px-4 py-2 ">Date and Time</th>
              <th className="px-4 py-2 ">Location</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((a) => (
              <tr key={a.app_id}>
                <td className="px-4 py-2 text-center">{a.appointment_name}</td>
                <td className="px-4 py-2 text-center">{a.description || "-"}</td>
                <td className="px-4 py-2 text-center">{formatDateTime(a.app_date, a.app_time)}</td>
                <td className="px-4 py-2 text-center">{a.location}</td>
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

export default AppointmentsTablePatient;