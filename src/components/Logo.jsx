import React from "react";
import deltrackLogo from "../assets/deltrack-logo.png";

const Logo = ({ className = "h-32 w-32", showText = false }) => {
  return (
    <div className={`flex items-center ${showText ? 'space-x-3' : ''}`}>
      <div className="relative" style={{ backgroundColor: 'transparent' }}>
        <img
          src={deltrackLogo}
          alt="DelTrack Logo"
          className={`${className} object-contain logo-image`}
          style={{ 
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
            backgroundColor: 'transparent',
          }}
          onError={(e) => {
            console.error('Logo image failed to load');
          }}
        />
      </div>
      {showText && (
        <h1 className="text-2xl font-bold text-[#D4AF37]">DelTruck</h1>
      )}
    </div>
  );
};

export default Logo;
