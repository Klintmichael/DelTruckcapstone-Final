import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';

const QRCodeGenerator = () => {
  const [orderDetails, setOrderDetails] = useState({
    customerName: '',
    productName: '',
    quantity: '',
    time: '',
    date: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setOrderDetails(prev => ({ ...prev, [name]: value }));
  };

  const qrValue = JSON.stringify(orderDetails);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-4">QR Code Generator</h2>
      <form className="space-y-4">
        <input
          type="text"
          name="customerName"
          placeholder="Customer Name"
          value={orderDetails.customerName}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="text"
          name="productName"
          placeholder="Product Name"
          value={orderDetails.productName}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="text"
          name="quantity"
          placeholder="Quantity"
          value={orderDetails.quantity}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="time"
          name="time"
          placeholder="Time"
          value={orderDetails.time}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded"
        />
        <input
          type="date"
          name="date"
          placeholder="Date"
          value={orderDetails.date}
          onChange={handleChange}
          className="w-full px-3 py-2 border rounded"
        />
      </form>
      <div className="mt-6 flex justify-center">
        <QRCodeCanvas value={qrValue} size={180} />
      </div>
    </div>
  );
};

export default QRCodeGenerator;
