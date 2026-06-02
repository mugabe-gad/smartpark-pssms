import React, { useState, useEffect } from 'react';
import { carAPI } from '../api/carAPI';

const Car = () => {
    const [cars, setCars] = useState([]);
    const [formData, setFormData] = useState({ PlateNumber: '', DriverName: '', PhoneNumber: '' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        loadCars();
    }, []);

    const loadCars = async () => {
        try {
            const response = await carAPI.getAll();
            setCars(response.data);
        } catch (error) {
            console.error('Error loading cars:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await carAPI.create(formData);
            setMessage('✅ Car added successfully!');
            setFormData({ PlateNumber: '', DriverName: '', PhoneNumber: '' });
            loadCars();
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            setMessage('❌ Error: Car already exists');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">🚗 Car Management</h1>
            
            {message && (
                <div className={`mb-4 p-3 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4">Add New Car</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                        type="text"
                        placeholder="Plate Number (e.g., RAB123C)"
                        value={formData.PlateNumber}
                        onChange={(e) => setFormData({ ...formData, PlateNumber: e.target.value.toUpperCase() })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Driver Name"
                        value={formData.DriverName}
                        onChange={(e) => setFormData({ ...formData, DriverName: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <input
                        type="tel"
                        placeholder="Phone Number"
                        value={formData.PhoneNumber}
                        onChange={(e) => setFormData({ ...formData, PhoneNumber: e.target.value })}
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                    />
                    <button type="submit" className="md:col-span-3 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                        Add Car
                    </button>
                </form>
            </div>
            
            <div className="bg-white rounded-lg shadow-md overflow-x-auto">
                <table className="w-full min-w-[400px]">
                    <thead className="bg-gray-800 text-white">
                        <tr>
                            <th className="py-3 px-4 text-left">Plate Number</th>
                            <th className="py-3 px-4 text-left">Driver Name</th>
                            <th className="py-3 px-4 text-left">Phone Number</th>
                        </tr>
                    </thead>
                    <tbody>
                        {cars.map((car) => (
                            <tr key={car.PlateNumber} className="border-b hover:bg-gray-50">
                                <td className="py-2 px-4">{car.PlateNumber}</td>
                                <td className="py-2 px-4">{car.DriverName}</td>
                                <td className="py-2 px-4">{car.PhoneNumber}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Car;