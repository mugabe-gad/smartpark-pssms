import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const username = localStorage.getItem('username');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        navigate('/login');
    };

    return (
        <nav className="bg-gray-800 text-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center py-4 flex-wrap">
                    <div className="text-xl font-bold">SmartPark PSSMS</div>
                    <div className="flex space-x-4 mt-2 sm:mt-0 flex-wrap gap-2">
                        <Link to="/car" className="hover:text-gray-300 transition px-2">Car</Link>
                        <Link to="/parking-slot" className="hover:text-gray-300 transition px-2">Parking Slot</Link>
                        <Link to="/parking-record" className="hover:text-gray-300 transition px-2">Parking Record</Link>
                        <Link to="/payment" className="hover:text-gray-300 transition px-2">Payment</Link>
                        <Link to="/reports" className="hover:text-gray-300 transition px-2">Reports</Link>
                        <button onClick={handleLogout} className="hover:text-gray-300 transition px-2">Logout</button>
                    </div>
                    <div className="text-sm mt-2 sm:mt-0">Welcome, {username}</div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;