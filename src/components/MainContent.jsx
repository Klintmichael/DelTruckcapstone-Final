import React from "react";
import Logo from "./Logo";
import useStore from "../store/useStore";
import { Phone, Mail, Globe, MapPin, Link2 } from "lucide-react";

const MainContent = () => {
  const { contactInfo } = useStore();

  return (
    <main className="flex-1 bg-white px-4 sm:px-6 lg:px-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto py-12 text-center">
        {/* Centered and Bigger Logo */}
        <div className="flex justify-center mb-8">
          <Logo className="h-40 w-40 md:h-48 md:w-48" />
        </div>

        <div className="space-y-6">
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-gray-900 leading-tight">
            SHIRLEY'S
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-[#B8860B] to-[#9A7209] italic">
              TRUCKING
            </span>
            <br />
            <span className="text-gray-700">SERVICES</span>
          </h1>

          <div className="w-32 h-1 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] mx-auto rounded-full"></div>

          <blockquote className="text-xl md:text-2xl text-gray-600 font-light italic leading-relaxed max-w-3xl mx-auto">
            "Driven by dedication, powered by trust
            <br />
            <span className="text-gray-800 font-medium">
              — we deliver more than just freight."
            </span>
          </blockquote>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
          <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-[#D4AF37]">
            <h3 className="font-semibold text-gray-900 mb-2">
              For Staff Members
            </h3>
            <p className="text-gray-600 text-sm">
              Access your dashboard, manage routes, and create orders
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border-l-4 border-[#D4AF37]">
            <h3 className="font-semibold text-gray-900 mb-2">
              For Administrators
            </h3>
            <p className="text-gray-600 text-sm">
              Manage operations, view analytics, and oversee the fleet
            </p>
          </div>
        </div>

        {/* Contact Information Section */}
        {(contactInfo.phone || contactInfo.email || contactInfo.website || contactInfo.facebook || contactInfo.instagram || contactInfo.twitter || contactInfo.address) && (
          <div className="mt-12 bg-gray-50 rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Us</h3>
            <div className="flex flex-wrap justify-center gap-6">
              {contactInfo.phone && (
                <a href={`tel:${contactInfo.phone}`} className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Phone size={18} />
                  <span className="text-sm">{contactInfo.phone}</span>
                </a>
              )}
              {contactInfo.email && (
                <a href={`mailto:${contactInfo.email}`} className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Mail size={18} />
                  <span className="text-sm">{contactInfo.email}</span>
                </a>
              )}
              {contactInfo.website && (
                <a href={contactInfo.website} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Globe size={18} />
                  <span className="text-sm">Website</span>
                </a>
              )}
              {contactInfo.facebook && (
                <a href={contactInfo.facebook} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Link2 size={18} />
                  <span className="text-sm">Facebook</span>
                </a>
              )}
              {contactInfo.instagram && (
                <a href={contactInfo.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Link2 size={18} />
                  <span className="text-sm">Instagram</span>
                </a>
              )}
              {contactInfo.twitter && (
                <a href={contactInfo.twitter} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-2 text-gray-700 hover:text-[#D4AF37] transition-colors">
                  <Link2 size={18} />
                  <span className="text-sm">Twitter</span>
                </a>
              )}
              {contactInfo.address && (
                <div className="flex items-center space-x-2 text-gray-700">
                  <MapPin size={18} />
                  <span className="text-sm">{contactInfo.address}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default MainContent;
