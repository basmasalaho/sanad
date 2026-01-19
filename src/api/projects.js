import api from './axios';

// عرض جميع المشاريع
export async function getProjects() {
  try {
    const response = await api.get('/projects');
    return response.data || { data: [] };
  } catch (error) {
    if (error.response?.status === 404) {
      return { data: [] };
    }
    throw error;
  }
}

// عرض مشروع محدد
export async function getProjectById(id) {
  const response = await api.get(`/projects/${id}`);
  return response.data;
}

// إنشاء مشروع جديد
export async function createProject(projectData) {
  // إذا كان FormData (يحتوي على ملفات)، لا نضيف Content-Type header
  const isFormData = projectData instanceof FormData;
  const headers = {};
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  } else {
    headers['Content-Type'] = 'multipart/form-data';
  }

  const response = await api.post('/projects', projectData, {
    headers: headers
  });
  return response.data;
}

// تعديل مشروع
export async function updateProject(id, projectData) {
  // إذا كان FormData (يحتوي على ملفات)، لا نضيف Content-Type header
  const isFormData = projectData instanceof FormData;
  const headers = {};
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  } else {
    headers['Content-Type'] = 'multipart/form-data';
    // For Laravel PUT/PATCH with files, usually need _method: PUT inside FormData
    // But if we use POST with _method, it's safer.
    // However, here we stick to PUT if it works, or check backend.
    // Assuming backend handles PUT with files or we need to send POST with _method='PUT'
  }

  // Laravel often struggles with PUT/PATCH and FormData (multipart).
  // Safest way is POST with _method=PUT
  let method = 'put';
  let url = `/projects/${id}`;
  let data = projectData;

  if (isFormData) {
    method = 'post';
    projectData.append('_method', 'PUT');
  }

  const response = await api({
    method: method,
    url: url,
    data: data,
    headers: headers
  });

  return response.data;
}

// حذف مشروع
export async function deleteProject(id) {
  const response = await api.delete(`/projects/${id}`);
  return response.data;
}
