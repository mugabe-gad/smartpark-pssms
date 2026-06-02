import apiClient from './client';

export const carAPI = {
    getAll: () => apiClient.get('/cars'),
    create: (data) => apiClient.post('/cars', data),
};