import React, { useState } from 'react';
import styles from '../../styles/DashboardSettings.module.css';

export default function DashboardSettings() {
  const [settings, setSettings] = useState({
    siteName: 'سند',
    siteDescription: 'منصة التبرعات الخيرية',
    email: 'admin@sanad.com',
    phone: '+966500000000',
    address: 'المملكة العربية السعودية',
    maintenanceMode: false,
  });

  const [activeTab, setActiveTab] = useState('general');

  const handleChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save settings API call
    console.log('Saving settings:', settings);
    alert('تم حفظ الإعدادات بنجاح');
  };

  const tabs = [
    { id: 'general', label: 'عام', icon: '⚙️' },
    { id: 'notifications', label: 'الإشعارات', icon: '🔔' },
    { id: 'security', label: 'الأمان', icon: '🔒' },
    { id: 'appearance', label: 'المظهر', icon: '🎨' },
  ];

  return (
    <div className={styles.settings}>
      <h2 className={styles.title}>الإعدادات</h2>

      <div className={styles.container}>
        <div className={styles.sidebar}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.content}>
          {activeTab === 'general' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>الإعدادات العامة</h3>
              
              <div className={styles.formGroup}>
                <label>اسم الموقع</label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => handleChange('siteName', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>وصف الموقع</label>
                <textarea
                  value={settings.siteDescription}
                  onChange={(e) => handleChange('siteDescription', e.target.value)}
                  className={styles.textarea}
                  rows="3"
                />
              </div>

              <div className={styles.formGroup}>
                <label>البريد الإلكتروني</label>
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>رقم الهاتف</label>
                <input
                  type="tel"
                  value={settings.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label>العنوان</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                    className={styles.checkbox}
                  />
                  <span>وضع الصيانة</span>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>إعدادات الإشعارات</h3>
              <p className={styles.placeholder}>قريباً...</p>
            </div>
          )}

          {activeTab === 'security' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>إعدادات الأمان</h3>
              <p className={styles.placeholder}>قريباً...</p>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className={styles.section}>
              <h3 className={styles.sectionTitle}>إعدادات المظهر</h3>
              <p className={styles.placeholder}>قريباً...</p>
            </div>
          )}

          <div className={styles.actions}>
            <button className={styles.saveBtn} onClick={handleSave}>
              حفظ التغييرات
            </button>
            <button className={styles.cancelBtn}>
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

