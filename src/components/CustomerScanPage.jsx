import React, { useState } from "react";
import { QrCode, CheckCircle, Package, Clock, Camera, X } from "lucide-react";
import QrScanner from "react-qr-scanner";
import useStore from "../store/useStore";

const CustomerScanPage = () => {
  const [scannedOrderId, setScannedOrderId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [signature, setSignature] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [scannedOrder, setScannedOrder] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [proofImage, setProofImage] = useState(null);
  const [proofImagePreview, setProofImagePreview] = useState("");

  const { orders, confirmDelivery } = useStore();

  const handleScan = (e) => {
    e.preventDefault();
    const order = orders.find(
      (o) => o.id === scannedOrderId || o.qrCode === scannedOrderId
    );

    if (order) {
      setScannedOrder(order);
      setShowConfirmation(true);
    } else {
      alert("Order not found! Please check the QR code.");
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
      alert("Please enter your name");
      return;
    }

    if (!proofImagePreview) {
      alert("Please upload a proof of delivery image");
      return;
    }

    const deliveryData = {
      customerName: customerName.trim(),
      signature: signature.trim() || "Digital Signature",
      proofOfDelivery: proofImagePreview, // Store base64 image
    };

    console.log("📸 Customer - Confirming delivery with proof:", {
      orderId: scannedOrder.id,
      customerName: deliveryData.customerName,
      hasProof: !!deliveryData.proofOfDelivery,
      proofLength: deliveryData.proofOfDelivery?.length || 0,
      proofPreview: deliveryData.proofOfDelivery?.substring(0, 50) + "...",
    });

    confirmDelivery(scannedOrder.id, deliveryData);

    alert("Delivery confirmed! The staff will verify your order shortly.");

    // Reset form
    setScannedOrderId("");
    setCustomerName("");
    setSignature("");
    setProofImage(null);
    setProofImagePreview("");
    setShowConfirmation(false);
    setScannedOrder(null);
  };

  const handleQRScan = (data) => {
    if (data) {
      setScannedOrderId(data.text);
      setShowCamera(false);
      setCameraError("");
      // Automatically trigger the scan
      const order = orders.find(
        (o) => o.id === data.text || o.qrCode === data.text
      );
      if (order) {
        setScannedOrder(order);
        setShowConfirmation(true);
      } else {
        alert("Order not found! Please check the QR code.");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fefce8] to-gray-100 pb-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#9ca3af] to-gray-500 p-6 text-white">
            <div className="flex items-center justify-center space-x-3">
              <QrCode size={32} />
              <h1 className="text-2xl font-bold">Scan Delivery QR Code</h1>
            </div>
            <p className="text-center text-gray-100 mt-2 text-sm">
              Scan the QR code from your delivery driver to confirm receipt
            </p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {!showConfirmation ? (
              <>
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
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Order ID / QR Code
                      </label>
                      <input
                        type="text"
                        value={scannedOrderId}
                        onChange={(e) => setScannedOrderId(e.target.value)}
                        placeholder="Enter order ID manually"
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9ca3af] focus:border-transparent"
                        required
                      />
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
                        className="bg-[#9ca3af] hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                      >
                        <QrCode size={20} />
                        <span>Submit</span>
                      </button>
                    </div>
                  </form>
                )}
              </>
            ) : (
              <div className="space-y-6">
                {/* Order Details */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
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

                {/* Delivery Time - THIS IS THE KEY FEATURE! */}
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
                  <div className="flex items-center space-x-2 text-green-700 mb-2">
                    <Clock size={20} />
                    <span className="font-semibold">Delivery Arrival Time</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900">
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
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9ca3af] focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Signature (Optional)
                    </label>
                    <input
                      type="text"
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      placeholder="Type your signature or leave blank"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9ca3af] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Proof of Delivery *
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofImageChange}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9ca3af] focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Upload a photo of the delivered items (max 5MB)
                    </p>
                    {proofImagePreview && (
                      <div className="mt-3">
                        <p className="text-sm font-medium text-gray-700 mb-2">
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

                  <div className="flex space-x-3">
                    <button
                      onClick={() => {
                        setShowConfirmation(false);
                        setScannedOrder(null);
                      }}
                      className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-3 rounded-lg font-semibold transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmDelivery}
                      className="flex-1 bg-[#9ca3af] hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
                    >
                      <CheckCircle size={20} />
                      <span>Confirm Delivery</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-white rounded-lg p-4 shadow-md">
          <h3 className="font-semibold text-gray-800 mb-2">How it works:</h3>
          <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
            <li>Driver shows you the QR code when delivery arrives</li>
            <li>
              Click "Use Camera" to scan with your device camera OR enter order
              ID manually
            </li>
            <li>Verify the order details</li>
            <li>Confirm receipt - timestamp is automatically recorded</li>
            <li>Staff will verify and complete your order</li>
          </ol>
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              📱 <strong>Camera Permission:</strong> Your browser may ask for
              camera access. This is required to scan QR codes using your
              camera.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerScanPage;
