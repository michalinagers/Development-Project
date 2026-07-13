import React, { useContext, useState } from 'react';
import AppointmentsTablePatient from '../../components/AppointmentsTablePatient';
import { AuthContext } from '../../context/authContext';

const AppointmentsPatient = () => {
  const { user } = useContext(AuthContext);
  const [showForm, setShowForm] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    appointment_name: "",
    description: "",
    app_date: "",
    app_time: "",
    location: "",
  });

  const handleChange = (e) => {
  const { name, value } = e.target;
  setNewAppointment((prev) => ({ ...prev, [name]: value }));
};

const handleSubmit = async () => {
  if (!newAppointment.appointment_name || !newAppointment.description || !newAppointment.app_date || !newAppointment.app_time) {
    console.error("Missing required fields");
    alert("Please fill in all fields before submitting");
    return;
  }

  if (!user?.user_id) {
    console.error("No user ID found");
    alert("You must be logged in to submit an appointment");
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newAppointment,
        user_id: user.user_id,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Backend error:", data);
      alert(`Failed to create appointment: ${data.error}`);
      return;
    }

    console.log("Created appointment:", data);
    setShowForm(false);

    // optionally refresh table
    window.location.reload();

  } catch (err) {
    console.error("Network or server error:", err);
  }
};

  return (
    <section className="min-h-screen pt-10 px-4 bg-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Appointments</h2>
          <p className="mt-4 text-gray-700">
            Book an appointment with our healthcare professionals to discuss your health concerns, receive guidance, and get the support you need.
            <br />
            You can also view your upcoming appointments here.
          </p>
          <div className="flex justify-end">
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-[#608FAD] mt-4 mr-4 text-black px-3 py-1.5 rounded-md text-sm font-bold hover:text-white transition-colors"
            >
              Book an Appointment
            </button>
            </div>
            {showForm && (
              <div className="flex justify-center mt-6 px-4">
                <div className="w-full rounded border border-gray-300 shadow-sm bg-white p-6">

                  <input
                    name="appointment_name"
                    placeholder="Appointment Name"
                    onChange={handleChange}
                    className="w-full mb-3 p-2 border rounded"
                  />

                  <input
                    name="description"
                    placeholder="Description"
                    onChange={handleChange}
                    className="w-full mb-3 p-2 border rounded"
                  />

                  <input
                    name="app_date"
                    type="date"
                    onChange={handleChange}
                    className="w-full mb-3 p-2 border rounded"
                  />

                  <input
                    name="app_time"
                    type="time"
                    onChange={handleChange}
                    className="w-full mb-3 p-2 border rounded"
                  />

                  <input
                    name="location"
                    placeholder="Location"
                    onChange={handleChange}
                    className="w-full mb-3 p-2 border rounded"
                  />
                  
                  <div className="flex justify-left">
                  <button
                    onClick={handleSubmit}
                    className="px-40 py-2 bg-[#608FAD] text-black font-bold rounded hover:text-white"
                  >
                    Submit
                  </button>
                </div>
                </div>
              </div>
            )}
          </div>
          {user?.user_id ? (
            <AppointmentsTablePatient user_id={user.user_id} />
          ) : (
            <p>Please log in to view your appointments.</p>
          )}
        </div>
    </section>
  );
};

export default AppointmentsPatient;