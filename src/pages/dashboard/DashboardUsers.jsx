import React, { useEffect, useState } from 'react';
import styles from '../../styles/DashboardUsers.module.css';
import api from '../../api/axios';

export default function DashboardUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [orgs, setOrgs] = useState([]);
  const [orgsLoading, setOrgsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchPendingOrganizations();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/statistics');
      const data = response.data;
      const userStats = data.users || {};

      const aggregatedUsers = [
        {
          id: 1,
          name: 'مدراء النظام',
          email: '-',
          role: 'admin',
          created_at: null,
          status: 'active',
          count: userStats.admins || 0,
        },
        {
          id: 2,
          name: 'الجمعيات',
          email: '-',
          role: 'organization',
          created_at: null,
          status: 'active',
          count: userStats.organizations || 0,
        },
        {
          id: 3,
          name: 'المتبرعون',
          email: '-',
          role: 'user',
          created_at: null,
          status: 'active',
          count: userStats.donors || 0,
        },
      ];

      setUsers(aggregatedUsers);
    } catch (error) {
      console.error('Error fetching users statistics:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingOrganizations = async () => {
    try {
      setOrgsLoading(true);
      const res = await api.get('/organizations?status=pending&per_page=100');
      const data = res.data?.data || res.data || [];
      setOrgs(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error('Error fetching organizations:', e);
      setOrgs([]);
    } finally {
      setOrgsLoading(false);
    }
  };

  const approveOrganization = async (id) => {
    try {
      await api.post(`/organizations/${id}/approve`);
      alert('تم قبول الجمعية وتم اعتماد حساب المنظمة');
      setOrgs(prev => prev.filter(o => o.id !== id));
    } catch (e) {
      alert(e.response?.data?.message || 'فشل اعتماد الجمعية');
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
              <th>العدد</th>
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
                  <td>{typeof user.count === 'number' ? user.count : '-'}</td>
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

      <div className={styles.header} style={{ marginTop: '2rem' }}>
        <h2 className={styles.title}>طلبات اعتماد الجمعيات (قيد الانتظار)</h2>
      </div>

      <div className={styles.tableContainer}>
        {orgsLoading ? (
          <div className={styles.loading}>جاري تحميل الجمعيات...</div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>الاسم</th>
                <th>البريد</th>
                <th>الهاتف</th>
                <th>الموقع</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {orgs.length ? orgs.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td>
                  <td>{o.name}</td>
                  <td>{o.email || '—'}</td>
                  <td>{o.phone || '—'}</td>
                  <td>{o.website || '—'}</td>
                  <td><span className={`${styles.role} ${styles['pending']}`}>قيد المراجعة</span></td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.editBtn} onClick={() => approveOrganization(o.id)}>قبول</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className={styles.noData}>لا توجد طلبات حالياً</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

