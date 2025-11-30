import React, { useState, useEffect } from 'react';

const Verification = ({ deliveries, setDeliveries, addNotification }) => {
  const [verificationList, setVerificationList] = useState([]);

  useEffect(() => {
    // Load verification list from localStorage or initialize empty
    const storedVerification = JSON.parse(localStorage.getItem('verification') || '[]');
    setVerificationList(storedVerification);
  }, []);

  const updateLocalStorage = (newList) => {
    localStorage.setItem('verification', JSON.stringify(newList));
  };

  const handleAccept = (id) => {
    const accepted = verificationList.find(item => item.id === id);
    if (!accepted) return;

    // Remove from verification list
    const newVerificationList = verificationList.filter(item => item.id !== id);
    setVerificationList(newVerificationList);
    updateLocalStorage(newVerificationList);

    // Add to deliveries
    const newDeliveries = [...deliveries, { ...accepted, status: 'completed' }];
    setDeliveries(newDeliveries);
    localStorage.setItem('deliveries', JSON.stringify(newDeliveries));

    addNotification('Delivery has been verified and added to Deliveries.', 'success');
  };

  const handleDecline = (id) => {
    const declined = verificationList.find(item => item.id === id);
    if (!declined) return;

    const newVerificationList = verificationList.filter(item => item.id !== id);
    setVerificationList(newVerificationList);
    updateLocalStorage(newVerificationList);

    // Add declined delivery to deliveries with status 'rejected'
    const newDeliveries = [...deliveries, { ...declined, status: 'rejected' }];
    setDeliveries(newDeliveries);
    localStorage.setItem('deliveries', JSON.stringify(newDeliveries));

    addNotification('Delivery has been declined and added to Deliveries.', 'error');
  };

  return (
    <div className="space-y-6 p-6 bg-gradient-to-br from-amber-50 to-orange-100 rounded-lg shadow-lg border border-amber-200">
      <h2 className="text-3xl font-bold text-amber-900 mb-6">Verification</h2>
      {verificationList.length === 0 ? (
        <p className="text-amber-700 text-lg">No deliveries pending verification.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded shadow-lg border border-amber-300">
            <thead>
              <tr className="bg-amber-600 text-white">
                <th className="py-3 px-6 text-left">Customer Name</th>
                <th className="py-3 px-6 text-left">Product Name</th>
                <th className="py-3 px-6 text-left">Quantity</th>
                <th className="py-3 px-6 text-left">Delivery Name</th>
                <th className="py-3 px-6 text-left">Time</th>
                <th className="py-3 px-6 text-left">Date</th>
                <th className="py-3 px-6 text-left">Proof</th>
                <th className="py-3 px-6 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {verificationList.map(item => (
                <tr key={item.id} className="border-b border-amber-200 hover:bg-amber-50">
                  <td className="py-3 px-6 text-amber-900">{item.customerName}</td>
                  <td className="py-3 px-6 text-amber-900">{item.productName}</td>
                  <td className="py-3 px-6 text-amber-900">{item.quantity}</td>
                  <td className="py-3 px-6 text-amber-900">{item.deliveryName}</td>
                  <td className="py-3 px-6 text-amber-900">{item.time}</td>
                  <td className="py-3 px-6 text-amber-900">{item.date}</td>
                  <td className="py-3 px-6 text-amber-900">{item.proof || 'N/A'}</td>
                  <td className="py-3 px-6 space-x-3">
                    <button
                      onClick={() => handleAccept(item.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded shadow transition"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleDecline(item.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded shadow transition"
                    >
                      Decline
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Verification;
