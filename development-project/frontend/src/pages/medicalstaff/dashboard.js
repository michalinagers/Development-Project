import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Appointments from './appointmentStaff';
import PatientList from './patientlist';
import Diagnosis from './diagnosis'; 
import Logout from './logout';              
import UserProfile from '../user';
import breastcancer2 from "../../images/breastcancer2.jpg";



function StaffDashboard() {
  const MainPage = () => (
            <section className="min-h-screen flex flex-col items-start pt-24">
              <div className="w-full text-center mb-12">
                <h2 className="text-4xl font-bold text-gray-900">
                  Breast Cancer Diagnosis Centre
                </h2>
              </div>
            <div className="max-w-6xl mx-auto px-6">
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div>
          <img
            src={breastcancer2}
            alt="BreastCancer"
            className="w-full h-auto rounded-lg shadow-md"
          />
        </div>
        <div>
          <p className="text-gray-700 mb-4">
            Our staff portal provides medical professionals with comprehensive tools to manage patient care effectively. Access patient lists, review appointments, and provide accurate diagnoses with ease. We are committed to supporting our medical staff in delivering the best care possible to our patients.
          </p>

          <p className="text-gray-700">
            To get started, navigate through the dashboard to access patient information, manage appointments, and review diagnostic results. Your dedication and expertise are crucial in our mission to provide exceptional care to those affected by breast cancer.
          </p>
        </div>

      </div>
    </div>
  </section>
)

  return (
    <>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/user/:id" element={<UserProfile userId={2} />} />
        <Route path="/diagnosis" element={<Diagnosis />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/patientlist" element={<PatientList />} />
        <Route path="/logout" element={<Logout />} />
      </Routes>
    </>
  );
}

export default StaffDashboard;
