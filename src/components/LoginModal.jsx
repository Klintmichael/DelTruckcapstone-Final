import React from "react";
import { X, User, Lock } from "lucide-react";
import bcrypt from "bcryptjs";

const LoginModal = ({
  isOpen,
  onClose,
  type,
  onLoginSuccess,
  serverName,
  users,
  allowedRoles = ['admin', 'staff', 'driver', 'helper'], // Allow all roles by default
}) => {
  const [formData, setFormData] = React.useState({
    username: "",
    password: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("🔐 LoginModal - Attempting login for:", formData.username);
    console.log("🔐 LoginModal - Available users:", users.map(u => ({ username: u.username, role: u.role })));
    console.log("🔐 LoginModal - Login type:", type);
    console.log("🔐 LoginModal - Allowed roles:", allowedRoles);

    // Find user by username (case-insensitive)
    const user = users.find((u) => u.username.toLowerCase() === formData.username.toLowerCase());
    console.log("👤 LoginModal - Found user:", user ? { username: user.username, role: user.role, hasPassword: !!user.password } : null);

    if (user) {
      // Check password - handle both plain text (default users) and hashed (admin-created users)
      let passwordValid = false;
      
      // Try plain text comparison first (for default users)
      if (formData.password === user.password) {
        passwordValid = true;
      } 
      // Try bcrypt comparison (for admin-created users with hashed passwords)
      else if (user.password && user.password.startsWith('$2')) {
        try {
          passwordValid = bcrypt.compareSync(formData.password, user.password);
        } catch (bcryptError) {
          console.error("Error comparing password with bcrypt:", bcryptError);
        }
      }
      
      if (!passwordValid) {
        console.log("❌ LoginModal - Login failed for:", formData.username);
        alert("Invalid username or password. Please try again.");
        return;
      }

      // Normalize role to lowercase for comparison (handles both "Staff" and "staff")
      const userRoleLower = user.role?.toLowerCase();
      const normalizedAllowedRoles = allowedRoles.map(role => role.toLowerCase());
      
      // Special handling: Admin can only login via Admin login, others via Staff login
      if (type === "admin") {
        // Admin login only allows admin role
        if (userRoleLower !== "admin") {
          console.log("❌ LoginModal - Admin login only allows admin role:", user.role);
          alert(`This login is only for Admin users. Please use the Staff login button.`);
          return;
        }
      } else if (type === "staff") {
        // Staff login allows Staff, Driver, Helper roles (not Admin)
        if (userRoleLower === "admin") {
          console.log("❌ LoginModal - Admin cannot use Staff login:", user.role);
          alert(`Admin users must use the Admin login button.`);
          return;
        }
        // Check if role is in allowed list
        if (!normalizedAllowedRoles.includes(userRoleLower)) {
          console.log("❌ LoginModal - User role not allowed for Staff login:", user.role);
          alert(`This login is not available for ${user.role} role.`);
          return;
        }
      }

      console.log("✅ LoginModal - Login successful for:", user);
      onLoginSuccess(user);
      setFormData({ username: "", password: "" });
      onClose();
    } else {
      console.log("❌ LoginModal - Login failed for:", formData.username);
      alert("Invalid username or password. Please try again.");
      return;
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 capitalize">
            {serverName ? `${serverName} ${type} Login` : `${type} Login`}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-4">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Username
              </label>
              <div className="relative">
                <User
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter your username"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-yellow-600 hover:to-yellow-700 focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transform hover:scale-[1.02] transition-all duration-200 shadow-lg"
            >
              Sign In {type === "admin" ? "as Admin" : ""}
            </button>
          </div>

          {/* Forgot Password Link */}
          <div className="mt-4 text-center">
            <a
              href="#"
              className="text-sm text-gray-600 hover:text-yellow-600 transition-colors"
            >
              Forgot your password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
