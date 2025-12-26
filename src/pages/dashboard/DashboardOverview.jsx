import React, { useEffect, useState } from 'react';
import styles from '../../styles/DashboardOverview.module.css';
import { API_BASE } from '../../config/api';

export default function DashboardOverview() {
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalProjects: 0,
    totalUsers: 0,
    totalCases: 0,
    recentDonations: [],
    loading: true,
  });

  useEffect(() => {
    // Fetch dashboard statistics
    const fetchStats = async () => {
      try {
        // TODO: Replace with actual API endpoints
        const credentialsMode = import.meta.env.DEV ? 'same-origin' : 'include';
        const [donationsRes, projectsRes, usersRes] = await Promise.all([
          fetch(`${API_BASE}/donations`, { credentials: credentialsMode })
            .catch(() => null)
            .then(res => {
              if (!res || !res.ok) return null;
              return res.json().catch(() => ({ data: [] }));
            }),
          fetch(`${API_BASE}/projects`, { credentials: credentialsMode })
            .catch(() => null)
            .then(res => {
              if (!res || !res.ok) return null;
              return res.json().catch(() => ({ data: [] }));
            }),
          fetch(`${API_BASE}/users`, { credentials: credentialsMode })
            .catch(() => null)
            .then(res => {
              if (!res || !res.ok) return null;
              return res.json().catch(() => ({ data: [] }));
            }),
        ]);

        const donations = donationsRes || { data: [] };
        const projects = projectsRes || { data: [] };
        const users = usersRes || { data: [] };

        setStats({
          totalDonations: donations.data?.length || 0,
          totalProjects: projects.data?.length || 0,
          totalUsers: users.data?.length || 0,
          totalCases: 0, // TODO: Add cases API
          recentDonations: donations.data?.slice(0, 5) || [],
          loading: false,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStats(prev => ({ ...prev, loading: false }));
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { label: 'إجمالي التبرعات', value: stats.totalDonations, icon: '💰', color: '#3b82f6' },
    { label: 'المشاريع', value: stats.totalProjects, icon: '📁', color: '#10b981' },
    { label: 'المستخدمين', value: stats.totalUsers, icon: '👥', color: '#f59e0b' },
    { label: 'الحالات', value: stats.totalCases, icon: '📋', color: '#ef4444' },
  ];

  if (stats.loading) {
    return <div className={styles.loading}>جاري التحميل...</div>;
  }

  return (
    <div className={styles.overview}>
      <h2 className={styles.title}>نظرة عامة</h2>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        {statCards.map((card, index) => (
          <div key={index} className={styles.statCard}>
            <div className={styles.statIcon} style={{ backgroundColor: `${card.color}20` }}>
              <span style={{ color: card.color }}>{card.icon}</span>
            </div>
            <div className={styles.statContent}>
              <h3 className={styles.statValue}>{card.value}</h3>
              <p className={styles.statLabel}>{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Donations */}
      <div className={styles.recentSection}>
        <h3 className={styles.sectionTitle}>آخر التبرعات</h3>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>المتبرع</th>
                <th>المبلغ</th>
                <th>المشروع</th>
                <th>التاريخ</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentDonations.length > 0 ? (
                stats.recentDonations.map((donation, index) => (
                  <tr key={index}>
                    <td>{donation.donor_name || 'غير محدد'}</td>
                    <td>{donation.amount || 0} ريال</td>
                    <td>{donation.project_name || 'عام'}</td>
                    <td>{new Date(donation.created_at).toLocaleDateString('ar-SA')}</td>
                    <td>
                      <span className={`${styles.status} ${styles[donation.status || 'pending']}`}>
                        {donation.status === 'confirmed' ? 'مؤكد' : 'قيد الانتظار'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className={styles.noData}>لا توجد تبرعات حديثة</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

