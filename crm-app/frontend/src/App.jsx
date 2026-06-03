import React, { useState, useEffect } from 'react';
import { 
  Users, 
  TrendingUp, 
  UserPlus, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Trash2, 
  X, 
  Plus, 
  Briefcase, 
  Mail, 
  Phone, 
  Calendar, 
  FileText,
  Loader,
  ChevronLeft,
  ChevronRight,
  Database,
  RefreshCw,
  Award,
  AlertTriangle,
  Menu
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api/leads';

export default function App() {
  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'leads'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Leads Data & Query State
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Stats State
  const [stats, setStats] = useState({
    totalLeads: 0,
    statusCounts: { New: 0, Contacted: 0, Qualified: 0, Converted: 0, Lost: 0 },
    conversionRate: 0,
    monthlyTrend: [],
    recentLeads: []
  });
  const [statsLoading, setStatsLoading] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'New',
    notes: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Toasts State
  const [toasts, setToasts] = useState([]);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1); // Reset page on search
    }, 400);

    return () => clearTimeout(handler);
  }, [search]);

  // Fetch Leads List
  const fetchLeads = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: debouncedSearch,
        status: statusFilter,
        sortBy,
        sortOrder,
        page: currentPage.toString(),
        limit: limit.toString()
      });

      const response = await fetch(`${API_BASE}?${params}`);
      if (!response.ok) throw new Error('Failed to fetch leads');
      const data = await response.json();
      
      setLeads(data.leads);
      setTotalLeads(data.totalLeads);
      setTotalPages(data.totalPages);
    } catch (error) {
      showToast('Error loading leads. Please check backend connection.', 'error');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Dashboard Analytics
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/stats`);
      if (!response.ok) throw new Error('Failed to fetch statistics');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch data on parameters change
  useEffect(() => {
    fetchLeads();
  }, [debouncedSearch, statusFilter, sortBy, sortOrder, currentPage, limit]);

  // Fetch stats on tab change
  useEffect(() => {
    fetchStats();
  }, [activeTab]);

  // Show toast notification helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Form field change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error when typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validate form before submit
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    if (!formData.company.trim()) errors.company = 'Company name is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle open modal for create
  const handleOpenCreate = () => {
    setEditingLead(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'New',
      notes: ''
    });
    setFormErrors({});
    setShowModal(true);
  };

  // Handle open modal for edit
  const handleOpenEdit = (lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      status: lead.status,
      notes: lead.notes || ''
    });
    setFormErrors({});
    setShowModal(true);
  };

  // Handle save lead (create or update)
  const handleSaveLead = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const url = editingLead ? `${API_BASE}/${editingLead._id}` : API_BASE;
      const method = editingLead ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Operation failed');
      }

      showToast(
        editingLead ? 'Lead updated successfully!' : 'Lead created successfully!',
        'success'
      );
      setShowModal(false);
      fetchLeads();
      fetchStats();
    } catch (error) {
      showToast(error.message || 'Failed to save lead details.', 'error');
      console.error(error);
    }
  };

  // Handle lead deletion
  const handleDeleteLead = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete lead "${name}"?`)) return;

    try {
      const response = await fetch(`${API_BASE}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete lead');

      showToast('Lead successfully deleted.', 'success');
      // If we are on a page that becomes empty, go back a page
      if (leads.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1);
      } else {
        fetchLeads();
      }
      fetchStats();
    } catch (error) {
      showToast('Failed to delete lead.', 'error');
      console.error(error);
    }
  };

  // Quick inline status change handler
  const handleQuickStatusChange = async (lead, newStatus) => {
    try {
      const response = await fetch(`${API_BASE}/${lead._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: lead.name,
          email: lead.email,
          phone: lead.phone,
          company: lead.company,
          status: newStatus,
          notes: lead.notes || ''
        })
      });

      if (!response.ok) throw new Error('Failed to update status');

      showToast(`Status updated to "${newStatus}"`, 'success');
      fetchLeads();
      fetchStats();
    } catch (error) {
      showToast('Failed to update lead status.', 'error');
      console.error(error);
    }
  };

  // Handle column sorting
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc'); // Default to descending on new field
    }
  };

  // Date Formatter helper
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Render Custom SVG trend line chart
  const renderTrendChart = () => {
    const trendData = stats.monthlyTrend || [];
    if (trendData.length === 0) {
      return (
        <div className="empty-state" style={{ padding: '20px' }}>
          <p>No monthly data available</p>
        </div>
      );
    }

    const paddingX = 40;
    const paddingY = 20;
    const width = 500;
    const height = 150;
    const chartWidth = width - paddingX * 2;
    const chartHeight = height - paddingY * 2;

    const maxLeadsVal = Math.max(...trendData.map(d => d.leads), 5);

    // Calculate path points
    const points = trendData.map((d, index) => {
      const x = paddingX + (index / (trendData.length - 1)) * chartWidth;
      const y = paddingY + chartHeight - (d.leads / maxLeadsVal) * chartHeight;
      return { x, y, month: d.month, leads: d.leads };
    });

    const pathD = points.length > 0 ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ') : '';
    const areaD = points.length > 0 ? `${pathD} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z` : '';

    return (
      <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="chart-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0"/>
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 0.5, 1].map((ratio, i) => {
          const yVal = paddingY + chartHeight * ratio;
          return (
            <line 
              key={i} 
              x1={paddingX} 
              y1={yVal} 
              x2={width - paddingX} 
              y2={yVal} 
              className="grid-line" 
            />
          );
        })}

        {/* Shaded Area */}
        {points.length > 0 && <path d={areaD} className="chart-area" />}

        {/* Trend Line */}
        {points.length > 0 && <path d={pathD} className="chart-line" />}

        {/* Interactive Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4" className="chart-point" />
            {/* Value label */}
            <text 
              x={p.x} 
              y={p.y - 8} 
              fill="#fff" 
              fontSize="10" 
              fontWeight="600" 
              textAnchor="middle"
            >
              {p.leads}
            </text>
            {/* Month label */}
            <text 
              x={p.x} 
              y={height - 2} 
              fill="#94a3b8" 
              fontSize="10" 
              textAnchor="middle"
            >
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="app-container">
      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'error' ? <AlertTriangle size={18} /> : <Award size={18} />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="logo-container">
          <div className="logo-icon">
            <TrendingUp size={22} />
          </div>
          <span className="logo-text">LeadSphere</span>
        </div>

        <ul className="nav-menu">
          <li>
            <button 
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => { setActiveTab('dashboard'); setSidebarOpen(false); }}
              style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
            >
              <Users size={18} />
              <span>Dashboard</span>
            </button>
          </li>
          <li>
            <button 
              className={`nav-item ${activeTab === 'leads' ? 'active' : ''}`}
              onClick={() => { setActiveTab('leads'); setSidebarOpen(false); }}
              style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left' }}
            >
              <Briefcase size={18} />
              <span>Lead Directory</span>
            </button>
          </li>
        </ul>

        <div className="sidebar-footer">
          <Database size={14} />
          <span>MongoDB Local Online</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Mobile Header */}
        <header className="mobile-header" style={{ display: 'none' }}>
          <button className="mobile-menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu size={20} />
          </button>
        </header>

        {/* Tab 1: Dashboard Analytics */}
        {activeTab === 'dashboard' && (
          <>
            <div className="dashboard-header">
              <div className="welcome-section">
                <h1>Overview Analytics</h1>
                <p>Track business conversion, pipeline values, and recent activity.</p>
              </div>
              <button className="btn btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} />
                <span>Add New Lead</span>
              </button>
            </div>

            {/* Metrics cards grid */}
            <div className="stats-grid">
              <div className="stat-card total">
                <div className="stat-header">
                  <span className="stat-title">Total Leads</span>
                  <div className="stat-icon"><Users size={16} /></div>
                </div>
                <div className="stat-value">{statsLoading ? '...' : stats.totalLeads}</div>
                <span className="stat-meta">In the active database</span>
              </div>
              <div className="stat-card converted">
                <div className="stat-header">
                  <span className="stat-title">Conversion Rate</span>
                  <div className="stat-icon"><Award size={16} /></div>
                </div>
                <div className="stat-value">{statsLoading ? '...' : `${stats.conversionRate}%`}</div>
                <span className="stat-meta">Ratio of Converted leads</span>
              </div>
              <div className="stat-card qualified">
                <div className="stat-header">
                  <span className="stat-title">Qualified Leads</span>
                  <div className="stat-icon"><Briefcase size={16} /></div>
                </div>
                <div className="stat-value">{statsLoading ? '...' : stats.statusCounts.Qualified}</div>
                <span className="stat-meta">High interest potential</span>
              </div>
              <div className="stat-card new">
                <div className="stat-header">
                  <span className="stat-title">Action Required</span>
                  <div className="stat-icon"><FileText size={16} /></div>
                </div>
                <div className="stat-value">{statsLoading ? '...' : stats.statusCounts.New}</div>
                <span className="stat-meta">New and untouched leads</span>
              </div>
            </div>

            {/* Visual breakdown and trend charts */}
            <div className="analytics-section">
              <div className="chart-card">
                <div className="chart-header">
                  <h3 className="chart-title">Lead Acquisition Trend</h3>
                  <p className="chart-subtitle">Monthly sign-ups of new leads (Last 6 Months)</p>
                </div>
                <div className="chart-container">
                  {statsLoading ? (
                    <div className="skeleton" style={{ height: '100%', width: '100%' }}></div>
                  ) : (
                    renderTrendChart()
                  )}
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">
                  <h3 className="chart-title">Status Breakdown</h3>
                  <p className="chart-subtitle">Pipeline stage counts</p>
                </div>
                <div className="breakdown-list">
                  {statsLoading ? (
                    [1, 2, 3, 4, 5].map(i => (
                      <div key={i} className="skeleton skeleton-text" style={{ height: '24px' }}></div>
                    ))
                  ) : (
                    Object.entries(stats.statusCounts).map(([status, count]) => {
                      const total = stats.totalLeads || 1;
                      const percentage = ((count / total) * 100).toFixed(1);
                      let barColor = 'var(--color-new)';
                      if (status === 'Contacted') barColor = 'var(--color-contacted)';
                      if (status === 'Qualified') barColor = 'var(--color-qualified)';
                      if (status === 'Converted') barColor = 'var(--color-converted)';
                      if (status === 'Lost') barColor = 'var(--color-lost)';

                      return (
                        <div key={status} className="breakdown-item">
                          <div className="breakdown-info">
                            <span className="breakdown-name">{status}</span>
                            <span className="breakdown-count">{count} ({percentage}%)</span>
                          </div>
                          <div className="breakdown-progress-container">
                            <div 
                              className="breakdown-progress-bar"
                              style={{ width: `${percentage}%`, backgroundColor: barColor }}
                            ></div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            {/* Recent Leads list widget */}
            <div className="directory-card">
              <div className="chart-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 className="chart-title">Recently Added Leads</h3>
                  <p className="chart-subtitle">Quick access to the latest business sign-ups</p>
                </div>
                <button className="btn btn-secondary" onClick={() => setActiveTab('leads')}>
                  View All Directory
                </button>
              </div>
              <div className="table-responsive">
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Company</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Date Added</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statsLoading ? (
                      [1, 2, 3].map(i => (
                        <tr key={i}>
                          {[1, 2, 3, 4, 5].map(j => (
                            <td key={j}><div className="skeleton skeleton-text"></div></td>
                          ))}
                        </tr>
                      ))
                    ) : stats.recentLeads.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                          No leads available. Try adding some leads!
                        </td>
                      </tr>
                    ) : (
                      stats.recentLeads.map(lead => (
                        <tr key={lead._id}>
                          <td><strong>{lead.name}</strong></td>
                          <td>{lead.company}</td>
                          <td>{lead.email}</td>
                          <td>
                            <span className={`badge ${lead.status.toLowerCase()}`}>
                              <span className="badge-dot"></span>
                              {lead.status}
                            </span>
                          </td>
                          <td>{formatDate(lead.createdAt)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Tab 2: Lead Directory */}
        {activeTab === 'leads' && (
          <>
            <div className="dashboard-header">
              <div className="welcome-section">
                <h1>Lead Directory</h1>
                <p>Filter, sort, search, and manage individual accounts.</p>
              </div>
              <button className="btn btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} />
                <span>Add Lead</span>
              </button>
            </div>

            {/* Filter toolbar */}
            <div className="directory-card">
              <div className="toolbar">
                <div className="search-box">
                  <Search size={16} className="search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search by name, email, or company..." 
                    className="search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="filters-group">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
                    <select 
                      className="select-filter"
                      value={statusFilter}
                      onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    >
                      <option value="All">All Stages</option>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Converted">Converted</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>

                  <select 
                    className="select-filter"
                    value={limit}
                    onChange={(e) => { setLimit(parseInt(e.target.value, 10)); setCurrentPage(1); }}
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={20}>20 per page</option>
                  </select>

                  <button className="btn btn-secondary btn-icon-only" title="Refresh List" onClick={fetchLeads}>
                    <RefreshCw size={14} className={loading ? 'spin' : ''} />
                  </button>
                </div>
              </div>

              {/* Leads Table */}
              <div className="table-responsive">
                <table className="crm-table">
                  <thead>
                    <tr>
                      <th className="sortable" onClick={() => handleSort('name')}>
                        Name 
                        <span className="sort-indicator">
                          {sortBy === 'name' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                        </span>
                      </th>
                      <th className="sortable" onClick={() => handleSort('company')}>
                        Company
                        <span className="sort-indicator">
                          {sortBy === 'company' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                        </span>
                      </th>
                      <th className="sortable" onClick={() => handleSort('email')}>
                        Email & Phone
                        <span className="sort-indicator">
                          {sortBy === 'email' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                        </span>
                      </th>
                      <th className="sortable" onClick={() => handleSort('status')}>
                        Status Badge (Quick Change)
                        <span className="sort-indicator">
                          {sortBy === 'status' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                        </span>
                      </th>
                      <th className="sortable" onClick={() => handleSort('createdAt')}>
                        Created Date
                        <span className="sort-indicator">
                          {sortBy === 'createdAt' ? (sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />) : null}
                        </span>
                      </th>
                      <th>Notes</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3, 4, 5].map(i => (
                        <tr key={i}>
                          {[1, 2, 3, 4, 5, 6, 7].map(j => (
                            <td key={j}><div className="skeleton skeleton-text"></div></td>
                          ))}
                        </tr>
                      ))
                    ) : leads.length === 0 ? (
                      <tr>
                        <td colSpan="7">
                          <div className="empty-state">
                            <div className="empty-icon"><Users size={32} /></div>
                            <h3>No leads found</h3>
                            <p>Try adjusting your search filters or add a new customer lead to the dashboard.</p>
                            <button className="btn btn-primary" onClick={handleOpenCreate}>
                              <Plus size={16} />
                              Add Lead
                            </button>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      leads.map(lead => (
                        <tr key={lead._id}>
                          <td>
                            <strong>{lead.name}</strong>
                          </td>
                          <td>
                            <div className="lead-name-col">
                              <span>{lead.company}</span>
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                                <Mail size={12} style={{ color: 'var(--text-muted)' }} />
                                {lead.email}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                <Phone size={12} style={{ color: 'var(--text-muted)' }} />
                                {lead.phone}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${lead.status.toLowerCase()}`}>
                              <span className="badge-dot"></span>
                              <select 
                                className="status-select-inline"
                                value={lead.status}
                                onChange={(e) => handleQuickStatusChange(lead, e.target.value)}
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Qualified">Qualified</option>
                                <option value="Converted">Converted</option>
                                <option value="Lost">Lost</option>
                              </select>
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '13px' }}>
                              <Calendar size={12} style={{ color: 'var(--text-muted)' }} />
                              {formatDate(lead.createdAt)}
                            </div>
                          </td>
                          <td className="notes-cell" title={lead.notes}>
                            {lead.notes || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}
                          </td>
                          <td>
                            <div className="actions-cell" style={{ justifyContent: 'flex-end' }}>
                              <button 
                                className="btn btn-secondary btn-icon-only"
                                title="Edit Lead"
                                onClick={() => handleOpenEdit(lead)}
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                className="btn btn-danger btn-icon-only"
                                title="Delete Lead"
                                onClick={() => handleDeleteLead(lead._id, lead.name)}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              {!loading && leads.length > 0 && (
                <div className="pagination">
                  <div className="pagination-info">
                    Showing Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalLeads} total leads)
                  </div>
                  <div className="pagination-pages">
                    <button 
                      className="pagination-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => prev - 1)}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNumber => (
                      <button 
                        key={pageNumber}
                        className={`pagination-btn ${currentPage === pageNumber ? 'active' : ''}`}
                        onClick={() => setCurrentPage(pageNumber)}
                      >
                        {pageNumber}
                      </button>
                    ))}

                    <button 
                      className="pagination-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => prev + 1)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Lead Create/Edit Modal Dialog */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">{editingLead ? 'Edit Lead Details' : 'Add New Customer Lead'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveLead}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input 
                      type="text" 
                      name="name" 
                      placeholder="e.g. Jane Doe"
                      className="form-input"
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                    {formErrors.name && <span className="form-error-msg">{formErrors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Company Name *</label>
                    <input 
                      type="text" 
                      name="company" 
                      placeholder="e.g. Acme Corp"
                      className="form-input"
                      value={formData.company}
                      onChange={handleInputChange}
                    />
                    {formErrors.company && <span className="form-error-msg">{formErrors.company}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input 
                      type="email" 
                      name="email" 
                      placeholder="jane@company.com"
                      className="form-input"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                    {formErrors.email && <span className="form-error-msg">{formErrors.email}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input 
                      type="text" 
                      name="phone" 
                      placeholder="+1-555-0144"
                      className="form-input"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                    {formErrors.phone && <span className="form-error-msg">{formErrors.phone}</span>}
                  </div>

                  <div className="form-group full-width">
                    <label className="form-label">Lead Pipeline Stage</label>
                    <select 
                      name="status" 
                      className="form-input"
                      value={formData.status}
                      onChange={handleInputChange}
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Converted">Converted</option>
                      <option value="Lost">Lost</option>
                    </select>
                  </div>

                  <div className="form-group full-width">
                    <label className="form-label">Notes & Summary</label>
                    <textarea 
                      name="notes" 
                      rows="4" 
                      placeholder="Provide background information, transaction history, or follow-up plans..."
                      className="form-input"
                      style={{ resize: 'vertical' }}
                      value={formData.notes}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingLead ? 'Save Changes' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
