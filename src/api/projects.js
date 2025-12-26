import { API_BASE } from '../config/api.js';
import axios from 'axios';

// إعداد axios - استخدام withCredentials فقط في production
// في development، الـ proxy يتعامل مع CORS
if (!import.meta.env.DEV) {
  axios.defaults.withCredentials = true;
}

// عرض جميع المشاريع
export async function getProjects() {
  try {
    const response = await axios.get(`${API_BASE}/projects`, {
      headers: {
        'Accept': 'application/json',
      },
      validateStatus: function (status) {
        // قبول جميع الـ status codes حتى نتمكن من معالجة الأخطاء
        return status >= 200 && status < 600;
      }
    });
    
    // إذا كان هناك خطأ في الـ response
    if (response.status >= 400) {
      if (response.status === 401) {
        const error = new Error('يرجى تسجيل الدخول أولاً');
        error.status = 401;
        throw error;
      } else if (response.status === 404) {
        // إذا كان الـ endpoint غير موجود، نعيد مصفوفة فارغة
        return { data: [] };
      } else {
        const error = new Error(response.data?.message || `خطأ في الخادم: ${response.status}`);
        error.status = response.status;
        throw error;
      }
    }
    
    return response.data || { data: [] };
  } catch (error) {
    // إذا كان الخطأ من axios
    if (error.response) {
      // الخطأ من الـ server
      if (error.response.status === 401) {
        throw new Error('يرجى تسجيل الدخول أولاً');
      } else if (error.response.status === 404) {
        // إرجاع مصفوفة فارغة بدلاً من خطأ
        return { data: [] };
      } else if (error.response.status >= 500) {
        throw new Error('خطأ في الخادم. يرجى المحاولة لاحقاً');
      }
      throw error;
    } else if (error.request) {
      // الطلب تم لكن لم يكن هناك response
      throw new Error('لا يوجد اتصال بالخادم. يرجى التحقق من الاتصال بالإنترنت.');
    } else {
      // خطأ في إعداد الطلب
      throw error;
    }
  }
}

// عرض مشروع محدد
export async function getProjectById(id) {
  const response = await axios.get(`${API_BASE}/projects/${id}`, {
    headers: {
      'Accept': 'application/json',
    }
  });
  if (!response.data) throw new Error('Failed to fetch project');
  return response.data;
}

// إنشاء مشروع جديد
export async function createProject(projectData) {
  // إذا كان FormData (يحتوي على ملفات)، لا نضيف Content-Type header
  const isFormData = projectData instanceof FormData;
  const headers = {
    'Accept': 'application/json',
  };
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const response = await axios.post(`${API_BASE}/projects`, projectData, {
      headers: headers,
      validateStatus: function (status) {
        // قبول جميع الـ status codes حتى نتمكن من معالجة الأخطاء
        return status >= 200 && status < 500;
      }
    });
    
    // إذا كان هناك خطأ في الـ response
    if (response.status >= 400) {
      const error = new Error(response.data?.message || 'Failed to create project');
      error.response = response;
      throw error;
    }
    
    return response.data || response;
  } catch (error) {
    // إذا كان الخطأ من axios
    if (error.response) {
      // الخطأ من الـ server
      throw error;
    } else if (error.request) {
      // الطلب تم لكن لم يكن هناك response
      throw new Error('لا يوجد اتصال بالخادم. يرجى التحقق من الاتصال بالإنترنت.');
    } else {
      // خطأ في إعداد الطلب
      throw new Error('حدث خطأ أثناء إعداد الطلب: ' + error.message);
    }
  }
}

// تعديل مشروع
export async function updateProject(id, projectData) {
  const response = await axios.put(`${API_BASE}/projects/${id}`, projectData, {
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
  });
  if (!response.data) throw new Error('Failed to update project');
  return response.data;
}

// حذف مشروع
export async function deleteProject(id) {
  const response = await axios.delete(`${API_BASE}/projects/${id}`, {
    headers: {
      'Accept': 'application/json',
    }
  });
  return response.data;
}

