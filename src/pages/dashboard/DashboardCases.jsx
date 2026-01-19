import React, { useEffect, useState } from 'react';
import styles from '../../styles/DashboardCases.module.css';
import { getCases, createCase, updateCaseStatus } from '../../api/cases';
import { getAdminPendingDonations, approvePendingDonation, rejectPendingDonation } from '../../api/pendingDonations';
import { API_BASE } from '../../config/api';

export default function DashboardCases() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [_pendingList, setPendingList] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [showViewCase, setShowViewCase] = useState(false);
  const [form, setForm] = useState({
    organization_id: '',
    title: '',
    description: '',
    category_id: '',
    goal_amount: '',
  });

  useEffect(() => {
    fetchCases();
    fetchPendings();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const data = await getCases();
      setCases(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching cases:', error);
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendings = async () => {
    try {
      const data = await getAdminPendingDonations();
      const list = Array.isArray(data) ? data : [];
      const onlyCases = list.filter(p => (p.case_id || p.case) && String(p.status || '').toLowerCase() === 'pending');
      setPendingList(onlyCases);
    } catch {
      setPendingList([]);
    }
  };

  const _handleApprove = async (item) => {
    const amt = window.prompt('أدخل المبلغ المؤكد', String(item.amount || ''));
    if (!amt) return;
    try {
      await approvePendingDonation(item.id, parseFloat(amt));
      alert('تم التأكيد بنجاح');
      fetchPendings();
      fetchCases();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل التأكيد');
    }
  };

  const _handleReject = async (item) => {
    if (!window.confirm('تأكيد رفض الطلب؟')) return;
    try {
      await rejectPendingDonation(item.id);
      alert('تم الرفض');
      fetchPendings();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل الرفض');
    }
  };

  const openCaseView = (caseItem) => {
    setSelectedCase(caseItem);
    setShowViewCase(true);
  };

  const closeCaseView = () => {
    setShowViewCase(false);
    setSelectedCase(null);
  };

  const approveCase = async (caseItem) => {
    if (!window.confirm('تأكيد اعتماد الحالة؟ ستظهر ضمن المشاريع المعتمدة.')) return;
    try {
      await updateCaseStatus(caseItem.id, 'approved');
      alert('تم اعتماد الحالة');
      closeCaseView();
      fetchCases();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل اعتماد الحالة');
    }
  };

  const rejectCase = async (caseItem) => {
    if (!window.confirm('تأكيد رفض الحالة؟')) return;
    try {
      await updateCaseStatus(caseItem.id, 'rejected');
      alert('تم رفض الحالة');
      closeCaseView();
      fetchCases();
    } catch (e) {
      alert(e.response?.data?.message || 'فشل رفض الحالة');
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const payload = {
        organization_id: parseInt(form.organization_id, 10),
        title: form.title,
        description: form.description,
        category_id: parseInt(form.category_id, 10),
        goal_amount: parseFloat(form.goal_amount || 0),
      };
      const result = await createCase(payload);
      const newCase = result.case || result.data || result;
      if (newCase) {
        setCases((prev) => [newCase, ...prev]);
        setShowCreate(false);
        setForm({
          organization_id: '',
          title: '',
          description: '',
          category_id: '',
          goal_amount: '',
        });
      }
    } catch (error) {
      console.error('Error creating case:', error);
      alert('فشل إنشاء الحالة. يرجى التحقق من المعرفات والمعلومات.');
    } finally {
      setSubmitting(false);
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
          <button className={styles.addBtn} onClick={() => setShowCreate(true)}>+ إضافة حالة جديدة</button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>اسم الحالة</th>
              <th>المنظمة</th>
              <th>المبلغ المطلوب</th>
              <th>المبلغ المجمع</th>
              <th>الفئة</th>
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
                  <td>{caseItem.organization?.name || 'غير محدد'}</td>
                  <td>{Number(caseItem.goal_amount || caseItem.required_amount || 0)} دولار</td>
                  <td className={styles.collectedAmount}>
                    {Number(caseItem.collected_amount || 0)} دولار
                  </td>
                  <td>{caseItem.category?.name || 'عام'}</td>
                  <td>
                    <span className={`${styles.status} ${styles[caseItem.status || 'pending']}`}>
                      {caseItem.status === 'approved' ? 'معتمدة' : 'قيد المراجعة'}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.viewBtn} onClick={() => openCaseView(caseItem)}>عرض</button>
                      {caseItem.status === 'pending' && (
                        <>
                          <button className={styles.editBtn} onClick={() => approveCase(caseItem)}>اعتماد</button>
                          <button className={styles.rejectBtn} onClick={() => rejectCase(caseItem)}>رفض</button>
                        </>
                      )}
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

      
      {showViewCase && selectedCase && (
        <div className={styles.modalOverlay} onClick={closeCaseView}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>تفاصيل الحالة</h3>
            <div className={styles.caseDetails}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>العنوان:</span>
                <span className={styles.detailValue}>{selectedCase.title}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>الوصف:</span>
                <span className={styles.detailValue}>{selectedCase.description}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>الفئة:</span>
                <span className={styles.detailValue}>{selectedCase.category?.name || 'عام'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>المبلغ المطلوب:</span>
                <span className={styles.detailValue}>{Number(selectedCase.goal_amount || 0)} دولار</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>المبلغ المجمع:</span>
                <span className={styles.detailValue}>{Number(selectedCase.collected_amount || 0)} دولار</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>الموقع:</span>
                <span className={styles.detailValue}>{selectedCase.location || '-'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>صاحب الطلب:</span>
                <span className={styles.detailValue}>{selectedCase.user_name || '-'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>رقم الهاتف:</span>
                <span className={styles.detailValue}>{selectedCase.user_phone || '-'}</span>
              </div>
              {selectedCase.image_path && (
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>المستند:</span>
                  <a
                    className={styles.link}
                    href={`${API_BASE.replace(/\/api$/, '')}/storage/${selectedCase.image_path}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    فتح الملف
                  </a>
                </div>
              )}

              <div className={styles.subTitle}>طلبات تبرع مرتبطة</div>
              <div className={styles.pendingBox}>
                {(_pendingList.filter(p => (p.case_id || p.case?.id) === selectedCase.id).length > 0) ? (
                  <table className={styles.subTable}>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>المرسل</th>
                        <th>المبلغ</th>
                        <th>الهاتف</th>
                        <th>ملاحظات</th>
                        <th>إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {_pendingList
                        .filter(p => (p.case_id || p.case?.id) === selectedCase.id)
                        .map((p) => (
                          <tr key={p.id}>
                            <td>#{p.id}</td>
                            <td>{p.user?.name || p.payer_name || 'مجهول'}</td>
                            <td>{Number(p.amount || 0)} دولار</td>
                            <td>{p.phone || '-'}</td>
                            <td>{p.note || '-'}</td>
                            <td>
                              <button className={styles.confirmBtn} onClick={() => _handleApprove(p)}>تأكيد</button>
                              <button className={styles.rejectBtn} onClick={() => _handleReject(p)}>رفض</button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                ) : (
                  <div className={styles.noData}>لا توجد طلبات تبرع معلّقة لهذه الحالة</div>
                )}
              </div>
            </div>
            <div className={styles.modalActions}>
              {selectedCase.status === 'pending' && (
                <>
                  <button className={styles.saveBtn} onClick={() => approveCase(selectedCase)}>اعتماد الحالة</button>
                  <button className={styles.rejectBtn} onClick={() => rejectCase(selectedCase)}>رفض الحالة</button>
                </>
              )}
              <button className={styles.cancelBtn} onClick={closeCaseView}>إغلاق</button>
            </div>
          </div>
        </div>
      )}
      {showCreate && (
        <div className={styles.modalOverlay} onClick={() => setShowCreate(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle}>إضافة حالة جديدة</h3>
            <form onSubmit={handleCreateSubmit}>
              <div className={styles.formGroup}>
                <label>معرف المنظمة</label>
                <input
                  name="organization_id"
                  type="number"
                  className={styles.input}
                  value={form.organization_id}
                  onChange={handleFormChange}
                  placeholder="1"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>عنوان الحالة</label>
                <input
                  name="title"
                  className={styles.input}
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="عنوان موجز"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>الوصف</label>
                <textarea
                  name="description"
                  className={styles.textarea}
                  value={form.description}
                  onChange={handleFormChange}
                  rows={4}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>معرف الفئة</label>
                <input
                  name="category_id"
                  type="number"
                  className={styles.input}
                  value={form.category_id}
                  onChange={handleFormChange}
                  placeholder="1"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>المبلغ المطلوب</label>
                <input
                  name="goal_amount"
                  type="number"
                  className={styles.input}
                  value={form.goal_amount}
                  onChange={handleFormChange}
                  placeholder="1000"
                  min="1"
                  required
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setShowCreate(false)}
                  disabled={submitting}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={styles.saveBtn}
                  disabled={submitting}
                >
                  {submitting ? 'جارٍ الإضافة...' : 'إضافة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

