import apiClient from './client';

export const reportAPI = {
    getDailyReport: (date) => apiClient.get('/reports/daily', { params: { date } }),
    getBill: (recordId) => apiClient.get(`/bill/${recordId}`),
};