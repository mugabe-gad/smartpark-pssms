import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../api/paymentAPI';
import { parkingRecordAPI } from '../api/parkingRecordAPI';

const Payment = () => {
    const [payments, setPayments] = useState([]);
    const [records, setRecords] = useState([]);
    const [formData, setFormData] = useState({ AmountPaid: '', RecordID: '' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadPayments();
        loadUnpaidRecords();
    }, []);

    const loadPayments = async () => {
        try {
            const response = await paymentAPI.getAll();
            setPayments(response.data);
        } catch (error) {
            console.error('Error loading payments:', error);
        }
    };

    const loadUnpaidRecords = async () => {
        try {
            const response = await parkingRecordAPI.getAll();
            const paidResponse = await paymentAPI.getAll();
            const paidRecordIds = paidResponse.data.map(p => p.RecordID);
            const unpaid = response.data.filter(r => r.ExitTime && !paidRecordIds.includes(r.RecordID));
            setRecords(unpaid);
        } catch (error) {
            console.error('Error loading records:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await paymentAPI.create(formData);
            setMessage('✅ Payment recorded successfully!');
            setFormData({ AmountPaid: '', RecordID: '' });
            loadPayments();
            loadUnpaidRecords();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ Error recording payment');
        }
    };

    const formatDateTime = (datetime) => {
        return new Date(datetime).toLocaleString();
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">💰 Payment Management</h1>
            
            {message && (
                <div className={`mb-4 p-3 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Record Payment</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select
                        value={formData.RecordID}
                        onChange={(e) => setFormData({ ...formData, RecordID: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    >
                        <option value="">Select Parking Record</option>
                        {records.map(record => (
                            <option key={record.RecordID} value={record.RecordID}>
                                {record.PlateNumber} - Duration: {record.Duration?.toFixed(2)} hrs
                            </option>
                        ))}
                    </select>
                    <input
                        type="number"
                        placeholder="Amount Paid (RWF)"
                        value={formData.AmountPaid}
                        onChange={(e) => setFormData({ ...formData, AmountPaid: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <button type="submit" className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                        Record Payment
                    </button>
                </form>
            </div>
            
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                <table className="w-full min-w-[600px]">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="py-3 px-4">Payment ID</th>
                            <th className="py-3 px-4">Plate Number</th>
                            <th className="py-3 px-4">Amount Paid</th>
                            <th className="py-3 px-4">Payment Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((payment) => (
                            <tr key={payment.PaymentID} className="border-b hover:bg-gray-50">
                                <td className="py-2 px-4 text-center">{payment.PaymentID}</td>
                                <td className="py-2 px-4">{payment.PlateNumber}</td>
                                <td className="py-2 px-4">{payment.AmountPaid} RWF</td>
                                <td className="py-2 px-4">{formatDateTime(payment.PaymentDate)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Payment;