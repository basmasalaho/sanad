import React, { useEffect, useState } from 'react';
import { getDonations } from '../../api/donations';
import { getAdminPendingDonations, approvePendingDonation, rejectPendingDonation } from '../../api/pendingDonations';
import styles from '../../styles/DashboardDonations.module.css';

export default function DashboardDonations() {
  const [donations, setDonations] = useState([]);
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('donations'); // donations | pending

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [donationsData, pendingData] = await Promise.all([
        getDonations().catch(() => ({ data: [] })),
        getAdminPendingDonations().catch(() => []),
      ]);
      setDonations(donationsData.data || donationsData || []);
      setPendingList(Array.isArray(pendingData) ? pendingData : []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // عرض رسالة خطأ واضحة
      if (error.message && error.message.includes('تسجيل الدخول')) {
        console.warn('Authentication required. Data will be empty.');
      } else if (error.message && error.message.includes('الخادم')) {
        console.warn('Server error. Data will be empty.');
      }
      
      // إرجاع مصفوفة فارغة بدلاً من إيقاف التطبيق
      setDonations([]);
      setPendingList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (item) => {
    const amt = window.prompt('أدخل المبلغ المؤكد', String(item.amount || ''));
    if (!amt) return;
    try {
      await approvePendingDonation(item.id, parseFloat(amt));
      alert('تم التأكيد بنجاح');
      fetchAll();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل التأكيد');
    }
  };

  const handleReject = async (item) => {
    if (!window.confirm('تأكيد رفض الطلب؟')) return;
    try {
      await rejectPendingDonation(item.id);
      alert('تم الرفض');
      fetchAll();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل الرفض');
    }
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل البيانات...</div>;
  }

  const approvedPendings = pendingList.filter((p) => String(p.status || '').toLowerCase() === 'approved');
  const approvedAsDonations = approvedPendings.map((p) => ({
    id: `P${p.id}`,
    user: p.user,
    donor_name: p.user?.name,
    amount: p.amount,
    method: 'shamcash',
    project_name: p.project?.title,
    case_id: p.case_id,
    created_at: p.updated_at || p.created_at,
    status: p.status,
  }));
  const combinedDonations = [...donations, ...approvedAsDonations];

  return (
    <div className={styles.donations}>
      <div className={styles.header}>
        <h2 className={styles.title}>لوحة التبرعات</h2>
        <div className={styles.filters}>
          <button 
            className={`${styles.filterBtn} ${view === 'donations' ? styles.active : ''}`}
            onClick={() => setView('donations')}
          >
            التبرعات المسجلة
          </button>
          <button 
            className={`${styles.filterBtn} ${view === 'pending' ? styles.active : ''}`}
            onClick={() => setView('pending')}
          >
            طلبات معلّقة (إدمن)
          </button>
        </div>
      </div>

      {view === 'donations' ? (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>المتبرع</th>
                <th>المبلغ</th>
                <th>طريقة الدفع</th>
                <th>المشروع/الحالة</th>
                <th>التاريخ</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {combinedDonations.length > 0 ? (
                combinedDonations.map((donation) => (
                  <tr key={donation.id}>
                    <td>#{donation.id}</td>
                    <td>{donation.donor_name || donation.user?.name || 'غير محدد'}</td>
                    <td className={styles.amount}>{donation.amount} دولار</td>
                    <td>{donation.method || 'غير محدد'}</td>
                    <td>{donation.case_id || donation.project_name || 'عام'}</td>
                    <td>{new Date(donation.created_at).toLocaleDateString('ar-SA')}</td>
                    <td>
                      <span className={`${styles.status} ${styles[donation.status || 'pending']}`}>
                        {donation.status || 'pending'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.noData}>لا توجد تبرعات</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>المستخدم</th>
                <th>المبلغ</th>
                <th>الحالة</th>
                <th>ملاحظة</th>
                <th>تاريخ الإنشاء</th>
                <th>إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {pendingList.length > 0 ? (
                pendingList.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td>{item.user?.name || item.user_id}</td>
                    <td className={styles.amount}>{item.amount} دولار</td>
                    <td><span className={`${styles.status} ${styles[item.status || 'pending']}`}>{item.status || 'pending'}</span></td>
                    <td>{item.note || '-'}</td>
                    <td>{new Date(item.created_at).toLocaleDateString('ar-SA')}</td>
                    <td>
                      <div className={styles.actions}>
                        <button className={styles.confirmBtn} onClick={() => handleApprove(item)}>تأكيد</button>
                        <button className={styles.viewBtn} onClick={() => handleReject(item)}>رفض</button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.noData}>لا توجد طلبات معلّقة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
