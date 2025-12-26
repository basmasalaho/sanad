import axios from 'axios';

const API_URL = 'https://prog2025.goldyol.com/api';

const instance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default instance;
