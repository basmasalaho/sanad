import React, { useEffect, useState } from 'react';
import { getDonations } from '../../api/donations';
import styles from '../../styles/DashboardDonations.module.css';

export default function DashboardDonations() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      setLoading(true);
      const data = await getDonations();
      setDonations(data.data || data || []);
    } catch (error) {
      console.error('Error fetching donations:', error);
      
      // عرض رسالة خطأ واضحة
      if (error.message && error.message.includes('تسجيل الدخول')) {
        console.warn('Authentication required. Donations will be empty.');
      } else if (error.message && error.message.includes('الخادم')) {
        console.warn('Server error. Donations will be empty.');
      }
      
      // إرجاع مصفوفة فارغة بدلاً من إيقاف التطبيق
      setDonations([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredDonations = filter === 'all' 
    ? donations 
    : donations.filter(d => d.status === filter);

  if (loading) {
    return <div className={styles.loading}>جاري تحميل التبرعات...</div>;
  }

  return (
    <div className={styles.donations}>
      <div className={styles.header}>
        <h2 className={styles.title}>التبرعات</h2>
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
            قيد الانتظار
          </button>
          <button 
            className={`${styles.filterBtn} ${filter === 'confirmed' ? styles.active : ''}`}
            onClick={() => setFilter('confirmed')}
          >
            مؤكدة
          </button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>المتبرع</th>
              <th>المبلغ</th>
              <th>طريقة الدفع</th>
              <th>المشروع</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filteredDonations.length > 0 ? (
              filteredDonations.map((donation) => (
                <tr key={donation.id}>
                  <td>#{donation.id}</td>
                  <td>{donation.donor_name || donation.user?.name || 'غير محدد'}</td>
                  <td className={styles.amount}>{donation.amount} ريال</td>
                  <td>{donation.method || 'غير محدد'}</td>
                  <td>{donation.case_id || donation.project_name || 'عام'}</td>
                  <td>{new Date(donation.created_at).toLocaleDateString('ar-SA')}</td>
                  <td>
                    <span className={`${styles.status} ${styles[donation.status || 'pending']}`}>
                      {donation.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.viewBtn}>عرض</button>
                      {donation.status !== 'confirmed' && (
                        <button className={styles.confirmBtn}>تأكيد</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className={styles.noData}>لا توجد تبرعات</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

