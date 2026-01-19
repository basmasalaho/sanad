import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../features/auth/authSlice';
import styles from '../styles/Dashboard.module.css';

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    if (!user || user.user_type !== 'admin') {
      navigate('/auth', { replace: true });
    }
  }, [user, navigate]);

  // Prevent rendering if not authorized
  if (!user || user.user_type !== 'admin') {
    return null;
  }

  const menuItems = [
    { path: '/dashboard', label: 'لوحة التحكم', icon: '📊' },
    { path: '/dashboard/donations', label: 'التبرعات', icon: '💰' },
    { path: '/dashboard/projects', label: 'المشاريع', icon: '📁' },
    { path: '/dashboard/users', label: 'المستخدمين', icon: '👥' },
    { path: '/dashboard/notifications', label: 'الإشعارات', icon: '🔔' },
    { path: '/dashboard/cases', label: 'الحالات', icon: '📋' },
    { path: '/dashboard/settings', label: 'الإعدادات', icon: '⚙️' },
  ];

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/');
  };

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'لوحة تحكم';
    if (path.startsWith('/dashboard/projects')) {
      if (path.match(/^\/dashboard\/projects\/\d+/)) return 'لوحة تحكم > المشاريع > عرض التفاصيل';
      return 'لوحة تحكم > المشاريع';
    }
    if (path.startsWith('/dashboard/donations')) return 'لوحة تحكم > التبرعات';
    if (path.startsWith('/dashboard/users')) return 'لوحة تحكم > المستخدمون';
    if (path.startsWith('/dashboard/notifications')) return 'لوحة تحكم > الإشعارات';
    if (path.startsWith('/dashboard/cases')) return 'لوحة تحكم > الحالات';
    if (path.startsWith('/dashboard/settings')) return 'لوحة تحكم > الإعدادات';
    return 'لوحة تحكم';
  };

  return (
    <div className={styles['dashboard-container']}>
      {/* Sidebar */}
      <aside className={`${styles['dashboard-sidebar']} ${!sidebarOpen ? styles.closed : ''}`}>
        <div className={styles['sidebar-header']}>
          <h2 className={styles['brand-title']}>سند | الإدارة</h2>
          <button 
            className={styles['sidebar-toggle']}
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className={styles['sidebar-nav']}>
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles['nav-item']} ${location.pathname === item.path ? styles.active : ''}`}
            >
              <span className={styles['nav-icon']}>{item.icon}</span>
              {sidebarOpen && <span className={styles['nav-label']}>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className={styles['sidebar-footer']}>
          <button className={styles['logout-btn']} onClick={handleLogout}>
            <span>🚪</span>
            {sidebarOpen && <span>تسجيل الخروج</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`${styles['dashboard-main']} ${!sidebarOpen ? styles.closed : ''}`}>
        <header className={styles['dashboard-header']}>
          <div className={styles['header-content']}>
            <div className={styles['header-title']}>
              <div className={styles['breadcrumb']}>{getBreadcrumb()}</div>
            </div>
            
          </div>
        </header>

        <div className={styles['dashboard-content']}>
          {children}
        </div>
      </main>
    </div>
  );
}

