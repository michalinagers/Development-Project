//https://www.hyperui.dev/components/marketing/headers

import React from "react";
import { Link } from "react-router-dom";
import logo from "../images/logo.webp";
import "../App.css";

const Navbar = () => {
  return (
   <header className="bg-[#B7D5EA]">
  <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
    <div className="flex h-16 items-center justify-between">

      <div className="flex items-center gap-12">
        <a className="block" href="/">
          <img src={logo} alt="Logo" className="h-14" />
        </a>

        <nav aria-label="Global" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm">
            <li>
              <Link
                className="text-black font-bold transition hover:text-gray-500/75"
                to="/"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                className="text-black font-bold transition hover:text-gray-500/75"
                to="/about"
              >
                About
              </Link>
            </li>
            <li>
              <Link
                className="text-black font-bold transition hover:text-gray-500/75"
                to="/contact"
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/login"
          className="rounded-md px-5 py-2.5 text-sm font-bold
          bg-[#608FAD] text-black hover:text-white
          transition-colors duration-300"
        >
          Login
        </Link>
      </div>

    </div>
  </div>
</header>
  );
};

export default Navbar;
