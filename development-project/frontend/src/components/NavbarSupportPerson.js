//https://www.hyperui.dev/components/marketing/headers

import React from "react";
import { Link } from "react-router-dom";
import ABC_logo from "../images/ABC_logo.png";
import { useContext } from "react";
import { AuthContext } from "../context/authContext";
import "../App.css";

const NavbarSupportPerson = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* left side */}
          <div className="flex-1 md:flex md:items-center md:gap-30">
            <a className="block" href="/">
              <img src={ABC_logo} alt="ABC Logo" className="h-20" />
            </a>
          </div>

          {/* right side */}
          <div className="md:flex md:items-center md:gap-12">
            <nav aria-label="Global" className="hidden md:block">
              <ul className="flex items-center gap-6 text-sm">
                <li>
                  <Link
                    className="text-black-500 transition hover:text-gray-500/75"
                    to="/supportperson/viewAssignedTasks"
                  >
                    View Assigned Tasks
                  </Link>
                </li>
                <li>
                  <Link
                    to="/profile"
                    className="text-black-500 transition hover:text-gray-500/75"
                  >
                    {user
                      ? `${user.user_fname} ${user.user_mname} ${user.user_lname}`
                      : "Profile"}
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="flex items-center gap-4">
              {user && (
                <button
                  onClick={logout}
                  className="rounded-md px-5 py-2.5 text-sm font-bold
                 bg-[#afb6e0] text-black hover:bg-black hover:text-white
                 transition-colors duration-300"
                >
                  Log Out
                </button>
              )}

              {/* mobile menu button */}
              <div className="block md:hidden">
                <button className="rounded-sm bg-gray-100 p-2 text-gray-600 transition hover:text-gray-600/75">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavbarSupportPerson;
