import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import VendorApplicationService from '../../services/vendorApplicationService';
import LoadingSpinner from '../ui/LoadingSpinner';
import { 
  getSecureFileUrl, 
  sanitizePortfolioImages, 
  sanitizeAdditionalDocuments 
} from '../../utils/secureFileUrl';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Briefcase,
  FileText,
  Settings,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  Eye,
  Check,
  XCircle,
  Clock,
  TrendingUp,
  Activity,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  Download,
  Filter,
  Calendar,
  Star,
  MapPin,
  Phone,
  Mail,
  Edit,
  Trash2,
  Copy,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const AdminDashboard = () => {
  // States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vendorApplications, setVendorApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [signedUrls, setSignedUrls] = useState({
    business_license: null,
    insurance_certificate: null,
    tax_forms: null,
    portfolio_images: [],
    additional_documents: []
  });
  const [currentPage, setCurrentPage] = useState({
    users: 1,
    vendors: 1,
    approvals: 1
  });
  const [itemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  
  const navigate = useNavigate();

  // Fetch Dashboard Data
  const fetchDashboardData = useCallback(async (forceRefresh = false) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/adminlogin');
        return;
      }

      if (forceRefresh) {
        setIsRefreshing(true);
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch dashboard stats
      try {
        const statsResponse = await fetch('http://localhost:5001/api/admin/dashboard/stats', { headers });
        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData.data);
        }
      } catch (error) {
        console.warn('Failed to fetch stats:', error);
        setStats({
          overview: {
            totalUsers: 0,
            totalVendors: 0,
            pendingApprovals: 0,
            totalServices: 0,
            revenue: 0,
            activeBookings: 0
          }
        });
      }

      // Fetch users
      try {
        const usersResponse = await fetch('http://localhost:5001/api/admin/users', { headers });
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData.data.users || []);
        }
      } catch (error) {
        console.warn('Failed to fetch users:', error);
      }

      // Fetch vendors
      try {
        const vendorsResponse = await fetch('http://localhost:5001/api/admin/vendors', { headers });
        if (vendorsResponse.ok) {
          const vendorsData = await vendorsResponse.json();
          setVendors(vendorsData.data.vendors || []);
        }
      } catch (error) {
        console.warn('Failed to fetch vendors:', error);
      }

      // Fetch vendor applications
      try {
        const applicationsResponse = await VendorApplicationService.getAllApplications();
        if (applicationsResponse.success) {
          setVendorApplications(applicationsResponse.data || []);
        }
      } catch (error) {
        console.warn('Failed to fetch applications:', error);
      }

      setLoading(false);
      setIsRefreshing(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(() => fetchDashboardData(true), 30000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  // Handle Application Status Update
  const handleApplicationStatusUpdate = async (applicationId, newStatus) => {
    try {
      setIsUpdatingStatus(true);
      const response = await VendorApplicationService.updateApplicationStatus(applicationId, newStatus);
      
      if (response.success) {
        await fetchDashboardData(true);
        setShowApplicationModal(false);
        setSelectedApplication(null);
      }
    } catch (error) {
      console.error('Error updating application status:', error);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Copy to Clipboard
  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/adminlogin');
  };

  // Sidebar Navigation Items
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'applications', label: 'Applications', icon: FileText, badge: vendorApplications.filter(app => app.application_status === 'pending').length },
    { id: 'vendors', label: 'Vendors', icon: Briefcase },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  // Filter Applications
  const filteredApplications = vendorApplications.filter(app => 
    app.business_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar - Collapsible Floating Design */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 'auto' : 280 }}
        className="fixed left-6 top-6 bottom-6 z-40 hidden md:block"
      >
        <div className={`bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white h-full shadow-2xl flex flex-col py-6 transition-all ${
          sidebarCollapsed ? 'rounded-full items-center px-3 w-20' : 'rounded-3xl px-6'
        }`}>
          {/* Logo / Toggle Section */}
          {sidebarCollapsed ? (
            <motion.div
              whileHover={{ scale: 1.1 }}
              className="mb-8 cursor-pointer p-2 hover:bg-gray-700/50 rounded-2xl transition-all"
              onClick={() => setSidebarCollapsed(false)}
              title="Expand Sidebar"
            >
              <img 
                src="/images/fixmate_logo.svg" 
                alt="FixMate" 
                className="w-14 h-14 brightness-0 invert"
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </motion.div>
          ) : (
            <div className="mb-8 flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <img 
                  src="/images/fixmate_logo.svg" 
                  alt="FixMate" 
                  className="w-16 h-16 brightness-0 invert"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
                <div>
                  <h1 className="text-2xl font-bold text-white">FixMate</h1>
                  <p className="text-sm text-gray-300">Admin Panel</p>
                </div>
              </motion.div>
              <button
                onClick={() => setSidebarCollapsed(true)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                title="Collapse Sidebar"
              >
                <ChevronLeft size={20} />
              </button>
            </div>
          )}

          {/* Divider */}
          <div className={`${sidebarCollapsed ? 'w-8' : 'w-full'} h-px bg-gray-700 mb-6`}></div>

          {/* Navigation */}
          <nav className={`flex-1 flex flex-col space-y-2 ${sidebarCollapsed ? 'items-center' : ''}`}>
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              if (sidebarCollapsed) {
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative w-12 h-12 flex items-center justify-center rounded-2xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-lg shadow-green-500/50'
                        : 'text-gray-400 hover:text-white hover:bg-gray-700'
                    }`}
                    title={item.label}
                  >
                    <Icon size={22} strokeWidth={2} />
                    {item.badge > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                        {item.badge}
                      </span>
                    )}
                  </motion.button>
                );
              } else {
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    whileHover={{ x: 4 }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-green-400 to-green-600 text-white shadow-lg shadow-green-500/30'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <Icon size={22} />
                    <span className="font-medium flex-1 text-left">{item.label}</span>
                    {item.badge > 0 && (
                      <span className="px-2 py-1 text-xs font-bold bg-red-500 rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </motion.button>
                );
              }
            })}
          </nav>

          {/* Divider */}
          <div className={`${sidebarCollapsed ? 'w-8' : 'w-full'} h-px bg-gray-700 my-6`}></div>

          {/* Notification Bell */}
          {sidebarCollapsed ? (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="relative w-12 h-12 flex items-center justify-center rounded-2xl text-gray-400 hover:text-white hover:bg-gray-700 transition-all mb-4"
              title="Notifications"
            >
              <Bell size={22} strokeWidth={2} />
              {vendorApplications.filter(app => app.application_status === 'pending').length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </motion.button>
          ) : (
            <button
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-300 hover:bg-gray-700 hover:text-white transition-all mb-2"
            >
              <Bell size={22} />
              <span className="font-medium flex-1 text-left">Notifications</span>
              {vendorApplications.filter(app => app.application_status === 'pending').length > 0 && (
                <span className="px-2 py-1 text-xs font-bold bg-red-500 rounded-full">
                  {vendorApplications.filter(app => app.application_status === 'pending').length}
                </span>
              )}
            </button>
          )}

          {/* Logout */}
          {sidebarCollapsed ? (
            <motion.button
              onClick={handleLogout}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-12 h-12 flex items-center justify-center rounded-2xl text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all"
              title="Logout"
            >
              <LogOut size={22} strokeWidth={2} />
            </motion.button>
          ) : (
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all"
            >
              <LogOut size={22} />
              <span className="font-medium">Logout</span>
            </button>
          )}
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${sidebarCollapsed ? 'md:ml-32' : 'md:ml-[320px]'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
          <div className="px-6 py-4 flex items-center justify-between">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>

            {/* Search Bar */}
            <div className="flex-1 max-w-xl mx-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search applications, vendors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-gray-100 rounded-lg relative">
                <Bell size={22} className="text-gray-600" />
                {vendorApplications.filter(app => app.application_status === 'pending').length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <button
                onClick={() => fetchDashboardData('manual')}
                disabled={isRefreshing}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <Activity size={22} className={`text-gray-600 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            {/* Dashboard Tab */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                {/* Welcome Section */}
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Welcome back, Admin! 👋</h2>
                  <p className="text-gray-600 mt-1">Here's what's happening with your platform today.</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                        <Users className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        +12%
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.overview?.totalUsers || 0}</h3>
                    <p className="text-sm text-gray-600 mt-1">Total Users</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        +8%
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.overview?.totalVendors || 0}</h3>
                    <p className="text-sm text-gray-600 mt-1">Active Vendors</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                        Pending
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      {vendorApplications.filter(app => app.application_status === 'pending').length}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">Pending Approvals</p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs font-semibold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                        +15%
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.overview?.totalServices || 0}</h3>
                    <p className="text-sm text-gray-600 mt-1">Total Services</p>
                  </motion.div>
                </div>

                {/* Recent Applications */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Recent Applications</h3>
                    <button
                      onClick={() => setActiveTab('applications')}
                      className="text-sm text-green-600 hover:text-green-700 font-semibold flex items-center gap-1"
                    >
                      View All
                      <ChevronRight size={16} />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {vendorApplications.slice(0, 5).map((app) => (
                      <motion.div
                        key={app.id}
                        whileHover={{ x: 4 }}
                        className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-green-200 hover:bg-green-50/30 transition-all cursor-pointer"
                        onClick={() => {
                          setSelectedApplication(app);
                          setShowApplicationModal(true);
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{app.business_name}</h4>
                            <p className="text-sm text-gray-600">{app.full_name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            app.application_status === 'pending'
                              ? 'bg-orange-100 text-orange-700'
                              : app.application_status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {app.application_status}
                          </span>
                          <ChevronRight size={20} className="text-gray-400" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Applications Tab */}
            {activeTab === 'applications' && (
              <motion.div
                key="applications"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Vendor Applications</h2>
                  <p className="text-gray-600 mt-1">Review and manage vendor applications</p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                  {/* Filter Tabs */}
                  <div className="border-b border-gray-200 px-6 pt-6">
                    <div className="flex gap-4">
                      {['all', 'pending', 'approved', 'rejected'].map((status) => (
                        <button
                          key={status}
                          className={`px-4 py-2 font-semibold capitalize border-b-2 transition-colors ${
                            searchQuery === '' && status === 'all'
                              ? 'border-green-500 text-green-600'
                              : 'border-transparent text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          {status}
                          {status === 'pending' && (
                            <span className="ml-2 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full">
                              {vendorApplications.filter(app => app.application_status === 'pending').length}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Applications List */}
                  <div className="p-6">
                    <div className="space-y-3">
                      {filteredApplications.length === 0 ? (
                        <div className="text-center py-12">
                          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">No applications found</h3>
                          <p className="text-gray-600">There are no vendor applications at the moment.</p>
                        </div>
                      ) : (
                        filteredApplications.map((app) => (
                          <motion.div
                            key={app.id}
                            whileHover={{ x: 4 }}
                            className="flex items-center justify-between p-5 rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-md transition-all cursor-pointer"
                            onClick={() => {
                              setSelectedApplication(app);
                              setShowApplicationModal(true);
                            }}
                          >
                            <div className="flex items-center gap-4 flex-1">
                              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                                <Briefcase className="w-7 h-7 text-white" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-900 text-lg">{app.business_name}</h4>
                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                                  <span className="flex items-center gap-1">
                                    <UserCheck size={14} />
                                    {app.full_name}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Mail size={14} />
                                    {app.email}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Phone size={14} />
                                    {app.phone}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                                app.application_status === 'pending'
                                  ? 'bg-orange-100 text-orange-700'
                                  : app.application_status === 'approved'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {app.application_status}
                              </span>
                              <ChevronRight size={22} className="text-gray-400" />
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Vendors Tab */}
            {activeTab === 'vendors' && (
              <motion.div
                key="vendors"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Active Vendors</h2>
                  <p className="text-gray-600 mt-1">Manage your approved vendors</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {vendors.map((vendor) => (
                    <motion.div
                      key={vendor.id}
                      whileHover={{ y: -4 }}
                      className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 cursor-pointer"
                      onClick={() => {
                        setSelectedVendor(vendor);
                        setShowVendorModal(true);
                      }}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                          <Briefcase className="w-7 h-7 text-white" />
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                          Active
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{vendor.business_name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{vendor.full_name}</p>
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Mail size={14} />
                          <span className="truncate">{vendor.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone size={14} />
                          <span>{vendor.phone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={14} />
                          <span className="truncate">{vendor.business_address}</span>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-500">View Details</span>
                        <ChevronRight size={18} className="text-green-600" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Platform Users</h2>
                  <p className="text-gray-600 mt-1">View and manage all platform users</p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">User</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Email</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Phone</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {users.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                                  <span className="text-white font-semibold text-sm">
                                    {user.full_name?.charAt(0) || 'U'}
                                  </span>
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900">{user.full_name}</p>
                                  <p className="text-sm text-gray-500">ID: {user.id}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{user.phone || 'N/A'}</td>
                            <td className="px-6 py-4">
                              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                Active
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <button className="text-green-600 hover:text-green-700 font-semibold text-sm">
                                View Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
                  <p className="text-gray-600 mt-1">Manage your admin preferences</p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4">General Settings</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <h4 className="font-semibold text-gray-900">Email Notifications</h4>
                            <p className="text-sm text-gray-600">Receive emails for new applications</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                          </label>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                          <div>
                            <h4 className="font-semibold text-gray-900">Auto-refresh Dashboard</h4>
                            <p className="text-sm text-gray-600">Automatically update dashboard data</p>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Application Details Modal */}
      <AnimatePresence>
        {showApplicationModal && selectedApplication && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowApplicationModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedApplication.business_name}</h2>
                  <p className="text-gray-600">{selectedApplication.full_name}</p>
                </div>
                <button
                  onClick={() => setShowApplicationModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 space-y-6">
                {/* Status Badge */}
                <div className="flex items-center justify-between">
                  <span className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                    selectedApplication.application_status === 'pending'
                      ? 'bg-orange-100 text-orange-700'
                      : selectedApplication.application_status === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedApplication.application_status}
                  </span>
                  <div className="text-sm text-gray-500">
                    Applied: {new Date(selectedApplication.created_at).toLocaleDateString()}
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Mail className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="font-medium text-gray-900">{selectedApplication.email}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(selectedApplication.email, 'email')}
                        className="p-2 hover:bg-white rounded-lg transition-colors"
                      >
                        {copiedField === 'email' ? (
                          <Check size={16} className="text-green-600" />
                        ) : (
                          <Copy size={16} className="text-gray-400" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{selectedApplication.phone}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(selectedApplication.phone, 'phone')}
                        className="p-2 hover:bg-white rounded-lg transition-colors"
                      >
                        {copiedField === 'phone' ? (
                          <Check size={16} className="text-green-600" />
                        ) : (
                          <Copy size={16} className="text-gray-400" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center gap-3 md:col-span-2">
                      <MapPin className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Business Address</p>
                        <p className="font-medium text-gray-900">{selectedApplication.business_address}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Business Details */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Business Details</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Service Category</p>
                      <p className="font-semibold text-gray-900">{selectedApplication.service_category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Years of Experience</p>
                      <p className="font-semibold text-gray-900">{selectedApplication.years_of_experience} years</p>
                    </div>
                    {selectedApplication.service_description && (
                      <div>
                        <p className="text-sm text-gray-500">Service Description</p>
                        <p className="text-gray-900 mt-1">{selectedApplication.service_description}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {selectedApplication.application_status === 'pending' && (
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'approved')}
                      disabled={isUpdatingStatus}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      <CheckCircle size={20} />
                      Approve Application
                    </button>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'rejected')}
                      disabled={isUpdatingStatus}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50"
                    >
                      <XCircle size={20} />
                      Reject Application
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Vendor Details Modal */}
      <AnimatePresence>
        {showVendorModal && selectedVendor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowVendorModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 flex items-center justify-between z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedVendor.business_name}</h2>
                  <p className="text-gray-600">{selectedVendor.full_name}</p>
                </div>
                <button
                  onClick={() => setShowVendorModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 space-y-6">
                {/* Contact Information */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Mail className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Email</p>
                        <p className="font-medium text-gray-900">{selectedVendor.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{selectedVendor.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 md:col-span-2">
                      <MapPin className="text-green-600" size={20} />
                      <div className="flex-1">
                        <p className="text-xs text-gray-500">Business Address</p>
                        <p className="font-medium text-gray-900">{selectedVendor.business_address}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Business Details */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Business Details</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Service Category</p>
                      <p className="font-semibold text-gray-900">{selectedVendor.service_category}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                        Active
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 z-50 md:hidden"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 w-24 h-full m-4 rounded-full shadow-2xl flex flex-col items-center py-6 px-3">
              {/* Logo */}
              <motion.div
                whileHover={{ scale: 1.1 }}
                className="mb-8 cursor-pointer p-2 hover:bg-gray-700/50 rounded-2xl transition-all"
                onClick={() => setMobileMenuOpen(false)}
              >
                <img 
                  src="/images/fixmate_logo.svg" 
                  alt="FixMate" 
                  className="w-16 h-16 brightness-0 invert"
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
              </motion.div>

              {/* Divider */}
              <div className="w-10 h-px bg-gray-700 mb-6"></div>

              {/* Navigation */}
              <nav className="flex-1 flex flex-col items-center space-y-4">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      whileTap={{ scale: 0.95 }}
                      className={`relative w-14 h-14 flex items-center justify-center rounded-2xl transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-green-400 to-green-600 text-white shadow-lg shadow-green-500/50'
                          : 'text-gray-400 hover:text-white hover:bg-gray-700'
                      }`}
                    >
                      <Icon size={24} strokeWidth={2} />
                      {item.badge > 0 && (
                        <span className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg">
                          {item.badge}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              {/* Divider */}
              <div className="w-10 h-px bg-gray-700 my-6"></div>

              {/* Notification Bell */}
              <motion.button
                whileTap={{ scale: 0.95 }}
                className="relative w-14 h-14 flex items-center justify-center rounded-2xl text-gray-400 hover:text-white hover:bg-gray-700 transition-all mb-4"
              >
                <Bell size={24} strokeWidth={2} />
                {vendorApplications.filter(app => app.application_status === 'pending').length > 0 && (
                  <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                )}
              </motion.button>

              {/* Logout */}
              <motion.button
                onClick={handleLogout}
                whileTap={{ scale: 0.95 }}
                className="w-14 h-14 flex items-center justify-center rounded-2xl text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all"
              >
                <LogOut size={24} strokeWidth={2} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDashboard;

