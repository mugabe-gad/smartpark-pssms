import React, { useState, useEffect } from 'react';
import { parkingSlotAPI } from '../api/parkingSlotAPI';

const ParkingSlot = () => {
    const [slots, setSlots] = useState([]);
    const [formData, setFormData] = useState({ SlotNumber: '', SlotStatus: 'Available' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadSlots();
    }, []);

    const loadSlots = async () => {
        try {
            const response = await parkingSlotAPI.getAll();
            setSlots(response.data);
        } catch (error) {
            console.error('Error loading slots:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await parkingSlotAPI.create(formData);
            setMessage('✅ Parking slot added successfully!');
            setFormData({ SlotNumber: '', SlotStatus: 'Available' });
            loadSlots();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ Error: Slot number already exists');
        }
    };

    const getStatusColor = (status) => {
        return status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">🅿️ Parking Slots</h1>
            
            {message && (
                <div className={`mb-4 p-3 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Add New Parking Slot</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Slot Number (e.g., A01)"
                        value={formData.SlotNumber}
                        onChange={(e) => setFormData({ ...formData, SlotNumber: e.target.value.toUpperCase() })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <select
                        value={formData.SlotStatus}
                        onChange={(e) => setFormData({ ...formData, SlotStatus: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="Available">Available</option>
                        <option value="Occupied">Occupied</option>
                    </select>
                    <button type="submit" className="md:col-span-2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                        Add Slot
                    </button>
                </form>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {slots.map((slot) => (
                    <div key={slot.SlotNumber} className={`rounded-lg shadow-md p-4 text-center ${getStatusColor(slot.SlotStatus)}`}>
                        <div className="text-xl font-bold">{slot.SlotNumber}</div>
                        <div className="text-sm mt-1">{slot.SlotStatus}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ParkingSlot;