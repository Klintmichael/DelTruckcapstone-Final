import React, { useState, useEffect, useMemo } from "react";
import {
  Truck,
  Package,
  QrCode,
  LogOut,
  Download,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import useStore from "../store/useStore";
import PropTypes from "prop-types";

const DriverDashboard = ({ onLogout }) => {
  const { orders, deliveries, currentUser, notifications, getNotificationsForUser, triggerUpdate, lastUpdate, markNotificationAsRead } = useStore();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showQR, setShowQR] = useState(false);

  // Helper function for case-insensitive name matching
  const nameMatches = (name1, name2) => {
    if (!name1 || !name2) return false;
    return name1.trim().toLowerCase() === name2.trim().toLowerCase();
  };
  
  // My pending deliveries (all pending orders - automatically visible to all drivers)
  // Use useMemo to recalculate when orders or currentUser changes
  const myPendingOrders = useMemo(() => {
    console.log('DriverDashboard: Checking all pending orders for driver:', {
      currentUsername: currentUser?.username,
      currentUserFullName: currentUser?.fullName,
      totalOrders: orders.length,
      allOrders: orders.map(o => ({
        id: o.id,
        status: o.status,
        customerName: o.customerName
      }))
    });
    
    // Show ALL pending orders to all drivers
    const filtered = orders.filter((o) => {
      if (!o) {
        return false;
      }
      // Only show pending orders
      return o.status === "pending";
    });
    
    console.log('DriverDashboard: All pending orders result:', {
      filteredCount: filtered.length,
      filteredOrders: filtered.map(o => ({ id: o.id, customerName: o.customerName }))
    });
    
    return filtered;
  }, [orders, currentUser, lastUpdate]);
  
  // Completed today - all deliveries completed today (matching staff dashboard)
  // Use useMemo to recalculate when deliveries, currentUser, or lastUpdate changes
  const completedToday = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return deliveries.filter((d) => {
      if (!d || d.status !== "completed") return false;
      const deliveryDate = d.verifiedAt ? new Date(d.verifiedAt) : null;
      if (!deliveryDate) return false;
      deliveryDate.setHours(0, 0, 0, 0);
      return deliveryDate.getTime() === today.getTime();
    });
  }, [deliveries, currentUser, lastUpdate]);
  
  // Total orders - all orders in the system (matching staff dashboard)
  // Use useMemo to recalculate when orders, deliveries, currentUser, or lastUpdate changes
  const totalAssignedOrders = useMemo(() => {
    // Return all orders (like staff dashboard)
    return orders;
  }, [orders, deliveries, currentUser, lastUpdate]);
  
  const myNotifications = getNotificationsForUser(currentUser);

  const handleShowQR = (order) => {
    setSelectedOrder(order);
    setShowQR(true);
  };

  const downloadQR = () => {
    const canvas = document.getElementById("qr-code-canvas");
    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");
    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = `${selectedOrder.id}-qr.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // Real-time updates for orders
  useEffect(() => {
    // Trigger update when component mounts to ensure latest data
    triggerUpdate();
  }, [triggerUpdate]);

  // Auto-refresh data every 5 seconds to catch new orders
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      triggerUpdate();
      console.log('DriverDashboard: Auto-refreshing to check for new orders...');
    }, 5000); // Refresh every 5 seconds
    return () => clearInterval(refreshInterval);
  }, [triggerUpdate]);

  // Listen for store updates to re-render assigned orders
  useEffect(() => {
    // This effect runs when lastUpdate, orders, deliveries, or currentUser changes
    console.log('DriverDashboard: Store updated, refreshing stats and assigned orders', {
      ordersCount: orders.length,
      deliveriesCount: deliveries.length,
      currentUser: currentUser?.fullName,
      lastUpdate,
      myPendingOrdersCount: orders.filter((o) => {
        if (!o || o.status !== "pending") return false;
        if (!currentUser?.fullName) return false;
        const nameMatches = (name1, name2) => {
          if (!name1 || !name2) return false;
          return name1.trim().toLowerCase() === name2.trim().toLowerCase();
        };
        return nameMatches(o.driverName, currentUser.fullName);
      }).length
    });
  }, [lastUpdate, orders, deliveries, currentUser]);

  return (
    <div className="min-h-screen bg-page pb-8 px-4 relative overflow-hidden">
      <div className="background-glow" aria-hidden="true"></div>
      <div className="background-glow background-glow--right" aria-hidden="true"></div>
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-[#D4AF37] p-3 rounded-full">
                <Truck size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Driver Dashboard
                </h1>
                <p className="text-gray-600">
                  Welcome, {currentUser?.fullName || 'Driver'}
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Notifications */}
        {myNotifications.filter(n => !n.read && n.type === 'new_order').length > 0 && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-6 rounded">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 font-semibold">
                  🔔 New Order Assigned!
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  You have {myNotifications.filter(n => !n.read && n.type === 'new_order').length} new order(s) assigned to you
                </p>
              </div>
              <button
                onClick={() => {
                  myNotifications.filter(n => !n.read && n.type === 'new_order').forEach(notif => {
                    markNotificationAsRead(notif.id);
                  });
                  triggerUpdate();
                }}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Mark as read
              </button>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="card-hover bg-white rounded-lg p-6 shadow-md border-l-4 border-[#D4AF37]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">My Pending Deliveries</p>
                <p className="text-4xl font-bold text-[#D4AF37]">
                  {myPendingOrders.length}
                </p>
              </div>
              <Package size={48} className="text-[#D4AF37] opacity-70" strokeWidth={1.5} />
            </div>
          </div>
          <div className="card-hover bg-white rounded-lg p-6 shadow-md border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Completed Today</p>
                <p className="text-4xl font-bold text-blue-600">
                  {completedToday.length}
                </p>
              </div>
              <CheckCircle size={48} className="text-blue-500 opacity-70" strokeWidth={1.5} />
            </div>
          </div>
          <div className="card-hover bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Total Orders</p>
                <p className="text-4xl font-bold text-purple-600">
                  {totalAssignedOrders.length}
                </p>
              </div>
              <Clock size={48} className="text-purple-500 opacity-70" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        {/* My Assigned Orders Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">My Assigned Orders</h2>
              <p className="text-sm text-gray-600 mt-1">
                Orders assigned to you for delivery. Generate QR codes for customers to scan.
              </p>
            </div>
            <button
              onClick={() => {
                triggerUpdate();
                // Mark new order notifications as read when refreshing
                myNotifications.filter(n => !n.read && n.type === 'new_order').forEach(notif => {
                  markNotificationAsRead(notif.id);
                });
              }}
              className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <RefreshCw size={16} />
              <span>Refresh</span>
            </button>
          </div>

          {myPendingOrders.length === 0 ? (
            <div className="text-center py-16">
              <Package size={80} className="mx-auto mb-4 text-[#D4C494]" strokeWidth={1} />
              <p className="text-lg font-medium text-[#D4AF37]">No orders assigned to you at the moment</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myPendingOrders.map((order) => (
                <div
                  key={order.id}
                  className="card-hover bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-[#D4AF37] hover:shadow-lg transition-all"
                >
                  {/* Order Header */}
                  <div className="flex items-start justify-between mb-4 pb-3 border-b border-gray-200">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900 mb-1">
                        {order.id}
                      </h3>
                      <p className="text-sm font-medium text-[#D4AF37]">
                        {order.productName}
                      </p>
                    </div>
                    <span className="bg-[#FFF9E6] text-[#B8860B] text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap">
                      Pending
                    </span>
                  </div>

                  {/* Order Information */}
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Customer:</span>
                      <span className="flex-1">{order.customerName}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Phone:</span>
                      <span className="flex-1">{order.customerPhone || 'N/A'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Address:</span>
                      <span className="flex-1 text-xs">{order.customerAddress || 'N/A'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Quantity:</span>
                      <span className="flex-1">{order.quantity} pieces</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Helper:</span>
                      <span className="flex-1">{order.helperName || 'Not assigned'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="font-semibold text-gray-900 w-20">Created:</span>
                      <span className="flex-1 text-xs">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* QR Code Display */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200">
                    <div className="flex flex-col items-center">
                      <p className="text-xs font-semibold text-gray-900 mb-2">Order QR Code</p>
                      <div className="bg-white p-2 rounded border border-gray-200">
                        <QRCodeCanvas
                          value={order.id}
                          size={120}
                          level="H"
                          includeMargin={true}
                        />
                      </div>
                      <p className="text-xs text-gray-600 mt-2 text-center">
                        Order ID: {order.id}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleShowQR(order)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm font-medium"
                    >
                      <QrCode size={16} />
                      <span>View Full QR</span>
                    </button>
                    <button
                      onClick={() => handleShowQR(order)}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm font-medium"
                    >
                      <Download size={16} />
                      <span>Download QR</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal */}
      {showQR && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 text-center">
              Order Receipt QR Code
            </h3>

            <div className="bg-gray-50 rounded-lg p-6 mb-4">
              <div className="flex justify-center mb-4">
                <QRCodeCanvas
                  id="qr-code-canvas"
                  value={selectedOrder.id}
                  size={256}
                  level="H"
                  includeMargin={true}
                />
              </div>

              <div className="text-center space-y-2">
                <p className="font-semibold text-gray-900">
                  {selectedOrder.id}
                </p>
                <p className="text-sm text-gray-600">
                  {selectedOrder.productName}
                </p>
                <p className="text-xs text-[#7A7365]">
                  Show this QR code to the helper for scanning to access the delivery form
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={downloadQR}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors"
              >
                <Download size={18} />
                <span>Download QR Code</span>
              </button>

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700 text-center">
                  <strong>Helper Instructions:</strong><br />
                  1. Show this QR code to the helper<br />
                  2. Helper scans to access delivery form<br />
                  3. Helper fills out customer details<br />
                  4. Staff receives notification for verification
                </p>
              </div>

              <button
                onClick={() => {
                  setShowQR(false);
                  setSelectedOrder(null);
                }}
                className="w-full bg-gray-300 hover:bg-gray-400 text-gray-900 py-2 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

DriverDashboard.propTypes = {
  onLogout: PropTypes.func.isRequired,
};

export default DriverDashboard;
