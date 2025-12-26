import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styles from '../styles/Dashboard.module.css';

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { path: '/dashboard', label: 'لوحة التحكم', icon: '📊' },
    { path: '/dashboard/donations', label: 'التبرعات', icon: '💰' },
    { path: '/dashboard/projects', label: 'المشاريع', icon: '📁' },
    { path: '/dashboard/users', label: 'المستخدمين', icon: '👥' },
    { path: '/dashboard/cases', label: 'الحالات', icon: '📋' },
    { path: '/dashboard/settings', label: 'الإعدادات', icon: '⚙️' },
  ];

  const handleLogout = () => {
    // TODO: Implement logout logic
    navigate('/');
  };

  return (
    <div className={styles['dashboard-container']}>
      {/* Sidebar */}
      <aside className={`${styles['dashboard-sidebar']} ${!sidebarOpen ? styles.closed : ''}`}>
        <div className={styles['sidebar-header']}>
          <h2>سند</h2>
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
            <h1>لوحة التحكم</h1>
            <div className={styles['header-actions']}>
              <button className={styles['notification-btn']}>🔔</button>
              <div className={styles['user-profile']}>
                <span>👤</span>
                <span>المسؤول</span>
              </div>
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

