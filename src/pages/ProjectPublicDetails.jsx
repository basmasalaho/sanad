import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { getProjectById } from '../api/projects';
import Navbar from '../components/Navbar';
import { createPendingDonation } from '../api/pendingDonations';
import styles from '../styles/ProjectDetails.module.css';

export default function ProjectPublicDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [project, setProject] = useState(null);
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
        const data = await getProjectById(id);
        setProject(data);
      } catch {
        setProject(null);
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

  const resolveImage = (p) => {
    if (!p) return null;
    if (p.image_path) {
      const path = p.image_path.startsWith('projects') ? `/storage/${p.image_path}` : p.image_path;
      return `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;
    }
    return p.image || null;
  };

  if (loading) {
    return <div className={styles.projectDetails}>جارٍ تحميل المشروع...</div>;
  }

  if (!project) {
    return <div className={styles.projectDetails}>المشروع غير موجود</div>;
  }

  const targetAmount = Number(project.goal_amount || 0);
  const currentAmount = Number(project.raised_amount || project.collected_amount || 0);
  const progressPercent = targetAmount > 0 ? Math.min((currentAmount / targetAmount) * 100, 100) : 0;
  const chosenAmount = donateForm.amountPreset > 0 ? donateForm.amountPreset : Number(donateForm.customAmount || 0);
  const canSubmit = chosenAmount > 0 && !submitting;

  const presets = [25, 50, 100, 250];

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
        project_id: project.id,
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
          <h1 className={styles.pageTitle}>مشروع سند: {project.title}</h1>
          <button className={styles.addProjectBtn} onClick={() => navigate('/projects')}>رجوع</button>
        </div>

        <div className={styles.mainContent}>
          <div className={styles.leftPanel}>
            <h3 className={styles.panelTitle}>معلومات سريعة</h3>
            <div className={styles.detailsForm}>
              <div className={styles.formGroup}>
                <label>أضيف منذ</label>
                <div className={styles.input}>
                  {project.created_at ? new Date(project.created_at).toLocaleDateString('ar-SA') : '-'}
                </div>
              </div>
              <div className={styles.formGroup}>
                <label>رقم المشروع</label>
                <div className={styles.input}>#{project.id}</div>
              </div>
            </div>

            <div className={styles.actionButtons}>
              <button className={styles.actionsBtn}>حفظ للمشاهدة لاحقاً</button>
              <button className={styles.actionsBtn}>مشاركة المشروع</button>
            </div>

            <div style={{ marginTop: '1.5rem' }}>
              <div className={styles.panelTitle} style={{ fontSize: '1.25rem' }}>أحدث الداعمين</div>
              <div className={styles.tableContainer}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>المبلغ</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td>—</td><td>—</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className={styles.chartNote}>
              100% من تبرعاتك تذهب مباشرة للمستفيدين ضمن خطة صرف إدارية من فرق متخصصين
            </div>
          </div>

          <div className={styles.rightPanel}>
            {resolveImage(project) ? (
              <img src={resolveImage(project)} alt={project.title} style={{ width: '100%', borderRadius: 12, marginBottom: '1rem' }} />
            ) : (
              <div className={styles["placeholder-image"]}>لا توجد صورة</div>
            )}
            <div style={{ marginBottom: '1rem', color: '#6b7280' }}>{project.description}</div>

            <div className={styles.progressSection}>
              <div className={styles.progressLabel}>تقدم التبرعات</div>
              <div className={styles.progressBarLarge}>
                <div className={styles.progressFillLarge} style={{ width: `${progressPercent}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span>المجموع: ${currentAmount}</span>
                <span>الهدف: ${targetAmount}</span>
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
