import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/authContext"; // import the context
import Notification from "./Notifications";

const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}, ${day}/${month}/${year}`;
};

function ResultsTablePatient() {
  const { user } = useContext(AuthContext); 
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (!user?.user_id) {
      setLoading(false);
      return;
    }

    fetch(`http://localhost:5000/results/user/${user.user_id}`)
      .then((res) => res.json())
      .then((data) => {
        setResults(data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching results:", err);
        setNotification({ type: "error", message: "Failed to load results" });
        setLoading(false);
      });
  }, [user]);

  if (loading) return <p>Loading results...</p>;
  if (!results.length) return <p>No results found.</p>;

  return (
    <div className="flex justify-center mt-10 px-4">
      <div className="w-full overflow-x-auto rounded border border-gray-300 shadow-sm bg-white">
        <table className="w-full min-w-full divide-y-2 divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2 ">Description</th>
              <th className="px-4 py-2 ">Status</th>
              <th className="px-4 py-2 ">Staff</th>
              <th className="px-4 py-2 ">Created At</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.results_id}>
                <td className="px-4 py-2">{r.results_name}</td>
                <td className="px-4 py-2">{r.description || "-"}</td>
                <td className="px-4 py-2">{r.status}</td>
                <td className="px-4 py-2">{r.leading_staff}</td>
                <td className="px-4 py-2">
                  {formatDateTime(r.creation_time)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
}

export default ResultsTablePatient;