import React, { useState, useEffect } from "react";
import { Search, Printer, Eye, X } from "lucide-react";
import useStore from "../store/useStore";

const DeliveryRecords = ({ deliveries: propDeliveries, orders }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterProduct, setFilterProduct] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [viewingImage, setViewingImage] = useState(null);
  const [previewDelivery, setPreviewDelivery] = useState(null);

  // Get real-time data from store
  const { deliveries: storeDeliveries, triggerUpdate, lastUpdate } = useStore();
  
  // Use store data if available, otherwise fall back to props
  const deliveries = (Array.isArray(storeDeliveries) && storeDeliveries.length > 0) 
    ? storeDeliveries 
    : (Array.isArray(propDeliveries) ? propDeliveries : []);

  // Real-time updates - refresh every 5 seconds
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      triggerUpdate();
      console.log('DeliveryRecords: Auto-refreshing data...');
    }, 5000);
    
    // Also trigger update on mount
    triggerUpdate();
    
    return () => clearInterval(refreshInterval);
  }, [triggerUpdate]);

  // Re-filter and sort when data updates
  useEffect(() => {
    console.log('DeliveryRecords: Data updated, refreshing view', {
      deliveriesCount: deliveries.length,
      lastUpdate
    });
  }, [deliveries, lastUpdate]);

  const filteredDeliveries = deliveries.filter((delivery) => {
    const matchesSearch =
      searchTerm === "" ||
      (delivery.customerName || delivery.recipient || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      (delivery.id || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    
    const matchesProduct =
      filterProduct === "" ||
      (delivery.productName || delivery.type || "")
        .toLowerCase()
        .includes(filterProduct.toLowerCase());
    
    const matchesStatus =
      filterStatus === "all" || delivery.status === filterStatus;
    
    return matchesSearch && matchesProduct && matchesStatus;
  });

  const sortedDeliveries = [...filteredDeliveries].sort((a, b) => {
    let aValue, bValue;
    switch (sortBy) {
      case "date":
        const dateA = a.verifiedAt || a.submittedAt || a.createdAt || a.date;
        const dateB = b.verifiedAt || b.submittedAt || b.createdAt || b.date;
        aValue = dateA ? new Date(dateA).getTime() : 0;
        bValue = dateB ? new Date(dateB).getTime() : 0;
        break;
      case "customer":
        aValue = (a.customerName || a.recipient || "").toLowerCase();
        bValue = (b.customerName || b.recipient || "").toLowerCase();
        break;
      case "product":
        aValue = (a.productName || a.type || "").toLowerCase();
        bValue = (b.productName || b.type || "").toLowerCase();
        break;
      case "status":
        aValue = a.status || "";
        bValue = b.status || "";
        break;
      default:
        return 0;
    }
    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const getStatusLabel = (status) => {
    switch (status) {
      case "completed":
        return "Success";
      case "pending":
        return "Pending";
      case "rejected":
        return "Rejected";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">Delivery Records</h2>

        <div className="bg-white rounded-lg p-4 shadow-lg">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
                placeholder="Search by ID or customer name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
          />
        </div>
            <input
              type="text"
              placeholder="Filter by product name..."
              value={filterProduct}
              onChange={(e) => setFilterProduct(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
            />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
        >
          <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Success</option>
              <option value="rejected">Rejected</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
        >
          <option value="date">Sort by Date</option>
          <option value="customer">Sort by Customer</option>
          <option value="product">Sort by Product</option>
          <option value="status">Sort by Status</option>
        </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
        >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
      </div>

        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gray-50">
            <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivery Person</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proof</th>
            </tr>
          </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedDeliveries.map((delivery) => {
              // Format date and time from verifiedAt
              const deliveredDate = delivery.verifiedAt
                ? new Date(delivery.verifiedAt)
                  : delivery.submittedAt
                  ? new Date(delivery.submittedAt)
                  : delivery.createdAt
                  ? new Date(delivery.createdAt)
                : null;
                
              const formattedDate = deliveredDate
                ? deliveredDate.toLocaleDateString("en-CA") // YYYY-MM-DD format
                : delivery.date || "N/A";
                
              const formattedTime = deliveredDate
                ? deliveredDate.toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "N/A";

              return (
                  <tr key={delivery.id} className="hover:bg-gray-50">
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {delivery.id || delivery.orderId || "N/A"}
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {delivery.customerName || delivery.recipient || "N/A"}
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {delivery.productName || delivery.type || "N/A"}
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {delivery.quantity || "N/A"}
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {delivery.driverName || delivery.helperName || "N/A"}
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formattedDate}
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formattedTime}
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                          delivery.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : delivery.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : delivery.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {getStatusLabel(delivery.status)}
                      </span>
                  </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm">
                    {delivery.proofOfDelivery ? (
                        <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewingImage(delivery.proofOfDelivery)}
                            className="flex items-center gap-1 px-3 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 hover:text-blue-900 rounded-md transition-colors text-xs font-medium border border-blue-200"
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => setPreviewDelivery(delivery)}
                            className="flex items-center gap-1 px-3 py-1 bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 rounded-md transition-colors text-xs font-medium border border-gray-200"
                        >
                          <Printer size={14} />
                          <span>Print</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic text-xs">No proof</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {sortedDeliveries.length === 0 && (
            <div className="text-center py-8 text-gray-500">No deliveries found.</div>
          )}
        </div>
      </div>

      {/* Image View Modal */}
      {viewingImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto relative">
            <div className="sticky top-0 bg-white p-4 flex justify-between items-center z-10 border-b border-gray-200">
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
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end">
              <button
                onClick={() => setViewingImage(null)}
                className="px-6 py-2 bg-[#D4AF37] hover:bg-[#B8860B] text-white rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Preview Modal */}
      {previewDelivery && (() => {
        const delivery = previewDelivery;
        const deliveredDate = delivery.verifiedAt
          ? new Date(delivery.verifiedAt)
          : delivery.submittedAt
          ? new Date(delivery.submittedAt)
          : delivery.createdAt
          ? new Date(delivery.createdAt)
          : null;
        
        const formattedDate = deliveredDate
          ? deliveredDate.toLocaleDateString("en-CA")
          : delivery.date || "N/A";
        
        const formattedTime = deliveredDate
          ? deliveredDate.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "N/A";

        const handlePrint = () => {
          const printWindow = window.open('', '_blank');
          printWindow.document.write(`
            <!DOCTYPE html>
            <html>
              <head>
                <title>Delivery Proof</title>
                <style>
                  * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                  }
                  @page {
                    size: A4 portrait;
                    margin: 1cm;
                  }
                  body {
                    margin: 0;
                    padding: 0;
                    font-family: 'Arial', 'Helvetica', sans-serif;
                    font-size: 11px;
                    line-height: 1.5;
                    color: #1f2937;
                    background: #ffffff;
                  }
                  .header {
                    text-align: center;
                    margin-bottom: 15px;
                    padding-bottom: 12px;
                    border-bottom: 3px solid #d4af37;
                  }
                  .header h2 {
                    color: #d4af37;
                    font-size: 24px;
                    margin: 0;
                    font-weight: bold;
                    letter-spacing: 1px;
                  }
                  .container {
                    display: flex;
                    gap: 20px;
                    min-height: calc(100vh - 100px);
                  }
                  .info-section {
                    flex: 0 0 40%;
                    display: flex;
                    flex-direction: column;
                  }
                  .info {
                    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
                    padding: 20px;
                    border-radius: 8px;
                    border: 2px solid #d4af37;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                    flex: 1;
                  }
                  .info h3 {
                    color: #92400e;
                    font-size: 14px;
                    font-weight: bold;
                    margin-bottom: 15px;
                    padding-bottom: 8px;
                    border-bottom: 2px solid #d4af37;
                  }
                  .info-item {
                    margin: 10px 0;
                    padding: 8px 0;
                    border-bottom: 1px solid #fde68a;
                  }
                  .info-item:last-child {
                    border-bottom: none;
                  }
                  .info-label {
                    display: inline-block;
                    min-width: 120px;
                    color: #92400e;
                    font-weight: 600;
                    font-size: 11px;
                    margin-bottom: 3px;
                  }
                  .info-value {
                    color: #1f2937;
                    font-size: 11px;
                    word-wrap: break-word;
                    line-height: 1.4;
                  }
                  .image-section {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                  }
                  .image-container {
                    width: 100%;
                    max-width: 500px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #f9fafb;
                    border: 2px solid #e5e7eb;
                    border-radius: 8px;
                    padding: 15px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
                  }
                  img {
                    max-width: 100%;
                    max-height: 500px;
                    width: auto;
                    height: auto;
                    object-fit: contain;
                    border-radius: 4px;
                  }
                  @media print {
                    @page {
                      size: A4 portrait;
                      margin: 1cm;
                    }
                    body {
                      margin: 0;
                      padding: 0;
                      background: #ffffff;
                    }
                    .container {
                      min-height: calc(29.7cm - 2cm);
                      display: flex;
                      page-break-inside: avoid;
                    }
                    .header {
                      page-break-after: avoid;
                    }
                    .info-section {
                      page-break-inside: avoid;
                    }
                    .info {
                      page-break-inside: avoid;
                      break-inside: avoid;
                    }
                    .image-section {
                      page-break-inside: avoid;
                    }
                    .image-container {
                      page-break-inside: avoid;
                      break-inside: avoid;
                    }
                  }
                </style>
              </head>
              <body>
                <div class="header">
                  <h2>Delivery Proof</h2>
                </div>
                <div class="container">
                  <div class="info-section">
                    <div class="info">
                      <h3>Delivery Information</h3>
                      <div class="info-item">
                        <div class="info-label">Order ID:</div>
                        <div class="info-value">${delivery.id || delivery.orderId || 'N/A'}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Customer:</div>
                        <div class="info-value">${delivery.customerName || delivery.recipient || 'N/A'}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Product:</div>
                        <div class="info-value">${delivery.productName || delivery.type || 'N/A'}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Quantity:</div>
                        <div class="info-value">${delivery.quantity || 'N/A'}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Delivery Person:</div>
                        <div class="info-value">${delivery.driverName || delivery.helperName || delivery.deliveryPerson || delivery.driver || 'N/A'}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Time:</div>
                        <div class="info-value">${formattedTime}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Date:</div>
                        <div class="info-value">${formattedDate}</div>
                      </div>
                      <div class="info-item">
                        <div class="info-label">Status:</div>
                        <div class="info-value">${getStatusLabel(delivery.status)}</div>
                      </div>
                      ${delivery.customerAddress ? `
                      <div class="info-item">
                        <div class="info-label">Address:</div>
                        <div class="info-value">${delivery.customerAddress}</div>
                      </div>
                      ` : ''}
                      ${delivery.customerPhone ? `
                      <div class="info-item">
                        <div class="info-label">Phone:</div>
                        <div class="info-value">${delivery.customerPhone}</div>
                      </div>
                      ` : ''}
                    </div>
                  </div>
                  <div class="image-section">
                    <div class="image-container">
                      <img src="${delivery.proofOfDelivery}" alt="Delivery Proof" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
                      <div style="display: none; text-align: center; color: #999; padding: 40px;">
                        <p style="font-size: 14px;">Image could not be loaded</p>
                      </div>
                    </div>
                  </div>
                </div>
              </body>
            </html>
          `);
          printWindow.document.close();
          setTimeout(() => {
            printWindow.print();
          }, 500);
        };

        return (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl max-w-6xl w-full max-h-[95vh] overflow-auto relative">
              <div className="sticky top-0 bg-white p-4 flex justify-between items-center z-10 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-800">Proof of Delivery - Print Preview</h3>
                <button
                  onClick={() => setPreviewDelivery(null)}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="bg-white border-2 border-gray-300 rounded-lg shadow-lg p-6 mb-4">
                  <div className="text-center mb-6 pb-4 border-b-2 border-[#D4AF37]">
                    <h2 className="text-2xl font-bold text-[#D4AF37] mb-2">Delivery Proof</h2>
                  </div>
                  <div className="flex gap-6">
                    <div className="flex-1 bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-lg border-2 border-[#D4AF37] shadow-md">
                      <h3 className="text-lg font-bold text-amber-900 mb-4 pb-2 border-b-2 border-[#D4AF37]">Delivery Information</h3>
                      <div className="space-y-3">
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Order ID:</div>
                          <div className="text-sm text-gray-800">{delivery.id || delivery.orderId || 'N/A'}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Customer:</div>
                          <div className="text-sm text-gray-800">{delivery.customerName || delivery.recipient || 'N/A'}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Product:</div>
                          <div className="text-sm text-gray-800">{delivery.productName || delivery.type || 'N/A'}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Quantity:</div>
                          <div className="text-sm text-gray-800">{delivery.quantity || 'N/A'}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Delivery Person:</div>
                          <div className="text-sm text-gray-800">{delivery.driverName || delivery.helperName || delivery.deliveryPerson || delivery.driver || 'N/A'}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Time:</div>
                          <div className="text-sm text-gray-800">{formattedTime}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Date:</div>
                          <div className="text-sm text-gray-800">{formattedDate}</div>
                        </div>
                        <div className="pb-2 border-b border-amber-200">
                          <div className="text-xs font-semibold text-amber-800 mb-1">Status:</div>
                          <div className="text-sm text-gray-800">{getStatusLabel(delivery.status)}</div>
                        </div>
                        {delivery.customerAddress && (
                          <div className="pb-2 border-b border-amber-200">
                            <div className="text-xs font-semibold text-amber-800 mb-1">Address:</div>
                            <div className="text-sm text-gray-800">{delivery.customerAddress}</div>
                          </div>
                        )}
                        {delivery.customerPhone && (
                          <div className="pb-2">
                            <div className="text-xs font-semibold text-amber-800 mb-1">Phone:</div>
                            <div className="text-sm text-gray-800">{delivery.customerPhone}</div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex-1 flex items-center justify-center">
                      <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-4 shadow-md w-full max-w-md">
                        <img
                          src={delivery.proofOfDelivery}
                          alt="Proof of Delivery"
                          className="w-full h-auto max-h-[500px] object-contain rounded-lg"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.nextSibling.style.display = "block";
                          }}
                        />
                        <div className="hidden text-center text-gray-500 p-8">
                          <p className="text-lg font-semibold mb-2">Failed to load image</p>
                          <p className="text-sm">The proof of delivery image could not be displayed.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-3">
                <button
                  onClick={() => setPreviewDelivery(null)}
                  className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePrint}
                  className="px-6 py-2 bg-[#D4AF37] hover:bg-[#B8860B] text-white rounded-lg transition-colors font-semibold flex items-center gap-2"
                >
                  <Printer size={20} />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default DeliveryRecords;
