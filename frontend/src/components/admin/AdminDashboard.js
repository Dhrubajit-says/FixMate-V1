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
  CheckCircle,
  BarChart3,
  PieChart,
  LineChart,
  ShoppingBag,
  CreditCard,
  Building,
  Compass,
  Key,
  ClipboardList,
  Kanban,
  Palette,
  Package,
  Star as StarIcon,
  Play,
  Puzzle,
  Table,
  CreditCard as CardIcon,
  MapPin as MapIcon,
  Grid3X3,
  MessageSquare,
  User,
  Shield,
  FileSpreadsheet,
  Navigation,
  Wrench,
  Receipt,
  CheckSquare,
  Calendar as CalendarIcon,
  Paintbrush,
  BarChart,
  ShoppingCart,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Mail as MailIcon,
  HelpCircle,
  TrendingUp as AnalyticsIcon
} from 'lucide-react';
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  Area,
  AreaChart
} from 'recharts';

// Using the FixMate logo from public folder
const logo = '/images/fixmate_logo.svg';

const AdminDashboard = () => {
  // States
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vendorApplications, setVendorApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);
  const [activeStatusFilter, setActiveStatusFilter] = useState('all');
  const [signedUrls, setSignedUrls] = useState({
    business_license: null,
    insurance_certificate: null,
    tax_forms: null,
    portfolio_images: [],
    additional_documents: []
  });
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [currentDocuments, setCurrentDocuments] = useState([]);
  const [documentType, setDocumentType] = useState('');
  const [currentPage, setCurrentPage] = useState({
    users: 1,
    vendors: 1,
    approvals: 1
  });
  const [itemsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [verificationChecklist, setVerificationChecklist] = useState({});
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [isUpdatingChecklist, setIsUpdatingChecklist] = useState(false);
  const [selectedApplications, setSelectedApplications] = useState([]);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  
  const navigate = useNavigate();

  // Sample data for charts
  const stockData = [
    { month: 'Feb', desktops: 65, laptops: 28, tablets: 38 },
    { month: 'Mar', desktops: 59, laptops: 48, tablets: 20 },
    { month: 'Apr', desktops: 80, laptops: 40, tablets: 65 },
    { month: 'May', desktops: 81, laptops: 19, tablets: 25 },
    { month: 'Jun', desktops: 56, laptops: 96, tablets: 45 },
    { month: 'Jul', desktops: 55, laptops: 27, tablets: 39 },
    { month: 'Aug', desktops: 40, laptops: 80, tablets: 36 },
    { month: 'Sep', desktops: 25, laptops: 39, tablets: 25 },
    { month: 'Oct', desktops: 30, laptops: 61, tablets: 25 }
  ];

  const salesData = [
    { name: 'Mon', value: 4000 },
    { name: 'Tue', value: 3000 },
    { name: 'Wed', value: 2000 },
    { name: 'Thu', value: 2780 },
    { name: 'Fri', value: 1890 },
    { name: 'Sat', value: 2390 },
    { name: 'Sun', value: 3490 }
  ];

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658'];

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
            totalUsers: 2455,
            totalVendors: 189,
            pendingApprovals: 12,
            totalServices: 45,
            revenue: 125000,
            activeBookings: 67
          }
        });
      }

      // Fetch users
      try {
        const usersResponse = await fetch('http://localhost:5001/api/admin/users', { headers });
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData.data.users || []);
        } else {
          setUsers([]);
        }
      } catch (error) {
        console.warn('Failed to fetch users:', error);
        // Sample data for demo
        setUsers([
          { id: 1, full_name: 'John Smith', email: 'john@example.com', phone: '+1 234 567 8900', role: 'Customer' },
          { id: 2, full_name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1 234 567 8901', role: 'Admin' },
          { id: 3, full_name: 'Mike Wilson', email: 'mike@example.com', phone: '+1 234 567 8902', role: 'Customer' },
          { id: 4, full_name: 'Emily Davis', email: 'emily@example.com', phone: '+1 234 567 8903', role: 'Customer' },
          { id: 5, full_name: 'David Brown', email: 'david@example.com', phone: '+1 234 567 8904', role: 'Admin' }
        ]);
      }

      // Fetch vendors
      try {
        const vendorsResponse = await fetch('http://localhost:5001/api/admin/vendors', { headers });
        if (vendorsResponse.ok) {
          const vendorsData = await vendorsResponse.json();
          setVendors(vendorsData.data.vendors || []);
        } else {
          setVendors([]);
        }
      } catch (error) {
        console.warn('Failed to fetch vendors:', error);
        setVendors([]);
      }

      // Fetch vendor applications
      try {
        const applicationsResponse = await VendorApplicationService.getApplications(token);
        if (applicationsResponse.success) {
          // API returns {data: {applications: []}} structure
          setVendorApplications(applicationsResponse.data?.applications || []);
        } else {
          setVendorApplications([]);
        }
      } catch (error) {
        console.warn('Failed to fetch applications:', error);
        setVendorApplications([]);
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

  // Handle Verification Checklist Update
  const handleChecklistUpdate = async (applicationId, section, checked) => {
    try {
      setIsUpdatingChecklist(true);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:5001/api/vendor-applications/admin/applications/${applicationId}/checklist/${section}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          checked: checked
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setVerificationChecklist(data.data.checklist);
          setVerificationProgress(data.data.progress);
        }
      } else {
        console.error('Failed to update checklist');
      }
    } catch (error) {
      console.error('Error updating checklist:', error);
    } finally {
      setIsUpdatingChecklist(false);
    }
  };

  // Load Verification Checklist
  const loadVerificationChecklist = async (applicationId) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) return;

      const response = await fetch(`http://localhost:5001/api/vendor-applications/admin/applications/${applicationId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          const app = data.data;
          setVerificationChecklist(app.review_checklist || {});
          setVerificationProgress(app.review_progress || 0);
        }
      }
    } catch (error) {
      console.error('Error loading verification checklist:', error);
    }
  };

  // Handle Application Status Update
  const handleApplicationStatusUpdate = async (applicationId, newStatus) => {
    try {
      setIsUpdatingStatus(true);
      setUpdatingApplicationId(applicationId);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        console.error('No admin token found');
        alert('Authentication error. Please log in again.');
        return;
      }
      
      console.log(`Updating application ${applicationId} to status: ${newStatus}`);
      console.log('Application ID type:', typeof applicationId);
      console.log('Application ID length:', applicationId?.length);
      console.log('Selected application object:', selectedApplication);
      
      // Add timeout to prevent hanging requests
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout - please try again')), 30000)
      );
      
      const response = await Promise.race([
        VendorApplicationService.updateApplicationStatus(token, applicationId, newStatus),
        timeoutPromise
      ]);
      
      if (response.success) {
        console.log('Status update successful, refreshing data...');
        await fetchDashboardData(true);
        setShowApplicationModal(false);
        setSelectedApplication(null);
        
        // Show success message
        const statusMessages = {
          'approved': 'Application approved successfully!',
          'rejected': 'Application rejected successfully!',
          'on_hold': 'Application put on hold successfully!',
          'needs_info': 'Application marked as needs info successfully!',
          'under_review': 'Application marked as under review successfully!'
        };
        
        alert(statusMessages[newStatus] || 'Status updated successfully!');
      } else {
        console.error('Failed to update application status:', response.message);
        const errorMessage = response.message || 'Unknown error occurred';
        
        // Handle verification progress error specifically
        if (response.message && response.message.includes('All review sections must be completed')) {
          alert(`❌ Cannot approve: All verification sections must be completed (${verificationProgress}% complete).\n\nPlease use the verification checkmarks beside each section to mark them as verified, then try approving again.`);
        } else if (response.message && response.message.includes('Application not found')) {
          alert(`❌ Application not found: The application may have been deleted or moved.\n\nPlease refresh the page to get the latest data.`);
          // Refresh the data
          await fetchDashboardData(true);
        } else {
          alert(`Failed to update status: ${errorMessage}`);
        }
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      const errorMessage = error.message || 'Network error occurred';
      alert(`Error updating status: ${errorMessage}`);
    } finally {
      setIsUpdatingStatus(false);
      setUpdatingApplicationId(null);
    }
  };

  // Handle Delete Application
  const handleDeleteApplication = async (applicationId) => {
    try {
      setIsDeleting(true);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:5001/api/vendor-applications/admin/applications/${applicationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        await fetchDashboardData(true);
        setShowDeleteConfirm(false);
        setApplicationToDelete(null);
        alert('Application deleted successfully!');
      } else {
        console.error('Failed to delete application');
        alert('Failed to delete application. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting application:', error);
      alert('Error deleting application. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Bulk Delete Applications
  const handleBulkDeleteApplications = async () => {
    try {
      setIsBulkDeleting(true);
      const token = localStorage.getItem('adminToken');
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:5001/api/vendor-applications/admin/applications/bulk-delete`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          applicationIds: selectedApplications
        })
      });

      if (response.ok) {
        await fetchDashboardData(true);
        setSelectedApplications([]);
        setShowBulkDeleteConfirm(false);
        alert(`${selectedApplications.length} applications deleted successfully!`);
      } else {
        console.error('Failed to delete applications');
        alert('Failed to delete applications. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting applications:', error);
      alert('Error deleting applications. Please try again.');
    } finally {
      setIsBulkDeleting(false);
    }
  };

  // Handle Application Selection
  const handleApplicationSelect = (applicationId) => {
    setSelectedApplications(prev => 
      prev.includes(applicationId) 
        ? prev.filter(id => id !== applicationId)
        : [...prev, applicationId]
    );
  };

  // Handle Select All
  const handleSelectAll = () => {
    if (selectedApplications.length === filteredApplications.length) {
      setSelectedApplications([]);
    } else {
      setSelectedApplications(filteredApplications.map(app => app.id));
    }
  };

  // Show Delete Confirmation
  const showDeleteConfirmation = (application) => {
    setApplicationToDelete(application);
    setShowDeleteConfirm(true);
  };

  // Copy to Clipboard
  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleViewDocuments = (documents, type) => {
    setCurrentDocuments(documents);
    setDocumentType(type);
    setShowDocumentModal(true);
  };

  const handleDownloadDocument = async (documentPath, documentType = 'document') => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        console.error('No admin token found');
        return;
      }

      // First try to generate signed URL for the document
      try {
        const response = await fetch('http://localhost:5001/api/vendor-applications/admin/generate-signed-url', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            bucketName: getBucketName(documentType),
            filePath: documentPath,
            expiresIn: 3600
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data.signedUrl) {
            window.open(data.data.signedUrl, '_blank');
            return;
          }
        }
      } catch (signedUrlError) {
        console.warn('Failed to generate signed URL, trying direct access:', signedUrlError);
      }

      // Fallback: try direct document access with authorization header
      const fallbackUrl = `http://localhost:5001/api/vendor-applications/documents/${selectedApplication.id}/${encodeURIComponent(documentPath)}`;
      
      // Create a form to submit with authorization header
      const form = document.createElement('form');
      form.method = 'GET';
      form.action = fallbackUrl;
      form.target = '_blank';
      
      // Add authorization header via a hidden input (this won't work for GET, so we'll use fetch)
      try {
        const directResponse = await fetch(fallbackUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (directResponse.ok) {
          // If it's a redirect or file, open the URL directly
          window.open(fallbackUrl, '_blank');
        } else {
          console.error('Direct access failed:', directResponse.status);
          // Last resort: open URL without auth (might fail)
          window.open(fallbackUrl, '_blank');
        }
      } catch (directError) {
        console.error('Direct access error:', directError);
        // Last resort: open URL without auth (might fail)
        window.open(fallbackUrl, '_blank');
      }

    } catch (error) {
      console.error('Error accessing document:', error);
      // Last resort: try to open the URL directly
      const fallbackUrl = `http://localhost:5001/api/vendor-applications/documents/${selectedApplication.id}/${encodeURIComponent(documentPath)}`;
      window.open(fallbackUrl, '_blank');
    }
  };

  const getBucketName = (documentType) => {
    switch (documentType) {
      case 'business_license':
        return 'vendor-licenses';
      case 'insurance_certificate':
        return 'vendor-insurance';
      case 'tax_forms':
        return 'vendor-tax-forms';
      case 'portfolio_image':
        return 'vendor-portfolio';
      case 'additional_document':
        return 'vendor-additional-documents';
      default:
        return 'vendor-additional-documents';
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/adminlogin');
  };

  // Simplified Sidebar Navigation Items
  const navigationItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, active: true },
    { id: 'applications', label: 'Applications', icon: FileText, badge: Array.isArray(vendorApplications) ? vendorApplications.filter(app => app.status === 'pending').length : 0 },
    { id: 'vendors', label: 'Vendors', icon: Briefcase },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'services', label: 'Services', icon: Package },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'emails', label: 'Emails', icon: MailIcon },
    { id: 'supports', label: 'Supports', icon: HelpCircle },
    { id: 'analytics', label: 'Analytics', icon: AnalyticsIcon }
  ];

  // Filter Applications
  const filteredApplications = Array.isArray(vendorApplications) ? vendorApplications.filter(app => {
    // Search filter
    const matchesSearch = !searchQuery || 
      app.company_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.contact_person_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.primary_email?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = activeStatusFilter === 'all' || app.status === activeStatusFilter;
    
    return matchesSearch && matchesStatus;
  }) : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 80 : 280 }}
        className="bg-white shadow-lg border-r border-gray-200 flex flex-col"
      >
        {/* Logo Section */}
        <div className="p-4 border-b border-gray-200">
          {sidebarCollapsed ? (
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center bg-gray-50 p-1">
                <img src={logo} alt="FixMate Logo" className="w-full h-full object-contain" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-16 h-12 rounded-lg flex items-center justify-center bg-gray-50 p-1 flex-shrink-0">
                <img src={logo} alt="FixMate Logo" className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg font-bold text-gray-900 truncate">Admin Panel</h1>
                <p className="text-xs text-gray-500 truncate">Management Dashboard</p>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        {!sidebarCollapsed && (
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <motion.button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  whileHover={{ x: 4 }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon size={20} className="flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <div key={`nav-content-${item.id}`}>
                      <span className="font-medium flex-1">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {!sidebarCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>

        {/* Collapse Toggle */}
        <div className="p-4">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-700 hover:bg-gray-50 rounded-lg transition-all"
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            {!sidebarCollapsed && <span className="font-medium">Collapse</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-xs text-gray-500">Home / Analytic</p>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Date Range */}
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <Calendar size={14} />
                <span>August 1, 2020 - August 31, 2020</span>
              </div>

              {/* Notifications */}
              <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
                <Bell size={18} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  2
                </span>
              </button>

              {/* Messages */}
              <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
                <MessageSquare size={18} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  2
                </span>
              </button>

              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold text-xs">A</span>
                </div>
                <span className="text-xs font-medium text-gray-700">Admin User</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-6 bg-gray-50">
          <AnimatePresence mode="wait">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Top Row - Charts and Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Stock Details Chart */}
                  <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-900">Stoke Details</h3>
                      <select className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option>Show By Month</option>
                        <option>Show By Week</option>
                        <option>Show By Year</option>
                      </select>
                    </div>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={stockData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="month" stroke="#666" />
                          <YAxis stroke="#666" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'white', 
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }} 
                          />
                          <Bar dataKey="desktops" fill="#8884d8" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="laptops" fill="#82ca9d" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="tablets" fill="#ffc658" radius={[4, 4, 0, 0]} />
                        </RechartsBarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* User Registration Cards */}
                  <div className="space-y-4">
                    {[
                      { title: 'User Registrations', value: '2455', color: 'from-pink-500 to-pink-600', icon: Users },
                      { title: 'User Registrations', value: '2455', color: 'from-blue-500 to-blue-600', icon: Users },
                      { title: 'User Registrations', value: '2455', color: 'from-purple-500 to-purple-600', icon: Users },
                      { title: 'User Registrations', value: '2455', color: 'from-indigo-500 to-indigo-600', icon: Users }
                    ].map((card, index) => {
                      const Icon = card.icon;
                      return (
                        <motion.div
                          key={index}
                          whileHover={{ y: -2 }}
                          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900">{card.value}</h3>
                              <p className="text-sm text-gray-600">{card.title}</p>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* CRM Reports Card */}
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl shadow-lg p-8 text-white">
                  <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Create CRM Reports</h3>
                  <p className="text-purple-100 mb-4">Outlines keep you and honest indulging honest.</p>
                  <button className="text-white hover:text-purple-200 font-semibold flex items-center gap-1">
                    Read More <ArrowUpRight size={16} />
                  </button>
                </div>
                <div className="flex gap-2">
                  <div className="w-16 h-16 bg-purple-500/30 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-8 h-8" />
                  </div>
                  <div className="w-16 h-16 bg-purple-500/30 rounded-lg flex items-center justify-center">
                    <PieChart className="w-8 h-8" />
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* New Users List */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">New Users</h3>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="text"
                        placeholder="Search users..."
                        className="pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-40"
                      />
                    </div>
                    <button className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-100">
                      Show By All
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {users.filter(user => user && user.id).slice(0, 5).map((user, index) => (
                    <motion.div
                      key={user.id}
                      whileHover={{ x: 4 }}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-semibold text-sm">
                            {user.full_name?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.full_name}</p>
                          <p className="text-sm text-gray-500">{user.role}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
                          <Edit size={16} />
                        </button>
                        <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Sales Progress */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales of the last week</h3>
                
                {/* Circular Progress */}
                <div className="flex flex-col items-center mb-6">
                  <div className="relative w-32 h-32">
                    <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="none"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#8b5cf6"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - 0.74)}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-900">74%</span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">Progress</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Most Sales</span>
                    <BarChart3 className="w-4 h-4 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500">Authors with the best sales</p>
                  
                  <div className="pt-2 border-t border-gray-200">
                    <p className="text-sm font-medium text-gray-700">Total sales lead</p>
                    <p className="text-xs text-green-600 mt-1">40% increased on week-to-week reports</p>
                  </div>
                </div>
              </div>

              {/* Sales Details */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Sales Details</h3>
                <div className="space-y-4">
                  {[
                    { icon: ShoppingBag, label: '$2,034 Author Sales', color: 'text-blue-600' },
                    { icon: BarChart3, label: '$706 Commision', color: 'text-green-600' },
                    { icon: ShoppingBag, label: '$49 Average Bid', color: 'text-purple-600' },
                    { icon: CheckSquare, label: '$5.8M All Time Sales', color: 'text-orange-600' }
                  ].map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <div key={index} className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gray-50 ${item.color}`}>
                          <Icon size={16} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{item.label}</span>
                      </div>
                    );
                  })}
                </div>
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
              <h2 className="text-2xl font-bold text-gray-900">Vendor Applications</h2>
              <p className="text-sm text-gray-600 mt-1">Review and manage vendor applications</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
              {/* Filter Tabs */}
              <div className="border-b border-gray-200 px-6 pt-6">
                <div className="flex gap-4">
                  {['all', 'pending', 'on_hold', 'approved', 'rejected'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setActiveStatusFilter(status)}
                      className={`px-3 py-1.5 text-sm font-semibold capitalize border-b-2 transition-colors ${
                        activeStatusFilter === status
                          ? 'border-green-500 text-green-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {status === 'on_hold' ? 'On Hold' : status}
                      {status === 'all' && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-gray-100 text-gray-700 rounded-full">
                          {Array.isArray(vendorApplications) ? vendorApplications.length : 0}
                        </span>
                      )}
                      {status === 'pending' && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-orange-100 text-orange-700 rounded-full">
                          {Array.isArray(vendorApplications) ? vendorApplications.filter(app => app.status === 'pending').length : 0}
                        </span>
                      )}
                      {status === 'on_hold' && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded-full">
                          {Array.isArray(vendorApplications) ? vendorApplications.filter(app => app.status === 'on_hold').length : 0}
                        </span>
                      )}
                      {status === 'approved' && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-green-100 text-green-700 rounded-full">
                          {Array.isArray(vendorApplications) ? vendorApplications.filter(app => app.status === 'approved').length : 0}
                        </span>
                      )}
                      {status === 'rejected' && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-red-100 text-red-700 rounded-full">
                          {Array.isArray(vendorApplications) ? vendorApplications.filter(app => app.status === 'rejected').length : 0}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bulk Actions */}
              {filteredApplications.length > 0 && (
                <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedApplications.length === filteredApplications.length && filteredApplications.length > 0}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Select All ({selectedApplications.length}/{filteredApplications.length})
                      </span>
                    </label>
                    {selectedApplications.length > 0 && (
                      <button
                        onClick={() => setShowBulkDeleteConfirm(true)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium flex items-center gap-2"
                      >
                        <Trash2 size={16} />
                        Delete Selected ({selectedApplications.length})
                      </button>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    {selectedApplications.length > 0 && `${selectedApplications.length} selected`}
                  </div>
                </div>
              )}

              {/* Applications List */}
              <div className="p-6">
                <div className="space-y-3">
                  {filteredApplications.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-base font-semibold text-gray-900 mb-2">No applications found</h3>
                      <p className="text-sm text-gray-600">There are no vendor applications at the moment.</p>
                    </div>
                  ) : (
                    filteredApplications.filter(app => app && app.id).map((app) => (
                      <motion.div
                        key={app.id}
                        whileHover={{ x: 4 }}
                        className={`flex items-center justify-between p-5 rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-md transition-all ${
                          updatingApplicationId === app.id 
                            ? 'cursor-not-allowed opacity-75' 
                            : 'cursor-pointer'
                        } ${selectedApplications.includes(app.id) ? 'bg-blue-50 border-blue-300' : ''}`}
                        onClick={() => {
                          if (updatingApplicationId !== app.id) {
                            setSelectedApplication(app);
                            setShowApplicationModal(true);
                            loadVerificationChecklist(app.id);
                          }
                        }}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <input
                            type="checkbox"
                            checked={selectedApplications.includes(app.id)}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleApplicationSelect(app.id);
                            }}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-bold text-gray-900 text-base">{app.company_name}</h4>
                            <div className="flex items-center gap-4 mt-1 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <UserCheck size={12} />
                                {app.contact_person_name}
                              </span>
                              <span className="flex items-center gap-1">
                                <Mail size={12} />
                                {app.primary_email}
                              </span>
                              <span className="flex items-center gap-1">
                                <Phone size={12} />
                                {app.primary_phone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            app.status === 'pending'
                              ? 'bg-orange-100 text-orange-700'
                              : app.status === 'on_hold'
                              ? 'bg-yellow-100 text-yellow-700'
                              : app.status === 'approved'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {updatingApplicationId === app.id ? (
                              <div className="flex items-center gap-1">
                                <div className="w-2 h-2 border border-current border-t-transparent rounded-full animate-spin"></div>
                                Processing...
                              </div>
                            ) : (
                              app.status === 'on_hold' ? 'On Hold' : app.status
                            )}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              showDeleteConfirmation(app);
                            }}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Application"
                          >
                            <Trash2 size={16} />
                          </button>
                          <ChevronRight size={18} className="text-gray-400" />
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
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Vendors</h2>
              <p className="text-gray-600 mt-1">Manage vendor accounts and information</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Vendors Management</h3>
                <p className="text-gray-600">Vendor management functionality will be implemented here.</p>
              </div>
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
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Users</h2>
              <p className="text-gray-600 mt-1">Manage user accounts and permissions</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">User Management</h3>
                <p className="text-gray-600">User management functionality will be implemented here.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <motion.div
            key="services"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Services</h2>
              <p className="text-gray-600 mt-1">Manage available services and categories</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Services Management</h3>
                <p className="text-gray-600">Services management functionality will be implemented here.</p>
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
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Settings</h2>
              <p className="text-gray-600 mt-1">Configure system settings and preferences</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">System Settings</h3>
                <p className="text-gray-600">Settings configuration will be implemented here.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Emails Tab */}
        {activeTab === 'emails' && (
          <motion.div
            key="emails"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Emails</h2>
              <p className="text-gray-600 mt-1">Manage email templates and notifications</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <MailIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Email Management</h3>
                <p className="text-gray-600">Email management functionality will be implemented here.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Supports Tab */}
        {activeTab === 'supports' && (
          <motion.div
            key="supports"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Supports</h2>
              <p className="text-gray-600 mt-1">Manage support tickets and customer service</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Support Management</h3>
                <p className="text-gray-600">Support management functionality will be implemented here.</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            key="analytics"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Analytics</h2>
              <p className="text-gray-600 mt-1">View detailed analytics and reports</p>
            </div>
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="text-center py-12">
                <AnalyticsIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Analytics Dashboard</h3>
                <p className="text-gray-600">Analytics and reporting functionality will be implemented here.</p>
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
                <h2 className="text-xl font-bold text-gray-900">{selectedApplication.company_name}</h2>
                <p className="text-sm text-gray-600">{selectedApplication.contact_person_name}</p>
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
              {/* Status Badge and Verification Progress */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    selectedApplication.status === 'pending'
                      ? 'bg-orange-100 text-orange-700'
                      : selectedApplication.status === 'on_hold'
                      ? 'bg-yellow-100 text-yellow-700'
                      : selectedApplication.status === 'approved'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedApplication.status === 'on_hold' ? 'On Hold' : selectedApplication.status}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-600">Verification Progress:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${
                            verificationProgress === 100 
                              ? 'bg-gradient-to-r from-green-500 to-green-600' 
                              : 'bg-gradient-to-r from-blue-500 to-green-500'
                          }`}
                          style={{ width: `${verificationProgress}%` }}
                        />
                      </div>
                      <span className={`text-xs font-medium ${
                        verificationProgress === 100 ? 'text-green-700' : 'text-gray-700'
                      }`}>
                        {verificationProgress}%
                      </span>
                      {verificationProgress === 100 && (
                        <CheckCircle size={14} className="text-green-600" />
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500">
                  Applied: {new Date(selectedApplication.created_at).toLocaleDateString()}
                </div>
              </div>

              {/* Verification Complete Message */}
              {verificationProgress === 100 && selectedApplication.status === 'pending' && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle size={20} className="text-green-600" />
                    <div>
                      <h4 className="text-sm font-semibold text-green-800">All verification sections completed!</h4>
                      <p className="text-xs text-green-700">This application is ready for approval.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Company Information */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Company Information</h3>
                  <button
                    onClick={() => handleChecklistUpdate(selectedApplication.id, 'business_information', !verificationChecklist.business_information?.checked)}
                    disabled={isUpdatingChecklist}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      verificationChecklist.business_information?.checked
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                    } ${isUpdatingChecklist ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isUpdatingChecklist ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : verificationChecklist.business_information?.checked ? (
                      <CheckCircle size={14} />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    {verificationChecklist.business_information?.checked ? 'Verified' : 'Verify'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Company Name</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.company_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Business Type</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.business_type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Tax ID</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.tax_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Business License</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.business_license}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Years in Business</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.years_in_business}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Business Size</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.business_size || 'Not specified'}</p>
                  </div>
                </div>
                {selectedApplication.company_description && (
                  <div className="mt-4">
                    <p className="text-xs text-gray-500">Company Description</p>
                    <p className="text-sm text-gray-900 mt-1">{selectedApplication.company_description}</p>
                  </div>
                )}
              </div>

              {/* Contact Information */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Contact Information</h3>
                  <button
                    onClick={() => handleChecklistUpdate(selectedApplication.id, 'contact_information', !verificationChecklist.contact_information?.checked)}
                    disabled={isUpdatingChecklist}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      verificationChecklist.contact_information?.checked
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                    } ${isUpdatingChecklist ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isUpdatingChecklist ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : verificationChecklist.contact_information?.checked ? (
                      <CheckCircle size={14} />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    {verificationChecklist.contact_information?.checked ? 'Verified' : 'Verify'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Mail className="text-green-600" size={18} />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Primary Email</p>
                      <p className="text-sm font-medium text-gray-900">{selectedApplication.primary_email}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(selectedApplication.primary_email, 'email')}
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
                    <Phone className="text-green-600" size={18} />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Primary Phone</p>
                      <p className="text-sm font-medium text-gray-900">{selectedApplication.primary_phone}</p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(selectedApplication.primary_phone, 'phone')}
                      className="p-2 hover:bg-white rounded-lg transition-colors"
                    >
                      {copiedField === 'phone' ? (
                        <Check size={16} className="text-green-600" />
                      ) : (
                        <Copy size={16} className="text-gray-400" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <User className="text-green-600" size={18} />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Contact Person</p>
                      <p className="text-sm font-medium text-gray-900">{selectedApplication.contact_person_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Briefcase className="text-green-600" size={18} />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Job Title</p>
                      <p className="text-sm font-medium text-gray-900">{selectedApplication.job_title || 'Not specified'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 md:col-span-2">
                    <MapPin className="text-green-600" size={18} />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500">Business Address</p>
                      <p className="text-sm font-medium text-gray-900">
                        {selectedApplication.business_address}, {selectedApplication.city}, {selectedApplication.state} {selectedApplication.zip_code}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Services Information */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Services Information</h3>
                  <button
                    onClick={() => handleChecklistUpdate(selectedApplication.id, 'service_details', !verificationChecklist.service_details?.checked)}
                    disabled={isUpdatingChecklist}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      verificationChecklist.service_details?.checked
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                    } ${isUpdatingChecklist ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isUpdatingChecklist ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : verificationChecklist.service_details?.checked ? (
                      <CheckCircle size={14} />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    {verificationChecklist.service_details?.checked ? 'Verified' : 'Verify'}
                  </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500">Services Offered</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.isArray(selectedApplication.services_offered) ? 
                        selectedApplication.services_offered.filter(service => service && service.trim()).map((service, index) => (
                          <span key={`service-${index}-${service || 'empty'}`} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            {service}
                          </span>
                        )) : (
                          <span className="text-sm text-gray-900">{selectedApplication.services_offered || 'Not specified'}</span>
                        )
                      }
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Service Areas</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.isArray(selectedApplication.service_areas) ? 
                        selectedApplication.service_areas.filter(area => area && area.trim()).map((area, index) => (
                          <span key={`area-${index}-${area || 'empty'}`} className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                            {area}
                          </span>
                        )) : (
                          <span className="text-sm text-gray-900">{selectedApplication.service_areas || 'Not specified'}</span>
                        )
                      }
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Specializations</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.isArray(selectedApplication.specializations) ? 
                        selectedApplication.specializations.filter(spec => spec && spec.trim()).map((spec, index) => (
                          <span key={`spec-${index}-${spec || 'empty'}`} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                            {spec}
                          </span>
                        )) : (
                          <span className="text-sm text-gray-900">{selectedApplication.specializations || 'Not specified'}</span>
                        )
                      }
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Certifications</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {Array.isArray(selectedApplication.certifications) ? 
                        selectedApplication.certifications.filter(cert => cert && cert.trim()).map((cert, index) => (
                          <span key={`cert-${index}-${cert || 'empty'}`} className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                            {cert}
                          </span>
                        )) : (
                          <span className="text-sm text-gray-900">{selectedApplication.certifications || 'Not specified'}</span>
                        )
                      }
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Financial Information</h3>
                  <button
                    onClick={() => handleChecklistUpdate(selectedApplication.id, 'financial_information', !verificationChecklist.financial_information?.checked)}
                    disabled={isUpdatingChecklist}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      verificationChecklist.financial_information?.checked
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                    } ${isUpdatingChecklist ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isUpdatingChecklist ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : verificationChecklist.financial_information?.checked ? (
                      <CheckCircle size={14} />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    {verificationChecklist.financial_information?.checked ? 'Verified' : 'Verify'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Tax ID</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.tax_id || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Business License Number</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.business_license || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Years in Business</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.years_in_business || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Business Size</p>
                    <p className="text-sm font-semibold text-gray-900">{selectedApplication.business_size || 'Not specified'}</p>
                  </div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-gray-900">Documents & Files</h3>
                  <button
                    onClick={() => handleChecklistUpdate(selectedApplication.id, 'documents_verification', !verificationChecklist.documents_verification?.checked)}
                    disabled={isUpdatingChecklist}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      verificationChecklist.documents_verification?.checked
                        ? 'bg-green-100 text-green-700 border border-green-300'
                        : 'bg-gray-100 text-gray-600 border border-gray-300 hover:bg-gray-200'
                    } ${isUpdatingChecklist ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isUpdatingChecklist ? (
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                    ) : verificationChecklist.documents_verification?.checked ? (
                      <CheckCircle size={14} />
                    ) : (
                      <CheckSquare size={14} />
                    )}
                    {verificationChecklist.documents_verification?.checked ? 'Verified' : 'Verify'}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Business License */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Business License</h4>
                    {selectedApplication.business_license_file ? (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-600 truncate max-w-full" title={selectedApplication.business_license_file}>
                          File: {selectedApplication.business_license_file}
                        </p>
                        <button 
                          onClick={() => handleDownloadDocument(selectedApplication.business_license_file, 'business_license')}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
                        >
                          View Document
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500">No file uploaded</p>
                        <button 
                          disabled
                          className="text-gray-400 text-xs font-medium px-2 py-1 border border-gray-200 rounded-md cursor-not-allowed"
                        >
                          View Document
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Insurance Certificate */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Insurance Certificate</h4>
                    {selectedApplication.insurance_certificate ? (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-600 truncate max-w-full" title={selectedApplication.insurance_certificate}>
                          File: {selectedApplication.insurance_certificate}
                        </p>
                        <button 
                          onClick={() => handleDownloadDocument(selectedApplication.insurance_certificate, 'insurance_certificate')}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
                        >
                          View Document
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500">No file uploaded</p>
                        <button 
                          disabled
                          className="text-gray-400 text-xs font-medium px-2 py-1 border border-gray-200 rounded-md cursor-not-allowed"
                        >
                          View Document
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tax Forms */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Tax Forms</h4>
                    {selectedApplication.tax_forms ? (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-600 truncate max-w-full" title={selectedApplication.tax_forms}>
                          File: {selectedApplication.tax_forms}
                        </p>
                        <button 
                          onClick={() => handleDownloadDocument(selectedApplication.tax_forms, 'tax_forms')}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
                        >
                          View Document
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs text-gray-500">No file uploaded</p>
                        <button 
                          disabled
                          className="text-gray-400 text-xs font-medium px-2 py-1 border border-gray-200 rounded-md cursor-not-allowed"
                        >
                          View Document
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Portfolio Images */}
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Portfolio Images</h4>
                    {(() => {
                      const portfolioImages = typeof selectedApplication.portfolio_images === 'string' 
                        ? JSON.parse(selectedApplication.portfolio_images || '[]').filter(img => img && img.trim())
                        : (selectedApplication.portfolio_images || []).filter(img => img && img.trim());
                      
                      return portfolioImages.length > 0 ? (
                        <div className="space-y-2">
                          <p className="text-xs text-gray-600">{portfolioImages.length} image(s)</p>
                          <button 
                            onClick={() => handleViewDocuments(portfolioImages, 'portfolio')}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
                          >
                            View Images
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-gray-500">No images uploaded</p>
                          <button 
                            disabled
                            className="text-gray-400 text-xs font-medium px-2 py-1 border border-gray-200 rounded-md cursor-not-allowed"
                          >
                            View Images
                          </button>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Additional Documents */}
                  <div className="border border-gray-200 rounded-lg p-4 md:col-span-2">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Additional Documents</h4>
                    {(() => {
                      const additionalDocs = typeof selectedApplication.additional_documents === 'string' 
                        ? JSON.parse(selectedApplication.additional_documents || '[]').filter(doc => doc && doc.trim())
                        : (selectedApplication.additional_documents || []).filter(doc => doc && doc.trim());
                      
                      return additionalDocs.length > 0 ? (
                        <div className="space-y-2">
                          <p className="text-xs text-gray-600">{additionalDocs.length} document(s)</p>
                          <button 
                            onClick={() => handleViewDocuments(additionalDocs, 'additional')}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors"
                          >
                            View Documents
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-xs text-gray-500">No additional documents uploaded</p>
                          <button 
                            disabled
                            className="text-gray-400 text-xs font-medium px-2 py-1 border border-gray-200 rounded-md cursor-not-allowed"
                          >
                            View Documents
                          </button>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                {selectedApplication.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'approved')}
                      disabled={isUpdatingStatus}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={14} />
                          Approve
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'on_hold')}
                      disabled={isUpdatingStatus}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <Clock size={14} />
                          On Hold
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'rejected')}
                      disabled={isUpdatingStatus}
                      className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <XCircle size={14} />
                          Reject
                        </>
                      )}
                    </button>
                  </>
                )}
                
                {/* Status change buttons for non-pending applications */}
                {selectedApplication.status !== 'pending' && (
                  <>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'approved')}
                      disabled={isUpdatingStatus}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs ${
                        selectedApplication.status === 'approved' 
                          ? 'bg-green-100 text-green-700 border border-green-300' 
                          : 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                      }`}
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <CheckCircle size={14} />
                          {selectedApplication.status === 'approved' ? 'Approved' : 'Approve'}
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'on_hold')}
                      disabled={isUpdatingStatus}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs ${
                        selectedApplication.status === 'on_hold' 
                          ? 'bg-yellow-100 text-yellow-700 border border-yellow-300' 
                          : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white'
                      }`}
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <Clock size={14} />
                          {selectedApplication.status === 'on_hold' ? 'On Hold' : 'Put On Hold'}
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'rejected')}
                      disabled={isUpdatingStatus}
                      className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed text-xs ${
                        selectedApplication.status === 'rejected' 
                          ? 'bg-red-100 text-red-700 border border-red-300' 
                          : 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                      }`}
                    >
                      {isUpdatingStatus ? (
                        <>
                          <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          <XCircle size={14} />
                          {selectedApplication.status === 'rejected' ? 'Rejected' : 'Reject'}
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Document Modal */}
      <AnimatePresence>
        {showDocumentModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDocumentModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold text-gray-900">
                  {documentType === 'portfolio' ? 'Portfolio Images' : 'Additional Documents'}
                </h2>
                <button
                  onClick={() => setShowDocumentModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {currentDocuments.map((doc, index) => {
                    const docKey = typeof doc === 'string' ? doc : doc.url || doc.fileKey || `doc-${index}`;
                    const docName = typeof doc === 'string' ? doc.split('/').pop() : (doc.name || doc.fileName || doc.url?.split('/').pop() || `Document ${index + 1}`);
                    const docType = documentType === 'portfolio' ? 'portfolio_image' : 'additional_document';
                    const uniqueKey = `${docType}-${index}-${docKey || 'unknown'}-${docName || 'unnamed'}`;
                    
                    return (
                      <div key={uniqueKey} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900 truncate">
                            {docName}
                          </h4>
                          <button
                            onClick={() => handleDownloadDocument(docKey, docType)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium px-2 py-1 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
                          >
                            View
                          </button>
                        </div>
                        <p className="text-xs text-gray-500 truncate">{docKey}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bulk Delete Confirmation Modal */}
      <AnimatePresence>
        {showBulkDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowBulkDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Delete Applications</h3>
                  <p className="text-xs text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to delete <strong>{selectedApplications.length}</strong> selected applications?
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  This will permanently remove the applications and all associated data.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowBulkDeleteConfirm(false)}
                  className="flex-1 px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDeleteApplications}
                  disabled={isBulkDeleting}
                  className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                >
                  {isBulkDeleting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} />
                      Delete All
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && applicationToDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">Delete Application</h3>
                  <p className="text-xs text-gray-600">This action cannot be undone</p>
                </div>
              </div>
              
              <div className="mb-6">
                <p className="text-sm text-gray-700">
                  Are you sure you want to delete the application for <strong>{applicationToDelete.company_name}</strong>?
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  This will permanently remove the application and all associated data.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-3 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteApplication(applicationToDelete.id)}
                  disabled={isDeleting}
                  className="flex-1 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={14} />
                      Delete
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AnimatePresence>
  </div>
);
};

export default AdminDashboard;