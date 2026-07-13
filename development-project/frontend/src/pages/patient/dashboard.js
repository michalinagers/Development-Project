import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Logout from './logout';              
import UserProfile from '../user';
import AppointmentsPatient from './appointmentsPatient';
import breastcancer from "../../images/breastcancer.jpg";
import ResultsPatient from './results';

function PatientDashboard() {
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
            src={breastcancer}
            alt="BreastCancer"
            className="w-full h-auto rounded-lg shadow-md"
          />
        </div>
        <div>
          <p className="text-gray-700 mb-4">
            Our patient portal provides a convenient way to access your health information, manage appointments, and communicate with our medical team. We are committed to ensuring you receive the best possible care throughout your journey.
          </p>

          <p className="text-gray-700">
            To get started, navigate through the dashboard to view your test results, schedule appointments, and access personalized information about your health.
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
        <Route path="/results" element={<ResultsPatient />} />
        <Route path="/appointmentsPatient" element={<AppointmentsPatient />} /> 
        <Route path="/logout" element={<Logout />} />

      </Routes>
    </>
  );
}

export default PatientDashboard;
