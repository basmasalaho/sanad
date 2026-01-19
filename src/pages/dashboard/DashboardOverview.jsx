import React, { useEffect, useMemo, useState } from 'react';
import styles from '../../styles/DashboardOverview.module.css';
import api from '../../api/axios';

export default function DashboardOverview() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({
    donations: { total_donations: 0, total_amount: 0, last_month_amount: 0 },
    projects: { total: 0, active: 0, completed: 0 },
    users: { total: 0 },
    cases: { total: 0 },
    recent: { latest_donations: [] },
    series: { donations_daily: [], users_daily: [] },
  });
  const [projects, setProjects] = useState([]);
  const [filters, setFilters] = useState({ status: 'all', type: 'all', q: '' });
  const [pagination, setPagination] = useState({ page: 1, perPage: 10 });

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const statsRes = await api.get('/admin/statistics');
        const data = statsRes.data || {};
        const donationsDaily = Array.isArray(data.series?.donations_daily) ? data.series.donations_daily : [];
        const usersDaily = Array.isArray(data.series?.users_daily) ? data.series.users_daily : [];
        setOverview({
          donations: data.donations || { total_donations: 0, total_amount: 0, last_month_amount: 0 },
          projects: data.projects || { total: 0, active: 0, completed: 0 },
          users: data.users || { total: 0 },
          cases: data.cases || { total: 0 },
          recent: data.recent || { latest_donations: [] },
          series: {
            donations_daily: donationsDaily,
            users_daily: usersDaily
          }
        });
      } catch {
        console.error('Failed to load statistics');
        const last30Days = Array.from({ length: 30 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (29 - i));
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd}`;
        });
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd}`;
        });
        setOverview({
          donations: { total_donations: 0, total_amount: 0, last_month_amount: 0 },
          projects: { total: 0, active: 0, completed: 0 },
          users: { total: 0 },
          cases: { total: 0 },
          recent: { latest_donations: [] },
          series: {
            donations_daily: last30Days.map(day => ({ day, total: 0, count: 0 })),
            users_daily: last7Days.map(day => ({ day, count: 0 })),
          },
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadProjects = async () => {
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.type !== 'all') params.type = filters.type;
      try {
        const res = await api.get('/projects', { params });
        const list = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
        const q = filters.q.trim().toLowerCase();
        const filtered = q ? list.filter(p => String(p.title || '').toLowerCase().includes(q)) : list;
        setProjects(filtered);
        setPagination(p => ({ ...p, page: 1 }));
      } catch {
        setProjects([]);
      }
    };
    loadProjects();
  }, [filters]);

  const paginatedProjects = useMemo(() => {
    const start = (pagination.page - 1) * pagination.perPage;
    return projects.slice(start, start + pagination.perPage);
  }, [projects, pagination]);

  const donationsDaily = (overview.series?.donations_daily || []).map(d => ({
    day: d.day,
    total: Number(d.total || 0),
    count: Number(d.count || 0),
  }));
  const usersDaily = (overview.series?.users_daily || []).map(d => ({
    day: d.day,
    count: Number(d.count || 0),
  }));

  const maxUsersCount = Math.max(1, ...usersDaily.map(d => d.count));
  const maxDonationTotal = Math.max(1, ...donationsDaily.map(d => d.total));

  const lineChartPoints = (key, width = 520, height = 240) => {
    const data = donationsDaily;
    const len = data.length || 1;
    return data.map((d, idx) => {
      const x = (idx / (len - 1 || 1)) * (width - 20) + 10;
      const yVal = key === 'total' ? d.total : d.count;
      const maxVal = key === 'total' ? maxDonationTotal : Math.max(1, ...donationsDaily.map(x => x.count));
      const y = height - (yVal / maxVal) * (height - 20) - 10;
      return `${x},${y}`;
    }).join(' ');
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل البيانات...</div>;
  }

  return (
    <div className={styles.overview}>
      <div className={styles.pageHeader}>
        <div className={styles.headerTitle}>
          <div className={styles.breadcrumb}>نظرة عامة</div>
          <div className={styles.subtitle}>لوحة تحكم لإدارة بيانات التبرعات والمشاريع</div>
        </div>
      </div>
      <div className={styles.hero}>
        <h1 className={styles.heroTitle}>مرحباً بك في <span className={styles.brand}>سند</span></h1>
        <p className={styles.heroSubtitle}>لوحة تحكم للنظام لإدارة بيانات التبرعات والمشاريع.</p>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#ecfdf5', color: '#065f46' }}>💰</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{Number(overview.donations?.total_amount || 0).toLocaleString()}$</div>
            <div className={styles.statLabel}>إجمال المبالغ المجمعّة</div>
            <div className={styles.statNote}>آخر 30 يوم: {Number(overview.donations?.last_month_amount || 0).toLocaleString()}$</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#eff6ff', color: '#1d4ed8' }}>🧾</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{Number(overview.donations?.total_donations || 0).toLocaleString()}</div>
            <div className={styles.statLabel}>عدد التبرعات</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fef3c7', color: '#92400e' }}>👥</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{Number(overview.users?.total || 0).toLocaleString()}</div>
            <div className={styles.statLabel}>المستخدمين</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon} style={{ background: '#fde2e2', color: '#c81e1e' }}>📦</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{Number(overview.cases?.total || 0).toLocaleString()}</div>
            <div className={styles.statLabel}>إجمال الحالات</div>
          </div>
        </div>
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>إحصائيات الزوار</div>
          </div>
          <div className={styles.bars}>
            {usersDaily.map((d, idx) => {
              const h = Math.round((d.count / maxUsersCount) * 160);
              return (
                <div key={idx} className={styles.bar}>
                  <div className={styles.barFill} style={{ height: `${h}px` }}></div>
                  <div className={styles.barLabel}>{new Date(d.day).getDate()}</div>
                </div>
              );
            })}
          </div>
        </div>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardTitle}>حركة التبرعات (آخر 30 يوم)</div>
          </div>
          <svg className={styles.lineChart} viewBox="0 0 520 240" preserveAspectRatio="none">
            <polyline points={lineChartPoints('total')} fill="none" stroke="#2563eb" strokeWidth="2" />
            <polyline points={lineChartPoints('count')} fill="none" stroke="#dc2626" strokeWidth="2" />
          </svg>
          <div className={styles.chartLegend}>
            <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#2563eb' }}></span>المبالغ</span>
            <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#dc2626' }}></span>عدد التبرعات</span>
          </div>
        </div>
      </div>

      <div className={styles.tableSection}>
        <div className={styles.tableHeader}>
          <div className={styles.tableTitle}>جميع المشاريع</div>
          <div className={styles.filtersRow}>
            <select className={styles.select} value={filters.status} onChange={(e) => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="all">الحالة : الكل</option>
              <option value="active">نشط</option>
              <option value="pending">بالانتظار</option>
              <option value="completed">مكتمل</option>
              <option value="stopped">متوقف</option>
            </select>
            <select className={styles.select} value={filters.type} onChange={(e) => setFilters(f => ({ ...f, type: e.target.value }))}>
              <option value="all">نوع الإنشاء : الكل</option>
              <option value="admin">إداري</option>
              <option value="organization">جمعية</option>
            </select>
            <select className={styles.select} value={pagination.perPage} onChange={(e) => {
              setPagination(p => ({ ...p, perPage: Number(e.target.value), page: 1 }));
            }}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <input className={styles.search} placeholder="ابحث عن مشروع" value={filters.q} onChange={(e) => setFilters(f => ({ ...f, q: e.target.value }))} />
          </div>
        </div>
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>#</th>
                <th>المشروع</th>
                <th>الفئة</th>
                <th>المبلغ الإجمالي</th>
                <th>الحالة</th>
                <th>التقدم</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProjects.map((project, idx) => {
                const goal = Number(project.goal_amount || 0);
                const raised = Number(project.raised_amount || project.collected_amount || 0);
                const progress = goal > 0 ? Math.min(Math.round((raised / goal) * 100), 100) : 0;
                const globalIdx = (pagination.page - 1) * pagination.perPage + idx + 1;
                return (
                  <tr key={project.id || idx}>
                    <td>#{String(globalIdx).padStart(2, '0')}</td>
                    <td className={styles.projectName}>{project.title || 'غير محدد'}</td>
                    <td>{project.category || project.category_name || 'عام'}</td>
                    <td>{raised.toLocaleString()}$</td>
                    <td><span className={`${styles.statusBadge} ${styles[String(project.status || 'pending')]}`}>{project.status || 'pending'}</span></td>
                    <td>
                      <div className={styles.progressBox}>
                        <div className={styles.progressBg}>
                          <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
                        </div>
                        <span className={styles.progressText}>{progress}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!paginatedProjects.length && (
                <tr><td colSpan="6" className={styles.noData}>لا توجد بيانات</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className={styles.pagination}>
          {Array.from({ length: Math.ceil(projects.length / pagination.perPage) || 1 }).map((_, i) => (
            <button key={i} className={`${styles.pageBtn} ${pagination.page === (i + 1) ? styles.active : ''}`} onClick={() => setPagination(p => ({ ...p, page: i + 1 }))}>{i + 1}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

