import api from './axios';

export const getPayments = (params = {}) => {
  return api.get('/payments', { params });
};

