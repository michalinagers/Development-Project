import React from "react";
import aboutBanner from "../images/aboutBanner.jpg";

const About = () => {
  return (
    <section className="min-h-screen flex items-start justify-center pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-center md:gap-8">
          <div className="md:col-span-1">
            <div className="max-w-prose md:max-w-none">
              <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                About Breast Cancer Diagnosis Centre
              </h2>

              <p className="mt-4 text-gray-700">
                The Breast Cancer Diagnosis Centre provides comprehensive support for early detection and care. Users can view test results, book appointments, and access personalized information to stay informed about their health. Our goal is to make breast cancer screening and follow-up simple, accurate, and accessible.
              </p>

            </div>
          </div>
          <div className="md:col-span-3">
            <img src={aboutBanner} className="rounded" alt="About Banner" />
          </div>
        </div>
        <p className="font-bold text-red-500">
          <br>
          </br>
          <br></br>
            Note: This app is for research purposes only. This is not a medical device and no real data has been used in the development of this app. Always consult a healthcare professional for medical advice and diagnosis.
            <br></br> Images used in the app are designed by Freepik www.freepik.com.
        </p>
      </div>
    </section>
  );
};

export default About;
