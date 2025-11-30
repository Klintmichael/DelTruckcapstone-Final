import React, { useState } from 'react';

const DeliveryReceivedForm = ({ onBack, onSubmit }) => {
  const [formData, setFormData] = useState({
    receiverName: '',
    productName: '',
    time: '',
    date: '',
    quantity: '',
    deliveryName: '',
    proof: ''
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'proof') {
      setFormData(prev => ({ ...prev, proof: files[0] ? files[0].name : '' }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save data to localStorage or backend here
    const storedVerification = JSON.parse(localStorage.getItem('verification') || '[]');
    const newEntry = {
      id: Date.now(),
      ...formData,
      status: 'pending'
    };
    localStorage.setItem('verification', JSON.stringify([...storedVerification, newEntry]));
    alert('Delivery confirmation submitted.');
    if (onSubmit) onSubmit(newEntry);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-gray-900 text-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">Delivery Received</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="receiverName"
          placeholder="Receiver's Name"
          value={formData.receiverName}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="text"
          name="productName"
          placeholder="Product Name"
          value={formData.productName}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="time"
          name="time"
          value={formData.time}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="number"
          name="quantity"
          placeholder="Quantity"
          value={formData.quantity}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="text"
          name="deliveryName"
          placeholder="Delivery Name"
          value={formData.deliveryName}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded text-black"
          required
        />
        <input
          type="file"
          name="proof"
          accept="image/*,application/pdf"
          onChange={handleChange}
          className="w-full"
          required
        />
        <div className="flex justify-between">
          <button
            type="button"
            onClick={onBack}
            className="bg-yellow-500 hover:bg-yellow-600 text-black px-4 py-2 rounded"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default DeliveryReceivedForm;
