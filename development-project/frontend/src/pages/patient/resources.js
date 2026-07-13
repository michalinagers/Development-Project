import React from "react";
import resources1 from "../../images/resources1.jpg";
import resources2 from "../../images/resources2.jpg";
import resources3 from "../../images/resources3.jpg";

const resources = [
  {
    title: "About Breast Cancer, Symptoms, Causes and Treatment",
    image: resources1,
    content: (
      <>
        <ol className="list-decimal list-inside mt-2 space-y-1">
          <li>Breast cancer is cancer that starts in the breast.</li>
          <li>It's the most common type of cancer in women in the UK.</li>
          <li>Anyone can get breast cancer.</li>
          <li>
            How serious breast cancer is depends on how big the cancer is, if
            the cancer has spread, and your general health.
          </li>
        </ol>
        <p className="mt-2 font-bold">
          Find out more at{" "}
          <a
            href="https://www.nhs.uk/conditions/breast-cancer/"
            className="text-blue-600 hover:underline"
          >
            NHS Breast Cancer: What is Breast Cancer?
          </a>
        </p>
      </>
    ),
  },
  {
    title: "Information on Breast Screening",
    image: resources2,
    content: (
      <>
        <p className="mt-2">
          Breast Cancer UK supports the NHS breast screening programme for early
          detection. Screening involves a mammogram (X-ray of the breast) to
          check for signs of cancer.
        </p>
        <p className="mt-2">
          In the UK, screening is offered to women aged 50–70 and some
          transgender and non-binary people. Higher-risk individuals may be
          invited earlier.
        </p>
        <p className="mt-2 font-bold">
          Read more at{" "}
          <a
            href="https://www.nhs.uk/tests-and-treatments/breast-screening-mammogram/"
            className="text-blue-600 hover:underline"
          >
            NHS Breast Screening: Information
          </a>
        </p>
      </>
    ),
  },
  {
    title: "What happens at your breast screening appointment",
    image: resources3,
    content: (
      <>
        <p className="mt-2">
          Screening is done by a trained mammographer. The process is quick and
          usually takes under 30 minutes.
        </p>
        <ol className="list-decimal list-inside mt-2 space-y-1">
          <li>Undress above your waist in private.</li>
          <li>Breast is positioned on the X-ray machine.</li>
          <li>Breast is gently compressed for imaging.</li>
          <li>X-rays are taken for both breasts.</li>
          <li>You’ll receive results within about 2 weeks.</li>
        </ol>
        <p className="mt-2 font-bold">
          Read more at{" "}
          <a
            href="https://www.nhs.uk/tests-and-treatments/breast-screening-mammogram/what-happens-at-your-breast-screening-appointment/"
            className="text-blue-600 hover:underline"
          >
            NHS: What Happens at Your Appointment
          </a>
        </p>
      </>
    ),
  },
];

const Resources = () => {
return (
  <section className="min-h-screen pt-4 px-4 bg-gray-100">
    
    {/* HEADER (stays centered) */}
    <div className="max-w-4xl mx-auto text-center mb-10">
      <h2 className="text-3xl font-bold mt-10 text-gray-900">
        Resources
      </h2>
      <p className="mt-4 text-gray-700">
        Access educational materials and support resources here.
      </p>
    </div>

    {/* CONTENT (NOT fully centered anymore) */}
<div className="max-w-4xl mx-auto">
  <div className="space-y-10 mb-20 text-gray-700">
    {resources.map((resource, index) => (
      <div
        key={index}
        className="flex items-start gap-6 w-full -translate-x-6 md:-translate-x-28"
      >
        <img
          src={resource.image}
          alt={resource.title}
          className="w-64 h-48 object-cover rounded flex-shrink-0"
        />

        <div className="text-left">
          <p className="font-bold text-gray-900">
            {resource.title}
          </p>
          {resource.content}
        </div>
      </div>
    ))}
  </div>
</div>
  </section>
);
};

export default Resources;