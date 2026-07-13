import React, { useContext } from 'react';
import ResultsTablePatient from '../../components/ResultsTablePatient';
import { AuthContext } from '../../context/authContext';

const ResultsPatient = () => {
  const { user } = useContext(AuthContext);

  return (
    <section className="min-h-screen pt-10 px-4 bg-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900">Results</h2>
          <p className="mt-4 text-gray-700">
            View your results here. Some results may be pending, while others may be available for review.
            <br />
            If you have any questions about your results, please contact our team for more information.
          </p>

          {user ? (
            <ResultsTablePatient /> 
          ) : (
            <p>Please log in to view your results.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default ResultsPatient;