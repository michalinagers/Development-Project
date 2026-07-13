// components/Notification.js
import React from 'react';

const Notification = ({ type, message, onClose }) => {
  return (
    <div
      className={`fixed bottom-5 left-1/2 transform -translate-x-1/2 w-80 p-4 rounded-md text-white ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } shadow-lg`}
    >
      <div className="flex justify-between items-center">
        <p>{message}</p>
        <button onClick={onClose} className="text-white font-bold">
          X
        </button>
      </div>
    </div>
  );
};

export default Notification;
