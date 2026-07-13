import React, { useState, useContext } from "react";
import { AuthContext } from "../context/authContext";
import { useNavigate } from "react-router-dom";
import loginBanner from "../images/loginBanner.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1 = login, 2 = OTP
  const [message, setMessage] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  //login with email/password
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setStep(2); // move to OTP step
        setMessage(data.message || "One time password has been sent to your email.");
      } else {
        setMessage(data.error || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server error");
    }
  };

  // Step 2: verify OTP
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), authCode: otp.trim() }),
      });

      const data = await res.json();

      if (res.ok && data.user) {
        login(data.user); // save user in context
        setMessage(`Welcome, ${data.user.user_fname}!`);

        // redirect based on role
        switch (data.user.role_id) {
          case 1: navigate("/patient/dashboard"); break;
          case 2: navigate("/medicalstaff/dashboard"); break;
          default: navigate("/profile");
        }
      } else {
        setMessage(data.error || data.message || "Verification failed");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server error");
    }
  };

  return (
        <div className="min-h-screen flex items-start justify-center pt-24 bg-gray-50">
  <div className="w-full max-w-lg bg-white rounded-lg shadow-md p-8">

    <div className="mb-6 flex justify-center">
      <img
        src={loginBanner}
        alt="Login Banner"
        className="w-full max-w-md rounded"
      />
    </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
      Log in to access the breast cancer diagnostic portal.
    </h1>

        {step === 1 ? (
          <form onSubmit={handleLoginSubmit} className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#608FAD] focus:ring focus:ring-[#608FAD] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#608FAD] focus:ring focus:ring-[#608FAD] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg font-bold py-2 px-4 bg-[#608FAD] text-black hover:bg-black hover:text-white transition-colors"
            >
              Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="grid gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700" htmlFor="otp">
                Enter 2FA Code
              </label>
              {message && <p className=" text-left text-sm text-green-700">{message}</p>}
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-[#608FAD] focus:ring focus:ring-[#608FAD] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg font-bold py-2 px-4 bg-[#608FAD] text-black hover:text-white transition-colors"
            >
              Submit
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
