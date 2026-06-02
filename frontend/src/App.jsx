import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Car from './components/Car';
import ParkingSlot from './components/ParkingSlot';
import ParkingRecord from './components/ParkingRecord';
import Payment from './components/Payment';
import Reports from './components/Reports';
const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" />;
};

const AppLayout = ({ children }) => (
    <>
        <Navbar />
        {children}
    </>
);

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/car" element={
                    <PrivateRoute>
                        <AppLayout><Car /></AppLayout>
                    </PrivateRoute>
                } />
                <Route path="/parking-slot" element={
                    <PrivateRoute>
                        <AppLayout><ParkingSlot /></AppLayout>
                    </PrivateRoute>
                } />
                <Route path="/parking-record" element={
                    <PrivateRoute>
                        <AppLayout><ParkingRecord /></AppLayout>
                    </PrivateRoute>
                } />
                <Route path="/payment" element={
                    <PrivateRoute>
                        <AppLayout><Payment /></AppLayout>
                    </PrivateRoute>
                } />
                <Route path="/reports" element={
                    <PrivateRoute>
                        <AppLayout><Reports /></AppLayout>
                    </PrivateRoute>
                } />
                <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
        </Router>
    );
}

export default App;