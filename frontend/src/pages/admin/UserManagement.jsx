import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, ShieldCheck, FileCheck } from 'lucide-react';
import userAdminApi from '../../api/userAdminApi';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import ContributorReviewModal from '../../components/admin/ContributorReviewModal';

const UserManagement = ({ initialTab = 'system', initialVerificationStatus = '' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || initialTab);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [reviewingUser, setReviewingUser] = useState(null);
  const [pendingReviewCount, setPendingReviewCount] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    role: '',
    status: '',
    verificationStatus: searchParams.get('verificationStatus') ?? initialVerificationStatus,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDanger: false,
    confirmText: 'Confirm'
  });

  const roles = userAdminApi.getRoles();
  const statuses = userAdminApi.getStatuses();
  const systemRoles = roles.filter(r => r.name !== 'ROLE_INTELLECTUAL' && r.name !== 'ROLE_USER');
  const intellectualRole = 'ROLE_INTELLECTUAL';


  useEffect(() => {
    const tabParam = searchParams.get('tab') || initialTab;
    const verParam = searchParams.get('verificationStatus') ?? initialVerificationStatus;
    setActiveTab(tabParam);
    setFilters((prev) => ({ ...prev, verificationStatus: verParam }));
  }, [searchParams, initialTab, initialVerificationStatus]);

  useEffect(() => {
    fetchDepartments();
    fetchPendingCount();
  }, []);

  useEffect(() => {
    if (activeTab === 'system') {
      fetchSystemUsers(filters.status || null);
    } else if (activeTab === 'intellectuals') {
      fetchIntellectuals(filters.status || null, filters.verificationStatus || null);
    } else if (activeTab === 'activity') {
      fetchAuditLogs();
    } else if (activeTab === 'login') {
      fetchLoginHistory();
    }
  }, [activeTab, filters]);

  const fetchPendingCount = async () => {
    try {
      const data = await userAdminApi.getPendingIntellectualCount();
      setPendingReviewCount(data.pendingCount || 0);
    } catch (error) {
      console.error('Failed to fetch pending review count', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const data = await userAdminApi.getDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to fetch departments', error);
    }
  };

  const fetchSystemUsers = async (status) => {
    setLoading(true);
    try {
      const params = { size: 100 };
      if (status) params.status = status;
      const data = await userAdminApi.getSystemUsers(params);
      setUsers(data.content || []);
    } catch (error) {
      console.error('Failed to fetch system users', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const fetchIntellectuals = async (status, verificationStatus) => {
    setLoading(true);
    try {
      const params = { size: 100 };
      if (status) params.status = status;
      if (verificationStatus) params.verificationStatus = verificationStatus;
      const data = await userAdminApi.getIntellectuals(params);
      setUsers(data.content || []);
    } catch (error) {
      console.error('Failed to fetch intellectuals', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };


  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const data = await userAdminApi.getAuditLogs({ size: 100 });
      setAuditLogs(data.content || []);
    } catch (error) {
      toast.error('Failed to fetch audit logs');
    } finally {
      setLoading(false);
    }
  };

  const fetchLoginHistory = async () => {
    setLoading(true);
    try {
      const data = await userAdminApi.getLoginHistory({ size: 100 });
      setLoginHistory(data.content || []);
    } catch (error) {
      toast.error('Failed to fetch login history');
    } finally {
      setLoading(false);
    }
  };

  const refreshUserList = () => {
    fetchPendingCount();
    if (activeTab === 'system') {
      fetchSystemUsers(filters.status);
    } else if (activeTab === 'intellectuals') {
      fetchIntellectuals(filters.status, filters.verificationStatus);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      await userAdminApi.changeStatus(userId, newStatus);
      toast.success(`User status changed to ${newStatus}`);
      refreshUserList();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change status');
    }
  };

  const handleUnlock = async (userId) => {
    try {
      await userAdminApi.unlockAccount(userId);
      toast.success('Account unlocked');
      refreshUserList();
    } catch (error) {
      toast.error('Failed to unlock account');
    }
  };

  const handleResetPassword = (userId) => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset Password',
      message: 'Are you sure you want to send a password reset email to this user?',
      onConfirm: () => executeResetPassword(userId),
      isDanger: false,
      confirmText: 'Send Email'
    });
  };

  const executeResetPassword = async (userId) => {
    try {
      await userAdminApi.resetPassword(userId);
      toast.success('Password reset email sent');
    } catch (error) {
      toast.error('Failed to reset password');
    }
  };

  const handleDelete = (userId) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete User',
      message: 'Are you sure you want to delete this user? This action cannot be undone.',
      onConfirm: () => executeDeleteUser(userId),
      isDanger: true,
      confirmText: 'Delete User'
    });
  };

  const executeDeleteUser = async (userId) => {
    try {
      await userAdminApi.deleteUser(userId);
      toast.success('User deleted');
      refreshUserList();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };



  const tabs = [
    { id: 'system', label: 'System Users' },
    { id: 'intellectuals', label: 'Intellectuals' },
    { id: 'activity', label: 'Activity Logs' },
    { id: 'login', label: 'Login History' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display font-bold text-2xl">User Management</h1>
        {activeTab === 'system' && (
          <button
            onClick={() => { setEditingUser(null); setShowModal(true); }}
            className="btn-primary"
          >
            + Add User
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchParams(tab.id === 'system' ? {} : { tab: tab.id });
              }}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span>{tab.label}</span>
              {tab.id === 'intellectuals' && pendingReviewCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">
                  {pendingReviewCount} pending
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Filters for Users tabs */}
      {(activeTab === 'system' || activeTab === 'intellectuals') && (
        <div className="flex flex-wrap gap-4 mb-4 items-center">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-9 py-2 w-64"
            />
          </div>
          
          {activeTab === 'system' && (
            <select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              className="input w-48"
            >
              <option value="">All Roles</option>
              {systemRoles.map(r => (
                <option key={r.name} value={r.name}>{r.label}</option>
              ))}
            </select>
          )}
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input w-48"
          >
            <option value="">All Statuses</option>
            {statuses.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {activeTab === 'intellectuals' && (
            <select
              value={filters.verificationStatus}
              onChange={(e) => setFilters({ ...filters, verificationStatus: e.target.value })}
              className="input w-56"
            >
              <option value="">All Verification States</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          )}
        </div>
      )}

      {/* Users Table */}
      {(activeTab === 'system' || activeTab === 'intellectuals') && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  {activeTab === 'intellectuals' ? 'Verification' : 'Role'}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Login</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
              ) : users.filter(u => 
                  !searchTerm || 
                  u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-gray-500">No users found</td></tr>
              ) : users.filter(u => 
                  !searchTerm || 
                  u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map(user => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center text-white font-bold">
                        {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="ml-3">
                        <div className="font-medium text-gray-900">{user.fullName}</div>
                        {user.affiliation && <div className="text-xs text-gray-500">{user.affiliation}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {activeTab === 'intellectuals' ? (
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            user.verificationStatus === 'APPROVED'
                              ? 'bg-green-100 text-green-800'
                              : user.verificationStatus === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {user.verificationStatus === 'APPROVED'
                            ? 'Approved'
                            : user.verificationStatus === 'REJECTED'
                            ? 'Rejected'
                            : 'Pending Review'}
                        </span>
                        {user.hasNationalId && (
                          <span className="text-xs text-blue-600 inline-flex items-center gap-1" title={user.nationalIdOriginalName || 'National ID attached'}>
                            <FileCheck className="w-3.5 h-3.5" /> ID
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="px-2 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                        {roles.find(r => r.name === user.role)?.label || user.role?.replace('ROLE_', '')}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={user.status}
                      onChange={(e) => handleStatusChange(user.id, e.target.value)}
                      className={`text-xs font-medium rounded-full px-3 py-1 border-0 cursor-pointer ${
                        user.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                        user.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        user.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                        user.status === 'SUSPENDED' ? 'bg-orange-100 text-orange-800' :
                        user.status === 'LOCKED' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {statuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex justify-end gap-1">
                      {activeTab === 'intellectuals' && (
                        <button
                          onClick={() => setReviewingUser(user)}
                          className="px-2.5 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 inline-flex items-center gap-1 font-medium"
                          title="Review National ID & Approve/Reject"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" /> Review ID
                        </button>
                      )}
                      {user.status === 'LOCKED' && (
                        <button
                          onClick={() => handleUnlock(user.id)}
                          className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                          title="Unlock Account"
                        >
                          🔓 Unlock
                        </button>
                      )}
                      <button
                        onClick={() => { setEditingUser(user); setShowModal(true); }}
                        className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                        title="Edit User"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleResetPassword(user.id)}
                        className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                        title="Reset Password"
                      >
                        🔑
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200"
                        title="Delete User"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* Activity Logs */}
      {activeTab === 'activity' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Admin</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Target User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
              ) : auditLogs.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No logs found</td></tr>
              ) : auditLogs.map(log => (
                <tr key={log.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.performedByName}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 text-xs font-medium">{log.action}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.targetUserName}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Login History */}
      {activeTab === 'login' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP Address</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
              ) : loginHistory.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-500">No login history found</td></tr>
              ) : loginHistory.map(entry => (
                <tr key={entry.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(entry.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.userEmail}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{entry.ipAddress}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      entry.status === 'SUCCESS' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {entry.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{entry.failureReason || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        isDanger={confirmModal.isDanger}
        confirmText={confirmModal.confirmText}
      />

      {/* Contributor Review Modal */}
      {reviewingUser && (
        <ContributorReviewModal
          applicant={reviewingUser}
          onClose={() => setReviewingUser(null)}
          onReviewed={() => {
            setReviewingUser(null);
            refreshUserList();
          }}
        />
      )}

      {/* Add/Edit User Modal */}
      {showModal && (
        <UserFormModal
          user={editingUser}
          departments={departments}
          roles={activeTab === 'intellectuals' ? [{ name: intellectualRole, label: 'Intellectual' }] : systemRoles}
          onClose={() => setShowModal(false)}
          onSave={() => {
            setShowModal(false);
            refreshUserList();
          }}
        />
      )}
    </div>
  );
};

// User Form Modal Component
const UserFormModal = ({ user, departments, roles, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phoneNumber: user?.phoneNumber || '',
    role: user?.role || roles[0]?.name || '',
    departmentId: user?.departmentId || '',
    bio: user?.bio || '',
    affiliation: user?.affiliation || '',
    expertiseField: user?.expertiseField || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (user) {
        await userAdminApi.updateUser(user.id, formData);
        toast.success('User updated');
      } else {
        await userAdminApi.createUser(formData);
        toast.success('User created');
      }
      onSave();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
        <h2 className="text-xl font-bold mb-4">{user ? 'Edit User' : 'Create User'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone Number</label>
            <input
              type="text"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role *</label>
            <select
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="input w-full"
            >
              {roles.map(r => (
                <option key={r.name} value={r.name}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <select
              value={formData.departmentId}
              onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
              className="input w-full"
            >
              <option value="">No Department</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="input w-full"
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserManagement;
