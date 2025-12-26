import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProject } from '../../api/projects';
import styles from '../../styles/CreateProject.module.css';

export default function CreateProject() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    location: '',
    end_date: '',
    target_amount: '',
    description: '',
    suggested_amounts: [25, 50, 75, 100],
    payment_channels: [],
    thank_you_message: 'شكراً لدعمكم لهذا المشروع مساهمتكم تصنع فرقاً حقيقياً',
    allow_custom_amount: true,
    enable_repetition: false,
    repetition_type: '',
    logo: null,
    cover_image: null,
  });

  const [customAmount, setCustomAmount] = useState('');
  const [logoPreview, setLogoPreview] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  // حساب نسبة الإكمال
  const calculateProgress = () => {
    let completed = 0;
    const total = 8;

    if (formData.title) completed++;
    if (formData.category) completed++;
    if (formData.location) completed++;
    if (formData.end_date) completed++;
    if (formData.target_amount) completed++;
    if (formData.description) completed++;
    if (formData.logo || logoPreview) completed++;
    if (formData.cover_image || coverPreview) completed++;

    return Math.round((completed / total) * 100);
  };

  const progress = calculateProgress();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      if (type === 'logo') {
        setFormData(prev => ({ ...prev, logo: file }));
        setLogoPreview(URL.createObjectURL(file));
      } else {
        setFormData(prev => ({ ...prev, cover_image: file }));
        setCoverPreview(URL.createObjectURL(file));
      }
    }
  };

  const handleSuggestedAmount = (amount) => {
    setFormData(prev => ({
      ...prev,
      suggested_amounts: prev.suggested_amounts.includes(amount)
        ? prev.suggested_amounts.filter(a => a !== amount)
        : [...prev.suggested_amounts, amount]
    }));
  };

  const addCustomSuggestedAmount = () => {
    const amount = parseInt(customAmount);
    if (amount && !formData.suggested_amounts.includes(amount)) {
      setFormData(prev => ({
        ...prev,
        suggested_amounts: [...prev.suggested_amounts, amount].sort((a, b) => a - b)
      }));
      setCustomAmount('');
    }
  };

  const handlePaymentChannel = (channel) => {
    setFormData(prev => ({
      ...prev,
      payment_channels: prev.payment_channels.includes(channel)
        ? prev.payment_channels.filter(c => c !== channel)
        : [...prev.payment_channels, channel]
    }));
  };

  const handleSubmit = async (e, publish = false) => {
    e.preventDefault();
    
    if (publish) {
      // إذا كان النشر، الانتقال إلى صفحة المراجعة
      navigate('/dashboard/projects/review', {
        state: {
          projectData: {
            ...formData,
            coverPreview: coverPreview,
            logoPreview: logoPreview,
          }
        }
      });
      return;
    }

    // حفظ فقط
    setLoading(true);
    try {
      const submitData = {
        title: formData.title,
        category: formData.category,
        location: formData.location,
        end_date: formData.end_date,
        target_amount: parseFloat(formData.target_amount),
        description: formData.description,
        suggested_amounts: formData.suggested_amounts,
        payment_channels: formData.payment_channels,
        thank_you_message: formData.thank_you_message,
        allow_custom_amount: formData.allow_custom_amount,
        enable_repetition: formData.enable_repetition,
        repetition_type: formData.repetition_type,
        status: 'pending',
      };

      const formDataToSend = new FormData();
      
      Object.keys(submitData).forEach(key => {
        if (Array.isArray(submitData[key])) {
          formDataToSend.append(key, JSON.stringify(submitData[key]));
        } else if (typeof submitData[key] === 'boolean') {
          formDataToSend.append(key, submitData[key] ? '1' : '0');
        } else {
          formDataToSend.append(key, submitData[key]);
        }
      });

      if (formData.logo) {
        formDataToSend.append('logo', formData.logo);
      }
      if (formData.cover_image) {
        formDataToSend.append('cover_image', formData.cover_image);
      }

      const response = await createProject(formDataToSend);
      
      if (response) {
        alert('تم حفظ المشروع بنجاح');
        navigate('/dashboard/projects', { 
          state: { refresh: true } 
        });
      }
    } catch (error) {
      console.error('Error saving project:', error);
      alert('حدث خطأ أثناء حفظ المشروع. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.createProject}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerTitle}>
          <div className={styles.titleWithIcon}>
            <span className={styles.icon}>📧</span>
            <h1 className={styles.mainTitle}>المشاريع</h1>
          </div>
          <p className={styles.breadcrumb}>
            لوحة تحكم &gt; المشاريع &gt; مشروع جديد
          </p>
        </div>
      </div>

      <h2 className={styles.pageTitle}>إنشاء مشروع خيري جديد</h2>

      <form onSubmit={(e) => handleSubmit(e, false)} className={styles.form}>
        <div className={styles.twoColumns}>
          {/* Right Column - Project Details */}
          <div className={styles.rightColumn}>
            {/* Basic Information */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>المعلومات الأساسية</h3>
              
              <div className={styles.formGroup}>
                <label>اسم المشروع</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="أدخل اسم المشروع هنا"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>الفئة</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">اختر الفئة</option>
                  <option value="إغاثة عاجلة">إغاثة عاجلة</option>
                  <option value="مياه">مياه</option>
                  <option value="رعاية">رعاية</option>
                  <option value="تعليم">تعليم</option>
                  <option value="صحة">صحة</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>الموقع</label>
                <div className={styles.inputWithIcon}>
                  <span className={styles.inputIcon}>📍</span>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="سوريا - ادلب"
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>تاريخ الانتهاء</label>
                <div className={styles.inputWithIcon}>
                  <span className={styles.inputIcon}>📅</span>
                  <input
                    type="date"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>الميزانية المستهدفة</label>
                <div className={styles.inputWithIcon}>
                  <span className={styles.inputIcon}>$</span>
                  <input
                    type="number"
                    name="target_amount"
                    value={formData.target_amount}
                    onChange={handleInputChange}
                    placeholder="1000000"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>وصف مختصر</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="اكتب وصفاً موجزا يوضح اهداف المشروع والفئة المستهدفة."
                  rows="4"
                  required
                />
              </div>
            </div>

            {/* Donation Options */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>خيارات التبرع</h3>
              
              <div className={styles.formGroup}>
                <label>المبلغ المقترح</label>
                <div className={styles.suggestedAmounts}>
                  {[25, 50, 75, 100].map(amount => (
                    <button
                      key={amount}
                      type="button"
                      className={`${styles.amountChip} ${
                        formData.suggested_amounts.includes(amount) ? styles.active : ''
                      }`}
                      onClick={() => handleSuggestedAmount(amount)}
                    >
                      {amount}
                    </button>
                  ))}
                  <div className={styles.addAmount}>
                    <input
                      type="number"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="+"
                      min="1"
                      className={styles.customAmountInput}
                    />
                    <button
                      type="button"
                      onClick={addCustomSuggestedAmount}
                      className={styles.addAmountBtn}
                    >
                      +
                    </button>
                  </div>
                </div>
                {formData.suggested_amounts.length > 0 && (
                  <div className={styles.selectedAmounts}>
                    {formData.suggested_amounts.map(amount => (
                      <span key={amount} className={styles.selectedAmount}>
                        {amount}$
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.formGroup}>
                <label>قنوات الدفع</label>
                <div className={styles.checkboxGroup}>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.payment_channels.includes('شام كاش')}
                      onChange={() => handlePaymentChannel('شام كاش')}
                    />
                    <span>شام كاش</span>
                  </label>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.payment_channels.includes('بطاقة ائتمانية')}
                      onChange={() => handlePaymentChannel('بطاقة ائتمانية')}
                    />
                    <span>بطاقة ائتمانية</span>
                  </label>
                  <label className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.payment_channels.includes('حوالة بنكية')}
                      onChange={() => handlePaymentChannel('حوالة بنكية')}
                    />
                    <span>حوالة بنكية</span>
                  </label>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>رسالة شكر تلقائية</label>
                <textarea
                  name="thank_you_message"
                  value={formData.thank_you_message}
                  onChange={handleInputChange}
                  rows="3"
                />
              </div>
            </div>
          </div>

          {/* Left Column - Media and Progress */}
          <div className={styles.leftColumn}>
            {/* Media Section */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>الوسائط والصورة الرئيسية</h3>
              
              <div className={styles.imageUploads}>
                <div className={styles.imageUploadBox}>
                  <label htmlFor="logo-upload" className={styles.uploadLabel}>
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className={styles.previewImage} />
                    ) : (
                      <>
                        <span className={styles.uploadIcon}>🖼️</span>
                        <span className={styles.uploadText}>شعار / هوية</span>
                      </>
                    )}
                  </label>
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'logo')}
                    className={styles.fileInput}
                  />
                </div>

                <div className={styles.imageUploadBox}>
                  <label htmlFor="cover-upload" className={styles.uploadLabel}>
                    {coverPreview ? (
                      <img src={coverPreview} alt="Cover preview" className={styles.previewImage} />
                    ) : (
                      <>
                        <span className={styles.uploadIcon}>🖼️</span>
                        <span className={styles.uploadText}>صورة الغلاف</span>
                      </>
                    )}
                  </label>
                  <input
                    type="file"
                    id="cover-upload"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'cover')}
                    className={styles.fileInput}
                  />
                </div>
              </div>

              <button type="button" className={styles.uploadImagesBtn}>
                <span>📤</span>
                رفع صور
              </button>
            </div>

            {/* Progress Bar */}
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>
                نسبة اكتمال اعداد المشروع
              </h3>
              <div className={styles.progressBarContainer}>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className={styles.progressText}>{progress}%</span>
              </div>
              <p className={styles.progressDescription}>
                الحقول الأساسية ، الوسائط ، وخيارات التبرع
              </p>
            </div>

            {/* Donation Customization */}
            <div className={styles.section}>
              <div className={styles.formGroup}>
                <label className={styles.toggleLabel}>
                  <span>السماح بمبلغ مخصص</span>
                  <div className={styles.toggleSwitch}>
                    <input
                      type="checkbox"
                      checked={formData.allow_custom_amount}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          allow_custom_amount: e.target.checked
                        }))
                      }
                    />
                    <span className={styles.toggleSlider}></span>
                  </div>
                  {formData.allow_custom_amount && (
                    <span className={styles.enabledLabel}>مفعل</span>
                  )}
                </label>
              </div>

              <div className={styles.formGroup}>
                <label>تمكين المتبرع من التكرار</label>
                <div className={styles.radioGroup}>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="repetition_type"
                      value="weekly"
                      checked={formData.repetition_type === 'weekly'}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          repetition_type: e.target.value,
                          enable_repetition: true
                        }))
                      }
                    />
                    <span>اسبوعي</span>
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="repetition_type"
                      value="monthly"
                      checked={formData.repetition_type === 'monthly'}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          repetition_type: e.target.value,
                          enable_repetition: true
                        }))
                      }
                    />
                    <span>شهري</span>
                  </label>
                  <label className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="repetition_type"
                      value="annually"
                      checked={formData.repetition_type === 'annually'}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          repetition_type: e.target.value,
                          enable_repetition: true
                        }))
                      }
                    />
                    <span>سنوي</span>
                  </label>
                </div>
                <p className={styles.helpText}>
                  حدد المبلغ المقترح وقنوات الدفع
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className={styles.footerActions}>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            className={styles.saveBtn}
            disabled={loading}
          >
            <span>💾</span>
            حفظ ومتابعة
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            className={styles.publishBtn}
            disabled={loading}
          >
            <span>✈️</span>
            نشر المشروع
          </button>
        </div>
      </form>
    </div>
  );
}

