import apiClient from './client';

export const parkingSlotAPI = {
    getAll: () => apiClient.get('/slots'),
    create: (data) => apiClient.post('/slots', data),
    updateStatus: (slotNumber, status) => apiClient.put(`/slots/${slotNumber}`, { SlotStatus: status }),
};