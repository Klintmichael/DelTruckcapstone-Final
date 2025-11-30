import React from "react";

const Header = ({ onAdminLogin, onStaffLogin }) => {
  return (
    <header className="bg-gray-900 text-white py-4 px-6 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="text-lg font-semibold">Shirley's Trucking Services</div>

        <div className="flex space-x-4">
          <button
            onClick={onStaffLogin}
            className="px-6 py-2 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-400 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Staff
          </button>
          <button
            onClick={onAdminLogin}
            className="px-6 py-2 bg-yellow-500 text-gray-900 font-medium rounded-lg hover:bg-yellow-400 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            Admin
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
