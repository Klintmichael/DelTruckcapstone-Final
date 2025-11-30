import React, { useState, useEffect, useMemo } from "react";
import {
  QrCode,
  CheckCircle,
  Package,
  Clock,
  Camera,
  X,
  LogOut,
  UserCheck,
  RefreshCw,
  Download,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import QrScanner from "react-qr-scanner";
import useStore from "../store/useStore";
import PropTypes from "prop-types";

const HelperDashboard = ({ onLogout }) => {
  const [scannedOrderId, setScannedOrderId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [signature, setSignature] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [scannedOrder, setScannedOrder] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [proofImage, setProofImage] = useState(null);
  const [proofImagePreview, setProofImagePreview] = useState("");
  const [showQR, setShowQR] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const { orders, deliveries, submitDeliveryConfirmation, currentUser, notifications, getNotificationsForUser, triggerUpdate, lastUpdate, markNotificationAsRead } = useStore();

  const handleScan = (e) => {
    e.preventDefault();
    // Extract order ID from scanned data (could be full URL or just ID)
    let orderId = scannedOrderId.trim();
    
    // If it's a URL, try to extract the order ID
    if (orderId.includes('?')) {
      try {
        const url = new URL(orderId);
        const dataParam = url.searchParams.get('data');
        if (dataParam) {
          const orderData = JSON.parse(decodeURIComponent(dataParam));
          orderId = orderData.id || orderId;
        }
      } catch (e) {
        // If parsing fails, try to extract ID from the string
        const idMatch = orderId.match(/ORD-[\d]+/);
        if (idMatch) {
          orderId = idMatch[0];
        }
      }
    }
    
    // Find order by ID or qrCode
    const order = orders.find(
      (o) => o.id === orderId || 
            o.id === scannedOrderId || 
            o.qrCode === scannedOrderId ||
            o.qrCodeId === orderId
    );

    if (order) {
      setScannedOrder(order);
      setShowConfirmation(true);
      console.log('✅ Helper - Order found, opening delivery form:', order.id);
    } else {
      alert("Order not found! Please check the QR code or Order ID.");
      console.log('❌ Helper - Order not found. Scanned:', scannedOrderId, 'Extracted ID:', orderId);
    }
  };

  const handleProofImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size must be less than 5MB");
        return;
      }

      setProofImage(file);
      const reader = new FileReader();
      reader.onload = () => setProofImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmDelivery = () => {
    if (!customerName.trim()) {
      alert("Please enter customer name");
      return;
    }

    if (!proofImagePreview) {
      alert("Please upload a proof of delivery image");
      return;
    }

    const deliveryData = {
      customerName: customerName.trim(),
      customerPhone: scannedOrder.customerPhone,
      customerAddress: scannedOrder.customerAddress,
      proofOfDelivery: proofImagePreview, // Store base64 image
      submittedBy: currentUser?.fullName,
    };

    console.log("🚚 Helper - Submitting delivery confirmation:", {
      orderId: scannedOrder.id,
      customerName: deliveryData.customerName,
      hasProof: !!deliveryData.proofOfDelivery,
      proofLength: deliveryData.proofOfDelivery?.length || 0,
    });

    submitDeliveryConfirmation(scannedOrder.id, deliveryData);

    alert("✅ Delivery confirmation submitted successfully!\n\nThe staff will verify your order shortly. You can check the status in your dashboard.");

    // Reset form
    setScannedOrderId("");
    setCustomerName("");
    setSignature("");
    setProofImage(null);
    setProofImagePreview("");
    setShowConfirmation(false);
    setScannedOrder(null);
    
    // Trigger update to refresh the dashboard
    triggerUpdate();
  };

  const handleQRScan = (data) => {
    if (data && data.text) {
      const scannedData = data.text.trim();
      setScannedOrderId(scannedData);
      setShowCamera(false);
      setCameraError("");
      
      // Extract order ID from scanned data (could be full URL or just ID)
      let orderId = scannedData;
      
      // If it's a URL, try to extract the order ID
      if (scannedData.includes('?')) {
        try {
          const url = new URL(scannedData);
          const dataParam = url.searchParams.get('data');
          if (dataParam) {
            const orderData = JSON.parse(decodeURIComponent(dataParam));
            orderId = orderData.id || scannedData;
          }
        } catch (e) {
          // If parsing fails, try to extract ID from the string
          const idMatch = scannedData.match(/ORD-[\d]+/);
          if (idMatch) {
            orderId = idMatch[0];
          }
        }
      }
      
      // Find order by ID or qrCode
      const order = orders.find(
        (o) => o.id === orderId || 
              o.id === scannedData || 
              o.qrCode === scannedData ||
              o.qrCodeId === orderId
      );
      
      if (order) {
        setScannedOrder(order);
        setShowConfirmation(true);
        console.log('✅ Helper - QR scanned, order found, opening delivery form:', order.id);
      } else {
        alert("Order not found! Please check the QR code.");
        console.log('❌ Helper - QR scanned but order not found. Scanned:', scannedData, 'Extracted ID:', orderId);
      }
    }
  };

  const handleQRError = (err) => {
    console.error(err);
    setCameraError(
      "Unable to access camera. Please check permissions or use manual entry."
    );
  };

  const openCamera = () => {
    setShowCamera(true);
    setCameraError("");
  };

  const closeCamera = () => {
    setShowCamera(false);
    setCameraError("");
  };

  const handleShowQR = (order) => {
    setSelectedOrder(order);
    setShowQR(true);
  };

  const downloadQR = () => {
    const canvas = document.getElementById("qr-code-canvas-helper");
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

  // Real-time updates for assigned orders
  useEffect(() => {
    // Trigger update when component mounts to ensure latest data
    triggerUpdate();
  }, [triggerUpdate]);

  // Auto-refresh data every 5 seconds to catch new orders
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      triggerUpdate();
      console.log('HelperDashboard: Auto-refreshing to check for new orders...');
    }, 5000); // Refresh every 5 seconds
    return () => clearInterval(refreshInterval);
  }, [triggerUpdate]);

  // Listen for store updates to re-render assigned orders
  useEffect(() => {
    // This effect runs when lastUpdate, orders, deliveries, or currentUser changes
    console.log('HelperDashboard: Store updated, refreshing stats and assigned orders', {
      ordersCount: orders.length,
      deliveriesCount: deliveries.length,
      currentUser: currentUser?.fullName,
      lastUpdate,
      myAssignedOrdersCount: orders.filter((o) => {
        if (!o || o.status !== "pending") return false;
        if (!currentUser?.fullName) return false;
        const nameMatches = (name1, name2) => {
          if (!name1 || !name2) return false;
          return name1.trim().toLowerCase() === name2.trim().toLowerCase();
        };
        return nameMatches(o.helperName, currentUser.fullName);
      }).length
    });
  }, [lastUpdate, orders, deliveries, currentUser]);

  // Helper function for case-insensitive name matching
  const nameMatches = (name1, name2) => {
    if (!name1 || !name2) return false;
    return name1.trim().toLowerCase() === name2.trim().toLowerCase();
  };
  
  // My assigned orders (all pending orders - automatically visible to all helpers)
  // Use useMemo to recalculate when orders or currentUser changes
  const myAssignedOrders = useMemo(() => {
    console.log('HelperDashboard: Checking all pending orders for helper:', {
      currentUsername: currentUser?.username,
      currentUserFullName: currentUser?.fullName,
      totalOrders: orders.length,
      allOrders: orders.map(o => ({
        id: o.id,
        status: o.status,
        customerName: o.customerName
      }))
    });
    
    // Show ALL pending orders to all helpers
    const filtered = orders.filter((o) => {
      if (!o) {
        return false;
      }
      // Only show pending orders
      return o.status === "pending";
    });
    
    console.log('HelperDashboard: All pending orders result:', {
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

  return (
    <div className="min-h-screen bg-gray-50 pb-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-[#D4AF37] p-3 rounded-full">
                <UserCheck size={32} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Helper Dashboard
                </h1>
                <p className="text-gray-600">
                  Welcome, {currentUser?.fullName || 'Helper'}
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
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-[#D4AF37]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">My Pending Deliveries</p>
                <p className="text-4xl font-bold text-[#D4AF37]">
                  {myAssignedOrders.length}
                </p>
              </div>
              <Package size={48} className="text-[#D4AF37] opacity-70" strokeWidth={1.5} />
            </div>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-blue-500">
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
          <div className="bg-white rounded-lg p-6 shadow-md border-l-4 border-purple-500">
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

        {/* Scan Delivery QR Code Banner */}
        {!showConfirmation && (
          <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-lg p-6 mb-6 text-white shadow-md">
            <div className="flex items-center space-x-3">
              <QrCode size={32} />
              <div>
                <h2 className="text-2xl font-bold">Scan Delivery QR Code</h2>
                <p className="text-white/90 text-sm mt-1">
                  Scan on behalf of unavailable customers
                </p>
              </div>
            </div>
          </div>
        )}

        {/* My Assigned Orders Section */}
        {!showConfirmation && (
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

            {myAssignedOrders.length === 0 ? (
              <div className="text-center py-16">
                <Package size={80} className="mx-auto mb-4 text-[#D4C494]" strokeWidth={1} />
                <p className="text-lg font-medium text-[#D4AF37]">No orders assigned to you at the moment</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myAssignedOrders.map((order) => (
                  <div key={order.id} className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-[#D4AF37] hover:shadow-lg transition-all">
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
                        <span className="font-semibold text-gray-900 w-20">Driver:</span>
                        <span className="flex-1">{order.driverName || 'Not assigned'}</span>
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
                        <span>View QR</span>
                      </button>
                      <button
                        onClick={() => handleShowQR(order)}
                        className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors text-sm font-medium"
                      >
                        <Download size={16} />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Scanning Area - Manual Entry and Camera */}
        {!showConfirmation && (
          <div className="bg-white rounded-lg shadow-md p-6">
            {/* Camera Scanner */}
            {showCamera && (
              <div className="space-y-4">
                <div className="relative bg-black rounded-lg overflow-hidden">
                  <QrScanner
                    delay={300}
                    onError={handleQRError}
                    onScan={handleQRScan}
                    style={{ width: "100%" }}
                    constraints={{
                      video: { facingMode: "environment" },
                    }}
                  />
                  <button
                    onClick={closeCamera}
                    className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                {cameraError && (
                  <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {cameraError}
                  </div>
                )}
                <p className="text-center text-sm text-gray-600">
                  Position the QR code within the camera frame
                </p>
              </div>
            )}

            {/* Manual Entry Form */}
            {!showCamera && (
              <form onSubmit={handleScan} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Scan QR Code or Enter Order ID
                  </label>
                  <input
                    type="text"
                    value={scannedOrderId}
                    onChange={(e) => setScannedOrderId(e.target.value)}
                    placeholder="Scan QR code from receipt or enter Order ID (e.g., ORD-1234567890)"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    required
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    💡 Tip: You can scan the QR code from the printed receipt or manually type the Order ID
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={openCamera}
                    className="bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                  >
                    <Camera size={20} />
                    <span>Use Camera</span>
                  </button>
                  <button
                    type="submit"
                    className="bg-[#D4AF37] hover:bg-[#B8860B] text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                  >
                    <QrCode size={20} />
                    <span>Submit</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Delivery Confirmation Form */}
        {showConfirmation && scannedOrder && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="space-y-6">
              {/* Order Details */}
              <div className="bg-amber-50 rounded-lg p-4 space-y-3">
                <h3 className="font-semibold text-amber-900 flex items-center space-x-2">
                  <Package size={20} />
                  <span>Order Details</span>
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order ID:</span>
                    <span className="font-semibold">{scannedOrder.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Product:</span>
                    <span className="font-semibold">
                      {scannedOrder.productName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-semibold">
                      {scannedOrder.quantity}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery Time - CRITICAL INFO */}
              <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
                <div className="flex items-center space-x-2 text-green-700 mb-2">
                  <Clock size={20} />
                  <span className="font-semibold">Delivery Arrival Time</span>
                </div>
                <p className="text-xl font-bold text-green-900">
                  {new Date().toLocaleString()}
                </p>
                <p className="text-xs text-green-600 mt-1">
                  ⚠️ This timestamp is automatically recorded and cannot be
                  edited
                </p>
              </div>

              {/* Customer Confirmation Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer's full name"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Add any notes about the delivery"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Proof of Delivery *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofImageChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#FFF9E6] file:text-[#B8860B] hover:file:bg-[#FFEECC]"
                    required
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Upload a photo of the delivered items (max 5MB)
                  </p>
                  {proofImagePreview && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-gray-900 mb-2">
                        Preview:
                      </p>
                      <img
                        src={proofImagePreview}
                        alt="Proof of delivery"
                        className="w-full h-48 object-cover rounded-lg border-2 border-gray-300"
                      />
                    </div>
                  )}
                </div>

                <div className="bg-[#FFF9E6] border border-gray-300 rounded-lg p-3 text-sm text-[#9A7209]">
                  <strong>Note:</strong> You are scanning on behalf of the
                  customer. Make sure to verify the customer's identity and
                  get their verbal confirmation.
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowConfirmation(false);
                      setScannedOrder(null);
                    }}
                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-900 py-3 rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelivery}
                    className="flex-1 bg-[#D4AF37] hover:bg-[#B8860B] text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                  >
                    <CheckCircle size={20} />
                    <span>Confirm Delivery</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Box */}
        {!showConfirmation && (
          <div className="mt-6 bg-white rounded-lg p-4 shadow-md">
            <h3 className="font-semibold text-gray-900 mb-2">
              Helper Instructions:
            </h3>
            <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Scan the QR code from the receipt when you arrive at the delivery point</li>
              <li>If customer is available, have them scan the QR code from the receipt</li>
              <li>Fill out the delivery form with customer details and upload proof of delivery</li>
              <li>Always verify customer identity verbally</li>
              <li>Timestamp is recorded automatically</li>
              <li>Staff will verify the delivery</li>
            </ul>
            <div className="mt-3 pt-3 border-t border-gray-300">
              <p className="text-xs text-gray-600">
                🔒 <strong>Important:</strong> Only scan for legitimate deliveries
                when the customer is unavailable but has confirmed receipt.
              </p>
            </div>
          </div>
        )}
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
                  id="qr-code-canvas-helper"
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
                  Helper can scan this QR code to access the delivery form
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

              <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-300">
                <p className="text-xs text-[#9A7209] text-center">
                  <strong>Helper Instructions:</strong><br />
                  1. Scan the QR code from the receipt when you arrive at delivery point<br />
                  2. If customer is available, have them scan the QR code<br />
                  3. Fill out the delivery form with customer details and upload proof<br />
                  4. Staff will verify and complete the delivery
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

HelperDashboard.propTypes = {
  onLogout: PropTypes.func.isRequired,
};

export default HelperDashboard;
