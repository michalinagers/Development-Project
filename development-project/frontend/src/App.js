import React, { useContext } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthContext } from "./context/authContext";

//navigation bars
import Navbar from "./components/Navbar";
import NavbarPatient from "./components/NavbarPatient";
import NavbarMedicalStaff from "./components/NavbarMedicalStaff";

//pages and components
import About from "./pages/about";
import Contact from "./pages/contact";
import Login from "./pages/login";
import UserProfile from "./pages/user";
import Logout from "./pages/patient/logout";
import ProfileConsumer from "./pages/patient/profile";
import ProfileStaff from "./pages/medicalstaff/profile";
import ResultsPatient from "./pages/patient/results";
import PatientList from "./pages/medicalstaff/patientlist";
import AppointmentsPatient from "./pages/patient/appointmentsPatient";
import Diagnosis from "./pages/medicalstaff/diagnosis";
import PatientDetails from "./components/PatientDetails";
import Resources from "./pages/patient/resources";
import PatientDashboard from "./pages/patient/dashboard";
import StaffDashboard from "./pages/medicalstaff/dashboard";
import AppointmentStaff from "./pages/medicalstaff/appointmentStaff";

//images
import breastcancer from "./images/breastcancer.jpg";
import breastcancer2 from "./images/breastcancer2.jpg";

function App() {
  const { user } = useContext(AuthContext);

  //main page for guests 
  const MainPage = () => (
    <section className="min-h-screen flex flex-col items-start pt-24">
      <div className="w-full text-center mb-12">
        <h2 className="text-4xl font-bold text-gray-900">
          Breast Cancer Diagnosis Centre
        </h2>
      </div>
      <div className="max-w-4xl pl-10 pr-4">
        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] items-center gap-10">
          <div>
            <img
              src={breastcancer}
              alt="BreastCancer"
              className="max-w-xs w-full rounded"
            />
          </div>
          <div>
            <p className="mt-3 text-gray-700">
              Breast cancer is a significant health concern worldwide, affecting
              millions of women each year. Early detection and accurate diagnosis
              are crucial for effective treatment and improved survival rates. Our
              Breast Cancer Diagnosis Centre provides comprehensive diagnostic
              services with advanced imaging and expert medical professionals.
            </p>
          </div>

          <div>
            <img
              src={breastcancer2}
              alt="BreastCancer2"
              className="max-w-xs w-full rounded"
            />
          </div>
          <div>
            <p className="mt-2 text-gray-700">
              We ensure timely and accurate diagnoses for our patients, focusing
              on early detection, personalized care, and follow-up support.
            </p>
          </div>
        </div>
      </div>
    </section>
  );

  //rendering navbar based on user role once logged in
  const renderNavbar = () => {
    if (!user) return <Navbar />;

    const roleMap = { 1: "patient", 2: "staff" };
    const role = roleMap[user.role_id] || "patient";

    switch (role) {
      case "patient":
        return <NavbarPatient />;
      case "staff":
        return <NavbarMedicalStaff />;
      default:
        return <Navbar />;
    }
  };

  return (
    <>
      {renderNavbar()}
      <Routes>
        {/*routes for guests*/}
        <Route path="/" element={<MainPage />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />

        {/*routes for patients and medical staff*/}
        <Route path="/profile" element={<ProfileConsumer />} />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/patient/results" element={<ResultsPatient />} />
        <Route path="/patient/appointments" element={<AppointmentsPatient />} />
        <Route path="/medicalstaff/diagnosis" element={<Diagnosis />} />
        <Route path="/medicalstaff/patientlist" element={<PatientList />} />
        <Route path="/medicalstaff/appointments" element={<AppointmentStaff />} />
        <Route path="/medicalstaff/profile" element={<ProfileStaff />} />
        <Route path="/patients/:id" element={<PatientDetails />} />
        <Route path="/patient/resources" element={<Resources />} />

        {/*dashboards */}
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
        <Route path="/medicalstaff/dashboard" element={<StaffDashboard />}/>
        
      </Routes>
    </>
  );
}

export default App;