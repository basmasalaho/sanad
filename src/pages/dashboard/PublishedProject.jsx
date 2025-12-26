import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../../styles/PublishedProject.module.css';

export default function PublishedProject() {
  const navigate = useNavigate();
  const location = useLocation();
  const [projectData, setProjectData] = useState(null);
  const [projectLink, setProjectLink] = useState('');

  useEffect(() => {
    if (location.state && location.state.projectData) {
      setProjectData(location.state.projectData);
      // إنشاء رابط المشروع (يمكن استبداله برابط حقيقي من API)
      setProjectLink(`${window.location.origin}/projects/${location.state.projectId || 'new'}`);
    }
  }, [location]);

  const handleCopyWhatsApp = () => {
    const message = `شاهد هذا المشروع الخيري: ${projectLink}`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleShareEmail = () => {
    const subject = `مشروع خيري: ${projectData?.title || ''}`;
    const body = `شاهد هذا المشروع الخيري: ${projectLink}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleDownloadCard = () => {
    // TODO: إنشاء وتحميل بطاقة الحملة
    alert('سيتم تحميل بطاقة الحملة قريباً');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: projectData?.title || 'مشروع خيري',
        text: projectData?.description || '',
        url: projectLink,
      });
    } else {
      // Fallback: نسخ الرابط
      navigator.clipboard.writeText(projectLink);
      alert('تم نسخ الرابط');
    }
  };

  const handleEditContent = () => {
    navigate('/dashboard/projects/create', {
      state: { projectData, editMode: true }
    });
  };

  const handlePause = () => {
    if (window.confirm('هل أنت متأكد من إيقاف المشروع مؤقتاً؟')) {
      // TODO: إيقاف المشروع عبر API
      alert('تم إيقاف المشروع مؤقتاً');
    }
  };

  if (!projectData) {
    return <div className={styles.loading}>جاري التحميل...</div>;
  }

  const progress = projectData.collected_amount && projectData.target_amount
    ? Math.min(100, Math.round((projectData.collected_amount / projectData.target_amount) * 100))
    : 0;

  return (
    <div className={styles.publishedProject}>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div className={styles.headerBanner}>
          <div className={styles.headerTitle}>
            <span className={styles.icon}>📧</span>
            <h1 className={styles.mainTitle}>المشاريع</h1>
          </div>
        </div>
        <p className={styles.breadcrumb}>
          لوحة تحكم &gt; المشاريع &gt; مشروع جديد &gt; تم النشر
        </p>
      </div>

      {/* Success Message */}
      <div className={styles.successBanner}>
        <span className={styles.checkIcon}>✓</span>
        <span className={styles.successText}>تم نشر مشروعك بنجاح</span>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Left Panel - Campaign Launch */}
        <div className={styles.leftPanel}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>
              <span className={styles.panelIcon}>✈️</span>
              انطلاق الحملة
            </h3>
            
            <div className={styles.actionButtons}>
              <button 
                className={styles.actionBtn}
                onClick={handleCopyWhatsApp}
              >
                <span className={styles.btnIcon}>🔗</span>
                <span className={styles.btnText}>نسخ الرابط وإرساله عبر واتساب</span>
              </button>

              <button 
                className={styles.actionBtn}
                onClick={handleShareEmail}
              >
                <span className={styles.btnIcon}>✈️</span>
                <span className={styles.btnText}>مشاركة على البريد للمشتركين</span>
              </button>

              <button 
                className={styles.actionBtn}
                onClick={handleDownloadCard}
              >
                <span className={styles.btnIcon}>🖼️</span>
                <span className={styles.btnText}>تحميل بطاقة حملة للمنصة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel - Project Page */}
        <div className={styles.rightPanel}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>صفحة المشروع</h3>

            {/* Cover Image Preview */}
            <div className={styles.coverImageSection}>
              <label>معاينة صورة الغلاف</label>
              <div className={styles.imagePreviewBox}>
                {projectData.coverPreview ? (
                  <img src={projectData.coverPreview} alt="Cover" className={styles.previewImage} />
                ) : projectData.cover_image ? (
                  <img src={URL.createObjectURL(projectData.cover_image)} alt="Cover" className={styles.previewImage} />
                ) : (
                  <div className={styles.noImage}>لا توجد صورة</div>
                )}
              </div>
            </div>

            {/* Project Status and Goal */}
            <div className={styles.projectInfo}>
              <div className={styles.statusRow}>
                <span className={styles.statusLabel}>الحالة :</span>
                <span className={styles.statusValue}>منشور ، قابل للتبرع</span>
              </div>
              <div className={styles.goalRow}>
                <span className={styles.goalLabel}>الهدف :</span>
                <span className={styles.goalValue}>${projectData.target_amount || 0}</span>
              </div>
              <div className={styles.progressBarContainer}>
                <div className={styles.progressBar}>
                  <div 
                    className={styles.progressFill}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={styles.quickActions}>
              <h4 className={styles.quickActionsTitle}>إجراءات سريعة</h4>
              <div className={styles.quickActionsButtons}>
                <button 
                  className={styles.quickActionBtn}
                  onClick={handleShare}
                >
                  <span className={styles.quickActionIcon}>🔗</span>
                  <span>مشاركة</span>
                </button>
                <button 
                  className={styles.quickActionBtn}
                  onClick={handleEditContent}
                >
                  <span className={styles.quickActionIcon}>✏️</span>
                  <span>تعديل المحتوى</span>
                </button>
                <button 
                  className={styles.quickActionBtn}
                  onClick={handlePause}
                >
                  <span className={styles.quickActionIcon}>⏸️</span>
                  <span>إيقاف مؤقت</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Post-Publishing Tracking */}
      <div className={styles.trackingSection}>
        <h3 className={styles.trackingTitle}>المتابعة بعد النشر</h3>
        
        <div className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>💡</div>
            <div className={styles.metricValue}>00</div>
            <div className={styles.metricLabel}>الزيارات</div>
            <div className={styles.metricNote}>راقب الأداء خلال أول 30 يوم</div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>👤</div>
            <div className={styles.metricValue}>00</div>
            <div className={styles.metricLabel}>عدد المتبرعين</div>
          </div>

          <div className={styles.metricCard}>
            <div className={styles.metricIcon}>$</div>
            <div className={styles.metricValue}>$0</div>
            <div className={styles.metricLabel}>إجمالي التبرعات</div>
          </div>
        </div>
      </div>

      {/* Footer Button */}
      <div className={styles.footerButton}>
        <button 
          className={styles.returnBtn}
          onClick={() => navigate('/dashboard/projects', { 
            state: { refresh: true } 
          })}
        >
          <span className={styles.returnIcon}>📋</span>
          العودة إلى المشاريع
        </button>
      </div>
    </div>
  );
}

