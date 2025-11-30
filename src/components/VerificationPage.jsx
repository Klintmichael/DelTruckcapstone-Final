import React, { useState } from "react";
import {
  CheckCircle,
  XCircle,
  Package,
  Clock,
  User,
  FileText,
  X,
} from "lucide-react";
import useStore from "../store/useStore";

const VerificationPage = () => {
  const { pendingVerifications, verifyDelivery, deliveries, triggerUpdate } = useStore();
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [notes, setNotes] = useState("");
  const [viewingImage, setViewingImage] = useState(null);

  const handleVerify = (delivery, approved) => {
    verifyDelivery(delivery.id, approved, notes);
    
    // Trigger update to refresh all dashboards in real-time
    triggerUpdate();
    
    setSelectedDelivery(null);
    setNotes("");

    const message = approved
      ? "Delivery verified and approved!"
      : "Delivery has been rejected.";
    alert(message);
  };

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 pb-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border border-amber-200">
          <h1 className="text-3xl font-bold text-amber-900 flex items-center space-x-3">
            <CheckCircle size={32} className="text-amber-600" />
            <span>Delivery Verification</span>
          </h1>
          <p className="text-amber-700 mt-2">
            Review and verify customer-confirmed deliveries
          </p>
        </div>

        {pendingVerifications.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center border border-amber-200">
            <Package size={64} className="mx-auto text-amber-300 mb-4" />
            <h2 className="text-xl font-semibold text-amber-600 mb-2">
              No Pending Verifications
            </h2>
            <p className="text-amber-500">
              All deliveries have been verified. New confirmations will appear
              here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pendingVerifications.map((delivery) => (
              <div
                key={delivery.id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow border border-amber-200"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-amber-600 to-orange-600 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Package size={24} />
                      <div>
                        <h3 className="font-semibold text-lg">
                          Order #{delivery.id}
                        </h3>
                        <p className="text-amber-100 text-sm">
                          {delivery.customerName || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-amber-100">
                        {delivery.productName || "N/A"}
                      </p>
                      <p className="text-sm text-amber-100">
                        {delivery.quantity || "N/A"} pieces
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2">
                      <User size={16} className="text-amber-600" />
                      <div>
                        <p className="text-sm font-medium text-amber-900">
                          Customer
                        </p>
                        <p className="text-sm text-amber-700">
                          {delivery.customerName || "N/A"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock size={16} className="text-amber-600" />
                      <div>
                        <p className="text-sm font-medium text-amber-900">
                          Submitted
                        </p>
                        <p className="text-sm text-amber-700">
                          {delivery.submittedAt
                            ? formatDateTime(delivery.submittedAt)
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {delivery.proofOfDelivery && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-amber-900 mb-2">
                        Proof of Delivery
                      </p>
                      <button
                        onClick={() => setViewingImage(delivery.proofOfDelivery)}
                        className="text-amber-600 hover:text-amber-700 underline text-sm"
                      >
                        View Image
                      </button>
                    </div>
                  )}

                  {/* Actions */}
                  {selectedDelivery?.id === delivery.id ? (
                    <div className="space-y-3 pt-4 border-t border-amber-200">
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add verification notes (optional)..."
                        className="w-full px-3 py-2 border-2 border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-amber-50 text-amber-900"
                        rows="3"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleVerify(delivery, true)}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors"
                        >
                          <CheckCircle size={20} />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleVerify(delivery, false)}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors"
                        >
                          <XCircle size={20} />
                          <span>Reject</span>
                        </button>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedDelivery(null);
                          setNotes("");
                        }}
                        className="w-full bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedDelivery(delivery)}
                      className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white py-3 rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-2xl"
                    >
                      Review & Verify
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Image View Modal */}
      {viewingImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto relative">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold text-gray-800">Proof of Delivery</h3>
              <button
                onClick={() => setViewingImage(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>
            <div className="p-6 flex justify-center items-center min-h-[400px]">
              <img
                src={viewingImage}
                alt="Proof of Delivery"
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
                onError={(e) => {
                  console.error("Error loading image:", e);
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "block";
                }}
              />
              <div className="hidden text-center text-gray-500 p-8">
                <p className="text-lg font-semibold mb-2">Failed to load image</p>
                <p className="text-sm">The proof of delivery image could not be displayed.</p>
              </div>
            </div>
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-end">
              <button
                onClick={() => setViewingImage(null)}
                className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors font-semibold"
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

export default VerificationPage;
