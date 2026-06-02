import React, { useState } from 'react';
import { reportAPI } from '../api/reportAPI';

const Reports = () => {
    const [report, setReport] = useState(null);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    const generateReport = async () => {
        try {
            const response = await reportAPI.getDailyReport(date);
            setReport(response.data);
        } catch (error) {
            console.error('Error generating report:', error);
        }
    };

    const formatDateTime = (datetime) => {
        return new Date(datetime).toLocaleString();
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">📊 Daily Reports</h1>
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <div className="flex flex-col sm:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-gray-700 text-sm font-bold mb-2">Select Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        onClick={generateReport}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                    >
                        Generate Report
                    </button>
                </div>
            </div>
            
            {report && (
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="bg-gray-800 text-white p-4">
                        <h2 className="text-xl font-bold">Daily Parking Report - {report.date}</h2>
                        <p className="text-lg mt-2">Total Revenue: <span className="font-bold text-green-400">{report.totalRevenue} RWF</span></p>
                        <p>Total Transactions: {report.transactions.length}</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-gray-200">
                                <tr>
                                    <th className="py-3 px-4">Plate Number</th>
                                    <th className="py-3 px-4">Entry Time</th>
                                    <th className="py-3 px-4">Exit Time</th>
                                    <th className="py-3 px-4">Duration</th>
                                    <th className="py-3 px-4">Amount Paid</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.transactions.map((transaction, index) => (
                                    <tr key={index} className="border-b hover:bg-gray-50">
                                        <td className="py-2 px-4">{transaction.PlateNumber}</td>
                                        <td className="py-2 px-4">{formatDateTime(transaction.EntryTime)}</td>
                                        <td className="py-2 px-4">{formatDateTime(transaction.ExitTime)}</td>
                                        <td className="py-2 px-4">{transaction.Duration?.toFixed(2)} hrs</td>
                                        <td className="py-2 px-4 font-semibold">{transaction.AmountPaid} RWF</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;