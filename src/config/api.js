// استخدام proxy في development، والـ API المباشر في production
export const API_BASE = import.meta.env.DEV 
  ? '/api' 
  : 'https://prog2025.goldyol.com/api';

