import React from "react";
import { User, Shield, Truck, Users, UserCheck } from "lucide-react";
import useStore from "../store/useStore";

const DevNavbar = ({ onRoleSwitch }) => {
  const { currentUser, setCurrentUser, users } = useStore();

  const roles = [
    { name: "Customer", icon: User, color: "bg-[#9ca3af]", username: null },
    {
      name: "Helper",
      icon: UserCheck,
      color: "bg-[#a16209]",
      username: "helper",
    },
    { name: "Staff", icon: Users, color: "bg-[#facc15]", username: "staff" },
    { name: "Driver", icon: Truck, color: "bg-[#a16209]", username: "driver" },
    { name: "Admin", icon: Shield, color: "bg-red-500", username: "admin" },
  ];

  const handleRoleSwitch = (role) => {
    if (role.username) {
      const user = useStore
        .getState()
        .users.find((u) => u.username === role.username);
      console.log("🔄 DevNavbar - Switching to role:", role.name);
      console.log("🔄 DevNavbar - Found user:", user);
      if (user) {
        console.log("🔄 DevNavbar - User role:", user.role);
        setCurrentUser(user);
        onRoleSwitch(role.username);
      } else {
        console.error("❌ DevNavbar - User not found for username:", role.username);
      }
    } else {
      console.log("🔄 DevNavbar - Switching to Customer (no user)");
      setCurrentUser(null);
      onRoleSwitch("customer");
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white shadow-lg z-50 border-b-2 border-yellow-500">
      <div className="max-w-7xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-mono text-gray-400">DEV MODE</span>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400 mr-2">Switch Role:</span>
            {roles.map((role) => {
              const Icon = role.icon;
              const isActive =
                currentUser?.username === role.username ||
                (!currentUser && role.username === null);

              return (
                <button
                  key={role.name}
                  onClick={() => handleRoleSwitch(role)}
                  className={`
                    flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-medium
                    transition-all duration-200 transform hover:scale-105
                    ${
                      isActive
                        ? `${role.color} text-white shadow-lg ring-2 ring-white ring-opacity-50`
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }
                  `}
                  title={`Switch to ${role.name}`}
                >
                  <Icon size={14} />
                  <span>{role.name}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs text-gray-400">
            {currentUser ? (
              <span>
                Logged in as:{" "}
                <span className="text-yellow-400 font-semibold">
                  {currentUser.fullName}
                </span>
              </span>
            ) : (
              <span>
                Viewing as:{" "}
                <span className="text-purple-400 font-semibold">Customer</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevNavbar;
