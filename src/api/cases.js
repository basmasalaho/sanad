import api from './axios';

// جلب جميع الحالات
export async function getCases() {
  try {
    const response = await api.get('/cases');
    return response.data.data || response.data || [];
  } catch (error) {
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

// إنشاء حالة جديدة
export async function createCase(caseData) {
  const response = await api.post('/cases', caseData);
  return response.data;
}

// تحديث حالة الحالة
export async function updateCaseStatus(id, status) {
  const response = await api.patch(`/cases/${id}/status`, { status });
  return response.data;
}

export async function getCaseById(id) {
  const response = await api.get(`/cases/${id}`);
  return response.data;
}
