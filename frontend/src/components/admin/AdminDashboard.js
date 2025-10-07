import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import VendorApplicationService from '../../services/vendorApplicationService';
import { 
  getSecureFileUrl, 
  sanitizePortfolioImages, 
  sanitizeAdditionalDocuments 
} from '../../utils/secureFileUrl';
import {
  BarChart3,
  Users,
  UserCheck,
  Briefcase,
  DollarSign,
  TrendingUp,
  Activity,
  Clock,
  CheckCircle,
  AlertCircle,
  LogOut,
  Settings,
  Bell,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Wrench,
  Calendar,
  Star,
  MapPin,
  Shield,
  ChevronLeft,
  ChevronRight,
  FileText,
  Copy,
  Check
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vendorApplications, setVendorApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [currentPage, setCurrentPage] = useState({
    users: 1,
    vendors: 1,
    approvals: 1
  });
  const [itemsPerPage] = useState(10);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedApplications, setSelectedApplications] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reviewChecklist, setReviewChecklist] = useState(null);
  const [reviewProgress, setReviewProgress] = useState(0);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const navigate = useNavigate();

  const fetchDashboardData = useCallback(async (forceRefresh = false) => {
    try {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        navigate('/adminlogin');
        return;
      }

      // Set refreshing state for manual refresh
      if (forceRefresh) {
        setIsRefreshing(true);
        // Only clear data for manual refresh, not auto-refresh
        if (forceRefresh === 'manual') {
          setVendorApplications([]);
          setVendors([]);
          console.log('🔄 Manual refresh - clearing cached data...');
        } else {
          console.log('🔄 Auto-refresh - keeping existing data...');
        }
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
        } else {
          // Use mock data if API fails
          setStats({
            overview: {
              totalUsers: 0,
              totalVendors: 0,
              totalServices: 0,
              totalBookings: 0,
              revenue: 0,
              activeBookings: 0,
              pendingApprovals: 0
            }
          });
        }
      } catch (statsError) {
        console.warn('Failed to fetch dashboard stats:', statsError);
        setStats({
          overview: {
            totalUsers: 0,
            totalVendors: 0,
            totalServices: 0,
            totalBookings: 0,
            revenue: 0,
            activeBookings: 0,
            pendingApprovals: 0
          }
        });
      }

      // Fetch users
      try {
        const usersResponse = await fetch('http://localhost:5001/api/admin/users', { headers });
        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData.data.users);
        } else {
          setUsers([]);
        }
      } catch (usersError) {
        console.warn('Failed to fetch users:', usersError);
        setUsers([]);
      }

      // Fetch vendors
      try {
        const vendorsResponse = await fetch('http://localhost:5001/api/admin/vendors', { headers });
        if (vendorsResponse.ok) {
          const vendorsData = await vendorsResponse.json();
          setVendors(vendorsData.data.vendors);
        } else {
          // Only clear data if this is a manual refresh
          if (forceRefresh === 'manual') {
            setVendors([]);
          }
        }
      } catch (vendorsError) {
        console.warn('Failed to fetch vendors:', vendorsError);
        // Only clear data if this is a manual refresh
        if (forceRefresh === 'manual') {
          setVendors([]);
        }
      }

      // Fetch vendor applications from Supabase (primary source)
      try {
        const applicationsData = await VendorApplicationService.getApplications(token);
        if (applicationsData.success && applicationsData.data.applications) {
          setVendorApplications(applicationsData.data.applications);
          console.log(`✅ Loaded ${applicationsData.data.applications.length} applications from Supabase`);
        } else {
          console.warn('No applications returned from Supabase');
          setVendorApplications([]);
        }
      } catch (appError) {
        console.error('Failed to fetch vendor applications from Supabase:', appError);
        
        // Fallback to local storage only if Supabase fails
        try {
          const localResponse = await fetch(`http://localhost:5001/api/vendor-applications/local-applications?t=${Date.now()}&refresh=${Math.random()}`);
          if (localResponse.ok) {
            const localData = await localResponse.json();
            if (localData.success && localData.data.applications) {
              setVendorApplications(localData.data.applications);
              console.log(`⚠️ Loaded ${localData.data.applications.length} applications from local fallback`);
            }
          }
        } catch (localError) {
          console.error('Both Supabase and local storage failed:', localError);
          setVendorApplications([]);
        }
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Auto-refresh data every 2 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardData('auto');
    }, 120000); // 2 minutes

    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/adminlogin');
  };

  const handleVendorStatusUpdate = async (vendorId, status) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5001/api/admin/vendors/${vendorId}/status`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        // Refresh vendor data
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Error updating vendor status:', error);
    }
  };

  const handleApplicationStatusUpdate = async (applicationId, status, adminNotes = '', adminFeedback = '') => {
    try {
      const token = localStorage.getItem('adminToken');
      const result = await VendorApplicationService.updateApplicationStatus(token, applicationId, status, adminNotes, adminFeedback);

      if (result.success) {
        alert(`Application ${status}! Vendor will receive an email notification.`);
        // Refresh applications data
        fetchDashboardData();
        setShowApplicationModal(false);
        setSelectedApplication(null);
        setReviewChecklist(null);
        setReviewProgress(0);
      } else {
        // Show validation error if checklist incomplete
        if (result.checklistRequired) {
          alert(`Cannot ${status} application:\n\n${result.message}\n\nCurrent Progress: ${result.currentProgress}%\nRequired: ${result.requiredProgress}%`);
        } else {
          alert('Failed to update status: ' + result.message);
        }
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      alert('Error updating application status');
    }
  };

  const handleViewApplication = async (applicationId) => {
    try {
      const token = localStorage.getItem('adminToken');
      const result = await VendorApplicationService.getApplicationDetails(token, applicationId);

      if (result.success) {
        setSelectedApplication(result.data);
        setShowApplicationModal(true);
        
        // Load review checklist
        const checklist = result.data.review_checklist || {};
        const progress = result.data.review_progress || 0;
        setReviewChecklist(checklist);
        setReviewProgress(progress);
      }
    } catch (error) {
      console.error('Error fetching application details:', error);
    }
  };

  const handleChecklistToggle = async (section, checked) => {
    if (!selectedApplication) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(
        `http://localhost:5001/api/vendor-applications/admin/applications/${selectedApplication.id}/checklist/${section}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ checked })
        }
      );

      const result = await response.json();

      if (result.success) {
        setReviewChecklist(result.data.checklist);
        setReviewProgress(result.data.progress);
      } else {
        alert('Failed to update checklist');
      }
    } catch (error) {
      console.error('Error updating checklist:', error);
      alert('Error updating checklist');
    }
  };

  const handleSelectApplication = (applicationId) => {
    setSelectedApplications(prev => {
      if (prev.includes(applicationId)) {
        return prev.filter(id => id !== applicationId);
      } else {
        return [...prev, applicationId];
      }
    });
  };

  const handleSelectAllApplications = () => {
    if (selectedApplications.length === vendorApplications.length) {
      setSelectedApplications([]);
    } else {
      setSelectedApplications(vendorApplications.map(app => app.id));
    }
  };

  const handleDeleteApplication = async (applicationId) => {
    try {
      const token = localStorage.getItem('adminToken');
      const result = await VendorApplicationService.deleteApplication(token, applicationId);

      if (result.success) {
        // Remove from local state
        setVendorApplications(prev => prev.filter(app => app.id !== applicationId));
        setSelectedApplications(prev => prev.filter(id => id !== applicationId));
        
        // Show success message
        alert('Application deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting application:', error);
      alert('Failed to delete application. Please try again.');
    }
  };

  const handleBulkDeleteApplications = async () => {
    if (selectedApplications.length === 0) {
      alert('Please select applications to delete.');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const result = await VendorApplicationService.bulkDeleteApplications(token, selectedApplications);

      if (result.success) {
        // Remove deleted applications from local state
        setVendorApplications(prev => prev.filter(app => !selectedApplications.includes(app.id)));
        setSelectedApplications([]);
        setDeleteMode(false);
        setShowDeleteConfirm(false);
        
        // Show success message
        alert(`Successfully deleted ${result.data.totalDeleted} applications!`);
      }
    } catch (error) {
      console.error('Error deleting applications:', error);
      alert('Failed to delete applications. Please try again.');
    }
  };

  const toggleDeleteMode = () => {
    setDeleteMode(!deleteMode);
    setSelectedApplications([]);
    setShowDeleteConfirm(false);
  };

  const handleCopyToClipboard = (text, fieldName) => {
    if (!text) return;
    
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldName);
      setTimeout(() => {
        setCopiedField(null);
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy:', err);
      alert('Failed to copy to clipboard');
    });
  };

  const handleViewVendor = async (vendor) => {
    try {
      const token = localStorage.getItem('adminToken');
      // Fetch complete vendor application details
      const result = await VendorApplicationService.getApplicationDetails(token, vendor.id);
      
      if (result.success) {
        // Transform the data to match the modal's expected format
        const vendorDetails = {
          ...vendor,
          ...result.data,
          // Map database fields to display fields
          companyName: result.data.company_name || vendor.companyName,
          businessType: result.data.business_type || vendor.businessType,
          taxId: result.data.tax_id,
          businessLicense: result.data.business_license,
          yearsInBusiness: result.data.years_in_business,
          companyDescription: result.data.company_description,
          contactPerson: result.data.contact_person_name || vendor.contactPerson,
          jobTitle: result.data.job_title,
          email: result.data.primary_email || vendor.email,
          primaryEmail: result.data.primary_email || vendor.email,
          phone: result.data.primary_phone || vendor.phone,
          primaryPhone: result.data.primary_phone || vendor.phone,
          businessAddress: result.data.business_address,
          city: result.data.city,
          state: result.data.state,
          zipCode: result.data.zip_code,
          website: result.data.website || vendor.website,
          services: result.data.services_offered || vendor.services,
          serviceAreas: result.data.service_areas || vendor.serviceAreas,
          certifications: result.data.certifications || [],
          workingHours: result.data.working_hours || {},
          emergencyServices: result.data.emergency_services || false,
          bankName: result.data.bank_name,
          accountNumber: result.data.account_number,
          routingNumber: result.data.routing_number,
          paymentTerms: result.data.payment_terms,
          insuranceProvider: result.data.insurance_provider,
          insuranceAmount: result.data.insurance_amount,
          references: result.data.references || [],
          // Document fields
          business_license_file: result.data.business_license_file,
          business_license_expiry: result.data.business_license_expiry,
          insurance_certificate: result.data.insurance_certificate,
          insurance_expiry_date: result.data.insurance_expiry_date,
          tax_forms: result.data.tax_forms,
          portfolio_images: result.data.portfolio_images || [],
          additional_documents: result.data.additional_documents || [],
        };
        
        setSelectedVendor(vendorDetails);
        setShowVendorModal(true);
      } else {
        // Fallback to basic vendor data if detailed fetch fails
        setSelectedVendor(vendor);
        setShowVendorModal(true);
      }
    } catch (error) {
      console.error('Error fetching vendor details:', error);
      // Fallback to basic vendor data
      setSelectedVendor(vendor);
      setShowVendorModal(true);
    }
  };

  // Pagination helper functions
  const getPaginatedData = (data, page, itemsPerPage) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
  };

  const getTotalPages = (data, itemsPerPage) => {
    return Math.ceil(data.length / itemsPerPage);
  };

  const handlePageChange = (tab, page) => {
    setCurrentPage(prev => ({
      ...prev,
      [tab]: page
    }));
  };

  // Get pending applications for approvals tab
  const pendingApplications = vendorApplications.filter(app => app.status === 'pending');
  
  // Debug logging
  console.log('Total applications:', vendorApplications.length);
  console.log('Pending applications:', pendingApplications.length);
  console.log('Application statuses:', vendorApplications.map(app => ({ id: app.id, status: app.status, company: app.company_name })));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const StatCard = ({ icon: Icon, title, value, change, color }) => (
    <motion.div
      className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300"
      whileHover={{ scale: 1.02, y: -2 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className={`w-4 h-4 ${color}`} />
              <span className={`text-sm font-medium ${color}`}>{change}</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-r ${color === 'text-primary' ? 'from-primary/10 to-primary/20' : 
          color === 'text-secondary' ? 'from-secondary/10 to-secondary/20' : 
          color === 'text-accent-orange' ? 'from-accent-orange/10 to-accent-orange/20' : 
          'from-accent-blue/10 to-accent-blue/20'}`}>
          <Icon className={`w-8 h-8 ${color}`} />
        </div>
      </div>
    </motion.div>
  );

  const Pagination = ({ currentPage, totalPages, onPageChange, tab }) => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return (
      <div className="flex items-center justify-between mt-6">
        <div className="text-sm text-gray-700">
          Showing page {currentPage} of {totalPages}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onPageChange(tab, currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          
          <div className="flex items-center gap-1">
            {startPage > 1 && (
              <>
                <button
                  onClick={() => onPageChange(tab, 1)}
                  className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  1
                </button>
                {startPage > 2 && <span className="px-2 text-gray-500">...</span>}
              </>
            )}
            
            {pages.map(page => (
              <button
                key={page}
                onClick={() => onPageChange(tab, page)}
                className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                  page === currentPage
                    ? 'bg-primary text-white border border-primary'
                    : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {page}
              </button>
            ))}
            
            {endPage < totalPages && (
              <>
                {endPage < totalPages - 1 && <span className="px-2 text-gray-500">...</span>}
                <button
                  onClick={() => onPageChange(tab, totalPages)}
                  className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  {totalPages}
                </button>
              </>
            )}
          </div>
          
          <button
            onClick={() => onPageChange(tab, currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <img 
                src="/images/fixmate_logo.svg" 
                alt="FixMate" 
                className="h-14 w-14"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Admin
                </h1>
                <p className="text-sm text-gray-600">Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Bell className="w-5 h-5" />
              </button>
              <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <Settings className="w-5 h-5" />
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-white p-1 rounded-xl shadow-sm mb-8">
          {[
            { id: 'overview', label: 'Overview', icon: BarChart3 },
            { id: 'approvals', label: 'Approvals', icon: Shield },
            { id: 'vendors', label: 'Vendors', icon: UserCheck },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'services', label: 'Services', icon: Briefcase }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon={Users}
                title="Total Users"
                value={stats.totalUsers?.toLocaleString() || '0'}
                change="+12% this month"
                color="text-secondary"
              />
              <StatCard
                icon={UserCheck}
                title="Total Vendors"
                value={stats.totalVendors?.toLocaleString() || '0'}
                change="+8% this month"
                color="text-primary"
              />
              <StatCard
                icon={Briefcase}
                title="Active Bookings"
                value={stats.activeBookings?.toLocaleString() || '0'}
                change="+15% this week"
                color="text-accent-purple"
              />
              <StatCard
                icon={DollarSign}
                title="Revenue"
                value={`$${stats.revenue?.toLocaleString() || '0'}`}
                change="+22% this month"
                color="text-accent-orange"
              />
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
                <button className="text-primary hover:text-primary-dark transition-colors duration-200">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {stats.recentActivity?.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Activity className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">{activity.message}</p>
                      <p className="text-gray-600 text-sm">{new Date(activity.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Approvals Tab */}
        {activeTab === 'approvals' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Vendor Applications</h3>
                  <p className="text-sm text-gray-600 mt-1">{pendingApplications.length} applications awaiting review</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search applications..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <button
                    onClick={() => fetchDashboardData('manual')}
                    disabled={isRefreshing}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                      isRefreshing 
                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
                  </button>
                  <button
                    onClick={toggleDeleteMode}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                      deleteMode 
                        ? 'bg-red-600 text-white hover:bg-red-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {deleteMode ? 'Exit Delete Mode' : 'Delete Mode'}
                  </button>
                  {deleteMode && selectedApplications.length > 0 && (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
                    >
                      Delete Selected ({selectedApplications.length})
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    {deleteMode && (
                      <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">
                        <input
                          type="checkbox"
                          checked={selectedApplications.length === vendorApplications.length && vendorApplications.length > 0}
                          onChange={handleSelectAllApplications}
                          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                        />
                      </th>
                    )}
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Company</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Services</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Applied Date</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {pendingApplications.length === 0 ? (
                    <tr>
                      <td colSpan={deleteMode ? "7" : "6"} className="px-6 py-12 text-center">
                        <div className="text-gray-500">
                          <p className="text-lg font-medium mb-2">No pending applications</p>
                          <p className="text-sm">All applications have been reviewed or no applications have been submitted yet.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    getPaginatedData(pendingApplications, currentPage.approvals, itemsPerPage).map((application) => (
                    <tr key={application.id} className="hover:bg-gray-50">
                      {deleteMode && (
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={selectedApplications.includes(application.id)}
                            onChange={() => handleSelectApplication(application.id)}
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                          />
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {application.company_name?.charAt(0) || 'N'}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{application.company_name}</p>
                            <p className="text-sm text-gray-600">{application.contact_person_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-gray-900">{application.primary_email}</p>
                          <p className="text-sm text-gray-600">{application.primary_phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {application.services_offered?.slice(0, 3).map((service, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {service}
                            </span>
                          ))}
                          {application.services_offered?.length > 3 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              +{application.services_offered.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {new Date(application.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          application.status === 'approved' ? 'bg-green-100 text-green-800' :
                          application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {application.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {!deleteMode && (
                            <>
                              <button
                                onClick={() => handleViewApplication(application.id)}
                                className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-lg hover:bg-blue-200 transition-colors duration-200"
                              >
                                <Eye className="w-3 h-3" />
                                View Details
                              </button>
                              {application.status === 'pending' && (
                                <>
                                  <button
                                    onClick={() => {
                                      // For inline approval, bypass checklist requirement
                                      handleApplicationStatusUpdate(application.id, 'approved', 'Quick approved from list view', 'Application approved without full review checklist');
                                    }}
                                    className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-lg hover:bg-green-200 transition-colors duration-200"
                                    title="Quick approve (bypasses checklist)"
                                  >
                                    <CheckCircle className="w-3 h-3" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => handleApplicationStatusUpdate(application.id, 'rejected')}
                                    className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-lg hover:bg-red-200 transition-colors duration-200"
                                  >
                                    <AlertCircle className="w-3 h-3" />
                                    Reject
                                  </button>
                                  <button
                                    onClick={() => handleApplicationStatusUpdate(application.id, 'needs_info')}
                                    className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-lg hover:bg-yellow-200 transition-colors duration-200"
                                  >
                                    <Clock className="w-3 h-3" />
                                    Hold
                                  </button>
                                </>
                              )}
                            </>
                          )}
                          {deleteMode && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete the application for ${application.company_name}? This action cannot be undone.`)) {
                                  handleDeleteApplication(application.id);
                                }
                              }}
                              className="flex items-center gap-1 px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-lg hover:bg-red-200 transition-colors duration-200"
                            >
                              <AlertCircle className="w-3 h-3" />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="p-6">
              <Pagination
                currentPage={currentPage.approvals}
                totalPages={getTotalPages(pendingApplications, itemsPerPage)}
                onPageChange={handlePageChange}
                tab="approvals"
              />
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">User Management</h3>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors duration-200">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">User</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Join Date</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Bookings</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {getPaginatedData(users, currentPage.users, itemsPerPage).map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{user.name}</p>
                            <p className="text-sm text-gray-600">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{user.phone}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{user.joinDate}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{user.totalBookings}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button className="p-1 text-gray-600 hover:text-blue-600 transition-colors duration-200">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-600 hover:text-green-600 transition-colors duration-200">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-600 hover:text-red-600 transition-colors duration-200">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6">
              <Pagination
                currentPage={currentPage.users}
                totalPages={getTotalPages(users, itemsPerPage)}
                onPageChange={handlePageChange}
                tab="users"
              />
            </div>
          </div>
        )}

        {/* Vendors Tab */}
        {activeTab === 'vendors' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Vendor Management</h3>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search vendors..."
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors duration-200">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Company</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Services</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Rating</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {getPaginatedData(vendors, currentPage.vendors, itemsPerPage).map((vendor) => (
                    <tr key={vendor.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                            {vendor.companyName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{vendor.companyName}</p>
                            <p className="text-sm text-gray-600">{vendor.contactPerson}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm text-gray-900">{vendor.email}</p>
                          <p className="text-sm text-gray-600">{vendor.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {vendor.services.map((service, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {service}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-sm text-gray-900">{vendor.rating || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          vendor.status === 'approved' ? 'bg-green-100 text-green-800' : 
                          vendor.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {vendor.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {vendor.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleVendorStatusUpdate(vendor.id, 'approved')}
                                className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-lg hover:bg-green-200 transition-colors duration-200"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleVendorStatusUpdate(vendor.id, 'rejected')}
                                className="px-3 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-lg hover:bg-red-200 transition-colors duration-200"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          <button 
                            onClick={() => handleViewVendor(vendor)}
                            className="p-1 text-gray-600 hover:text-blue-600 transition-colors duration-200"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6">
              <Pagination
                currentPage={currentPage.vendors}
                totalPages={getTotalPages(vendors, itemsPerPage)}
                onPageChange={handlePageChange}
                tab="vendors"
              />
            </div>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Service Management</h3>
            <p className="text-gray-600">Service management features coming soon...</p>
          </div>
        )}

        {/* Application Detail Modal */}
        {showApplicationModal && selectedApplication && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Vendor Application Details</h2>
                  <button
                    onClick={() => {
                      setShowApplicationModal(false);
                      setSelectedApplication(null);
                    }}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                  >
                    <span className="sr-only">Close</span>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
              </div>
            </div>

            <div className="p-6 space-y-8">
              {/* Review Checklist Section */}
              {selectedApplication.status === 'pending' && reviewChecklist && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Admin Review Checklist</h3>
                      <p className="text-sm text-gray-600">Check each section as you review</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">{reviewProgress}%</div>
                      <div className="text-xs text-gray-600">Complete</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${reviewProgress}%` }}
                    />
                  </div>

                  {/* Checklist Items */}
                  <div className="space-y-2">
                    {[
                      { key: 'business_information', label: 'Business Information' },
                      { key: 'contact_information', label: 'Contact Information' },
                      { key: 'service_details', label: 'Service Details' },
                      { key: 'financial_information', label: 'Financial Information' },
                      { key: 'documents_verification', label: 'Documents Verification' }
                    ].map(section => (
                      <label 
                        key={section.key}
                        className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                          reviewChecklist[section.key]?.checked 
                            ? 'bg-green-50 border-2 border-green-500' 
                            : 'bg-white border-2 border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={reviewChecklist[section.key]?.checked || false}
                          onChange={(e) => handleChecklistToggle(section.key, e.target.checked)}
                          className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                        />
                        <span className={`font-medium ${
                          reviewChecklist[section.key]?.checked ? 'text-green-700' : 'text-gray-700'
                        }`}>
                          {section.label}
                        </span>
                        {reviewChecklist[section.key]?.checked && (
                          <span className="ml-auto text-xs text-green-600 font-semibold">✓ Verified</span>
                        )}
                      </label>
                    ))}
                  </div>

                  {/* Status Message */}
                  {reviewProgress === 100 ? (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
                      ✓ All sections reviewed! You can now approve this application.
                    </div>
                  ) : (
                    <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800 text-sm">
                      Complete all sections ({5 - Object.values(reviewChecklist).filter(s => s.checked).length} remaining) to approve the application.
                    </div>
                  )}
                </div>
              )}

              {/* Business Information */}
              <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Company Name</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.company_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Business Type</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.business_type}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Tax ID</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.tax_id}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Business License</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.business_license}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Years in Business</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.years_in_business}</p>
                    </div>
                  </div>
                  {selectedApplication.company_description && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700">Company Description</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.company_description}</p>
                    </div>
                  )}
                </div>

                {/* Contact Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.contact_person_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Job Title</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.job_title}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Primary Phone</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.primary_phone}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Primary Email</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.primary_email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Website</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.website || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700">Business Address</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {selectedApplication.business_address}
                      {selectedApplication.city && `, ${selectedApplication.city}`}
                      {selectedApplication.state && `, ${selectedApplication.state}`}
                      {selectedApplication.zip_code && ` ${selectedApplication.zip_code}`}
                    </p>
                  </div>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Services & Expertise</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Services Offered</label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedApplication.services_offered?.map((service, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Service Areas</label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedApplication.service_areas?.map((area, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                    {selectedApplication.certifications?.length > 0 && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Certifications</label>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {selectedApplication.certifications.map((cert, index) => (
                            <span key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                              {cert}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Financial Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Bank Name</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.bank_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Payment Terms</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.payment_terms}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Insurance Provider</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.insurance_provider || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Insurance Amount</label>
                      <p className="mt-1 text-sm text-gray-900">{selectedApplication.insurance_amount || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents & Verification</h3>
                  <div className="space-y-6">
                    {/* Document Status Overview */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Document Status</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.business_license_file ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {selectedApplication.business_license_file ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Business License</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.insurance_certificate ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                          }`}>
                            {selectedApplication.insurance_certificate ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Insurance</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.tax_forms ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedApplication.tax_forms ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Tax Forms</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.portfolio_images?.length > 0 ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedApplication.portfolio_images?.length > 0 ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Portfolio</p>
                        </div>
                      </div>
                    </div>

                    {/* Business License */}
                    {selectedApplication.business_license_file && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700">Business License</label>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Required</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <a
                            href={getSecureFileUrl(selectedApplication.business_license_file, 'business_license') || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            View Document
                          </a>
                          {selectedApplication.business_license_expiry && (
                            <span className="text-sm text-gray-600">
                              Expires: {new Date(selectedApplication.business_license_expiry).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Insurance Certificate */}
                    {selectedApplication.insurance_certificate && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700">Insurance Certificate</label>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded">Required</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <a
                            href={getSecureFileUrl(selectedApplication.insurance_certificate, 'insurance_certificate') || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            View Document
                          </a>
                          {selectedApplication.insurance_expiry_date && (
                            <span className="text-sm text-gray-600">
                              Expires: {new Date(selectedApplication.insurance_expiry_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Tax Forms */}
                    {selectedApplication.tax_forms && (
                      <div className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700">Tax Forms</label>
                          <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">Optional</span>
                        </div>
                        <a
                          href={getSecureFileUrl(selectedApplication.tax_forms, 'tax_forms') || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                          <FileText className="w-4 h-4 mr-2" />
                          View Document
                        </a>
                      </div>
                    )}

                    {/* Portfolio Images */}
                    {(() => {
                      const portfolioImages = sanitizePortfolioImages(selectedApplication.portfolio_images);
                      return portfolioImages.length > 0 && (
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <label className="block text-sm font-medium text-gray-700">
                              Portfolio Images ({portfolioImages.length})
                            </label>
                            <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">Optional</span>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {portfolioImages.map((imageUrl, index) => {
                            return (
                              <a
                                key={index}
                                href={imageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block group"
                              >
                                <div className="relative">
                                  <img
                                    src={imageUrl}
                                    alt={`Portfolio ${index + 1}`}
                                    className="w-full h-24 object-cover rounded-lg group-hover:opacity-80 transition-opacity duration-200"
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                                    <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                  </div>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    );
                    })()}

                    {/* Additional Documents */}
                    {(() => {
                      const additionalDocuments = sanitizeAdditionalDocuments(selectedApplication.additional_documents);
                      return additionalDocuments.length > 0 && (
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <label className="block text-sm font-medium text-gray-700">
                              Additional Documents ({additionalDocuments.length})
                          </label>
                          <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded">Optional</span>
                        </div>
                        <div className="space-y-2">
                          {additionalDocuments.map((docUrl, index) => {
                            return (
                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <div className="flex items-center">
                                  <FileText className="w-4 h-4 text-gray-600 mr-2" />
                                  <span className="text-sm text-gray-900">
                                    Document ${index + 1}
                                  </span>
                                </div>
                                <a
                                  href={docUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                  View
                                </a>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                    })()}

                    {/* Verification Status */}
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-3">Verification Status</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.background_check_status === 'completed' ? 'bg-green-100 text-green-600' :
                            selectedApplication.background_check_status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedApplication.background_check_status === 'completed' ? <CheckCircle size={16} /> :
                             selectedApplication.background_check_status === 'pending' ? <Clock size={16} /> :
                             <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Background Check</p>
                          <p className="text-xs text-gray-500 capitalize">{selectedApplication.background_check_status || 'Not started'}</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.license_verification_status === 'verified' ? 'bg-green-100 text-green-600' :
                            selectedApplication.license_verification_status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedApplication.license_verification_status === 'verified' ? <CheckCircle size={16} /> :
                             selectedApplication.license_verification_status === 'pending' ? <Clock size={16} /> :
                             <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">License Verification</p>
                          <p className="text-xs text-gray-500 capitalize">{selectedApplication.license_verification_status || 'Not started'}</p>
                        </div>
                        <div className="text-center">
                          <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center ${
                            selectedApplication.insurance_verification_status === 'verified' ? 'bg-green-100 text-green-600' :
                            selectedApplication.insurance_verification_status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                            'bg-gray-100 text-gray-600'
                          }`}>
                            {selectedApplication.insurance_verification_status === 'verified' ? <CheckCircle size={16} /> :
                             selectedApplication.insurance_verification_status === 'pending' ? <Clock size={16} /> :
                             <AlertCircle size={16} />}
                          </div>
                          <p className="text-xs text-gray-600">Insurance Verification</p>
                          <p className="text-xs text-gray-500 capitalize">{selectedApplication.insurance_verification_status || 'Not started'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* References */}
                {selectedApplication.references?.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">References</h3>
                    <div className="space-y-4">
                      {selectedApplication.references.map((ref, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4">
                          <h4 className="font-medium text-gray-900">Reference {index + 1}</h4>
                          <div className="mt-2 grid md:grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="font-medium">Name:</span> {ref.name}
                            </div>
                            <div>
                              <span className="font-medium">Company:</span> {ref.company}
                            </div>
                            <div>
                              <span className="font-medium">Phone:</span> {ref.phone}
                            </div>
                            <div>
                              <span className="font-medium">Email:</span> {ref.email}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Actions */}
                {selectedApplication.status === 'pending' && (
                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h3>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'approved')}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve Application
                      </button>
                      <button
                        onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'rejected')}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                      >
                        <AlertCircle className="w-4 h-4" />
                        Reject Application
                      </button>
                      <button
                        onClick={() => handleApplicationStatusUpdate(selectedApplication.id, 'needs_info')}
                        className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200"
                      >
                        <AlertCircle className="w-4 h-4" />
                        Request More Information
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Confirm Deletion</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete {selectedApplications.length} application{selectedApplications.length > 1 ? 's' : ''}? 
              This action cannot be undone and will permanently remove the applications from both the database and local storage.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDeleteApplications}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Delete {selectedApplications.length} Application{selectedApplications.length > 1 ? 's' : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vendor Details Modal */}
      {showVendorModal && selectedVendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-primary to-secondary p-6 text-white z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-xl font-bold">
                    {selectedVendor.companyName?.charAt(0) || 'V'}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedVendor.companyName}</h2>
                    <p className="text-white/90 text-sm">Vendor Details</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowVendorModal(false);
                    setSelectedVendor(null);
                  }}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8">
              {/* Status Badge */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <span className={`inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium ${
                  selectedVendor.status === 'approved' ? 'bg-green-100 text-green-800' : 
                  selectedVendor.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  selectedVendor.status === 'blocked' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {selectedVendor.status === 'approved' && <CheckCircle className="w-4 h-4 mr-1.5" />}
                  {selectedVendor.status === 'pending' && <Clock className="w-4 h-4 mr-1.5" />}
                  {selectedVendor.status === 'blocked' && <Shield className="w-4 h-4 mr-1.5" />}
                  {selectedVendor.status?.toUpperCase() || 'UNKNOWN'}
                </span>
                {selectedVendor.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="text-sm font-semibold text-gray-900">{selectedVendor.rating}</span>
                  </div>
                )}
              </div>

              {/* Business Information */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Business Information</h3>
                <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Company Name</label>
                    <p className="text-sm text-gray-900">{selectedVendor.companyName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Business Type</label>
                    <p className="text-sm text-gray-900">{selectedVendor.businessType || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Tax ID</label>
                    <p className="text-sm text-gray-900">{selectedVendor.taxId || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Business License</label>
                    <p className="text-sm text-gray-900">{selectedVendor.businessLicense || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Years in Business</label>
                    <p className="text-sm text-gray-900">{selectedVendor.yearsInBusiness || 'N/A'}</p>
                  </div>
                  {selectedVendor.companyDescription && (
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-500 mb-1">Company Description</label>
                      <p className="text-sm text-gray-900">{selectedVendor.companyDescription}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Contact Information</h3>
                <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Contact Person</label>
                    <p className="text-sm text-gray-900">{selectedVendor.contactPerson || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Job Title</label>
                    <p className="text-sm text-gray-900">{selectedVendor.jobTitle || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Primary Email</label>
                    <p className="text-sm text-gray-900">{selectedVendor.email || selectedVendor.primaryEmail || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Primary Phone</label>
                    <p className="text-sm text-gray-900">{selectedVendor.phone || selectedVendor.primaryPhone || 'N/A'}</p>
                  </div>
                  {selectedVendor.website && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Website</label>
                      <a href={selectedVendor.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                        {selectedVendor.website}
                      </a>
                    </div>
                  )}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Business Address</label>
                    <p className="text-sm text-gray-900">
                      {selectedVendor.businessAddress || selectedVendor.address || 'N/A'}
                      {selectedVendor.city && `, ${selectedVendor.city}`}
                      {selectedVendor.state && `, ${selectedVendor.state}`}
                      {selectedVendor.zipCode && ` ${selectedVendor.zipCode}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Services & Expertise */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Services & Expertise</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-2">Services Offered</label>
                    <div className="flex flex-wrap gap-2">
                      {selectedVendor.services && selectedVendor.services.length > 0 ? (
                        selectedVendor.services.map((service, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-md">
                            {service}
                          </span>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500">No services listed</p>
                      )}
                    </div>
                  </div>
                  {selectedVendor.serviceAreas && selectedVendor.serviceAreas.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-2">Service Areas</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedVendor.serviceAreas.map((area, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-md">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedVendor.certifications && selectedVendor.certifications.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-2">Certifications</label>
                      <div className="flex flex-wrap gap-2">
                        {selectedVendor.certifications.map((cert, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-md">
                            {cert}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                    {selectedVendor.workingHours && (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Weekday Hours</label>
                          <p className="text-sm text-gray-900">
                            {selectedVendor.workingHours.weekdays ? 
                              `${selectedVendor.workingHours.weekdays.start} - ${selectedVendor.workingHours.weekdays.end}` : 
                              'N/A'}
                          </p>
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1">Weekend Hours</label>
                          <p className="text-sm text-gray-900">
                            {selectedVendor.workingHours.weekends ? 
                              `${selectedVendor.workingHours.weekends.start} - ${selectedVendor.workingHours.weekends.end}` : 
                              'N/A'}
                          </p>
                        </div>
                      </>
                    )}
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Emergency Services</label>
                      <p className="text-sm text-gray-900">{selectedVendor.emergencyServices ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Financial Information</h3>
                <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Bank Name</label>
                    <p className="text-sm text-gray-900">{selectedVendor.bankName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Payment Terms</label>
                    <p className="text-sm text-gray-900">{selectedVendor.paymentTerms || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Insurance Provider</label>
                    <p className="text-sm text-gray-900">{selectedVendor.insuranceProvider || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Insurance Amount</label>
                    <p className="text-sm text-gray-900">{selectedVendor.insuranceAmount ? `$${selectedVendor.insuranceAmount}` : 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Account Number</label>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-900 font-mono">{selectedVendor.accountNumber || 'N/A'}</p>
                      {selectedVendor.accountNumber && (
                        <button
                          onClick={() => handleCopyToClipboard(selectedVendor.accountNumber, 'accountNumber')}
                          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-primary hover:text-primary-dark hover:bg-primary/10 rounded transition-colors duration-200"
                          title="Copy to clipboard"
                        >
                          {copiedField === 'accountNumber' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Routing Number</label>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-900 font-mono">{selectedVendor.routingNumber || 'N/A'}</p>
                      {selectedVendor.routingNumber && (
                        <button
                          onClick={() => handleCopyToClipboard(selectedVendor.routingNumber, 'routingNumber')}
                          className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-primary hover:text-primary-dark hover:bg-primary/10 rounded transition-colors duration-200"
                          title="Copy to clipboard"
                        >
                          {copiedField === 'routingNumber' ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* References */}
              {selectedVendor.references && selectedVendor.references.length > 0 && (
                <div>
                  <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Professional References</h3>
                  <div className="space-y-3">
                    {selectedVendor.references.map((ref, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">Reference {index + 1}</h4>
                        <div className="grid md:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                          <div><span className="text-gray-500">Name:</span> <span className="text-gray-900">{ref.name || 'N/A'}</span></div>
                          <div><span className="text-gray-500">Company:</span> <span className="text-gray-900">{ref.company || 'N/A'}</span></div>
                          <div><span className="text-gray-500">Phone:</span> <span className="text-gray-900">{ref.phone || 'N/A'}</span></div>
                          <div><span className="text-gray-500">Email:</span> <span className="text-gray-900">{ref.email || 'N/A'}</span></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents */}
              <div>
                <h3 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Documents & Verification</h3>
                <div className="space-y-3">
                  {/* Business License */}
                  {selectedVendor.business_license_file && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900">Business License</h4>
                            <p className="text-xs text-gray-500">
                              {selectedVendor.business_license_expiry && 
                                `Expires: ${new Date(selectedVendor.business_license_expiry).toLocaleDateString()}`
                              }
                            </p>
                          </div>
                        </div>
                        <a
                          href={getSecureFileUrl(selectedVendor.business_license_file, 'business_license') || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary-dark transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                          View Document
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Insurance Certificate */}
                  {selectedVendor.insurance_certificate && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Shield className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900">Insurance Certificate</h4>
                            <p className="text-xs text-gray-500">
                              {selectedVendor.insurance_expiry_date && 
                                `Expires: ${new Date(selectedVendor.insurance_expiry_date).toLocaleDateString()}`
                              }
                            </p>
                          </div>
                        </div>
                        <a
                          href={getSecureFileUrl(selectedVendor.insurance_certificate, 'insurance_certificate') || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary-dark transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                          View Document
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Tax Forms */}
                  {selectedVendor.tax_forms && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900">Tax Forms</h4>
                            <p className="text-xs text-gray-500">W-9 and related documents</p>
                          </div>
                        </div>
                        <a
                          href={getSecureFileUrl(selectedVendor.tax_forms, 'tax_forms') || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-2 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary-dark transition-colors duration-200"
                        >
                          <Eye className="w-4 h-4" />
                          View Document
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Portfolio Images */}
                  {(() => {
                    const portfolioImages = sanitizePortfolioImages(selectedVendor.portfolio_images);
                    return portfolioImages.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                              <FileText className="w-5 h-5 text-orange-600" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900">Portfolio Images</h4>
                              <p className="text-xs text-gray-500">{portfolioImages.length} images</p>
                            </div>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 md:grid-cols-4 gap-3 mt-3">
                          {portfolioImages.map((imageUrl, index) => (
                            <a
                              key={index}
                              href={imageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="relative group aspect-square"
                            >
                              <img
                                src={imageUrl}
                                alt={`Portfolio ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg border border-gray-200"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-200 rounded-lg flex items-center justify-center">
                                <Eye className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Additional Documents */}
                  {(() => {
                    const additionalDocuments = sanitizeAdditionalDocuments(selectedVendor.additional_documents);
                    return additionalDocuments.length > 0 && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                            <FileText className="w-5 h-5 text-gray-600" />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900">Additional Documents</h4>
                            <p className="text-xs text-gray-500">{additionalDocuments.length} documents</p>
                          </div>
                        </div>
                        <div className="space-y-2 mt-3">
                          {additionalDocuments.map((docUrl, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-gray-500" />
                                <span className="text-sm text-gray-900">Document {index + 1}</span>
                              </div>
                              <a
                                href={docUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 px-3 py-1 bg-primary text-white text-xs font-medium rounded hover:bg-primary-dark transition-colors duration-200"
                              >
                                <Eye className="w-3 h-3" />
                                View
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  {/* No Documents Message */}
                  {!selectedVendor.business_license_file && 
                   !selectedVendor.insurance_certificate && 
                   !selectedVendor.tax_forms && 
                   (!selectedVendor.portfolio_images || selectedVendor.portfolio_images.length === 0) &&
                   (!selectedVendor.additional_documents || selectedVendor.additional_documents.length === 0) && (
                    <div className="bg-gray-50 rounded-lg p-6 text-center">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">No documents available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h3 className="text-base font-semibold text-gray-900">Admin Actions</h3>
                <div className="flex flex-wrap items-center gap-3">
                  {selectedVendor.status !== 'blocked' ? (
                    <button
                      onClick={() => {
                        // Placeholder for block functionality
                        alert('Block functionality will be implemented soon!');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-lg hover:bg-yellow-700 transition-colors duration-200"
                    >
                      <Shield className="w-4 h-4" />
                      Block
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        // Placeholder for unblock functionality
                        alert('Unblock functionality will be implemented soon!');
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors duration-200"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Unblock
                    </button>
                  )}
                  <button
                    onClick={() => {
                      // Placeholder for delete functionality
                      if (window.confirm(`Are you sure you want to delete ${selectedVendor.companyName}? This action cannot be undone.`)) {
                        alert('Delete functionality will be implemented soon!');
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
