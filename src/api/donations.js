import api from './axios';

export async function getDonations() {
  try {
    const response = await api.get('/donations');
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) {
      return { data: [] };
    }
    throw error;
  }
}

export async function getDonationById(id) {
  const response = await api.get(`/donations/${id}`);
  return response.data;
}

export async function createDonation({ case_id, amount, method, note }) {
  const response = await api.post('/donations', { case_id, amount, method, note });
  return response.data;
}

export async function uploadReceipt(id, file) {
  const formData = new FormData();
  formData.append('receipt', file);

  const response = await api.post(`/donations/${id}/receipt`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function confirmDonation(id) {
  const response = await api.post(`/donations/${id}/confirm`);
  return response.data;
}