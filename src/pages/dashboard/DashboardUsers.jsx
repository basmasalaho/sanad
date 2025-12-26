import React, { useEffect, useState } from 'react';
import styles from '../../styles/DashboardUsers.module.css';
import { API_BASE } from '../../config/api';

export default function DashboardUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/users`, {
        credentials: import.meta.env.DEV ? 'same-origin' : 'include',
      });
      
      if (response.ok) {
        const data = await response.json();
        setUsers(data.data || data || []);
      } else if (response.status === 404) {
        // إذا كان الـ endpoint غير موجود، نعيد مصفوفة فارغة
        console.warn('Users endpoint not found (404). Returning empty array.');
        setUsers([]);
      } else if (response.status === 401) {
        console.warn('Authentication required. Users will be empty.');
        setUsers([]);
      } else {
        console.warn(`Error fetching users: ${response.status}`);
        setUsers([]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // إرجاع مصفوفة فارغة بدلاً من إيقاف التطبيق
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <div className={styles.loading}>جاري تحميل المستخدمين...</div>;
  }

  return (
    <div className={styles.users}>
      <div className={styles.header}>
        <h2 className={styles.title}>المستخدمين</h2>
        <div className={styles.headerActions}>
          <input
            type="text"
            placeholder="بحث عن مستخدم..."
            className={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className={styles.addBtn}>+ إضافة مستخدم</button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>الاسم</th>
              <th>البريد الإلكتروني</th>
              <th>الدور</th>
              <th>تاريخ التسجيل</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>#{user.id}</td>
                  <td>
                    <div className={styles.userInfo}>
                      <span className={styles.avatar}>
                        {user.name?.charAt(0) || '👤'}
                      </span>
                      <span>{user.name || 'غير محدد'}</span>
                    </div>
                  </td>
                  <td>{user.email || 'غير محدد'}</td>
                  <td>
                    <span className={`${styles.role} ${styles[user.role || 'user']}`}>
                      {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                    </span>
                  </td>
                  <td>{user.created_at ? new Date(user.created_at).toLocaleDateString('ar-SA') : '-'}</td>
                  <td>
                    <span className={`${styles.status} ${styles[user.status || 'active']}`}>
                      {user.status === 'active' ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.editBtn}>تعديل</button>
                      <button className={styles.deleteBtn}>حذف</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className={styles.noData}>
                  {searchTerm ? 'لا توجد نتائج' : 'لا يوجد مستخدمين'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

