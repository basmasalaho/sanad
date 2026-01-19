import api from './axios';

// جلب جميع الإشعارات
export async function getNotifications() {
  try {
    const response = await api.get('/notifications');
    return response.data.data || response.data || [];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
}

// جلب الإشعارات غير المقروءة
export async function getUnreadNotifications() {
  try {
    const response = await api.get('/notifications/unread');
    return response.data.data || response.data || [];
  } catch (error) {
    console.error('Error fetching unread notifications:', error);
    throw error;
  }
}

// تحديد إشعار كمقروء
export async function markNotificationAsRead(id) {
  try {
    const response = await api.post(`/notifications/${id}/read`);
    return response.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

// حذف إشعار
export async function deleteNotification(id) {
  try {
    await api.delete(`/notifications/${id}`);
    return true;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
}

