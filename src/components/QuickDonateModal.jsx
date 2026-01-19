import React, { useState } from 'react';
import styles from '../styles/DonationRequestModal.module.css';
import { createPendingDonation } from '../api/pendingDonations';
import { useSelector } from 'react-redux';

export default function QuickDonateModal({ onClose, projectId, caseId }) {
  const user = useSelector((state) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    amount: '',
    method: 'shamcash',
    note: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!user) {
      alert('يرجى تسجيل الدخول لإتمام التبرع');
      return;
    }
    
    // If method is shamcash, go to step 2 (confirmation)
    if (form.method === 'shamcash') {
      setStep(2);
    } else {
      // For other methods, proceed to submit (or implement their own flows if needed)
      submitDonation();
    }
  };

  const submitDonation = async () => {
    setLoading(true);
    try {
      const amt = parseFloat(form.amount || 0);
      if (!amt || amt <= 0) {
        alert('يرجى إدخال مبلغ صالح');
        setLoading(false);
        return;
      }
      if (!projectId && !caseId) {
        alert('يجب تحديد حالة أو مشروع للتبرع');
        setLoading(false);
        return;
      }
      const payload = {
        amount: amt,
        method: form.method,
        note: form.note,
        project_id: projectId || undefined,
        case_id: caseId || undefined,
        payer_name: (user && (user.name || user.email)) || 'متبرع',
        phone: (user && user.phone) || 'غير محدد',
      };
      const res = await createPendingDonation(payload);
      alert('تم تسجيل التبرع كمعلق وسيتم تأكيده من الأدمن');
      onClose?.(res);
    } catch (error) {
      console.error('Error making donation:', error);
      alert('فشل تنفيذ التبرع، يرجى المحاولة لاحقاً');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            {step === 1 ? 'تبرع سريع' : 'تأكيد الدفع'}
          </h2>
          <button className={styles.closeButton} onClick={onClose} aria-label="إغلاق">✕</button>
        </div>

        {step === 1 ? (
          <form className={styles.form} onSubmit={handleNext}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>المبلغ</label>
                <input
                  type="number"
                  name="amount"
                  className={styles.input}
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="مثال: 100"
                  min="1"
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>الطريقة</label>
                <select
                  name="method"
                  className={styles.select}
                  value={form.method}
                  onChange={handleChange}
                >
                  <option value="shamcash">شام كاش</option>
                  <option value="cash">نقدي</option>
                  <option value="card">بطاقة</option>
                  <option value="wallet">محفظة</option>
                  <option value="other">أخرى</option>
                </select>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>ملاحظة (اختياري)</label>
              <textarea
                name="note"
                className={styles.textarea}
                value={form.note}
                onChange={handleChange}
                rows="3"
              />
            </div>

            <div className={styles.formActions}>
              <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                إلغاء
              </button>
              <button type="submit" className={styles.submitButton} disabled={loading}>
                {form.method === 'shamcash' ? 'متابعة' : 'تبرع الآن'}
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.form}>
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <p style={{ marginBottom: '20px', fontSize: '1.1rem', color: '#444' }}>
                يرجى مسح الرمز أدناه أو استخدام تفاصيل الدفع لإتمام عملية التبرع بقيمة <strong>{form.amount}</strong>
              </p>
              
              <div style={{ 
                background: '#f8f9fa', 
                padding: '20px', 
                borderRadius: '12px', 
                display: 'inline-block',
                border: '1px solid #eee'
              }}>
                <img 
                  src="/shamcash_qr.png" 
                  alt="Sham Cash QR" 
                  style={{ maxWidth: '200px', width: '100%', height: 'auto' }} 
                />
                <p style={{ marginTop: '10px', fontWeight: 'bold', color: '#005f73' }}>Sham Cash</p>
              </div>

              <div style={{ marginTop: '20px', fontSize: '0.9rem', color: '#666' }}>
                بعد إتمام الدفع، يرجى الضغط على "تأكيد الدفع" أدناه لإرسال الطلب للمراجعة.
              </div>
            </div>

            <div className={styles.formActions}>
              <button 
                type="button" 
                className={styles.cancelButton} 
                onClick={() => setStep(1)} 
                disabled={loading}
              >
                رجوع
              </button>
              <button 
                type="button" 
                className={styles.submitButton} 
                onClick={submitDonation} 
                disabled={loading}
              >
                {loading ? 'جارٍ التأكيد...' : 'تأكيد الدفع'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
