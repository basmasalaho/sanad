import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getCaseById } from '../api/cases';
import Navbar from '../components/Navbar';
import { createPendingDonation } from '../api/pendingDonations';
import styles from '../styles/ProjectDetails.module.css';

function resolveImage(caseItem) {
  const path = caseItem?.image_path;
  if (!path) return null;
  const prefixed = path.startsWith('cases_documents') ? `/storage/${path}` : path;
  const base = window.location.origin;
  return `${base}${prefixed.startsWith('/') ? '' : '/'}${prefixed}`;
}

export default function CasePublicDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [caseItem, setCaseItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDonate, setShowDonate] = useState(false);
  const [donateForm, setDonateForm] = useState({
    amountPreset: 0,
    customAmount: '',
    method: 'shamcash',
    payer_name: '',
    email: '',
    phone: '',
    note: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCaseById(id);
        setCaseItem(data);
      } catch {
        setCaseItem(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);
  useEffect(() => {
    if (location.state && location.state.donate) {
      setShowDonate(true);
    }
  }, [location.state]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className={styles.projectDetails}>جاري تحميل الحالة...</div>
      </>
    );
  }

  if (!caseItem) {
    return (
      <>
        <Navbar />
        <div className={styles.projectDetails}>الحالة غير موجودة</div>
      </>
    );
  }

  const imgSrc = resolveImage(caseItem);
  const goal = Number(caseItem.goal_amount || 0);
  const collected = Number(caseItem.collected_amount || 0);
  const progress = goal > 0 ? Math.min((collected / goal) * 100, 100) : 0;
  const presets = [25, 50, 100, 250];
  const chosenAmount = donateForm.amountPreset > 0 ? donateForm.amountPreset : Number(donateForm.customAmount || 0);
  const canSubmit = chosenAmount > 0 && !submitting;

  const handleSubmitDonate = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('يرجى تسجيل الدخول لإرسال طلب التبرع');
      navigate('/auth');
      return;
    }
    if (chosenAmount <= 0) {
      alert('يرجى إدخال مبلغ صالح');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        amount: chosenAmount,
        method: donateForm.method,
        note: donateForm.note,
        case_id: caseItem.id,
        payer_name: donateForm.payer_name || 'متبرع',
        phone: donateForm.phone || 'غير محدد'
      };
      await createPendingDonation(payload);
      alert('تم تسجيل التبرع كمعلق وسيتم تأكيده من الأدمن');
      setShowDonate(false);
    } catch (e) {
      alert(e.response?.data?.message || 'فشل تنفيذ التبرع');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className={styles.projectDetails}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>تفاصيل الحالة: {caseItem.title}</h1>
          <button className={styles.addProjectBtn} onClick={() => navigate('/projects')}>رجوع</button>
        </div>

        <div className={styles.mainContent}>
          <div className={styles.leftPanel}>
            <h3 className={styles.panelTitle}>معلومات سريعة</h3>
            <div className={styles.detailsForm}>
              <div className={styles.formGroup}>
                <label>أضيف منذ</label>
                <div className={styles.input}>
                  {caseItem.created_at ? new Date(caseItem.created_at).toLocaleDateString('ar-SA') : '-'}
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>رقم الحالة</label>
                <div className={styles.input}>#{caseItem.id}</div>
              </div>
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.actionsBtn}>حفظ للمشاهدة لاحقاً</button>
              <button className={styles.actionsBtn}>مشاركة الحالة</button>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <div className={styles.panelTitle} style={{ fontSize: '1.25rem' }}>البيانات</div>
              <div className={styles.detailsForm}>
                <div className={styles.formGroup}>
                  <label>الفئة</label>
                  <div className={styles.input}>{caseItem.category?.name || 'عام'}</div>
                </div>
                <div className={styles.formGroup}>
                  <label>المنظمة</label>
                  <div className={styles.input}>{caseItem.organization?.name || '—'}</div>
                </div>
                <div className={styles.formGroup}>
                  <label>الموقع</label>
                  <div className={styles.input}>{caseItem.location || '—'}</div>
                </div>
                <div className={styles.formGroup}>
                  <label>مقدم الطلب</label>
                  <div className={styles.input}>{caseItem.user_name || '—'}</div>
                </div>
                <div className={styles.formGroup}>
                  <label>الهاتف</label>
                  <div className={styles.input}>{caseItem.user_phone || '—'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rightPanel}>
            {imgSrc ? (
              <img src={imgSrc} alt={caseItem.title} style={{ width: '100%', borderRadius: 12, marginBottom: '1rem' }} />
            ) : (
              <div className={styles["placeholder-image"]}>لا توجد صورة</div>
            )}
            <div style={{ marginBottom: '1rem', color: '#6b7280' }}>{caseItem.description}</div>

            <div className={styles.progressSection}>
              <div className={styles.progressLabel}>تقدم التبرعات</div>
              <div className={styles.progressBarLarge}>
                <div className={styles.progressFillLarge} style={{ width: `${progress}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span>المجموع: ${collected}</span>
                <span>الهدف: ${goal}</span>
              </div>
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.editBtn} onClick={() => setShowDonate(true)}>تبرع الآن</button>
            </div>

            {showDonate && (
              <div style={{ marginTop: '2rem' }}>
                <div className={styles.panelTitle}>إتمام التبرع</div>
                
                <div className={styles.detailsForm}>
                  <div className={styles.formGroup}>
                    <label>المبلغ</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                      {presets.map(v => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setDonateForm(f => ({ ...f, amountPreset: v, customAmount: '' }))}
                          style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 8,
                            border: '1px solid #e5e7eb',
                            background: donateForm.amountPreset === v ? '#e8f7eb' : '#fff',
                            cursor: 'pointer'
                          }}
                        >
                          {v}$
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label>مبلغ مخصص</label>
                    <input
                      type="number"
                      className={styles.input}
                      placeholder="أدخل مبلغاً"
                      value={donateForm.customAmount}
                      onChange={(e) => setDonateForm(f => ({ ...f, customAmount: e.target.value, amountPreset: 0 }))}
                      min="1"
                    />
                  </div>
                </div>

                <div className={styles.detailsForm}>
                  <div className={styles.formGroup}>
                    <label>الاسم الكامل</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={donateForm.payer_name}
                      onChange={(e) => setDonateForm(f => ({ ...f, payer_name: e.target.value }))}
                      placeholder="أدخل الاسم"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>البريد الإلكتروني</label>
                    <input
                      type="email"
                      className={styles.input}
                      value={donateForm.email}
                      onChange={(e) => setDonateForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="example@email.com"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>رقم الجوال</label>
                    <input
                      type="text"
                      className={styles.input}
                      value={donateForm.phone}
                      onChange={(e) => setDonateForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="+963 xxx xxx xxx"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>ملاحظة (اختياري)</label>
                    <textarea
                      rows="3"
                      className={styles.input}
                      value={donateForm.note}
                      onChange={(e) => setDonateForm(f => ({ ...f, note: e.target.value }))}
                      placeholder="اكتب رسالة للدعم"
                    />
                  </div>
                </div>

                <div className={styles.detailsForm}>
                  <div className={styles.formGroup}>
                    <label>طريقة الدفع</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <button
                        type="button"
                        onClick={() => setDonateForm(f => ({ ...f, method: 'bank' }))}
                        className={styles.actionsBtn}
                        style={{ background: donateForm.method === 'bank' ? '#eef2ff' : '#f3f4f6' }}
                      >
                        تحويل بنكي
                      </button>
                      <button
                        type="button"
                        onClick={() => setDonateForm(f => ({ ...f, method: 'shamcash' }))}
                        className={styles.actionsBtn}
                        style={{ background: donateForm.method === 'shamcash' ? '#eef2ff' : '#f3f4f6' }}
                      >
                        شام كاش
                      </button>
                    </div>
                  </div>

                  {donateForm.method === 'shamcash' && (
                    <div style={{ 
                      background: '#f8f9fa', 
                      padding: '20px', 
                      borderRadius: '12px',
                      border: '1px solid #eee',
                      display: 'inline-block'
                    }}>
                      <img 
                        src="/shamcash_qr.png" 
                        alt="Sham Cash QR" 
                        style={{ maxWidth: '220px', width: '100%', height: 'auto' }} 
                      />
                      <p style={{ marginTop: '10px', fontWeight: 'bold', color: '#005f73' }}>Sham Cash</p>
                    </div>
                  )}
                </div>

                <div className={styles.actionButtons}>
                  <button className={styles.actionsBtn} onClick={() => setShowDonate(false)}>رجوع</button>
                  <button className={styles.editBtn} disabled={!canSubmit} onClick={handleSubmitDonate}>
                    {submitting ? 'جارٍ الإرسال...' : 'ادفع بأمان'}
                  </button>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
