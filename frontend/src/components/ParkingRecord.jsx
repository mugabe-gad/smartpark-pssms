import React, { useState, useEffect } from 'react';
import { parkingRecordAPI } from '../api/parkingRecordAPI';
import { carAPI } from '../api/carAPI';
import { parkingSlotAPI } from '../api/parkingSlotAPI';
import { reportAPI } from '../api/reportAPI';
import { paymentAPI } from '../api/paymentAPI';

const ParkingRecord = () => {
    const [records, setRecords] = useState([]);
    const [cars, setCars] = useState([]);
    const [slots, setSlots] = useState([]);
    const [formData, setFormData] = useState({ EntryTime: '', PlateNumber: '', SlotNumber: '' });
    const [exitData, setExitData] = useState({ recordId: '', ExitTime: '' });
    const [bill, setBill] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadRecords();
        loadCars();
        loadAvailableSlots();
    }, []);

    const loadRecords = async () => {
        try {
            const response = await parkingRecordAPI.getAll();
            setRecords(response.data);
        } catch (error) {
            console.error('Error loading records:', error);
        }
    };

    const loadCars = async () => {
        try {
            const response = await carAPI.getAll();
            setCars(response.data);
        } catch (error) {
            console.error('Error loading cars:', error);
        }
    };

    const loadAvailableSlots = async () => {
        try {
            const response = await parkingSlotAPI.getAll();
            setSlots(response.data.filter(s => s.SlotStatus === 'Available'));
        } catch (error) {
            console.error('Error loading slots:', error);
        }
    };

    const handleEntry = async (e) => {
        e.preventDefault();
        if (!formData.EntryTime) {
            setMessage('❌ Please select entry time');
            return;
        }
        try {
            await parkingRecordAPI.create(formData);
            setMessage('✅ Entry recorded successfully!');
            setFormData({ EntryTime: '', PlateNumber: '', SlotNumber: '' });
            loadRecords();
            loadAvailableSlots();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ ' + (error.response?.data?.error || 'Failed to record entry'));
        }
    };

    const handleExit = async (e) => {
        e.preventDefault();
        if (!exitData.recordId || !exitData.ExitTime) {
            setMessage('❌ Please select record and exit time');
            return;
        }
        try {
            const response = await parkingRecordAPI.updateExit(exitData.recordId, exitData.ExitTime);
            
            // Auto-create payment
            await paymentAPI.create({ AmountPaid: response.data.amountToPay, RecordID: exitData.recordId });
            
            // Get bill
            const billResponse = await reportAPI.getBill(exitData.recordId);
            setBill(billResponse.data);
            
            setMessage(`✅ Exit recorded! Amount: ${response.data.amountToPay} RWF`);
            setExitData({ recordId: '', ExitTime: '' });
            loadRecords();
            loadAvailableSlots();
            
            setTimeout(() => setBill(null), 15000);
        } catch (error) {
            setMessage('❌ Error recording exit');
        }
    };

    const handleDelete = async (recordId) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            try {
                await parkingRecordAPI.delete(recordId);
                loadRecords();
                loadAvailableSlots();
                setMessage('✅ Record deleted successfully');
                setTimeout(() => setMessage(''), 3000);
            } catch (error) {
                setMessage('❌ Error deleting record');
            }
        }
    };

    const formatDateTime = (datetime) => {
        if (!datetime) return 'Active';
        return new Date(datetime).toLocaleString();
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">📝 Parking Records</h1>
            
            {message && (
                <div className={`mb-4 p-3 rounded ${message.includes('Error') || message.includes('❌') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
            
            {/* Bill Modal */}
            {bill && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-2xl p-6 w-96 max-w-full">
                        <div className="text-center border-b pb-3 mb-3">
                            <h2 className="text-2xl font-bold">SMARTPARK</h2>
                            <p className="text-sm">Parking Invoice</p>
                        </div>
                        <div className="space-y-2">
                            <p><strong>Plate Number:</strong> {bill.PlateNumber}</p>
                            <p><strong>Driver:</strong> {bill.DriverName}</p>
                            <p><strong>Phone:</strong> {bill.PhoneNumber}</p>
                            <p><strong>Slot:</strong> {bill.SlotNumber}</p>
                            <p><strong>Entry Time:</strong> {formatDateTime(bill.EntryTime)}</p>
                            <p><strong>Exit Time:</strong> {formatDateTime(bill.ExitTime)}</p>
                            <p><strong>Duration:</strong> {bill.Duration?.toFixed(2)} hours</p>
                            <p><strong>Amount Paid:</strong> {bill.AmountPaid} RWF</p>
                            <p><strong>Payment Date:</strong> {formatDateTime(bill.PaymentDate)}</p>
                        </div>
                        <button 
                            onClick={() => setBill(null)}
                            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
            
            {/* Entry Form */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">🚪 Record Entry</h2>
                <form onSubmit={handleEntry} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                        type="datetime-local"
                        value={formData.EntryTime}
                        onChange={(e) => setFormData({ ...formData, EntryTime: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <select
                        value={formData.PlateNumber}
                        onChange={(e) => setFormData({ ...formData, PlateNumber: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    >
                        <option value="">Select Car</option>
                        {cars.map(car => (
                            <option key={car.PlateNumber} value={car.PlateNumber}>
                                {car.PlateNumber} - {car.DriverName}
                            </option>
                        ))}
                    </select>
                    <select
                        value={formData.SlotNumber}
                        onChange={(e) => setFormData({ ...formData, SlotNumber: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    >
                        <option value="">Select Slot</option>
                        {slots.map(slot => (
                            <option key={slot.SlotNumber} value={slot.SlotNumber}>
                                {slot.SlotNumber}
                            </option>
                        ))}
                    </select>
                    <button type="submit" className="bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                        Record Entry
                    </button>
                </form>
            </div>
            
            {/* Exit Form */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">🚪 Record Exit & Generate Bill</h2>
                <form onSubmit={handleExit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select
                        value={exitData.recordId}
                        onChange={(e) => setExitData({ ...exitData, recordId: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    >
                        <option value="">Select Active Record</option>
                        {records.filter(r => !r.ExitTime).map(record => (
                            <option key={record.RecordID} value={record.RecordID}>
                                {record.PlateNumber} - {record.SlotNumber} (Entry: {new Date(record.EntryTime).toLocaleString()})
                            </option>
                        ))}
                    </select>
                    <input
                        type="datetime-local"
                        value={exitData.ExitTime}
                        onChange={(e) => setExitData({ ...exitData, ExitTime: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <button type="submit" className="bg-yellow-600 text-white py-2 rounded-lg hover:bg-yellow-700 transition">
                        Record Exit & Calculate
                    </button>
                </form>
            </div>
            
            {/* Records Table */}
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="py-3 px-4">ID</th>
                            <th className="py-3 px-4">Plate</th>
                            <th className="py-3 px-4">Slot</th>
                            <th className="py-3 px-4">Entry Time</th>
                            <th className="py-3 px-4">Exit Time</th>
                            <th className="py-3 px-4">Duration</th>
                            <th className="py-3 px-4">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {records.map((record) => (
                            <tr key={record.RecordID} className="border-b hover:bg-gray-50">
                                <td className="py-2 px-4 text-center">{record.RecordID}</td>
                                <td className="py-2 px-4">{record.PlateNumber}</td>
                                <td className="py-2 px-4 text-center">{record.SlotNumber}</td>
                                <td className="py-2 px-4">{formatDateTime(record.EntryTime)}</td>
                                <td className="py-2 px-4">{record.ExitTime ? formatDateTime(record.ExitTime) : <span className="text-green-600 font-semibold">Active</span>}</td>
                                <td className="py-2 px-4">{record.Duration ? record.Duration.toFixed(2) + ' hrs' : '-'}</td>
                                <td className="py-2 px-4 text-center">
                                    <button
                                        onClick={() => handleDelete(record.RecordID)}
                                        className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 text-sm"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ParkingRecord;