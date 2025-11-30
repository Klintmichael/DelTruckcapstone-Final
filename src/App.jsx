import { useState, useEffect } from "react";
import AdminDashboard from "./components/AdminDashboard";
import StaffDashboard from "./components/StaffDashboard";
import DriverDashboard from "./components/DriverDashboard";
import HelperDashboard from "./components/HelperDashboard";
import CustomerScanPage from "./components/CustomerScanPage";
import Header from "./components/Header";
import MainContent from "./components/MainContent";
import LoginModal from "./components/LoginModal";
import DevNavbar from "./components/DevNavbar";
import useStore from "./store/useStore";

function App() {
  const {
    currentUser,
    setCurrentUser,
    users,
    setUsers,
    orders,
    deliveries,
    setDeliveries,
    setOrders,
    notifications,
    isDevMode,
    getNotificationsForUser,
  } = useStore();

  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [, forceUpdate] = useState({});

  // Restore user session on page load/refresh
  useEffect(() => {
    const storeCurrentUser = useStore.getState().currentUser;
    if (storeCurrentUser && !currentUser) {
      console.log("🔄 App - Restoring user session from storage:", storeCurrentUser);
      setCurrentUser(storeCurrentUser);
    }
  }, []);

  // Force re-render when currentUser changes (for DevNavbar role switching)
  useEffect(() => {
    const unsubscribe = useStore.subscribe((state) => {
      const storeUser = state.currentUser;
      if (storeUser !== currentUser) {
        console.log("🔄 App - Store currentUser changed, forcing re-render");
        console.log("🔄 App - Old currentUser:", currentUser);
        console.log("🔄 App - New currentUser:", storeUser);
        forceUpdate({});
      }
    });
    return unsubscribe;
  }, [currentUser]);

  // Display backup credentials in console on app load
  useEffect(() => {
    console.log(
      "%c🔐 System Credentials",
      "color: #f59e0b; font-size: 16px; font-weight: bold;"
    );
    console.log("%cAdmin Login:", "color: #10b981; font-weight: bold;");
    console.log("  Username: admin");
    console.log("  Password: admin123");
    console.log("%cStaff Login:", "color: #3b82f6; font-weight: bold;");
    console.log("  Username: staff");
    console.log("  Password: staff123");
    console.log("%cDriver Login:", "color: #22c55e; font-weight: bold;");
    console.log("  Username: driver");
    console.log("  Password: driver123");
    console.log("%cHelper Login:", "color: #f97316; font-weight: bold;");
    console.log("  Username: helper");
    console.log("  Password: helper123");
    console.log(
      "%cSee CREDENTIALS.md for more details",
      "color: #6b7280; font-style: italic;"
    );
    console.log(
      "%c💡 Press Ctrl+D (or Cmd+D) to toggle Dev Mode",
      "color: #8b5cf6; font-weight: bold;"
    );
  }, []);

  // Keyboard shortcut to toggle Dev Mode (Ctrl+D or Cmd+D)
  useEffect(() => {
    const handleKeyPress = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "d") {
        e.preventDefault();
        useStore.getState().toggleDevMode();
        console.log(
          `%cDev Mode: ${!useStore.getState().isDevMode ? "ON" : "OFF"}`,
          "color: #8b5cf6; font-weight: bold; font-size: 14px;"
        );
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  const handleLogout = () => {
    console.log("🚪 App - User logged out");
    setCurrentUser(null);
    setShowAdminLogin(false);
    setShowStaffLogin(false);
  };

  const handleAdminLogin = (user) => {
    console.log("👑 App - Admin login successful:", user);
    setCurrentUser(user);
    setShowAdminLogin(false);
  };

  // Unified handler for Staff, Driver, and Helper logins
  // Users will be routed to their respective dashboards based on role
  const handleStaffLogin = (user) => {
    const role = user.role?.toLowerCase();
    console.log(`👤 App - ${role} login successful:`, user);
    setCurrentUser(user);
    setShowStaffLogin(false);
  };

  const handleRoleSwitch = (role) => {
    // Role switching is handled in DevNavbar
    // This is just for any additional logic if needed
  };

  // Render based on current user role
  const renderContent = () => {
    // Get the latest currentUser from store to ensure we have the most up-to-date value
    // This is important for DevNavbar role switching
    const storeCurrentUser = useStore.getState().currentUser;
    const activeUser = storeCurrentUser || currentUser;
    
    console.log("🔍 App - renderContent called");
    console.log("🔍 App - currentUser from hook:", currentUser);
    console.log("🔍 App - currentUser from store:", storeCurrentUser);
    console.log("🔍 App - activeUser (using):", activeUser);

    if (!activeUser) {
      console.log("🏠 App - No current user, showing login page");
      // Show main landing page with login options
      return (
        <>
          <Header
            onAdminLogin={() => setShowAdminLogin(true)}
            onStaffLogin={() => setShowStaffLogin(true)}
          />
          <MainContent />
          <LoginModal
            isOpen={showAdminLogin}
            onClose={() => setShowAdminLogin(false)}
            type="admin"
            onLoginSuccess={handleAdminLogin}
            serverName="Shirleys Trucking"
            users={users}
          />
          <LoginModal
            isOpen={showStaffLogin}
            onClose={() => setShowStaffLogin(false)}
            type="staff"
            onLoginSuccess={handleStaffLogin}
            serverName="Shirleys Trucking"
            users={users}
            allowedRoles={['staff', 'driver', 'helper', 'Staff', 'Driver', 'Helper']}
          />
        </>
      );
    }

    console.log("👤 App - Current user role:", activeUser.role);
    console.log("👤 App - Current user object:", activeUser);

    // Normalize role to lowercase for consistent matching
    const userRole = activeUser.role?.toLowerCase() || '';
    
    console.log("🔍 App - Normalized role:", userRole);
    console.log("🔍 App - Will match 'staff'?", userRole === 'staff');
    
    switch (userRole) {
      case "admin":
        console.log("👑 App - Rendering AdminDashboard");
        return (
          <AdminDashboard
            onLogout={handleLogout}
            currentUser={activeUser.username}
            serverName="Shirleys Trucking"
            deliveries={deliveries}
            setDeliveries={setDeliveries}
            orders={orders}
            setOrders={setOrders}
            notifications={[]}
            setNotifications={() => {}}
            users={users}
            setUsers={setUsers}
          />
        );

      case "staff":
        console.log("👨‍💼 App - Rendering StaffDashboard for user:", activeUser);
        return (
          <StaffDashboard
            onLogout={handleLogout}
            currentUser={activeUser.username}
            serverName="Shirleys Trucking"
            deliveries={deliveries}
            setDeliveries={setDeliveries}
            orders={orders}
            setOrders={setOrders}
            notifications={getNotificationsForUser(activeUser)}
            setNotifications={() => {}}
          />
        );

      case "driver":
        console.log("🚚 App - Rendering DriverDashboard");
        return <DriverDashboard onLogout={handleLogout} />;

      case "helper":
        console.log("🛠️ App - Rendering HelperDashboard");
        return <HelperDashboard onLogout={handleLogout} />;

      default:
        console.log("❓ App - Unknown role, rendering CustomerScanPage");
        return <CustomerScanPage />;
    }
  };

  return (
    <div className="app-shell">
      {isDevMode && <DevNavbar onRoleSwitch={handleRoleSwitch} />}
      <div className="page-transition">{renderContent()}</div>
    </div>
  );
}

export default App;
