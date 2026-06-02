import apiClient from './client';

export const paymentAPI = {
    getAll: () => apiClient.get('/payments'),
    create: (data) => apiClient.post('/payments', data),
};