import api from './axios';

export async function createPendingDonation(payload) {
  const response = await api.post('/donations/pending', payload);
  return response.data;
}

export async function getAdminPendingDonations() {
  const response = await api.get('/admin/pending-donations?status=all');
  return response.data;
}

export async function approvePendingDonation(id, confirmed_amount) {
  const response = await api.post(`/admin/pending-donations/${id}/approve`, { confirmed_amount });
  return response.data;
}

export async function rejectPendingDonation(id) {
  const response = await api.post(`/admin/pending-donations/${id}/reject`);
  return response.data;
}
