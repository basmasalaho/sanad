import { API_BASE } from '../config/api.js';

export async function getDonations() {
  try {
    const response = await fetch(`${API_BASE}/donations`, {
      method: 'GET',
      credentials: import.meta.env.DEV ? 'same-origin' : 'include',
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('يرجى تسجيل الدخول أولاً');
      } else if (response.status === 404) {
        // إرجاع بيانات فارغة بدلاً من خطأ
        return { data: [] };
      } else if (response.status >= 500) {
        throw new Error('خطأ في الخادم. يرجى المحاولة لاحقاً');
      }
      throw new Error(`فشل في جلب التبرعات: ${response.status}`);
    }
    
    return response.json();
  } catch (error) {
    // إذا كان الخطأ في الاتصال، نعيد بيانات فارغة
    if (error.message.includes('fetch')) {
      console.warn('Network error, returning empty data');
      return { data: [] };
    }
    throw error;
  }
}

export async function getDonationById(id) {
  const response = await fetch(`${API_BASE}/donations/${id}`, {
    method: 'GET',
    credentials: import.meta.env.DEV ? 'same-origin' : 'include',
  });
  if (!response.ok) throw new Error('Failed to fetch donation details');
  return response.json();
}

export async function createDonation({ case_id, amount, method, note }) {
  const response = await fetch(`${API_BASE}/donations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: import.meta.env.DEV ? 'same-origin' : 'include',
    body: JSON.stringify({ case_id, amount, method, note }),
  });
  if (!response.ok) throw new Error('Failed to create donation');
  return response.json();
}

export async function uploadReceipt(id, file) {
  const formData = new FormData();
  formData.append('receipt', file);

  const response = await fetch(`${API_BASE}/donations/${id}/receipt`, {
    method: 'POST',
    credentials: import.meta.env.DEV ? 'same-origin' : 'include',
    body: formData,
  });
  if (!response.ok) throw new Error('Failed to upload receipt');
  return response.json();
}

export async function confirmDonation(id) {
  const response = await fetch(`${API_BASE}/donations/${id}/confirm`, {
    method: 'POST',
    credentials: import.meta.env.DEV ? 'same-origin' : 'include',
  });
  if (!response.ok) throw new Error('Failed to confirm donation');
  return response.json();
}