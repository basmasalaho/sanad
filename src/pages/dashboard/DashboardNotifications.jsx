import React, { useEffect, useState, useCallback } from 'react';
import { getNotifications, markNotificationAsRead, deleteNotification } from '../../api/notifications';
import styles from '../../styles/DashboardNotifications.module.css';

export default function DashboardNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, system, donations, projects, unread
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest
  const [statusFilter, setStatusFilter] = useState('all'); // all, read, unread
  const [searchTerm, setSearchTerm] = useState('');
  const [summary, setSummary] = useState({
    total: 0,
    donations: 0,
    unread: 0
  });
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const calculateSummary = useCallback(() => {
    const total = notifications.length;
    const sourceField = notifications.map(n => (n.source || n.type || '').toLowerCase());
    const donations = sourceField.filter(s => 
      ['donations', 'تبرعات', 'التبرعات', 'donation'].includes(s)
    ).length;
    const unread = notifications.filter(n => 
      !n.read && !n.is_read && !n.read_at
    ).length;
    
    setSummary({ total, donations, unread });
  }, [notifications]);

  useEffect(() => {
    calculateSummary();
  }, [notifications, calculateSummary]);

  // إغلاق القائمة عند الضغط خارجها
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openMenuId && !event.target.closest(`.${styles.menuContainer}`)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openMenuId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await getNotifications();
      
      // معالجة البيانات - قد تكون في response.data أو response مباشرة
      let notificationsData = [];
      if (Array.isArray(response)) {
        notificationsData = response;
      } else if (response?.data) {
        notificationsData = Array.isArray(response.data) ? response.data : [];
      }
      
      setNotifications(notificationsData);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await markNotificationAsRead(id);
      // تحديث حالة الإشعار محلياً
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true, is_read: true, read_at: new Date().toISOString() } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
      alert('فشل في تحديث حالة الإشعار');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.read && !n.is_read && !n.read_at);
      await Promise.all(unreadNotifications.map(n => markNotificationAsRead(n.id)));
      
      const now = new Date().toISOString();
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true, is_read: true, read_at: now }))
      );
    } catch (error) {
      console.error('Error marking all as read:', error);
      alert('فشل في تحديث جميع الإشعارات');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الإشعار؟')) {
      return;
    }

    try {
      await deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting notification:', error);
      alert('فشل في حذف الإشعار');
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('هل أنت متأكد من حذف جميع الإشعارات؟')) {
      return;
    }

    try {
      await Promise.all(notifications.map(n => deleteNotification(n.id)));
      setNotifications([]);
    } catch (error) {
      console.error('Error deleting all notifications:', error);
      alert('فشل في حذف جميع الإشعارات');
    }
  };

  // تصفية وترتيب الإشعارات
  const filteredAndSortedNotifications = notifications
    .filter(notification => {
      // فلترة حسب المصدر - دعم قيم مختلفة من API
      const source = (notification.source || notification.type || '').toLowerCase();
      
      if (filter === 'system' && !['system', 'نظام', 'system_notification'].includes(source)) return false;
      if (filter === 'donations' && !['donations', 'تبرعات', 'التبرعات', 'donation'].includes(source)) return false;
      if (filter === 'projects' && !['projects', 'مشاريع', 'المشاريع', 'project'].includes(source)) return false;
      
      // فلترة حسب حالة القراءة
      const isRead = notification.read === true || notification.is_read === true || notification.read_at !== null;
      if (filter === 'unread' && isRead) return false;

      // فلترة حسب الحالة
      if (statusFilter === 'read' && !isRead) return false;
      if (statusFilter === 'unread' && isRead) return false;

      // فلترة حسب البحث
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const title = (notification.title || notification.message || '').toLowerCase();
        const sourceName = (notification.source || notification.type || '').toLowerCase();
        if (!title.includes(searchLower) && !sourceName.includes(searchLower)) return false;
      }

      return true;
    })
    .sort((a, b) => {
      const dateA = new Date(a.created_at || a.date || 0);
      const dateB = new Date(b.created_at || b.date || 0);
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    const timeStr = date.toLocaleTimeString('ar-SA', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });

    if (diffDays === 0) {
      return `اليوم • ${timeStr}`;
    } else if (diffDays === 1) {
      return `أمس • ${timeStr}`;
    } else if (diffDays < 7) {
      return `قبل ${diffDays} يوم • ${timeStr}`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return `قبل ${weeks} أسبوع • ${timeStr}`;
    } else {
      return date.toLocaleDateString('ar-SA');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'عالية':
        return styles.priorityHigh;
      case 'medium':
      case 'متوسط':
        return styles.priorityMedium;
      case 'low':
      case 'منخفضة':
        return styles.priorityLow;
      default:
        return styles.priorityMedium;
    }
  };

  const getSourceColor = (source) => {
    const sourceLower = (source || '').toLowerCase();
    if (['donations', 'تبرعات', 'التبرعات', 'donation'].includes(sourceLower)) {
      return styles.sourceDonations;
    }
    if (['projects', 'مشاريع', 'المشاريع', 'project'].includes(sourceLower)) {
      return styles.sourceProjects;
    }
    if (['system', 'نظام', 'system_notification'].includes(sourceLower)) {
      return styles.sourceSystem;
    }
    return styles.sourceDefault;
  };

  const getSourceLabel = (source) => {
    const sourceLower = (source || '').toLowerCase();
    if (['donations', 'تبرعات', 'التبرعات', 'donation'].includes(sourceLower)) {
      return 'تبرعات';
    }
    if (['projects', 'مشاريع', 'المشاريع', 'project'].includes(sourceLower)) {
      return 'المشاريع';
    }
    if (['system', 'نظام', 'system_notification'].includes(sourceLower)) {
      return 'نظام';
    }
    return source || 'نظام';
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل الإشعارات...</div>;
  }

  return (
    <div className={styles.notifications}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.titleSection}>
            <span className={styles.bellIcon}>🔔</span>
            <h2 className={styles.title}>الإشعارات</h2>
          </div>
          <p className={styles.breadcrumb}>لوحة تحكم &gt; الإشعارات</p>
        </div>
        <h3 className={styles.sectionTitle}>مركز الإشعارات</h3>
      </div>

      {/* Action Buttons */}
      <div className={styles.actionButtons}>
        <button 
          className={styles.markAllReadBtn}
          onClick={handleMarkAllAsRead}
        >
          <span className={styles.btnIcon}>✓</span>
          تحديد الكل كمقروء
        </button>
        <button 
          className={styles.deleteAllBtn}
          onClick={handleDeleteAll}
        >
          <span className={styles.btnIcon}>🗑️</span>
          حذف الكل
        </button>
      </div>

      {/* Filters and Search */}
      <div className={styles.filtersSection}>
        <div className={styles.filterButtons}>
          <button 
            className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
            onClick={() => setFilter('all')}
          >
            الكل
          </button>
          <button 
            className={`${styles.filterBtn} ${filter === 'system' ? styles.active : ''}`}
            onClick={() => setFilter('system')}
          >
            النظام
          </button>
          <button 
            className={`${styles.filterBtn} ${filter === 'donations' ? styles.active : ''}`}
            onClick={() => setFilter('donations')}
          >
            التبرعات
          </button>
          <button 
            className={`${styles.filterBtn} ${filter === 'projects' ? styles.active : ''}`}
            onClick={() => setFilter('projects')}
          >
            المشاريع
          </button>
          <button 
            className={`${styles.filterBtn} ${filter === 'unread' ? styles.active : ''}`}
            onClick={() => setFilter('unread')}
          >
            الغير مقروء
          </button>
        </div>

        <div className={styles.searchAndFilters}>
          <div className={styles.searchBox}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              type="text"
              placeholder="ابحث عن مشروع"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.infoMessage}>
            <span className={styles.infoIcon}>ℹ️</span>
            <span>يتم الاحتفاظ بالإشعارات لمدة 90 يوم الأغراض المراجعة</span>
          </div>

          <div className={styles.dropdowns}>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.dropdown}
            >
              <option value="newest">ترتيب : الأحدث</option>
              <option value="oldest">ترتيب : الأقدم</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={styles.dropdown}
            >
              <option value="all">الحالة : الكل</option>
              <option value="read">الحالة : مقروء</option>
              <option value="unread">الحالة : غير مقروء</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications Table */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>العنوان</th>
              <th>المصدر</th>
              <th>الأولوية</th>
              <th>التاريخ</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedNotifications.length > 0 ? (
              filteredAndSortedNotifications.map((notification) => (
                <tr 
                  key={notification.id}
                  className={(!notification.read && !notification.is_read && !notification.read_at) ? styles.unreadRow : ''}
                >
                  <td className={styles.titleCell}>{notification.title || notification.message || 'بدون عنوان'}</td>
                  <td>
                    <span className={`${styles.sourceTag} ${getSourceColor(notification.source || notification.type)}`}>
                      {getSourceLabel(notification.source || notification.type)}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.priorityTag} ${getPriorityColor(notification.priority)}`}>
                      {(() => {
                        const priority = (notification.priority || '').toLowerCase();
                        if (['high', 'عالية', 'high_priority'].includes(priority)) return 'عالية';
                        if (['medium', 'متوسط', 'medium_priority'].includes(priority)) return 'متوسط';
                        if (['low', 'منخفضة', 'low_priority'].includes(priority)) return 'منخفضة';
                        return notification.priority || 'متوسط';
                      })()}
                    </span>
                  </td>
                  <td className={styles.dateCell}>{formatDate(notification.created_at || notification.date || notification.created_at)}</td>
                  <td>
                    <div className={styles.menuContainer}>
                      <button
                        className={styles.menuButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId(openMenuId === notification.id ? null : notification.id);
                        }}
                      >
                        <span className={styles.menuIcon}>⋮</span>
                      </button>
                      {openMenuId === notification.id && (
                        <div className={styles.contextMenu}>
                          {(!notification.read && !notification.is_read && !notification.read_at) && (
                            <button
                              className={styles.menuItem}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsRead(notification.id);
                                setOpenMenuId(null);
                              }}
                            >
                              <span className={styles.menuItemText}>تحديد كمقروء</span>
                              <span className={styles.menuItemIcon}>✓</span>
                            </button>
                          )}
                          <button
                            className={styles.menuItem}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(notification.id);
                              setOpenMenuId(null);
                            }}
                          >
                            <span className={styles.menuItemText}>حذف</span>
                            <span className={`${styles.menuItemIcon} ${styles.deleteIcon}`}>🗑️</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className={styles.noData}>لا توجد إشعارات</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Quick Summary */}
      <div className={styles.summarySection}>
        <h4 className={styles.summaryTitle}>ملخص سريع</h4>
        <div className={styles.summaryGrid}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>إجمالي</span>
            <span className={styles.summaryValue}>{summary.total}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>التبرعات</span>
            <span className={styles.summaryValue}>{summary.donations}</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>غير مقروء</span>
            <span className={styles.summaryValue}>
              {summary.unread}
              {summary.unread > 0 && <span className={styles.unreadBadge}>●</span>}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

