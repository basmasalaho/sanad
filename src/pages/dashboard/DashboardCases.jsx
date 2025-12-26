import React, { useEffect, useState } from 'react';
import styles from '../../styles/DashboardCases.module.css';
import { API_BASE } from '../../config/api';

export default function DashboardCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual cases API endpoint
      const response = await fetch(`${API_BASE}/cases`, {
        credentials: import.meta.env.DEV ? 'same-origin' : 'include',
      });
      if (response.ok) {
        const data = await response.json();
        setCases(data.data || data || []);
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredCases = filter === 'all' 
    ? cases 
    : cases.filter(c => c.status === filter);

  if (loading) {
    return <div className={styles.loading}>جاري تحميل الحالات...</div>;
  }

  return (
    <div className={styles.cases}>
      <div className={styles.header}>
        <h2 className={styles.title}>الحالات</h2>
        <div className={styles.headerActions}>
          <div className={styles.filters}>
            <button 
              className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
              onClick={() => setFilter('all')}
            >
              الكل
            </button>
            <button 
              className={`${styles.filterBtn} ${filter === 'pending' ? styles.active : ''}`}
              onClick={() => setFilter('pending')}
            >
              قيد المراجعة
            </button>
            <button 
              className={`${styles.filterBtn} ${filter === 'approved' ? styles.active : ''}`}
              onClick={() => setFilter('approved')}
            >
              معتمدة
            </button>
          </div>
          <button className={styles.addBtn}>+ إضافة حالة جديدة</button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>اسم الحالة</th>
              <th>المستفيد</th>
              <th>المبلغ المطلوب</th>
              <th>المبلغ المجمع</th>
              <th>المشروع</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.length > 0 ? (
              filteredCases.map((caseItem) => (
                <tr key={caseItem.id}>
                  <td>#{caseItem.id}</td>
                  <td className={styles.caseName}>{caseItem.title || caseItem.name || 'غير محدد'}</td>
                  <td>{caseItem.beneficiary_name || 'غير محدد'}</td>
                  <td>{caseItem.required_amount || 0} ريال</td>
                  <td className={styles.collectedAmount}>
                    {caseItem.collected_amount || 0} ريال
                  </td>
                  <td>{caseItem.project_name || 'عام'}</td>
                  <td>
                    <span className={`${styles.status} ${styles[caseItem.status || 'pending']}`}>
                      {caseItem.status === 'approved' ? 'معتمدة' : 'قيد المراجعة'}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.viewBtn}>عرض</button>
                      <button className={styles.editBtn}>تعديل</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className={styles.noData}>لا توجد حالات</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

