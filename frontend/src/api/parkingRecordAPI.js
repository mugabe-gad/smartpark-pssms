import apiClient from './client';

export const parkingRecordAPI = {
    getAll: () => apiClient.get('/records'),
    create: (data) => apiClient.post('/records', data),
    updateExit: (id, exitTime) => apiClient.put(`/records/${id}`, { ExitTime: exitTime }),
    delete: (id) => apiClient.delete(`/records/${id}`),
};