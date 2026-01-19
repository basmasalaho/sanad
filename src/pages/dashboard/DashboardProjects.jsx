import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getProjects, deleteProject } from '../../api/projects';
import api from '../../api/axios';
import styles from '../../styles/DashboardProjects.module.css';

export default function DashboardProjects() {
  const navigate = useNavigate();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [items, setItems] = useState([]); // unified rows: projects + approved cases
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('highest');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // إعادة تحميل المشاريع عند العودة من صفحة أخرى
  useEffect(() => {
    fetchProjects();
  }, []);

  // إعادة تحميل المشاريع عند تغيير الـ location (مثل العودة من صفحة النشر)
  useEffect(() => {
    if (location.state?.refresh) {
      fetchProjects();
      // إزالة flag الـ refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  // إغلاق القائمة المنسدلة عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectedProject && !event.target.closest(`.${styles.menuDropdown}`)) {
        setSelectedProject(null);
      }
    };

    if (selectedProject) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getProjects();
      
      // معالجة البيانات من API - قد تكون في response.data.data أو response.data أو response
      let projectsData = [];
      
      if (response) {
        if (response.data) {
          if (Array.isArray(response.data)) {
            projectsData = response.data;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            projectsData = response.data.data;
          } else if (response.data.projects && Array.isArray(response.data.projects)) {
            projectsData = response.data.projects;
          }
        } else if (Array.isArray(response)) {
          projectsData = response;
        }
      }
      
      console.log('Fetched projects:', projectsData.length);
      setProjects(projectsData);

      // Fetch approved cases and merge for the table
      let casesData = [];
      try {
        const caseRes = await api.get('/cases?status=approved&per_page=50');
        if (Array.isArray(caseRes.data?.data)) {
          casesData = caseRes.data.data;
        } else if (Array.isArray(caseRes.data)) {
          casesData = caseRes.data;
        }
      } catch {
        casesData = [];
      }

      const normalizedProjects = projectsData.map(p => ({
        __type: 'project',
        id: p.id,
        title: p.title,
        description: p.description,
        image_path: p.image_path,
        raised_amount: Number(p.raised_amount || 0),
        collected_amount: Number(p.collected_amount || 0),
        goal_amount: Number(p.goal_amount || 0),
        status: p.status || 'pending',
        manager_name: p.manager_name,
        category: p.category || p.category_name,
        created_at: p.created_at || p.createdAt,
        raw: p,
      }));
      const normalizedCases = casesData.map(c => ({
        __type: 'case',
        id: c.id,
        title: c.title,
        description: c.description,
        image_path: c.image_path,
        collected_amount: Number(c.collected_amount || 0),
        goal_amount: Number(c.goal_amount || 0),
        status: c.status || 'approved',
        manager_name: c.organization?.name,
        category: c.category?.name,
        created_at: c.created_at,
        raw: c,
      }));
      setItems([...normalizedProjects, ...normalizedCases]);
    } catch (error) {
      console.error('Error fetching projects:', error);
      
      // عرض رسالة خطأ واضحة للمستخدم
      if (error.message && error.message.includes('تسجيل الدخول')) {
        console.warn('Authentication required. Projects will be empty.');
        // لا نعرض alert لأن المستخدم قد لا يكون مسجل دخول بعد
      } else if (error.message && error.message.includes('الخادم')) {
        console.warn('Server error. Projects will be empty.');
      }
      
      // إرجاع مصفوفة فارغة بدلاً من إيقاف التطبيق
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // حساب الإحصائيات من البيانات الفعلية
  const stats = useMemo(() => {
    const total = projects.length;
    
    // فلترة حسب الحالة - دعم صيغ مختلفة
    const active = projects.filter(p => {
      const status = String(p.status || '').toLowerCase();
      return status === 'active' || status === 'نشط' || status === 'published' || status === 'منشور';
    }).length;
    
    const completed = projects.filter(p => {
      const status = String(p.status || '').toLowerCase();
      return status === 'completed' || status === 'مكتمل' || status === 'finished' || status === 'منتهي';
    }).length;
    
    const stopped = projects.filter(p => {
      const status = String(p.status || '').toLowerCase();
      return status === 'stopped' || status === 'متوقف' || status === 'paused' || status === 'معلق';
    }).length;
    
    return { total, active, completed, stopped };
  }, [projects]);

  // فلترة وترتيب المشاريع
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = [...items];

    // البحث
    if (searchTerm) {
      filtered = filtered.filter(row =>
        row.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // فلترة حسب الحالة
    if (statusFilter !== 'all') {
      filtered = filtered.filter(row => {
        const status = row.status?.toLowerCase();
        return status === statusFilter || 
               (statusFilter === 'active' && (status === 'نشط' || status === 'active')) ||
               (statusFilter === 'pending' && (status === 'بالانتظار' || status === 'pending')) ||
               (statusFilter === 'approved' && (status === 'approved' || status === 'معتمدة')) ||
               (statusFilter === 'completed' && (status === 'مكتمل' || status === 'completed')) ||
               (statusFilter === 'stopped' && (status === 'متوقف' || status === 'stopped'));
      });
    }

    // الترتيب
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'highest':
          return (Number(b.raised_amount || b.collected_amount || 0)) - (Number(a.raised_amount || a.collected_amount || 0));
        case 'lowest':
          return (Number(a.raised_amount || a.collected_amount || 0)) - (Number(b.raised_amount || b.collected_amount || 0));
        case 'newest':
          return new Date(b.created_at || b.createdAt || 0) - new Date(a.created_at || a.createdAt || 0);
        case 'oldest':
          return new Date(a.created_at || a.createdAt || 0) - new Date(b.created_at || b.createdAt || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [items, searchTerm, statusFilter, sortBy]);

  // حساب عدد الصفحات
  const totalPages = Math.ceil(filteredAndSortedProjects.length / itemsPerPage);
  const paginatedProjects = filteredAndSortedProjects.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // تحديث عدد العناصر تلقائياً بناءً على عدد المشاريع
  useEffect(() => {
    if (filteredAndSortedProjects.length > 0 && itemsPerPage > filteredAndSortedProjects.length) {
      setItemsPerPage(Math.min(50, Math.max(10, filteredAndSortedProjects.length)));
    }
  }, [filteredAndSortedProjects.length, itemsPerPage]);

  // إعادة تعيين الصفحة عند تغيير الفلتر
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, sortBy]);

  const handleDelete = async () => {
    if (!selectedProject) return;
    
    try {
      await deleteProject(selectedProject.id);
      await fetchProjects(); // إعادة تحميل المشاريع
      setShowDeleteModal(false);
      setSelectedProject(null);
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('فشل في حذف المشروع');
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'completed': { label: 'مكتمل', class: styles.completed },
      'مكتمل': { label: 'مكتمل', class: styles.completed },
      'pending': { label: 'بالانتظار', class: styles.pending },
      'بالانتظار': { label: 'بالانتظار', class: styles.pending },
      'active': { label: 'نشط', class: styles.active },
      'نشط': { label: 'نشط', class: styles.active },
      'stopped': { label: 'متوقف', class: styles.stopped },
      'متوقف': { label: 'متوقف', class: styles.stopped },
    };
    const statusLower = status?.toLowerCase();
    return statusMap[status] || statusMap[statusLower] || { label: status || 'غير محدد', class: styles.pending };
  };

  const getProgress = (row) => {
    const collected = Number(row.raised_amount || row.collected_amount || row.collectedAmount || 0);
    const target = Number(row.goal_amount || row.target_amount || row.targetAmount || row.required_amount || 0);
    if (target > 0) {
      return Math.min(100, Math.round((collected / target) * 100));
    }
    return 0;
  };

  const resolveImage = (p) => {
    const path = p?.image_path || '';
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const normalized = path.startsWith('projects') || path.startsWith('cases_documents') ? `/storage/${path}` : path;
    const base = window.location.origin;
    return `${base}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
  };

  if (loading) {
    return <div className={styles.loading}>جاري تحميل المشاريع...</div>;
  }

  return (
    <div className={styles.projects}>
      {/* Header Section */}
      <div className={styles.pageHeader}>
        <div className={styles.headerTitle}>
          <div className={styles.titleWithIcon}>
            <span className={styles.icon}>📧</span>
            <h1 className={styles.mainTitle}>المشاريع</h1>
          </div>
          <p className={styles.breadcrumb}>لوحة تحكم &gt; المشاريع</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className={styles.statsSection}>
        <div className={styles.statsHeader}>
          <span className={styles.statsLabel}>آخر 30 يوم</span>
        </div>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>إجمالي المشاريع</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.active}</div>
            <div className={styles.statLabel}>المشاريع النشطة</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.completed}</div>
            <div className={styles.statLabel}>المشاريع المكتملة</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.stopped}</div>
            <div className={styles.statLabel}>المشاريع المتوقفة</div>
          </div>
        </div>
      </div>

      {/* All Projects Section */}
      <div className={styles.allProjectsSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>جميع المشاريع</h2>
        </div>

        {/* Search and Filters */}
        <div className={styles.filtersRow}>
          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="ابحث عن مشروع"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.filtersGroup}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">الحالة : الكل</option>
              <option value="active">نشط</option>
              <option value="pending">بالانتظار</option>
              <option value="completed">مكتمل</option>
              <option value="stopped">متوقف</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="highest">ترتيب : الأعلى تحصيلاً</option>
              <option value="lowest">الأقل تحصيلاً</option>
              <option value="newest">الأحدث</option>
              <option value="oldest">الأقدم</option>
            </select>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className={styles.filterSelect}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value={filteredAndSortedProjects.length}>
                الكل ({filteredAndSortedProjects.length})
              </option>
            </select>
          </div>
        </div>

        {/* Projects Table */}
        <div className={styles.tableContainer}>
          <table className={styles.projectsTable}>
            <thead>
              <tr>
                <th>#</th>
                <th>صورة</th>
                <th>العنصر</th>
                <th>مدير المشروع</th>
                <th>الفئة</th>
                <th>المبلغ المجمع</th>
                <th>الحالة</th>
                <th>التقدم</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {paginatedProjects.length > 0 ? (
                paginatedProjects.map((row, index) => {
                  const statusInfo = getStatusBadge(row.status);
                  const progress = getProgress(row);
                  const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                  return (
                    <tr key={`${row.__type}-${row.id}`}>
                      <td>#{String(globalIndex).padStart(2, '0')}</td>
                      <td>
                        {row.image_path ? (
                          <img
                            src={resolveImage(row)}
                            alt={row.title || 'صورة'}
                            style={{ width: 48, height: 32, objectFit: 'cover', borderRadius: 4, border: '1px solid #e5e7eb' }}
                          />
                        ) : (
                          <span style={{ color: '#9ca3af' }}>لا توجد</span>
                        )}
                      </td>
                      <td className={styles.projectName}>
                        {row.title || row.name || 'غير محدد'}
                        <span className={`${styles.typeChip} ${row.__type === 'case' ? styles.caseChip : styles.projectChip}`}>
                          {row.__type === 'case' ? 'حالة' : 'مشروع'}
                        </span>
                      </td>
                      <td>{row.manager_name || 'غير محدد'}</td>
                      <td>{row.category || row.category_name || 'عام'}</td>
                      <td className={styles.amount}>
                        {Number(row.raised_amount || row.collected_amount || row.collectedAmount || 0)}$
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${statusInfo.class}`}>
                          {statusInfo.label}
                        </span>
                      </td>
                      <td>
                        <div className={styles.progressContainer}>
                          <div className={styles.progressBar}>
                            <div 
                              className={styles.progressFill}
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <span className={styles.progressText}>{progress}%</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.menuDropdown}>
                          <button 
                            className={styles.menuBtn}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProject(selectedProject?.id === row.id ? null : row);
                            }}
                          >
                            ⋯
                          </button>
                          {selectedProject?.id === row.id && (
                            <div className={styles.dropdownMenu}>
                              <button 
                                className={styles.menuItem}
                                onClick={() => {
                                  if (row.__type === 'project') {
                                    navigate(`/dashboard/projects/${row.id}`, { state: { project: row.raw } });
                                  } else {
                                    alert('عرض تفاصيل الحالة سيتم إضافته لاحقاً');
                                  }
                                  setSelectedProject(null);
                                }}
                              >
                                عرض
                              </button>
                              {row.__type === 'project' && (
                                <>
                                  <button 
                                    className={styles.menuItem}
                                    onClick={() => {
                                      navigate('/dashboard/projects/create', {
                                        state: { project: row.raw, editMode: true }
                                      });
                                      setSelectedProject(null);
                                    }}
                                  >
                                    تعديل
                                  </button>
                                  <button 
                                    className={`${styles.menuItem} ${styles.deleteItem}`}
                                    onClick={() => {
                                      setSelectedProject(row.raw);
                                      setShowDeleteModal(true);
                                    }}
                                  >
                                    حذف
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className={styles.noData}>لا توجد عناصر</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <button 
              className={styles.paginationBtn}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              التالي ←
            </button>
            <div className={styles.paginationNumbers}>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .map(page => (
                  <button
                    key={page}
                    className={`${styles.pageNumber} ${currentPage === page ? styles.active : ''}`}
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}
            </div>
            <button 
              className={styles.paginationBtn}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              ← السابق
            </button>
          </div>
        )}

        {/* New Project Button */}
        <button 
          className={styles.newProjectBtn}
          onClick={() => navigate('/dashboard/projects/create')}
        >
          <span className={styles.plusIcon}>+</span>
          مشروع جديد
        </button>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && selectedProject && (
        <div className={styles.modalOverlay} onClick={() => {
          setShowDeleteModal(false);
          setSelectedProject(null);
        }}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>تأكيد الحذف</h3>
            <p>هل أنت متأكد من حذف المشروع "{selectedProject?.title || selectedProject?.name}"؟</p>
            <div className={styles.modalActions}>
              <button 
                className={styles.cancelBtn}
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedProject(null);
                }}
              >
                إلغاء
              </button>
              <button 
                className={styles.confirmDeleteBtn}
                onClick={handleDelete}
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
