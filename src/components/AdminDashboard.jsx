import React, { useState, useEffect } from 'react';

import bcrypt from 'bcryptjs';
import { Home, User, Truck, FileText, Users, LogOut, Plus, Edit, Trash2, Eye, EyeOff, Check, Clock, X, Search, Download, Key, ChevronDown, Mail, Phone, Calendar, Shield, ArrowLeft, Package, CheckCircle, TrendingUp, BarChart3, Activity, AlertCircle } from 'lucide-react';
import jsPDF from 'jspdf';
import shirleysBackground from '../assets/shirleys-background.png';
import Logo from './Logo';
import useStore from '../store/useStore';

import PropTypes from 'prop-types';

const EDUCATION_OPTIONS = [
  'Elementary Level',
  'Elementary Graduate',
  'High School Level',
  'High School Graduate',
  'Senior High Level',
  'Senior High Graduate',
  'College Level',
  'College Graduate',
  'Other'
];

const AdminDashboard = ({ onLogout, currentUser, serverName, deliveries, setDeliveries, orders, setOrders, notifications, setNotifications, users, setUsers }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showCreateStaffModal, setShowCreateStaffModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editingUsername, setEditingUsername] = useState(null);
  const [tabTransitionKey, setTabTransitionKey] = useState(0);
  
  // Get current user object and deleteUser function from store
  const { currentUser: storeCurrentUser, deleteUser: deleteUserFromStore } = useStore();

  // Ensure staff backup account always exists
  useEffect(() => {
    const staffBackupAccount = {
      username: "staff",
      password: "staff123",
      email: "staff@shirleystrucking.com",
      fullName: "Staff Member",
      role: "Staff",
      gender: "Female",
      birthday: "1985-05-15",
      phone: "+1-555-0200",
      address: "456 Staff Ave, City, State",
      bio: "Dedicated staff member handling customer service and logistics.",
      picture: null,
      status: 'active',
      createdAt: '2024-01-01'
    };

    if (users && Array.isArray(users)) {
      const staffExists = users.some(u => u.username === 'staff');
      if (!staffExists) {
        console.log("🔄 AdminDashboard - Staff backup account missing, restoring...");
        setUsers(prevUsers => {
          if (!Array.isArray(prevUsers)) return [staffBackupAccount];
          return [...prevUsers, staffBackupAccount];
        });
      }
    }
  }, [users, setUsers]);

  useEffect(() => {
    setTabTransitionKey((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const [newMember, setNewMember] = useState({
    username: '',
    email: '',
    firstname: '',
    lastname: '',
    middlename: '',
    fullName: '',
    password: '',
    role: 'Staff',
    gender: 'Male',
    birthday: '',
    phone: '+63',
    address: '',
    religion: '',
    maritalStatus: '',
    nationality: '',
    education: '',
    customEducation: '',
    experienceWorkType: '',
    experienceYears: '',
    experienceMonths: '',
    bio: '',
    picture: null,
    driverLicenseFront: null,
    driverLicenseBack: null
  });

  const [showPassword, setShowPassword] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editingMember, setEditingMember] = useState(null);

  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState(null);

  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [resetMemberId, setResetMemberId] = useState(null);
  const [newPassword, setNewPassword] = useState('');

  const [showReportSummary, setShowReportSummary] = useState(false);
  const [showDatePickerModal, setShowDatePickerModal] = useState(false);
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState('All deliveries');

  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderFilterProduct, setOrderFilterProduct] = useState('');
  const [orderSortBy, setOrderSortBy] = useState('date');
  const [orderSortOrder, setOrderSortOrder] = useState('desc');

  const [showBioModal, setShowBioModal] = useState(false);
  const [selectedUserBio, setSelectedUserBio] = useState(null);
  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [selectedDelivery, setSelectedDelivery] = useState(null);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'deliveries', label: 'Orders', icon: Truck },
    { id: 'reports', label: 'Generate Report', icon: FileText },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'profiles', label: 'Employee Profiles', icon: Users }
  ];

  const handleCreateMember = (e) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!newMember.username || !newMember.email || !newMember.firstname || !newMember.lastname) {
        alert('Please fill in all required fields (Username, Email, Firstname, and Lastname)');
        return;
      }
      
      // Password is only required when creating a new user
      if (!isEditingUser && !newMember.password) {
        alert('Password is required when creating a new user.');
        return;
      }
      
      // Validate driver license for Driver role
      if (newMember.role === 'Driver') {
        if (!newMember.driverLicenseFront || !newMember.driverLicenseBack) {
          alert('Driver License (Front) and Driver License (Back) are required for Driver role.');
          return;
        }
      }
      
      const finalEducationValue =
        newMember.education === 'Other'
          ? (newMember.customEducation || '').trim()
          : (newMember.education || '').trim();

      if (newMember.education === 'Other' && finalEducationValue === '') {
        alert('Please specify the education level when selecting "Other".');
        return;
      }

      const workTypeValue = (newMember.experienceWorkType || '').trim();
      const rawYearValue = newMember.experienceYears;
      const yearValue = rawYearValue === null || rawYearValue === undefined ? '' : String(rawYearValue).trim();
      const rawMonthValue = newMember.experienceMonths;
      const monthValue = rawMonthValue === null || rawMonthValue === undefined ? '' : String(rawMonthValue).trim();
      const experienceParts = [];
      if (workTypeValue) {
        experienceParts.push(`Work Type: ${workTypeValue}`);
      }
      if (yearValue) {
        experienceParts.push(`Year level: ${yearValue}`);
      }
      if (monthValue) {
        experienceParts.push(`Month level: ${monthValue}`);
      }
      const finalExperienceValue = experienceParts.join(' | ');

      // Construct fullName from firstname, middlename, and lastname
      const fullName = [newMember.firstname, newMember.middlename, newMember.lastname]
        .filter(Boolean)
        .join(' ');

      // Check if username already exists (only for new users or if username changed)
      if (!isEditingUser || (isEditingUser && editingUsername !== newMember.username)) {
        if (users && users.some(user => user.username === newMember.username)) {
          alert('Username already exists. Please choose a different username.');
          return;
        }
      }

      // Get existing user data if editing
      const existingUser = isEditingUser && editingUsername 
        ? users.find(u => u.username === editingUsername)
        : null;

      // Hash the password (only if provided, otherwise keep existing password)
      let hashedPassword;
      if (newMember.password && newMember.password.trim() !== '') {
        try {
          hashedPassword = bcrypt.hashSync(newMember.password, 10);
        } catch (hashError) {
          console.error('Error hashing password:', hashError);
          alert('Error processing password. Please try again.');
          return;
        }
      } else if (isEditingUser && existingUser) {
        // Keep existing password if not changed
        hashedPassword = existingUser.password;
      } else {
        alert('Password is required.');
        return;
      }

      // Normalize role to ensure consistent casing (Admin, Staff, Driver, Helper)
      const normalizedRole = newMember.role || 'Staff';
      const roleMap = {
        'admin': 'Admin',
        'Admin': 'Admin',
        'staff': 'Staff',
        'Staff': 'Staff',
        'driver': 'Driver',
        'Driver': 'Driver',
        'helper': 'Helper',
        'Helper': 'Helper'
      };
      const finalRole = roleMap[normalizedRole] || normalizedRole;

      const member = {
        username: newMember.username.trim(),
        email: newMember.email.trim(),
        fullName: fullName.trim(),
        firstname: newMember.firstname.trim(),
        lastname: newMember.lastname.trim(),
        middlename: newMember.middlename.trim() || '',
        password: hashedPassword,
        role: finalRole,
        gender: newMember.gender || 'Male',
        birthday: newMember.birthday || '',
        phone: newMember.phone || '',
        address: newMember.address || '',
        religion: newMember.religion || '',
        maritalStatus: newMember.maritalStatus || '',
        nationality: newMember.nationality || '',
        education: finalEducationValue,
        experience: finalExperienceValue,
        bio: newMember.bio || '',
        picture: newMember.picture || null,
        driverLicenseFront: newMember.driverLicenseFront || null,
        driverLicenseBack: newMember.driverLicenseBack || null,
        // Preserve existing status and createdAt when editing
        status: isEditingUser && existingUser ? existingUser.status : 'active',
        createdAt: isEditingUser && existingUser ? existingUser.createdAt : new Date().toISOString().split('T')[0]
      };

      if (isEditingUser) {
        console.log('✅ AdminDashboard - Updating user with normalized role:', {
          originalRole: newMember.role,
          normalizedRole: finalRole,
          username: member.username,
          editingUsername: editingUsername
        });

        // Update existing user
        setUsers(prevUsers => {
          if (!Array.isArray(prevUsers)) {
            return [member];
          }
          return prevUsers.map(user => 
            user.username === editingUsername ? member : user
          );
        });
        
        alert('User updated successfully!');
      } else {
        console.log('✅ AdminDashboard - Creating user with normalized role:', {
          originalRole: newMember.role,
          normalizedRole: finalRole,
          username: member.username
        });

        // Save the user account to the users array
        setUsers(prevUsers => {
          if (!Array.isArray(prevUsers)) {
            console.log('📝 Creating first user in array:', member);
            return [member];
          }
          console.log('📝 Adding user to existing array:', {
            newUser: member,
            totalUsersBefore: prevUsers.length,
            totalUsersAfter: prevUsers.length + 1
          });
          return [...prevUsers, member];
        });
        
        // Automatically save to Employee Profiles Page for Staff, Helper, and Driver roles
        // The Employee Profiles page filters users with roles: ['Staff', 'Helper', 'Driver'] and status: 'active'
        // Since we're setting status to 'active' and the role is set from the form,
        // the user will automatically appear in the Employee Profiles page if their role is Staff, Helper, or Driver
        const employeeRoles = ['Staff', 'Helper', 'Driver'];
        if (employeeRoles.includes(newMember.role)) {
          // User will automatically appear in Employee Profiles page
          // No additional action needed - the user is already saved to the users array above
          // and the Employee Profiles page reads from the same users array
          console.log(`✅ User account created and automatically saved to Employee Profiles: ${newMember.fullName} (${newMember.role})`);
          console.log('📋 User details:', {
            username: member.username,
            role: member.role,
            status: member.status,
            willAppearInProfiles: employeeRoles.includes(member.role) && member.status === 'active'
          });
        } else {
          console.log(`ℹ️ User created but won't appear in Employee Profiles (role: ${newMember.role}):`, member);
        }
      }
      
      // Store credentials including role for navigation purposes (only for new users)
      if (!isEditingUser) {
        setCreatedCredentials({ 
          username: newMember.username, 
          password: newMember.password,
          role: newMember.role 
        });
        setShowCredentialsModal(true);
      }
      
      // Reset form and close modal
      setNewMember({
        username: '',
        email: '',
        firstname: '',
        lastname: '',
        middlename: '',
        fullName: '',
        password: '',
        role: 'Staff',
        gender: 'Male',
        birthday: '',
        phone: '+63',
        address: '',
        religion: '',
        maritalStatus: '',
        nationality: '',
        education: '',
        customEducation: '',
        experienceWorkType: '',
        experienceYears: '',
        experienceMonths: '',
        bio: '',
        picture: null,
        driverLicenseFront: null,
        driverLicenseBack: null
      });
      setIsEditingUser(false);
      setEditingUsername(null);
      setShowCreateStaffModal(false);
    } catch (error) {
      console.error('Error creating user:', error);
      alert('An error occurred while creating the user account. Please try again.');
    }
  };

  const handleDeleteMember = async (id) => {
    // Confirm deletion
    if (!window.confirm(`Are you sure you want to delete user "${id}"? This action cannot be undone.`)) {
      return;
    }

    try {
      // Delete from Supabase and store using the store's deleteUser function
      if (deleteUserFromStore) {
        await deleteUserFromStore(id);
      }
      
      // Also update local state to keep UI in sync
      setUsers(prevUsers => prevUsers.filter(user => user.username !== id));
      
      if (editingId === id) {
        setEditingId(null);
        setEditingMember(null);
      }
      
      alert('User deleted successfully!');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user. Please try again.');
    }
  };

  const toggleMemberStatus = (id) => {
    setUsers(prevUsers => prevUsers.map(user =>
      user.username === id
        ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
        : user
    ));
    if (editingId === id && editingMember) {
      setEditingMember({ ...editingMember, status: editingMember.status === 'active' ? 'inactive' : 'active' });
    }
  };

  const startEdit = (member) => {
    // Parse fullName into firstname, middlename, lastname
    const nameParts = (member.fullName || '').trim().split(/\s+/);
    let firstname = '';
    let middlename = '';
    let lastname = '';
    
    if (nameParts.length === 1) {
      firstname = nameParts[0];
    } else if (nameParts.length === 2) {
      firstname = nameParts[0];
      lastname = nameParts[1];
    } else if (nameParts.length >= 3) {
      firstname = nameParts[0];
      middlename = nameParts.slice(1, -1).join(' ');
      lastname = nameParts[nameParts.length - 1];
    }
    
    // Populate the BIO DATA form with user's data
    const educationValue = member.education || '';
    const isPredefinedEducation = EDUCATION_OPTIONS.includes(educationValue) && educationValue !== 'Other';
    const customEducationValue = !isPredefinedEducation && educationValue !== 'Other' ? educationValue : '';

    const rawExperience = member.experience || '';
    let experienceWorkType = '';
    let experienceYears = '';
    let experienceMonths = '';
    if (rawExperience) {
      const workTypeMatch = rawExperience.match(/Work Type:\s*([^|]+)/i);
      if (workTypeMatch) {
        experienceWorkType = workTypeMatch[1].trim();
      }
      const yearMatch = rawExperience.match(/Year level:\s*([^|]+)/i);
      if (yearMatch) {
        const numericMatch = yearMatch[1].match(/[\d.]+/);
        experienceYears = numericMatch ? numericMatch[0] : '';
      }
      if (!experienceYears) {
        const fallbackYearMatch = rawExperience.match(/Year experience:\s*([^|]+)/i);
        if (fallbackYearMatch) {
          const numericMatch = fallbackYearMatch[1].match(/[\d.]+/);
          experienceYears = numericMatch ? numericMatch[0] : '';
        }
      }
      if (!experienceYears) {
        const fallbackYearMatch = rawExperience.match(/(\d+(\.\d+)?)(?=\s*years?)/i);
        if (fallbackYearMatch) {
          experienceYears = fallbackYearMatch[1];
        }
      }
      const monthMatch = rawExperience.match(/Month level:\s*([^|]+)/i);
      if (monthMatch) {
        const numericMatch = monthMatch[1].match(/[\d.]+/);
        experienceMonths = numericMatch ? numericMatch[0] : '';
      }
      if (!experienceWorkType && !experienceYears && !experienceMonths) {
        experienceWorkType = rawExperience;
      }
    }

    setNewMember({
      username: member.username || '',
      email: member.email || '',
      firstname: member.firstname || firstname,
      lastname: member.lastname || lastname,
      middlename: member.middlename || middlename,
      fullName: member.fullName || '',
      password: '', // Don't pre-fill password for security
      role: member.role || 'Staff',
      gender: member.gender || 'Male',
      birthday: member.birthday || '',
      phone: member.phone || '+63',
      address: member.address || '',
      religion: member.religion || '',
      maritalStatus: member.maritalStatus || '',
      nationality: member.nationality || '',
      education: isPredefinedEducation ? educationValue : educationValue ? 'Other' : '',
      customEducation: customEducationValue,
      experienceWorkType,
      experienceYears,
      experienceMonths,
      bio: member.bio || '',
      picture: member.picture || null,
      driverLicenseFront: member.driverLicenseFront || null,
      driverLicenseBack: member.driverLicenseBack || null
    });
    
    setIsEditingUser(true);
    setEditingUsername(member.username);
    setShowCreateStaffModal(true);
  };

  const saveEdit = () => {
    if (editingMember && editingId) {
      setUsers(prevUsers => prevUsers.map(user =>
        user.username === editingId ? editingMember : user
      ));
      setEditingId(null);
      setEditingMember(null);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingMember(null);
  };



  const handleResetPassword = () => {
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters!');
      return;
    }
    setUsers(prevUsers => prevUsers.map(user =>
      user.username === resetMemberId ? { ...user, password: newPassword } : user
    ));
    setShowPasswordResetModal(false);
    setResetMemberId(null);
    setNewPassword('');
    alert('Password reset successfully!');
  };



  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(orderSearchTerm.toLowerCase()) ||
                          order.id.includes(orderSearchTerm);
    const matchesProduct = orderFilterProduct === '' || order.productName.toLowerCase().includes(orderFilterProduct.toLowerCase());
    return matchesSearch && matchesProduct;
  }).sort((a, b) => {
    if (orderSortBy === 'date') {
      return orderSortOrder === 'desc' ? new Date(b.date).getTime() - new Date(a.date).getTime() : new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    if (orderSortBy === 'customer') {
      return orderSortOrder === 'desc' ? b.customerName.localeCompare(a.customerName) : a.customerName.localeCompare(b.customerName);
    }
    if (orderSortBy === 'product') {
      return orderSortOrder === 'desc' ? b.productName.localeCompare(a.productName) : a.productName.localeCompare(b.productName);
    }
    return 0;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'rejected':
        return <X className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const generateReportSummary = () => {
    const total = deliveries.length;
    const completed = deliveries.filter(d => d.status === 'completed').length;
    const pending = deliveries.filter(d => d.status === 'pending').length;
    const rejected = deliveries.filter(d => d.status === 'rejected').length;
    return { total, completed, pending, rejected };
  };

  const generatePDFReport = (startDate = null, endDate = null, statusFilter = 'All deliveries') => {
    const doc = new jsPDF();
    
    // Filter deliveries by date range if provided
    let filteredDeliveries = deliveries;
    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Start of the day
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // End of the day
      
      filteredDeliveries = deliveries.filter(d => {
        const deliveryDate = d.verifiedAt || d.submittedAt || d.createdAt;
        if (!deliveryDate) return false;
        const date = new Date(deliveryDate);
        return date >= start && date <= end;
      });
    }
    
    // Filter by status if specified
    if (statusFilter === 'Success') {
      filteredDeliveries = filteredDeliveries.filter(d => d.status === 'completed');
    } else if (statusFilter === 'Rejected') {
      filteredDeliveries = filteredDeliveries.filter(d => d.status === 'rejected');
    }
    // 'All deliveries' - no additional filtering needed
    
    // Calculate summary for filtered deliveries
    const total = filteredDeliveries.length;
    const completed = filteredDeliveries.filter(d => d.status === 'completed').length;
    const pending = filteredDeliveries.filter(d => d.status === 'pending').length;
    const rejected = filteredDeliveries.filter(d => d.status === 'rejected').length;
    const summary = { total, completed, pending, rejected };
    
    // Get deliveries to display based on filter
    let deliveriesToDisplay = filteredDeliveries;
    if (statusFilter === 'Success') {
      deliveriesToDisplay = filteredDeliveries.filter(d => d.status === 'completed');
    } else if (statusFilter === 'Rejected') {
      deliveriesToDisplay = filteredDeliveries.filter(d => d.status === 'rejected');
    }

    // Set up page dimensions
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    let currentY = margin;

    // Helper function to add header to each page
    const addHeader = (isFirstPage = false) => {
      // Company header with amber/gold background (matching system theme)
      // Using amber color: #D4AF37 (RGB: 212, 175, 55)
      doc.setFillColor(212, 175, 55);
      doc.rect(0, 0, pageWidth, 30, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255); // White text on amber background
      doc.text('SHIRLEY\'S TRUCKING COMPANY', pageWidth / 2, 18, { align: 'center' });

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text('DELIVERY MANAGEMENT SYSTEM', pageWidth / 2, 25, { align: 'center' });

      // Report title and date range only on first page
      if (isFirstPage) {
        currentY = 45;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(212, 175, 55); // Amber color for title
        const reportTitle = statusFilter === 'Success' ? 'SUCCESSFUL DELIVERY REPORT' 
                          : statusFilter === 'Rejected' ? 'REJECTED DELIVERY REPORT'
                          : 'DELIVERY REPORT';
        doc.text(reportTitle, pageWidth / 2, currentY, { align: 'center' });

        // Date range if provided
        if (startDate && endDate) {
          currentY += 10;
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.setTextColor(0, 0, 0);
          const startDateStr = new Date(startDate).toLocaleDateString();
          const endDateStr = new Date(endDate).toLocaleDateString();
          doc.text(`Period: ${startDateStr} - ${endDateStr}`, pageWidth / 2, currentY, { align: 'center' });
        }

        // Status filter display
        if (statusFilter !== 'All deliveries') {
          currentY += 8;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          doc.text(`Filter: ${statusFilter}`, pageWidth / 2, currentY, { align: 'center' });
        }

        // Generation date
        currentY += 10;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Report Generated: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, pageWidth / 2, currentY, { align: 'center' });
        currentY += 15;
      } else {
        currentY = 40;
      }
    };

    // Helper function to add footer to each page
    const addFooter = (pageNum, totalPages) => {
      const footerY = pageHeight - 15;

      // Footer line
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, footerY - 5, pageWidth - margin, footerY - 5);

      // Footer text
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text('CONFIDENTIAL - Shirley\'s Trucking Company Internal Use Only', margin, footerY);
      doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, footerY, { align: 'right' });
    };

    // Helper function to check if we need a new page
    const checkPageBreak = (requiredHeight) => {
      if (currentY + requiredHeight > pageHeight - 30) {
        doc.addPage();
        addHeader(false);
        return true;
      }
      return false;
    };

    // Start with header (first page)
    addHeader(true);

    // Executive Summary Section with amber theme
    checkPageBreak(30);
    doc.setFillColor(255, 249, 230); // Light amber background
    doc.rect(margin, currentY - 5, contentWidth, 25, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(212, 175, 55); // Amber color
    doc.text('EXECUTIVE SUMMARY', margin + 5, currentY + 8);
    currentY += 15;

    // Summary table with colored boxes
    const summaryData = [
      ['Total Deliveries', summary.total.toString(), [59, 130, 246]], // Blue
      ['Successful Deliveries', summary.completed.toString(), [34, 197, 94]], // Green
      ['Pending Verification', summary.pending.toString(), [212, 175, 55]], // Amber
      ['Rejected Deliveries', summary.rejected.toString(), [239, 68, 68]], // Red
    ];

    // Add success rate only if showing all deliveries
    if (statusFilter === 'All deliveries' && summary.total > 0) {
      summaryData.push(['Success Rate', `${Math.round((summary.completed / summary.total) * 100)}%`, [212, 175, 55]]);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    summaryData.forEach(([label, value, color]) => {
      checkPageBreak(10);
      
      // Colored box background
      doc.setFillColor(color[0], color[1], color[2]);
      doc.setGState(doc.GState({opacity: 0.2}));
      doc.roundedRect(margin, currentY - 4, contentWidth, 8, 2, 2, 'F');
      doc.setGState(doc.GState({opacity: 1}));
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(`${label}:`, margin + 5, currentY + 2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(value, margin + 80, currentY + 2);
      currentY += 10;
    });

    currentY += 10;

    // Delivery Details Section
    checkPageBreak(20);
    doc.setFillColor(255, 249, 230); // Light amber background
    doc.rect(margin, currentY - 5, contentWidth, 12, 'F');
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(212, 175, 55); // Amber color
    doc.text('DELIVERY DETAILS', margin + 5, currentY + 5);
    currentY += 15;

    if (deliveriesToDisplay.length > 0) {
      // Table headers
      const tableHeaders = ['#', 'Customer', 'Product', 'Qty', 'Driver', 'Helper', 'Date', 'Status'];
      const colWidths = [12, 35, 30, 12, 25, 25, 22, 20];
      let tableX = margin;

      // Amber header background
      doc.setFillColor(212, 175, 55);
      doc.rect(margin, currentY - 5, contentWidth, 10, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255); // White text on amber background

      tableHeaders.forEach((header, index) => {
        doc.text(header, tableX, currentY);
        tableX += colWidths[index];
      });

      currentY += 12;

      // Table rows
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);

      deliveriesToDisplay.forEach((delivery, index) => {
        checkPageBreak(12);

        tableX = margin;
        const deliveryDate = delivery.verifiedAt || delivery.submittedAt || delivery.createdAt;
        const statusColor = delivery.status === 'completed' ? [34, 197, 94] 
                          : delivery.status === 'rejected' ? [239, 68, 68]
                          : [212, 175, 55];
        
        const rowData = [
          (index + 1).toString(),
          delivery.customerName.length > 12 ? delivery.customerName.substring(0, 12) + '...' : delivery.customerName,
          delivery.productName.length > 10 ? delivery.productName.substring(0, 10) + '...' : delivery.productName,
          delivery.quantity.toString(),
          delivery.driverName ? (delivery.driverName.length > 8 ? delivery.driverName.substring(0, 8) + '...' : delivery.driverName) : 'N/A',
          delivery.helperName ? (delivery.helperName.length > 8 ? delivery.helperName.substring(0, 8) + '...' : delivery.helperName) : 'N/A',
          deliveryDate ? new Date(deliveryDate).toLocaleDateString() : 'N/A',
          delivery.status.charAt(0).toUpperCase() + delivery.status.slice(1)
        ];

        // Alternate row colors with light amber
        if (index % 2 === 0) {
          doc.setFillColor(255, 249, 230);
          doc.rect(margin, currentY - 4, contentWidth, 8, 'F');
        }

        rowData.forEach((data, colIndex) => {
          // Color status column
          if (colIndex === 7) { // Status column
            doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
            doc.setFont('helvetica', 'bold');
          } else {
            doc.setTextColor(0, 0, 0);
            doc.setFont('helvetica', 'normal');
          }
          doc.text(data, tableX, currentY);
          tableX += colWidths[colIndex];
        });

        currentY += 10;
      });

      // Additional details section
      currentY += 10;
      checkPageBreak(20);

      doc.setFillColor(255, 249, 230); // Light amber background
      doc.rect(margin, currentY - 5, contentWidth, 12, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(212, 175, 55); // Amber color
      doc.text('DETAILED DELIVERY INFORMATION', margin + 5, currentY + 5);
      currentY += 15;

      deliveriesToDisplay.forEach((delivery, index) => {
        checkPageBreak(35);

        // Delivery card with amber border
        doc.setDrawColor(212, 175, 55);
        doc.setLineWidth(0.5);
        doc.roundedRect(margin, currentY - 3, contentWidth, 35, 2, 2, 'S');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(212, 175, 55);
        doc.text(`${index + 1}. ${delivery.customerName}`, margin + 3, currentY + 3);
        
        // Status badge
        const statusColor = delivery.status === 'completed' ? [34, 197, 94] 
                          : delivery.status === 'rejected' ? [239, 68, 68]
                          : [212, 175, 55];
        doc.setFillColor(statusColor[0], statusColor[1], statusColor[2]);
        doc.setGState(doc.GState({opacity: 0.3}));
        doc.roundedRect(pageWidth - margin - 25, currentY - 2, 23, 6, 1, 1, 'F');
        doc.setGState(doc.GState({opacity: 1}));
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
        doc.text(delivery.status.toUpperCase(), pageWidth - margin - 12, currentY + 1, { align: 'center' });
        
        currentY += 8;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.text(`Product: ${delivery.productName} (Quantity: ${delivery.quantity})`, margin + 3, currentY);
        currentY += 6;
        doc.text(`Driver: ${delivery.driverName || 'N/A'} | Helper: ${delivery.helperName || 'N/A'}`, margin + 3, currentY);
        currentY += 6;
        const deliveryDate = delivery.verifiedAt || delivery.submittedAt || delivery.createdAt;
        doc.text(`Delivery Date: ${deliveryDate ? new Date(deliveryDate).toLocaleDateString() : 'N/A'}`, margin + 3, currentY);
        currentY += 6;
        doc.text(`Address: ${delivery.customerAddress || 'N/A'}`, margin + 3, currentY);
        currentY += 6;
        if (delivery.customerPhone) {
          doc.text(`Phone: ${delivery.customerPhone}`, margin + 3, currentY);
          currentY += 6;
        }
        currentY += 4;

        // Add proof of delivery image if available
        if (delivery.proofOfDelivery) {
          checkPageBreak(60); // Reserve space for image (adjust based on image size)

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.text('Proof of Delivery:', margin + 5, currentY);
          currentY += 6;

          try {
            // Calculate image dimensions (80mm width, maintain aspect ratio)
            const imgWidth = 80; // mm
            const imgHeight = 60; // Assume 4:3 aspect ratio, adjust if needed

            doc.addImage(delivery.proofOfDelivery, 'JPEG', margin + 5, currentY, imgWidth, imgHeight);
            currentY += imgHeight + 6;
          } catch (error) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.text('Error loading proof image', margin + 5, currentY);
            currentY += 6;
          }
        }

        currentY += 4; // Extra space between deliveries
      });

    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(100, 100, 100);
      const noDataMessage = statusFilter === 'Success' 
        ? 'No successful deliveries found for the reporting period.'
        : statusFilter === 'Rejected'
        ? 'No rejected deliveries found for the reporting period.'
        : 'No deliveries found for the reporting period.';
      doc.text(noDataMessage, pageWidth / 2, currentY, { align: 'center' });
    }

    // Add footers to all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      addFooter(i, totalPages);
    }

    // Generate filename with date range and filter if provided
    let filename = 'shirleys-trucking-delivery-report';
    if (statusFilter !== 'All deliveries') {
      filename += `-${statusFilter.toLowerCase()}`;
    }
    if (startDate && endDate) {
      const startDateStr = new Date(startDate).toISOString().split('T')[0];
      const endDateStr = new Date(endDate).toISOString().split('T')[0];
      filename += `-${startDateStr}-to-${endDateStr}`;
    }
    filename += '.pdf';
    
    // Save the PDF
    doc.save(filename);
  };

  // New function to toggle inline report summary
  const toggleReportSummary = () => {
    setShowReportSummary(!showReportSummary);
  };

  // Handle Generate Report button click - show date picker
  const handleGenerateReportClick = () => {
    setShowDatePickerModal(true);
  };

  // Handle date selection and generate report
  const handleGenerateReportWithDate = () => {
    if (!reportStartDate || !reportEndDate) {
      alert('Please select both start date and end date.');
      return;
    }

    if (new Date(reportStartDate) > new Date(reportEndDate)) {
      alert('Start date cannot be later than end date.');
      return;
    }

    // Close modal and generate report
    setShowDatePickerModal(false);
    generatePDFReport(reportStartDate, reportEndDate, reportStatusFilter);
    
    // Reset dates and filter
    setReportStartDate('');
    setReportEndDate('');
    setReportStatusFilter('All deliveries');
  };

  const renderDeliveries = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Orders Management</h2>

      <div className="bg-white rounded-lg p-4 shadow-lg">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by ID or customer name..."
              value={orderSearchTerm}
              onChange={(e) => setOrderSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <input
            type="text"
            placeholder="Filter by product name..."
            value={orderFilterProduct}
            onChange={(e) => setOrderFilterProduct(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
          <select
            value={orderSortBy}
            onChange={(e) => setOrderSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          >
            <option value="date">Sort by Date</option>
            <option value="customer">Sort by Customer</option>
            <option value="product">Sort by Product</option>
          </select>
          <select
            value={orderSortOrder}
            onChange={(e) => setOrderSortOrder(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer Name</th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
              <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customerName}</td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.productName}</td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.quantity}</td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredOrders.length === 0 && (
          <div className="text-center py-8 text-gray-500">No orders found.</div>
        )}
      </div>


    </div>
  );



  const renderDashboard = () => {
    // Calculate dashboard stats from orders and deliveries
    const totalOrders = orders.length;
    
    // In Progress - orders that are created but not completed (all non-completed orders)
    const inProgressOrders = orders.filter(o => 
      o && o.status && o.status !== 'completed' && o.status !== 'rejected'
    ).length;
    
    const pendingVerification = deliveries.filter(d => d.status === 'pending').length;
    const completedDeliveries = deliveries.filter(d => d.status === 'completed').length;
    const totalDeliveries = deliveries.length;
    const deliverySuccessRate1 = totalDeliveries > 0 ? Math.round((completedDeliveries / totalDeliveries) * 100) : 0;
    const deliverySuccessRate2 = `${deliverySuccessRate1}%`;
    
    // Calculate today's date for filtering
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Completed Today - deliveries completed today
    const completedToday = deliveries.filter(d => {
      if (!d || d.status !== 'completed') return false;
      const verifiedDate = d.verifiedAt ? new Date(d.verifiedAt) : null;
      if (!verifiedDate) return false;
      verifiedDate.setHours(0, 0, 0, 0);
      return verifiedDate.getTime() === today.getTime();
    }).length;

    // Calculate weekly statistics
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);
    
    // Get recent orders (last 10, sorted by date)
    const recentOrders = [...orders]
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 10);

    // Get recent deliveries (last 10, sorted by date)
    const recentDeliveries = [...deliveries]
      .sort((a, b) => {
        const dateA = a.verifiedAt || a.submittedAt || a.createdAt ? new Date(a.verifiedAt || a.submittedAt || a.createdAt).getTime() : 0;
        const dateB = b.verifiedAt || b.submittedAt || b.createdAt ? new Date(b.verifiedAt || b.submittedAt || b.createdAt).getTime() : 0;
        return dateB - dateA;
      })
      .slice(0, 10);
    
    const ordersThisWeek = orders.filter(o => {
      if (!o.createdAt) return false;
      const orderDate = new Date(o.createdAt);
      return orderDate >= lastWeek;
    }).length;

    const deliveriesThisWeek = deliveries.filter(d => {
      const deliveryDate = d.verifiedAt || d.submittedAt || d.createdAt;
      if (!deliveryDate) return false;
      const date = new Date(deliveryDate);
      return date >= lastWeek;
    }).length;

    // Get active users count
    const activeUsers = users.filter(u => u && u.status === 'active').length;
    const activeDrivers = users.filter(u => u && u.role === 'Driver' && u.status === 'active').length;
    const activeHelpers = users.filter(u => u && u.role === 'Helper' && u.status === 'active').length;
    const activeStaff = users.filter(u => u && u.role === 'Staff' && u.status === 'active').length;

    // Calculate average delivery time (for completed deliveries)
    const completedDeliveriesWithTime = deliveries.filter(d => {
      if (d.status !== 'completed') return false;
      return d.createdAt && d.verifiedAt;
    });
    
    const averageDeliveryTime = completedDeliveriesWithTime.length > 0
      ? completedDeliveriesWithTime.reduce((sum, d) => {
          const created = new Date(d.createdAt);
          const verified = new Date(d.verifiedAt);
          const hours = (verified - created) / (1000 * 60 * 60);
          return sum + hours;
        }, 0) / completedDeliveriesWithTime.length
      : 0;

    return (
      <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Orders - Golden Yellow */}
        <button
          onClick={() => setShowOrdersModal(true)}
          className="bg-white rounded-xl p-6 shadow-md border-l-4 border-[#D4AF37] hover:shadow-lg transition-shadow cursor-pointer text-left w-full"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Orders</p>
              <p className="text-3xl font-bold text-[#D4AF37] mt-1">{totalOrders}</p>
              <div className="flex items-center mt-2">
                <TrendingUp size={16} className="text-green-500 mr-1" />
                <span className="text-xs text-green-600">{ordersThisWeek} this week</span>
              </div>
            </div>
            <div className="bg-[#FFF9E6] p-3 rounded-lg">
              <Package size={32} className="text-[#D4AF37]" />
            </div>
          </div>
        </button>

        {/* Card 2: In Progress - Orange */}
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-orange-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">In Progress</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{inProgressOrders}</p>
              <div className="flex items-center mt-2">
                <Clock size={16} className="text-orange-500 mr-1" />
                <span className="text-xs text-orange-600">Requires attention</span>
              </div>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <Truck size={32} className="text-orange-600" />
            </div>
          </div>
        </div>

        {/* Card 3: Completed Today (Delivery Success Rate) - Green */}
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Completed Today</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{completedToday}</p>
              <div className="flex items-center mt-2">
                <CheckCircle size={16} className="text-green-500 mr-1" />
                <span className="text-xs text-green-600">{deliverySuccessRate1}% success rate</span>
              </div>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <CheckCircle size={32} className="text-green-600" />
            </div>
          </div>
        </div>

        {/* Card 4: Awaiting Verification (Pending Verification) - Purple */}
        <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Awaiting Verification</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">{pendingVerification}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <User size={32} className="text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* New Features Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders List */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Package size={20} className="mr-2 text-[#D4AF37]" />
              Recent Orders
            </h3>
            <span className="text-sm text-gray-500">{recentOrders.length} orders</span>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentOrders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package size={48} className="mx-auto mb-3 text-gray-300" />
                <p>No orders yet</p>
              </div>
            ) : (
              recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{order.id}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        order.status === 'completed' ? 'bg-green-100 text-green-800' :
                        order.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                        order.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {order.customerName || 'Unknown Customer'} • {order.productName || 'Product'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'No date'}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span className="text-sm font-semibold text-gray-900">Qty: {order.quantity || 0}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Deliveries & Activity */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Truck size={20} className="mr-2 text-[#D4AF37]" />
              Recent Deliveries
            </h3>
            <span className="text-sm text-gray-500">{recentDeliveries.length} deliveries</span>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentDeliveries.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Truck size={48} className="mx-auto mb-3 text-gray-300" />
                <p>No deliveries yet</p>
              </div>
            ) : (
              recentDeliveries.map((delivery) => (
                <div key={delivery.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{delivery.id}</span>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        delivery.status === 'completed' ? 'bg-green-100 text-green-800' :
                        delivery.status === 'pending' ? 'bg-purple-100 text-purple-800' :
                        delivery.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {delivery.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {delivery.customerName || 'Unknown Customer'} • {delivery.productName || 'Product'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {delivery.verifiedAt ? `Verified: ${new Date(delivery.verifiedAt).toLocaleString()}` :
                       delivery.submittedAt ? `Submitted: ${new Date(delivery.submittedAt).toLocaleString()}` :
                       delivery.createdAt ? `Created: ${new Date(delivery.createdAt).toLocaleString()}` :
                       'No date'}
                    </p>
                  </div>
                  <div className="ml-4 text-right">
                    <span className="text-sm font-semibold text-gray-900">Qty: {delivery.quantity || 0}</span>
                    {delivery.driverName && (
                      <p className="text-xs text-gray-500 mt-1">Driver: {delivery.driverName}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Performance Metrics & Team Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Overview */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Users size={20} className="mr-2 text-[#D4AF37]" />
            Team Overview
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="bg-[#FFF9E6] p-2 rounded-lg">
                  <Users size={20} className="text-[#D4AF37]" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900">{activeUsers}</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-gray-600">Drivers</p>
                <p className="text-xl font-bold text-blue-600">{activeDrivers}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-gray-600">Helpers</p>
                <p className="text-xl font-bold text-green-600">{activeHelpers}</p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-gray-600">Staff</p>
                <p className="text-xl font-bold text-orange-600">{activeStaff}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp size={20} className="mr-2 text-[#D4AF37]" />
            Performance Metrics
          </h3>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Weekly Activity</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Orders This Week</span>
                  <span className="font-semibold text-gray-900">{ordersThisWeek}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Deliveries This Week</span>
                  <span className="font-semibold text-gray-900">{deliveriesThisWeek}</span>
                </div>
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Average Delivery Time</p>
              <p className="text-2xl font-bold text-gray-900">
                {averageDeliveryTime > 0 ? `${Math.round(averageDeliveryTime)}h` : 'N/A'}
              </p>
              <p className="text-xs text-gray-500 mt-1">Based on {completedDeliveriesWithTime.length} completed deliveries</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 size={20} className="mr-2 text-[#D4AF37]" />
            Quick Stats
          </h3>
          <div className="space-y-4">
            <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
              <p className="text-sm text-gray-600">Completed Deliveries</p>
              <p className="text-2xl font-bold text-green-600">{completedDeliveries}</p>
              <p className="text-xs text-gray-500 mt-1">Total: {totalDeliveries}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
              <p className="text-sm text-gray-600">Pending Orders</p>
              <p className="text-2xl font-bold text-orange-600">{inProgressOrders}</p>
              <p className="text-xs text-gray-500 mt-1">Need attention</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
              <p className="text-sm text-gray-600">Awaiting Verification</p>
              <p className="text-2xl font-bold text-purple-600">{pendingVerification}</p>
              <p className="text-xs text-gray-500 mt-1">Requires review</p>
            </div>
          </div>
        </div>
      </div>
      </div>
    );
  };

  const renderEmployeeProfiles = () => {
    if (!users || !Array.isArray(users)) {
      return <div className="text-red-600 font-bold">Error: Users data not available</div>;
    }

    const employeeRoles = ['Staff', 'Helper', 'Driver'];
    const employees = users.filter(user => 
      user && 
      employeeRoles.includes(user.role) && 
      user.status === 'active' &&
      // Hide "Staff Member" profile
      user.fullName !== 'Staff Member' &&
      user.username !== 'staff'
    );

    // Debug: Log all users and why they're filtered
    console.log('📊 Employee Profiles Debug:', {
      totalUsers: users.length,
      allUsers: users.map(u => ({
        username: u.username,
        role: u.role,
        status: u.status,
        willShow: employeeRoles.includes(u.role) && u.status === 'active'
      })),
      filteredEmployees: employees.length
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-900">Employee Profiles</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((employee) => (
            <div key={employee.username} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100 mb-4">
                  {employee.picture ? (
                    <img src={employee.picture} alt={employee.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#D4AF37] text-2xl">
                      <User size={32} />
                    </div>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{employee.fullName}</h3>
                <p className="text-sm text-[#D4AF37] font-medium mb-2">{employee.role}</p>
                <p className="text-sm text-gray-600 mb-2">@{employee.username}</p>
                <p className="text-sm text-gray-500">{employee.bio || 'No bio available'}</p>
                <div className="mt-4 w-full">
                  <button
                    onClick={() => {
                      setSelectedUserBio(employee);
                      setShowBioModal(true);
                    }}
                    className="w-full bg-[#D4AF37] hover:bg-[#B8860B] text-white px-4 py-2 rounded-lg text-sm transition-colors shadow-md hover:shadow-lg"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {employees.length === 0 && (
          <div className="space-y-4">
            <div className="text-center py-8 text-gray-500">No employee profiles found.</div>
            <div className="bg-[#FFF9E6] border border-[#FFEECC] rounded-lg p-4">
              <h3 className="font-semibold text-[#B8860B] mb-2">Why users might not appear:</h3>
              <ul className="text-sm text-[#9A7209] space-y-1 list-disc list-inside">
                <li>Role must be: Staff, Helper, or Driver (not Admin)</li>
                <li>Status must be: active</li>
                <li>Check the browser console (F12) for debug information</li>
              </ul>
              <div className="mt-3 text-xs text-[#B8860B]">
                <strong>All users in system:</strong>
                <div className="mt-2 space-y-1">
                  {users.map(user => (
                    <div key={user.username} className="flex justify-between">
                      <span>{user.username} ({user.role})</span>
                      <span className={employeeRoles.includes(user.role) && user.status === 'active' ? 'text-green-600' : 'text-red-600'}>
                        {employeeRoles.includes(user.role) && user.status === 'active' ? '✓ Will show' : '✗ Filtered out'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderUserManagement = () => {
    if (!users) {
      return <div className="text-red-600 font-bold">Error: Users data not available</div>;
    }
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
          <button onClick={() => setShowCreateStaffModal(true)} className="bg-[#B8860B] hover:bg-[#9A7209] text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors w-full sm:w-auto justify-center shadow-lg">
            <Plus size={20} />
            <span>Create User Account</span>
          </button>
        </div>
        <div className="bg-white rounded-lg shadow-lg overflow-x-auto">
          <table className="w-full min-w-[768px]">
            <thead className="bg-[#F1E5AC]">
              <tr>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-[#4A4538] uppercase tracking-wider">User</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-[#4A4538] uppercase tracking-wider">Role</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-[#4A4538] uppercase tracking-wider">Status</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-[#4A4538] uppercase tracking-wider">Created</th>
                <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-[#4A4538] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-[#D4C494]">
              {users.filter(user => {
                // Hide backup accounts: admin, staff, helper, driver
                const backupAccounts = ['admin', 'staff', 'helper', 'driver'];
                return !backupAccounts.includes(user.username?.toLowerCase());
              }).length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-[#5C5446]">No users found.</td>
                </tr>
              ) : (
                users.filter(user => {
                  // Hide backup accounts: admin, staff, helper, driver
                  const backupAccounts = ['admin', 'staff', 'helper', 'driver'];
                  return !backupAccounts.includes(user.username?.toLowerCase());
                }).map((user) => (
                  <tr key={user.username} className="hover:bg-[#F1E5AC]/30">
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      {editingId === user.username && editingMember ? (
                        <div className="space-y-1">
                          <div>
                            <label className="text-xs text-gray-600">Name:</label>
                            <input type="text" value={editingMember.fullName} onChange={(e) => setEditingMember({ ...editingMember, fullName: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Email:</label>
                            <input type="text" value={editingMember.email} onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Username:</label>
                            <input type="text" value={editingMember.username} onChange={(e) => setEditingMember({ ...editingMember, username: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" placeholder="@username" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Gender:</label>
                            <select value={editingMember.gender} onChange={(e) => setEditingMember({ ...editingMember, gender: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs">
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Birthday:</label>
                            <input type="date" value={editingMember.birthday} onChange={(e) => setEditingMember({ ...editingMember, birthday: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Phone:</label>
                            <input type="tel" value={editingMember.phone} onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Address:</label>
                            <input type="text" value={editingMember.address} onChange={(e) => setEditingMember({ ...editingMember, address: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" />
                          </div>
                          <div>
                            <label className="text-xs text-gray-600">Bio:</label>
                            <textarea value={editingMember.bio} onChange={(e) => setEditingMember({ ...editingMember, bio: e.target.value })} className="w-full px-1 py-0.5 border border-gray-300 rounded text-xs" rows="2" />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm font-medium text-gray-900">{user.fullName}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                          <div className="text-xs text-gray-400">@{user.username}</div>
                        </div>
                      )}
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.role}</td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.createdAt}</td>
                    <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {editingId === user.username ? (
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                          <button
                            onClick={saveEdit}
                            className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs whitespace-nowrap"
                          >
                            Save Changes
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => startEdit(user)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedUserBio(user);
                              setShowBioModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => toggleMemberStatus(user.username)}
                            className={`${
                              user.status === 'active' ? 'text-yellow-600 hover:text-yellow-900' : 'text-green-600 hover:text-green-900'
                            }`}
                          >
                            {user.status === 'active' ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          <button
                            onClick={() => handleDeleteMember(user.username)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <Trash2 size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setResetMemberId(user.username);
                              setShowPasswordResetModal(true);
                            }}
                            className="text-purple-600 hover:text-purple-900"
                          >
                            <Key size={16} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {showCreateStaffModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h3 className="text-2xl font-bold text-gray-800">
                  {isEditingUser ? 'Edit BIO DATA' : 'BIO DATA'}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateStaffModal(false);
                    setNewMember({
                      username: '',
                      email: '',
                      firstname: '',
                      lastname: '',
                      middlename: '',
                      fullName: '',
                      password: '',
                      role: 'Staff',
                      gender: 'Male',
                      birthday: '',
                      phone: '+63',
                      address: '',
                      religion: '',
                      maritalStatus: '',
                      nationality: '',
                      education: '',
                      customEducation: '',
                      experienceWorkType: '',
                      experienceYears: '',
                      experienceMonths: '',
                      bio: '',
                      picture: null,
                      driverLicenseFront: null,
                      driverLicenseBack: null
                    });
                    setIsEditingUser(false);
                    setEditingUsername(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateMember} className="p-6 space-y-6">
                {/* Profile Picture and Form Fields - Three Column Layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Left Column - Personal Information */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800 mb-3">Personal Information</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Firstname</label>
                      <input
                        type="text"
                        value={newMember.firstname}
                        onChange={(e) => setNewMember({ ...newMember, firstname: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Lastname</label>
                      <input
                        type="text"
                        value={newMember.lastname}
                        onChange={(e) => setNewMember({ ...newMember, lastname: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email address</label>
                      <input
                        type="email"
                        value={newMember.email}
                        onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                      <div className="relative">
                        <input
                          type="date"
                          value={newMember.birthday}
                          onChange={(e) => setNewMember({ ...newMember, birthday: e.target.value })}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                          placeholder="mm/dd/yyyy"
                        />
                        <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Religion</label>
                      <input
                        type="text"
                        value={newMember.religion}
                        onChange={(e) => setNewMember({ ...newMember, religion: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Right Column - Contact & Demographic */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800 mb-3">Contact & Demographic</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Middlename</label>
                      <input
                        type="text"
                        value={newMember.middlename}
                        onChange={(e) => setNewMember({ ...newMember, middlename: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mobile</label>
                      <input
                        type="tel"
                        value={newMember.phone}
                        onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        placeholder="+1-555-123-4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                      <select
                        value={newMember.gender}
                        onChange={(e) => setNewMember({ ...newMember, gender: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Marital Status</label>
                      <select
                        value={newMember.maritalStatus}
                        onChange={(e) => setNewMember({ ...newMember, maritalStatus: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      >
                        <option value="">Select</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Nationality</label>
                      <input
                        type="text"
                        value={newMember.nationality}
                        onChange={(e) => setNewMember({ ...newMember, nationality: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Right Column - Profile Picture */}
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800 mb-3">Profile Picture</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Upload Photo</label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center bg-gray-50 min-h-[200px] flex items-center justify-center">
                        {newMember.picture ? (
                          <div className="w-full">
                            <img src={newMember.picture} alt="Profile Preview" className="w-full h-48 object-cover rounded-lg mb-2" />
                            <button
                              type="button"
                              onClick={() => setNewMember({ ...newMember, picture: null })}
                              className="text-sm text-red-600 hover:text-red-800"
                            >
                              Remove
                            </button>
                          </div>
                        ) : (
                          <div>
                            <User size={48} className="mx-auto text-gray-400 mb-2" />
                            <p className="text-sm text-gray-600 mb-2">Upload Photo</p>
                          </div>
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (e) => {
                              setNewMember({ ...newMember, picture: e.target.result });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="mt-2 w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#D4AF37] file:text-white hover:file:bg-[#B8860B]"
                      />
                      <p className="text-xs text-gray-500 mt-1">No file chosen</p>
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t pt-6">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-gray-800 mb-3">Professional Information</h4>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                      <select
                        value={newMember.role}
                        onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                      >
                        <option value="Staff">Staff</option>
                        <option value="Helper">Helper</option>
                        <option value="Driver">Driver</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Education</label>
                      <select
                        value={newMember.education}
                        onChange={(e) => {
                          const selectedEducation = e.target.value;
                          setNewMember((prev) => ({
                            ...prev,
                            education: selectedEducation,
                            customEducation: selectedEducation === 'Other' ? prev.customEducation : ''
                          }));
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent bg-white"
                      >
                        <option value="">Select education level</option>
                        {EDUCATION_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                      {newMember.education === 'Other' && (
                        <div className="mt-3">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Specify education level</label>
                          <input
                            type="text"
                            value={newMember.customEducation}
                            onChange={(e) => setNewMember({ ...newMember, customEducation: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                            placeholder="Enter education level"
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Work Experience</label>
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Work Type</label>
                          <input
                            type="text"
                            value={newMember.experienceWorkType}
                            onChange={(e) => setNewMember({ ...newMember, experienceWorkType: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                            placeholder="e.g., Dispatcher, Driver, Warehouse"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">Experience</label>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Years</label>
                              <input
                                type="number"
                                min="0"
                                value={newMember.experienceYears}
                                onChange={(e) => setNewMember({ ...newMember, experienceYears: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Months</label>
                              <input
                                type="number"
                                min="0"
                                max="11"
                                value={newMember.experienceMonths}
                                onChange={(e) => setNewMember({ ...newMember, experienceMonths: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                                placeholder="0"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <input
                        type="text"
                        value={newMember.address}
                        onChange={(e) => setNewMember({ ...newMember, address: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        placeholder="Full address"
                      />
                    </div>
                  </div>
                </div>

                {/* Driver License Section - Only show when role is Driver */}
                {newMember.role === 'Driver' && (
                  <div className="border-t pt-6">
                    <h4 className="font-semibold text-gray-800 mb-4">Driver License Information</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Driver License Front */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Driver License (Front) *</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50 min-h-[200px] flex items-center justify-center mb-2">
                          {newMember.driverLicenseFront ? (
                            <div className="w-full">
                              <img src={newMember.driverLicenseFront} alt="License Front Preview" className="w-full h-48 object-contain rounded-lg mb-2" />
                              <button
                                type="button"
                                onClick={() => setNewMember({ ...newMember, driverLicenseFront: null })}
                                className="text-sm text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div>
                              <User size={48} className="mx-auto text-gray-400 mb-2" />
                              <p className="text-sm text-gray-600 mb-2">Upload License Front</p>
                            </div>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setNewMember({ ...newMember, driverLicenseFront: e.target.result });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#D4AF37] file:text-white hover:file:bg-[#B8860B]"
                          required={newMember.role === 'Driver'}
                        />
                        <p className="text-xs text-gray-500 mt-1">No file chosen</p>
                      </div>

                      {/* Driver License Back */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Driver License (Back) *</label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center bg-gray-50 min-h-[200px] flex items-center justify-center mb-2">
                          {newMember.driverLicenseBack ? (
                            <div className="w-full">
                              <img src={newMember.driverLicenseBack} alt="License Back Preview" className="w-full h-48 object-contain rounded-lg mb-2" />
                              <button
                                type="button"
                                onClick={() => setNewMember({ ...newMember, driverLicenseBack: null })}
                                className="text-sm text-red-600 hover:text-red-800"
                              >
                                Remove
                              </button>
                            </div>
                          ) : (
                            <div>
                              <User size={48} className="mx-auto text-gray-400 mb-2" />
                              <p className="text-sm text-gray-600 mb-2">Upload License Back</p>
                            </div>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (e) => {
                                setNewMember({ ...newMember, driverLicenseBack: e.target.result });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#D4AF37] file:text-white hover:file:bg-[#B8860B]"
                          required={newMember.role === 'Driver'}
                        />
                        <p className="text-xs text-gray-500 mt-1">No file chosen</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Login Credentials */}
                <div className="border-t pt-6">
                  <h4 className="font-semibold text-gray-800 mb-4">Login Credentials</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                      <input
                        type="text"
                        value={newMember.username}
                        onChange={(e) => setNewMember({ ...newMember, username: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password {isEditingUser && <span className="text-gray-500 font-normal text-xs">(leave blank to keep current password)</span>}
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={newMember.password}
                          onChange={(e) => setNewMember({ ...newMember, password: e.target.value })}
                          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                          required={!isEditingUser}
                          placeholder={isEditingUser ? "Leave blank to keep current password" : ""}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        >
                          {showPassword ? <EyeOff size={16} className="text-gray-500" /> : <Eye size={16} className="text-gray-500" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateStaffModal(false);
                      setNewMember({
                        username: '',
                        email: '',
                        firstname: '',
                        lastname: '',
                        middlename: '',
                        fullName: '',
                        password: '',
                        role: 'Staff',
                        gender: 'Male',
                        birthday: '',
                        phone: '+63',
                        address: '',
                        religion: '',
                        maritalStatus: '',
                        nationality: '',
                        education: '',
                        customEducation: '',
                        experienceWorkType: '',
                        experienceYears: '',
                        bio: '',
                        picture: null,
                        driverLicenseFront: null,
                        driverLicenseBack: null
                      });
                    }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#D4AF37] hover:bg-[#B8860B] text-white px-6 py-2 rounded-lg transition-colors shadow-md hover:shadow-lg"
                  >
                    {isEditingUser ? 'Update' : 'Done'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderReports = () => {
    const summary = generateReportSummary();

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Generate Report</h2>
        <div className="bg-white rounded-lg p-6 shadow-md">
          <p className="text-gray-600 mb-4">Generate a comprehensive report of successful delivery records.</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-green-600">{summary.completed}</div>
              <div className="text-sm text-green-700">Successful Deliveries</div>
            </div>
            <div className="bg-[#FFF9E6] p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-[#D4AF37]">{summary.pending}</div>
              <div className="text-sm text-[#B8860B]">Pending</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-red-600">{summary.rejected}</div>
              <div className="text-sm text-red-700">Rejected</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <div className="text-2xl font-bold text-blue-600">{summary.total}</div>
              <div className="text-sm text-blue-700">Total Deliveries</div>
            </div>
          </div>
          <button
            onClick={handleGenerateReportClick}
            className="bg-[#D4AF37] hover:bg-[#B8860B] text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors shadow-md hover:shadow-lg"
          >
            <FileText size={20} />
            <span>Generate Report</span>
          </button>
          
          {/* Date Picker Modal */}
          {showDatePickerModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 shadow-xl max-w-md w-full mx-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold text-gray-900">Select Date Range</h3>
                    <button
                      onClick={() => {
                        setShowDatePickerModal(false);
                        setReportStartDate('');
                        setReportEndDate('');
                        setReportStatusFilter('All deliveries');
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X size={24} />
                    </button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={reportStartDate}
                        onChange={(e) => setReportStartDate(e.target.value)}
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        max={reportEndDate || undefined}
                      />
                      <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        value={reportEndDate}
                        onChange={(e) => setReportEndDate(e.target.value)}
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent"
                        min={reportStartDate || undefined}
                      />
                      <Calendar size={18} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Filter by Status
                    </label>
                    <select
                      value={reportStatusFilter}
                      onChange={(e) => setReportStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent bg-white"
                    >
                      <option value="All deliveries">All deliveries</option>
                      <option value="Success">Success</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </div>
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={handleGenerateReportWithDate}
                      className="flex-1 bg-[#D4AF37] hover:bg-[#B8860B] text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 shadow-md hover:shadow-lg transition-colors"
                    >
                      <Download size={18} />
                      <span>Generate & Download</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowDatePickerModal(false);
                        setReportStartDate('');
                        setReportEndDate('');
                        setReportStatusFilter('All deliveries');
                      }}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-page relative overflow-hidden">
      <div className="background-glow" aria-hidden="true"></div>
      <div className="background-glow background-glow--right" aria-hidden="true"></div>
      <div className="relative z-10">
      {/* Top Header */}
      <div className="bg-white shadow-md border-b border-gray-200">
      <div className="w-full px-0 m-0">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Back Button */}
            <div className="flex items-center space-x-4">
              {activeTab !== 'dashboard' && (
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <ArrowLeft size={20} />
                  <span className="font-medium">Back</span>
                </button>
              )}
              <Logo className="h-10 w-10" />
              <h1 className="text-2xl font-bold text-[#D4AF37]">{serverName || 'Admin Panel'}</h1>
            </div>

            {/* Right Side - Profile */}
            <div className="flex items-center space-x-4">
              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  {storeCurrentUser?.picture ? (
                    <img 
                      src={storeCurrentUser.picture} 
                      alt={storeCurrentUser.fullName || currentUser} 
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {(storeCurrentUser?.fullName || currentUser || 'A')?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-gray-900 font-medium">{storeCurrentUser?.fullName || currentUser || 'Admin'}</span>
                  <ChevronDown size={16} className="text-gray-600" />
                </button>

                {/* Profile Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center space-x-3">
                        {storeCurrentUser?.picture ? (
                          <img 
                            src={storeCurrentUser.picture} 
                            alt={storeCurrentUser.fullName || currentUser} 
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] rounded-full flex items-center justify-center text-white font-bold text-xl">
                            {(storeCurrentUser?.fullName || currentUser || 'A')?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">{storeCurrentUser?.fullName || currentUser || 'Admin'}</h3>
                          <p className="text-sm text-gray-600">{storeCurrentUser?.role || 'Admin'} Administrator</p>
                          <div className="flex items-center mt-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                            <span className="text-xs text-green-600">Online</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Mail size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Email</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.email || `${currentUser || 'admin'}@deltrack.com`}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Phone size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Phone</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.phone || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Calendar size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Joined</p>
                            <p className="text-xs text-gray-600">
                              {storeCurrentUser?.createdAt 
                                ? new Date(storeCurrentUser.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                                : 'N/A'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <Shield size={16} className="text-gray-600" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">Role</p>
                            <p className="text-xs text-gray-600">{storeCurrentUser?.role || 'Admin'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-2 border-t border-gray-200">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          onLogout();
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <LogOut size={18} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs - Only show when on dashboard */}
      {activeTab === 'dashboard' && (
        <div className="bg-white/90 backdrop-blur border-b border-white/70 shadow-sm">
          <div className="w-full px-0 m-0">
            <nav className="flex space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`nav-link flex items-center space-x-2 py-4 px-1 text-sm font-medium ${
                    activeTab === item.id ? 'nav-link--active' : ''
                  }`}
                >
                  <item.icon size={18} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="p-0 bg-transparent min-h-screen w-full">
        <div className="w-full">
          {/* Tab Content */}
          <div
            key={tabTransitionKey}
            className="transition-all duration-300 ease-in-out tab-panel"
          >
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'deliveries' && (
              <div className="p-0">
                {renderDeliveries()}
              </div>
            )}
            {activeTab === 'reports' && (
              <div className="p-0">
                {renderReports()}
              </div>
            )}
            {activeTab === 'users' && (
              <div className="p-0">
                {renderUserManagement()}
              </div>
            )}
            {activeTab === 'profiles' && (
              <div className="p-0">
                {renderEmployeeProfiles()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Credentials Modal */}
      {showCredentialsModal && createdCredentials && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">User Created Successfully!</h3>
            <p className="text-gray-600 mb-4">Please save these credentials. They won&apos;t be shown again.</p>
            <div className="bg-gray-50 p-4 rounded-lg mb-6 space-y-2">
              <div>
                <span className="font-semibold">Username:</span> {createdCredentials.username}
              </div>
              <div>
                <span className="font-semibold">Password:</span> {createdCredentials.password}
              </div>
            </div>
                <button
                  onClick={() => {
                    setShowCredentialsModal(false);
                    // Check if the created user should appear in Employee Profiles
                    const employeeRoles = ['Staff', 'Helper', 'Driver'];
                    
                    // If the user is an employee (Staff, Helper, or Driver), navigate to Employee Profiles page
                    if (createdCredentials.role && employeeRoles.includes(createdCredentials.role)) {
                      setActiveTab('profiles');
                    }
                    setCreatedCredentials(null);
                  }}
                  className="w-full bg-[#B8860B] hover:bg-[#9A7209] text-white px-4 py-2 rounded-lg transition-colors shadow-lg"
                >
                  Done
                </button>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {showPasswordResetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Reset Password</h3>
              <button
                onClick={() => {
                  setShowPasswordResetModal(false);
                  setResetMemberId(null);
                  setNewPassword('');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Enter new password"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={() => {
                      setShowPasswordResetModal(false);
                      setResetMemberId(null);
                      setNewPassword('');
                    }}
                    className="flex-1 px-4 py-2 border border-[#D4C494] text-[#4A4538] rounded-lg hover:bg-[#F1E5AC]/30"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleResetPassword}
                    className="flex-1 bg-[#B8860B] hover:bg-[#9A7209] text-white px-4 py-2 rounded-lg transition-colors shadow-lg"
                  >
                    Reset Password
                  </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bio Data Modal */}
      {showBioModal && selectedUserBio && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto relative">
            {/* Enhanced Header with Logo */}
            <div className="bg-gradient-to-r from-[#D4AF37] via-[#B8860B] to-[#9A7209] p-6 flex justify-between items-center sticky top-0 z-10 rounded-t-xl">
              <div className="flex items-center space-x-4">
                <div className="bg-white rounded-lg p-2 shadow-lg">
                  <Logo className="h-10 w-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">BIO DATA</h3>
                  <p className="text-sm text-white/90">Employee Information</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowBioModal(false);
                  setSelectedUserBio(null);
                }}
                className="text-white hover:text-gray-200 hover:bg-white/20 rounded-full p-2 transition-all duration-200"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 bg-gradient-to-br from-gray-50 to-white">
              {/* Main Content Layout - Profile Picture and Data Side by Side */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Personal Information (2/3 width) */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Name</label>
                    <p className="text-gray-900 text-base font-medium">{selectedUserBio.fullName || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Father's Name</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.fathersName || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Mobile</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.phone || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Email address</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.email || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Gender</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.gender || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Date of Birth</label>
                    <p className="text-gray-900 text-base">
                      {selectedUserBio.birthday 
                        ? new Date(selectedUserBio.birthday).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
                        : 'N/A'}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Marital Status</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.maritalStatus || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Nationality</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.nationality || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Religion</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.religion || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Username</label>
                    <p className="text-gray-900 text-base">@{selectedUserBio.username || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Role</label>
                    <p className="text-gray-900 text-base">
                      <span className="inline-block px-3 py-1 bg-[#D4AF37]/20 text-[#B8860B] rounded-full text-sm font-semibold">
                        {selectedUserBio.role || 'N/A'}
                      </span>
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Education</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.education || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Experience</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.experience || 'N/A'}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-[#D4AF37]">
                    <label className="block text-xs font-semibold text-[#B8860B] uppercase tracking-wide mb-1">Address</label>
                    <p className="text-gray-900 text-base">{selectedUserBio.address || 'N/A'}</p>
                  </div>
                </div>

                {/* Right Column - Profile Picture (1/3 width) */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-lg shadow-lg p-4 border-2 border-[#D4AF37]/30">
                    <label className="block text-sm font-semibold text-[#B8860B] mb-3 text-center uppercase tracking-wide">Profile Picture</label>
                    <div className="border-2 border-[#D4AF37]/50 rounded-xl p-4 text-center bg-gradient-to-br from-gray-50 to-white min-h-[250px] flex items-center justify-center shadow-inner">
                      {selectedUserBio.picture ? (
                        <img 
                          src={selectedUserBio.picture} 
                          alt={selectedUserBio.fullName} 
                          className="w-full h-auto max-h-[300px] object-cover rounded-lg shadow-md" 
                        />
                      ) : (
                        <div className="text-center">
                          <div className="bg-[#D4AF37]/10 rounded-full p-6 inline-block mb-3">
                            <User size={48} className="mx-auto text-[#B8860B]" />
                          </div>
                          <p className="text-sm text-gray-600 font-medium">No photo available</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Orders Modal - Success and Rejected Deliveries */}
      {showOrdersModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowOrdersModal(false);
            setSelectedDelivery(null);
          }
        }}>
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto relative">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-2xl font-bold text-gray-800">Order Details</h3>
              <button
                onClick={() => {
                  setShowOrdersModal(false);
                  setSelectedDelivery(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            {!selectedDelivery ? (
              <div className="p-6">
                {(() => {
                  try {
                    const deliveriesList = deliveries || [];
                    const successDeliveries = deliveriesList.filter(d => d && d.status === "completed");
                    const rejectedDeliveries = deliveriesList.filter(d => d && d.status === "rejected");
                    
                    return (
                      <>
                        {/* Success Deliveries Section */}
                        <div className="mb-8">
                          <h4 className="text-xl font-semibold text-green-700 mb-4 flex items-center">
                            <CheckCircle size={24} className="mr-2" />
                            Success Deliveries ({successDeliveries.length})
                          </h4>
                          <div className="space-y-3">
                            {successDeliveries.length === 0 ? (
                              <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                                <CheckCircle size={48} className="mx-auto mb-3 text-gray-300" />
                                <p>No successful deliveries found</p>
                              </div>
                            ) : (
                              successDeliveries.map((delivery) => (
                                <div
                                  key={delivery.id || Math.random()}
                                  onClick={() => setSelectedDelivery(delivery)}
                                  className="bg-green-50 border border-green-200 rounded-lg p-4 hover:bg-green-100 cursor-pointer transition-colors"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="font-semibold text-gray-900">{delivery.customerName || 'N/A'}</p>
                                      <p className="text-sm text-gray-600">{delivery.productName || 'N/A'}</p>
                                      <p className="text-xs text-gray-500 mt-1">
                                        {delivery.verifiedAt ? new Date(delivery.verifiedAt).toLocaleString() : 'N/A'}
                                      </p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                                        Success
                                      </span>
                                      <Eye size={20} className="text-green-600" />
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        {/* Rejected Deliveries Section */}
                        <div>
                          <h4 className="text-xl font-semibold text-red-700 mb-4 flex items-center">
                            <AlertCircle size={24} className="mr-2" />
                            Rejected Deliveries ({rejectedDeliveries.length})
                          </h4>
                          <div className="space-y-3">
                            {rejectedDeliveries.length === 0 ? (
                              <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                                <AlertCircle size={48} className="mx-auto mb-3 text-gray-300" />
                                <p>No rejected deliveries found</p>
                              </div>
                            ) : (
                              rejectedDeliveries.map((delivery) => (
                                <div
                                  key={delivery.id || Math.random()}
                                  onClick={() => setSelectedDelivery(delivery)}
                                  className="bg-red-50 border border-red-200 rounded-lg p-4 hover:bg-red-100 cursor-pointer transition-colors"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="font-semibold text-gray-900">{delivery.customerName || 'N/A'}</p>
                                      <p className="text-sm text-gray-600">{delivery.productName || 'N/A'}</p>
                                      <p className="text-xs text-gray-500 mt-1">
                                        {delivery.verifiedAt ? new Date(delivery.verifiedAt).toLocaleString() : 'N/A'}
                                      </p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                                        Rejected
                                      </span>
                                      <Eye size={20} className="text-red-600" />
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </>
                    );
                  } catch (error) {
                    console.error('Error rendering deliveries:', error);
                    return (
                      <div className="p-6 text-center">
                        <p className="text-red-600">Error loading deliveries. Please try again.</p>
                        <button
                          onClick={() => {
                            setShowOrdersModal(false);
                            setSelectedDelivery(null);
                          }}
                          className="mt-4 px-4 py-2 bg-[#D4AF37] text-white rounded-lg"
                        >
                          Close
                        </button>
                      </div>
                    );
                  }
                })()}
              </div>
            ) : (
              <div className="p-6">
                <button
                  onClick={() => setSelectedDelivery(null)}
                  className="mb-4 flex items-center text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft size={20} className="mr-2" />
                  Back to List
                </button>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Order Information */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Order Information</h4>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Order ID</p>
                        <p className="text-sm text-gray-900">{selectedDelivery.orderId || selectedDelivery.id || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Customer Name</p>
                        <p className="text-sm text-gray-900">{selectedDelivery.customerName || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Product Name</p>
                        <p className="text-sm text-gray-900">{selectedDelivery.productName || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Quantity</p>
                        <p className="text-sm text-gray-900">{selectedDelivery.quantity || 'N/A'}</p>
                      </div>
                      {selectedDelivery.customerAddress && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Address</p>
                          <p className="text-sm text-gray-900">{selectedDelivery.customerAddress}</p>
                        </div>
                      )}
                      {selectedDelivery.customerPhone && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Phone</p>
                          <p className="text-sm text-gray-900">{selectedDelivery.customerPhone}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold text-gray-600 mb-1">Status</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          selectedDelivery.status === 'completed' 
                            ? 'bg-green-500 text-white' 
                            : selectedDelivery.status === 'rejected'
                            ? 'bg-red-500 text-white'
                            : 'bg-gray-500 text-white'
                        }`}>
                          {selectedDelivery.status === 'completed' ? 'Success' : selectedDelivery.status === 'rejected' ? 'Rejected' : selectedDelivery.status || 'N/A'}
                        </span>
                      </div>
                      {selectedDelivery.driverName && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Driver</p>
                          <p className="text-sm text-gray-900">{selectedDelivery.driverName}</p>
                        </div>
                      )}
                      {selectedDelivery.helperName && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Helper</p>
                          <p className="text-sm text-gray-900">{selectedDelivery.helperName}</p>
                        </div>
                      )}
                      {selectedDelivery.verifiedAt && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Verified At</p>
                          <p className="text-sm text-gray-900">{new Date(selectedDelivery.verifiedAt).toLocaleString()}</p>
                        </div>
                      )}
                      {selectedDelivery.verificationNotes && (
                        <div>
                          <p className="text-xs font-semibold text-gray-600 mb-1">Verification Notes</p>
                          <p className="text-sm text-gray-900">{selectedDelivery.verificationNotes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Proof of Delivery */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Proof of Delivery</h4>
                    {selectedDelivery.proofOfDelivery ? (
                      <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
                        <img
                          src={selectedDelivery.proofOfDelivery}
                          alt="Proof of Delivery"
                          className="w-full h-auto max-h-[500px] object-contain rounded-lg"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'block';
                          }}
                        />
                        <div className="hidden text-center text-gray-500 p-8">
                          <p className="text-lg font-semibold mb-2">Failed to load image</p>
                          <p className="text-sm">The proof of delivery image could not be displayed.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white border-2 border-gray-300 rounded-lg p-8 text-center text-gray-500">
                        <Package size={48} className="mx-auto mb-3 text-gray-300" />
                        <p className="text-sm">No proof of delivery available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

AdminDashboard.propTypes = {
  onLogout: PropTypes.func.isRequired,
  currentUser: PropTypes.string,
  serverName: PropTypes.string,
  deliveries: PropTypes.array.isRequired,
  setDeliveries: PropTypes.func.isRequired,
  orders: PropTypes.array.isRequired,
  setOrders: PropTypes.func.isRequired,
  notifications: PropTypes.array.isRequired,
  setNotifications: PropTypes.func.isRequired,
  users: PropTypes.array.isRequired,
  setUsers: PropTypes.func.isRequired
};

export default AdminDashboard;
