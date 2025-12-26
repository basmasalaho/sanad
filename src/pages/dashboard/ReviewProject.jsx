import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { createProject } from '../../api/projects';
import styles from '../../styles/ReviewProject.module.css';

export default function ReviewProject() {
  const navigate = useNavigate();
  const location = useLocation();
  const [projectData, setProjectData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // الحصول على بيانات المشروع من location.state
    if (location.state && location.state.projectData) {
      setProjectData(location.state.projectData);
    } else {
      // إذا لم تكن هناك بيانات، العودة إلى صفحة الإنشاء
      navigate('/dashboard/projects/create');
    }
  }, [location, navigate]);

  const handlePublish = async () => {
    if (!projectData) {
      alert('لا توجد بيانات مشروع');
      return;
    }

    if (loading) return; // منع الضغط المتكرر

    setLoading(true);
    try {
      // إعداد البيانات للإرسال
      const submitData = {
        title: projectData.title,
        category: projectData.category,
        location: projectData.location,
        end_date: projectData.end_date,
        target_amount: parseFloat(projectData.target_amount) || 0,
        description: projectData.description,
        suggested_amounts: projectData.suggested_amounts || [],
        payment_channels: projectData.payment_channels || [],
        thank_you_message: projectData.thank_you_message || '',
        allow_custom_amount: projectData.allow_custom_amount || false,
        enable_repetition: projectData.enable_repetition || false,
        repetition_type: projectData.repetition_type || '',
        status: 'active', // نشر المشروع
      };

      const formDataToSend = new FormData();
      
      // إضافة البيانات النصية
      Object.keys(submitData).forEach(key => {
        const value = submitData[key];
        if (value === null || value === undefined) return;
        
        if (Array.isArray(value)) {
          formDataToSend.append(key, JSON.stringify(value));
        } else if (typeof value === 'boolean') {
          formDataToSend.append(key, value ? '1' : '0');
        } else {
          formDataToSend.append(key, String(value));
        }
      });

      // إضافة الملفات
      if (projectData.logo) {
        formDataToSend.append('logo', projectData.logo);
      }
      if (projectData.cover_image) {
        formDataToSend.append('cover_image', projectData.cover_image);
      }

      console.log('Publishing project with data:', {
        title: submitData.title,
        category: submitData.category,
        hasLogo: !!projectData.logo,
        hasCover: !!projectData.cover_image
      });

      const response = await createProject(formDataToSend);
      
      console.log('Project created response:', response);
      
      // الانتقال إلى صفحة "تم النشر"
      navigate('/dashboard/projects/published', {
        state: {
          projectData: {
            ...projectData,
            coverPreview: projectData.coverPreview || (projectData.cover_image ? URL.createObjectURL(projectData.cover_image) : null),
          },
          projectId: response?.data?.id || response?.id || response?.project?.id || 'new',
          shouldRefresh: true // flag لإعادة تحميل المشاريع
        }
      });
    } catch (error) {
      console.error('Error publishing project:', error);
      
      // حتى لو كان هناك خطأ، نعرض رسالة وننتقل للصفحة
      // (لأن المشروع قد يكون تم إنشاؤه بالفعل)
      const errorMessage = error.response?.data?.message || error.message || 'حدث خطأ أثناء نشر المشروع';
      
      // إذا كان الخطأ 401، نعرض رسالة مختلفة
      if (error.response?.status === 401) {
        alert('يرجى تسجيل الدخول أولاً. سيتم الانتقال إلى صفحة المشروع المنشور.');
      } else {
        alert(`تحذير: ${errorMessage}. سيتم الانتقال إلى صفحة المشروع المنشور.`);
      }
      
      // الانتقال إلى صفحة "تم النشر" حتى مع وجود خطأ
      navigate('/dashboard/projects/published', {
        state: {
          projectData: {
            ...projectData,
            coverPreview: projectData.coverPreview || (projectData.cover_image ? URL.createObjectURL(projectData.cover_image) : null),
          },
          projectId: 'new',
          error: true
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (section) => {
    // العودة إلى صفحة الإنشاء مع البيانات
    navigate('/dashboard/projects/create', {
      state: { projectData, editSection: section }
    });
  };

  if (!projectData) {
    return <div className={styles.loading}>جاري التحميل...</div>;
  }

  // حساب نسبة الإكمال
  const calculateCompletion = () => {
    let completed = 0;
    const total = 3;

    if (projectData.cover_image || projectData.coverPreview) completed++;
    if (projectData.suggested_amounts && projectData.suggested_amounts.length > 0) completed++;
    if (projectData.thank_you_message && projectData.thank_you_message.length > 20) completed++;

    return Math.round((completed / total) * 100);
  };

  const completion = calculateCompletion();
  const hasCoverImage = projectData.cover_image || projectData.coverPreview;
  const hasSuggestedAmounts = projectData.suggested_amounts && projectData.suggested_amounts.length > 0;
  const hasGoodThankYouMessage = projectData.thank_you_message && projectData.thank_you_message.length > 20;

  return (
    <div className={styles.reviewProject}>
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

      <h2 className={styles.pageTitle}>مراجعة تفصيلية قبل النشر</h2>

      <div className={styles.twoColumns}>
        {/* Right Column - Overview */}
        <div className={styles.rightColumn}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>نظرة عامة</h3>

            {/* Cover Image Preview */}
            <div className={styles.coverImagePreview}>
              <label>معاينة صورة الغلاف</label>
              <div className={styles.imagePreviewBox}>
                {projectData.coverPreview ? (
                  <img src={projectData.coverPreview} alt="Cover preview" className={styles.previewImage} />
                ) : projectData.cover_image ? (
                  <img src={URL.createObjectURL(projectData.cover_image)} alt="Cover preview" className={styles.previewImage} />
                ) : (
                  <div className={styles.noImage}>لا توجد صورة</div>
                )}
              </div>
            </div>

            {/* Project Details */}
            <div className={styles.formGroup}>
              <label>اسم المشروع</label>
              <input type="text" value={projectData.title || ''} readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>الفئة</label>
              <input type="text" value={projectData.category || ''} readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>الدولة</label>
              <input type="text" value={projectData.location || ''} readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>الميزانية المستهدفة</label>
              <input type="text" value={`${projectData.target_amount || 0}$`} readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>تاريخ الانتهاء</label>
              <input type="text" value={projectData.end_date || ''} readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>الخصوصية</label>
              <input type="text" value="عام" readOnly />
            </div>

            <div className={styles.formGroup}>
              <label>الوصف</label>
              <textarea value={projectData.description || ''} readOnly rows="4" />
            </div>

            {/* Donation Options */}
            <div className={styles.donationSection}>
              <div className={styles.formGroup}>
                <label>المبالغ المقترحة</label>
                <div className={styles.suggestedAmountsDisplay}>
                  {projectData.suggested_amounts && projectData.suggested_amounts.length > 0 ? (
                    projectData.suggested_amounts.map((amount, index) => (
                      <span key={index} className={styles.amountChip}>
                        {amount}
                        {index < projectData.suggested_amounts.length - 1 ? ' | ' : ''}
                      </span>
                    ))
                  ) : (
                    <span className={styles.noAmounts}>لم يتم تحديد مبالغ</span>
                  )}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>السماح بمبلغ مخصص</label>
                <div className={styles.toggleDisplay}>
                  <span className={projectData.allow_custom_amount ? styles.enabled : styles.disabled}>
                    {projectData.allow_custom_amount ? 'مفعل' : 'غير مفعل'}
                  </span>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>قنوات الدفع</label>
                <div className={styles.paymentChannelsDisplay}>
                  {projectData.payment_channels && projectData.payment_channels.length > 0 ? (
                    projectData.payment_channels.map((channel, index) => (
                      <span key={index} className={styles.channelChip}>
                        {channel}
                      </span>
                    ))
                  ) : (
                    <span className={styles.noChannels}>لم يتم تحديد قنوات دفع</span>
                  )}
                </div>
              </div>

              {projectData.enable_repetition && (
                <div className={styles.formGroup}>
                  <label>تمكين المتبرع من التكرار</label>
                  <div className={styles.repetitionDisplay}>
                    <span className={styles.repetitionType}>
                      {projectData.repetition_type === 'weekly' && 'اسبوعي'}
                      {projectData.repetition_type === 'monthly' && 'شهري'}
                      {projectData.repetition_type === 'annually' && 'سنوي'}
                    </span>
                  </div>
                </div>
              )}

              <div className={styles.formGroup}>
                <label>رسالة شكر تلقائية</label>
                <textarea value={projectData.thank_you_message || ''} readOnly rows="3" />
              </div>
            </div>
          </div>
        </div>

        {/* Left Column - Publishing Readiness */}
        <div className={styles.leftColumn}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>جاهزية النشر</h3>

            {/* Completion Progress */}
            <div className={styles.completionSection}>
              <label>اكتمال البيانات</label>
              <div className={styles.progressBarContainer}>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${completion}%` }}
                  ></div>
                </div>
                <span className={styles.progressText}>{completion}%</span>
              </div>
              <p className={styles.progressDescription}>
                تم ملء الحلول الأساسية والوسائط وخيارات الدفع
              </p>
            </div>

            {/* Review Points */}
            <div className={styles.reviewPoints}>
              <h4 className={styles.reviewPointsTitle}>نقاط المراجعة</h4>

              {/* Cover Image */}
              <div className={styles.reviewItem}>
                <div className={styles.reviewItemContent}>
                  <span className={styles.reviewIcon}>
                    {hasCoverImage ? '✓' : '⚠'}
                  </span>
                  <span className={styles.reviewText}>
                    {hasCoverImage ? 'صورة الغلاف مرفوعة' : 'صورة الغلاف غير مرفوعة'}
                  </span>
                </div>
                {hasCoverImage && (
                  <button
                    className={styles.viewBtn}
                    onClick={() => {
                      // عرض الصورة في modal
                      const img = projectData.coverPreview || URL.createObjectURL(projectData.cover_image);
                      window.open(img, '_blank');
                    }}
                  >
                    عرض
                  </button>
                )}
              </div>

              {/* Suggested Amounts */}
              <div className={styles.reviewItem}>
                <div className={styles.reviewItemContent}>
                  <span className={styles.reviewIcon}>
                    {hasSuggestedAmounts ? '✓' : '⚠'}
                  </span>
                  <span className={styles.reviewText}>
                    {hasSuggestedAmounts ? 'مبالغ التبرع محددة' : 'مبالغ التبرع غير محددة'}
                  </span>
                </div>
                {hasSuggestedAmounts && (
                  <button className={styles.viewBtn} onClick={() => handleEdit('amounts')}>
                    عرض
                  </button>
                )}
              </div>

              {/* Thank You Message */}
              <div className={styles.reviewItem}>
                <div className={styles.reviewItemContent}>
                  <span className={`${styles.reviewIcon} ${hasGoodThankYouMessage ? styles.checkIcon : styles.warningIcon}`}>
                    {hasGoodThankYouMessage ? '✓' : '⚠'}
                  </span>
                  <span className={styles.reviewText}>
                    {hasGoodThankYouMessage
                      ? 'رسالة الشكر جيدة'
                      : 'رسالة الشكر قابلة للتحسين'}
                  </span>
                </div>
                <button className={styles.editBtn} onClick={() => handleEdit('thank_you')}>
                  {hasGoodThankYouMessage ? 'عرض' : 'تعديل'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Confirm Publish Button */}
      <div className={styles.footerActions}>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handlePublish();
          }}
          className={styles.confirmPublishBtn}
          disabled={loading}
        >
          <span>✈️</span>
          {loading ? 'جاري النشر...' : 'تأكيد النشر'}
        </button>
      </div>
    </div>
  );
}

