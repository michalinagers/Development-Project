import React from "react";
import AppointmentsTableStaff from "../../components/AppointmentsTableStaff";

function AppointmentStaff() {
  return (
    <section className="min-h-screen pt-10 px-4 bg-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">
            Appointments
          </h2>
            <p className="mt-4 text-gray-700">
                View and manage your upcoming appointments with ease. Stay organized and never miss an important date.
            </p>
            <AppointmentsTableStaff />
        </div>
      </div>
    </section>
  );
}

export default AppointmentStaff;