import React, { useContext, useState } from "react";
import { AuthContext } from "../context/authContext";

const ProfilePatient = () => {
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("profile");

  return (
        <div className="flex justify-center bg-gray-100 px-4 pt-12">
  <div className="w-full max-w-md bg-gray-100 border border-gray-300 rounded-2xl p-6 relative">
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl mb-2 text-center">
          Profile
        </h2>

        {/* tabs */}
        <div className="border-b border-gray-200 mb-4">
          <div role="tablist" className="flex gap-4 relative z-10">
            {/* profile */}
            <button
              role="tab"
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 border-b-2 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "profile"
                  ? "border-[#608FAD] text-black"
                  : "border-transparent text-black hover:text-black"
              }`}
            >
              Profile
            </button>
          </div>
        </div>
        <div>
            <div>
              <p className="text-gray-900 font-bold mb-4">
                Welcome, {user ? `${user.user_fname} ${user.user_mname} ${user.user_lname}` : "Guest"}!
              </p>
              <div className="flow-root">
                <dl className="-my-3 divide-y divide-gray-200 rounded border border-gray-200 text-sm">
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Name</dt>
                    <dd className="text-gray-700 sm:col-span-2">
                      {user
                        ? `${user.user_fname} ${user.user_mname} ${user.user_lname}`
                        : "Not logged in"}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Email</dt>
                    <dd className="text-gray-700 sm:col-span-2">
                      {user ? user.user_email : "Not logged in"}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">NHS Number</dt>
                    <dd className="text-gray-700 sm:col-span-2">
                      {user ? user.nhs_no : "Not logged in"}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Gender</dt>
                    <dd className="text-gray-700 sm:col-span-2">
                      {user ? user.gender : "Not logged in"}
                    </dd>
                
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Date of Birth</dt>
                    <dd className="text-gray-700 sm:col-span-2"
                    >{user ? new Date(user.user_dob).toLocaleDateString() : "Not logged in"}</dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Phone Number</dt>
                    <dd className="text-gray-700 sm:col-span-2">
                      {user ? user.user_phone : "Not logged in"}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                    <dt className="font-medium text-gray-900">Password</dt>
                    <dd className="sm:col-span-2">
                      {user && (
                        <button className="w-40 rounded-md px-5 py-2 font-bold bg-[#608FAD] text-black hover:text-white transition-colors duration-300">
                          Change Password
                        </button>
                      )}
                    </dd>
                  </div>
                  <div className="grid grid-cols-1 gap-1 p-3 sm:grid-cols-3 sm:gap-4">
                  <dd className="sm:col-span-3 flex justify-center">
                     <button onClick={() => window.open('https://forms.cloud.microsoft/e/m3ajMdUmjc')} className="whitespace-nowrap rounded-md px-20 py-3 font-bold bg-[#B7D5EA] text-black hover:text-white transition-colors duration-300">
                      Provide Feedback
                    </button>
                  </dd>
                </div>
                  </dl>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePatient;