import React, { useState } from 'react';
import styles from '../styles/DonationRequestModal.module.css';
import loadingGif from '../imgs/loading.gif';

export default function DonationRequestModal({ onClose }) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    supportType: 'orphan-sponsorship',
    requiredAmount: '',
    caseTitle: '',
    supportingDocuments: null,
    shortDescription: ''
  });

  const handleFileChange = (e) => {
    setFormData(prev => ({
      ...prev,
      supportingDocuments: e.target.files[0]
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // TODO: إرسال البيانات للـ API
      // مثال:
      // const formDataToSend = new FormData();
      // Object.keys(formData).forEach(key => {
      //   if (key === 'supportingDocuments' && formData[key]) {
      //     formDataToSend.append(key, formData[key]);
      //   } else {
      //     formDataToSend.append(key, formData[key]);
      //   }
      // });
      // await fetch('/api/donations/request', { method: 'POST', body: formDataToSend });
      
      // محاكاة طلب API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Form Data:', formData);
      alert('تم إرسال طلب التبرع بنجاح!');
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>طلب تبرع جديد</h2>
          <button 
            className={styles.closeButton} 
            onClick={onClose}
            aria-label="إغلاق"
          >
            ✕
          </button>
        </div>

        {isLoading ? (
          <div className={styles.loadingContainer}>
            <img 
              src={loadingGif} 
              alt="جاري التحميل..." 
              className={styles.loadingGif}
            />
            <p className={styles.loadingText}>جاري إرسال الطلب...</p>
          </div>
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
          {/* معلومات شخصية */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>الاسم الكامل</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="ادخل الاسم"
                className={styles.input}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>البريد الالكتروني</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="ادخل البريد الالكتروني"
                className={styles.input}
                required
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>رقم الهاتف</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="ادخل الرقم"
                className={styles.input}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>الموقع</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="المحافظة / المدينة"
                className={styles.input}
                required
              />
            </div>
          </div>

          {/* تفاصيل الحالة */}
          <div className={styles.sectionDivider}>
            <h3 className={styles.sectionTitle}>تفاصيل الحالة:</h3>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label className={styles.label}>نوع الدعم</label>
              <select
                name="supportType"
                value={formData.supportType}
                onChange={handleChange}
                className={styles.select}
                required
              >
                <option value="orphan-sponsorship">كفالة أيتام</option>
                <option value="medical">طبي</option>
                <option value="educational">تعليمي</option>
                <option value="financial">مالي</option>
                <option value="equipment">معدات</option>
                <option value="housing">سكن</option>
                <option value="other">أخرى</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>المبلغ المطلوب</label>
              <input
                type="number"
                name="requiredAmount"
                value={formData.requiredAmount}
                onChange={handleChange}
                placeholder="بالدولار أو الليرة"
                className={styles.input}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>عنوان الحالة</label>
            <input
              type="text"
              name="caseTitle"
              value={formData.caseTitle}
              onChange={handleChange}
              placeholder='مثلاً: "حاجة لعلاج طبي عاجل"'
              className={styles.input}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>المستندات الداعمة</label>
            <div className={styles.fileUploadWrapper}>
              <input
                type="file"
                name="supportingDocuments"
                onChange={handleFileChange}
                className={styles.fileInput}
                accept="image/*,.pdf,.doc,.docx"
                id="file-upload"
              />
              <label htmlFor="file-upload" className={styles.fileInputLabel}>
                <span className={styles.fileIcon}>📎</span>
                <span className={styles.fileText}>
                  {formData.supportingDocuments 
                    ? formData.supportingDocuments.name 
                    : 'رفع ملف / صورة مثل تقرير طبي أو عقد إيجار....'}
                </span>
              </label>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>وصف مختصر</label>
            <textarea
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              placeholder="الوصف"
              className={styles.textarea}
              rows="4"
              required
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" className={styles.cancelButton} onClick={onClose}>
              إلغاء
            </button>
            <button type="submit" className={styles.submitButton}>
              إرسال الطلب
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}

