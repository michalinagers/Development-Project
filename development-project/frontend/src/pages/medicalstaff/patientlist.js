import React from "react";
import PatientTableList from "../../components/PatientTableList";

function PatientTable() {
  return (
    <section className="min-h-screen pt-10 px-4 bg-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">
            Patient List
          </h2>
          <p className="mt-4 text-gray-700">
               View, manage and access important patient information.
               <br></br>
               To view patient's medical records, click on their name in the list below.
            </p>
            <PatientTableList />
        </div>
      </div>
    </section>
  );
}

export default PatientTable;