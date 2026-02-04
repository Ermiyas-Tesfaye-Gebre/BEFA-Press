import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { toast } from 'react-hot-toast';
import {
  Search,
  Eye,
  Check,
  X,
  Trash2,
  Star,
  StarOff,
  Loader2,
  Filter,
  ExternalLink,
  Clock,
  User,
  MessageSquare,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import ChatSidebar from '../../components/admin/chat/ChatSidebar';

const OpinionManagement = () => {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOpinion, setSelectedOpinion] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showChat, setShowChat] = useState(false); // New Chat State
  const [chatOpinion, setChatOpinion] = useState(null); // Selected opinion for chat
  const [rejectReason, setRejectReason] = useState('');
  const [confirmModal, setConfirmModal] = useState({ show: false, title: '', message: '', onConfirm: null });

  const queryClient = useQueryClient();

  // Fetch opinions
  const { data: opinionsData, isLoading, error } = useQuery(
    ['admin-opinions', page, statusFilter],
    () => adminApi.getOpinions({ page, size: 10, status: statusFilter || undefined }),
    { keepPreviousData: true }
  );

  const opinions = opinionsData?.content || [];
  const totalPages = opinionsData?.totalPages || 0;

  // Mutations
  const approveMutation = useMutation(adminApi.approveOpinion, {
    onSuccess: () => {
      toast.success('Opinion approved and published!');
      queryClient.invalidateQueries('admin-opinions');
    },
    onError: () => toast.error('Failed to approve opinion'),
  });

  const rejectMutation = useMutation(
    ({ id, reason }) => adminApi.rejectOpinion(id, reason),
    {
      onSuccess: () => {
        toast.success('Opinion rejected');
        queryClient.invalidateQueries('admin-opinions');
        setShowRejectModal(false);
        setRejectReason('');
      },
      onError: () => toast.error('Failed to reject opinion'),
    }
  );

  const featuredMutation = useMutation(
    ({ id, featured }) => adminApi.setOpinionFeatured(id, featured),
    {
      onSuccess: (_, variables) => {
        toast.success(variables.featured ? 'Opinion set as featured!' : 'Opinion removed from featured');
        queryClient.invalidateQueries('admin-opinions');
      },
      onError: () => toast.error('Failed to update featured status'),
    }
  );

  const deleteMutation = useMutation(adminApi.deleteOpinion, {
    onSuccess: () => {
      toast.success('Opinion deleted successfully');
      queryClient.invalidateQueries('admin-opinions');
      setConfirmModal({ show: false, title: '', message: '', onConfirm: null });
    },
    onError: () => toast.error('Failed to delete opinion'),
  });

  // Handlers
  const handleApprove = (id) => {
    approveMutation.mutate(id);
  };

  const handleReject = (opinion) => {
    setSelectedOpinion(opinion);
    setShowRejectModal(true);
  };

  const submitReject = () => {
    if (selectedOpinion) {
      rejectMutation.mutate({ id: selectedOpinion.id, reason: rejectReason });
    }
  };

  const handleToggleFeatured = (opinion) => {
    featuredMutation.mutate({ id: opinion.id, featured: !opinion.isFeatured });
  };

  const handleDelete = (opinion) => {
    setConfirmModal({
      show: true,
      title: 'Delete Opinion',
      message: `Are you sure you want to delete "${opinion.title}"? This action cannot be undone.`,
      onConfirm: () => deleteMutation.mutate(opinion.id),
    });
  };

  const handleView = (opinion) => {
    setSelectedOpinion(opinion);
    setShowViewModal(true);
  };

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    const styles = {
      DRAFT: 'bg-gray-100 text-gray-700',
      PENDING: 'bg-yellow-100 text-yellow-700',
      PUBLISHED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100'}`}>
        {status}
      </span>
    );
  };

  // Filter opinions by search
  const filteredOpinions = opinions.filter((op) =>
    op.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.author?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Failed to load opinions. Please try again.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display font-bold text-2xl">Opinion Management</h1>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Search by title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-neutral-500" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(0);
              }}
              className="px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="DRAFT">Draft</option>
              <option value="PENDING">Pending</option>
              <option value="PUBLISHED">Published</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Featured
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredOpinions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-neutral-500">
                    No opinions found
                  </td>
                </tr>
              ) : (
                filteredOpinions.map((opinion) => (
                  <tr key={opinion.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="font-medium text-neutral-900 truncate">{opinion.title}</p>
                        {opinion.excerpt && (
                          <p className="text-sm text-neutral-500 truncate">{opinion.excerpt}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-neutral-400 mr-2" />
                        <span className="text-sm text-neutral-700">{opinion.author?.fullName || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={opinion.status} />
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleFeatured(opinion)}
                        className={`p-1 rounded ${opinion.isFeatured ? 'text-yellow-500' : 'text-neutral-300 hover:text-yellow-500'}`}
                        title={opinion.isFeatured ? 'Remove from featured' : 'Set as featured'}
                      >
                        {opinion.isFeatured ? <Star className="w-5 h-5 fill-current" /> : <StarOff className="w-5 h-5" />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-neutral-500">
                        <Clock className="w-4 h-4 mr-1" />
                        {opinion.createdAt
                          ? new Date(opinion.createdAt).toLocaleDateString()
                          : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* View */}
                        <button
                          onClick={() => handleView(opinion)}
                          className="p-2 text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Chat / Discuss */}
                        <button
                          onClick={() => {
                            setChatOpinion(opinion);
                            setShowChat(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                          title="Discuss"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>

                        {/* Approve (only for PENDING) */}
                        {opinion.status === 'PENDING' && (
                          <button
                            onClick={() => handleApprove(opinion.id)}
                            className="p-2 text-green-600 hover:bg-green-50 rounded"
                            title="Approve"
                            disabled={approveMutation.isLoading}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        )}

                        {/* Reject (only for PENDING) */}
                        {opinion.status === 'PENDING' && (
                          <button
                            onClick={() => handleReject(opinion)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded"
                            title="Reject"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}

                        {/* External Link (if published) */}
                        {opinion.status === 'PUBLISHED' && opinion.slug && (
                          <a
                            href={`/opinions/${opinion.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded"
                            title="View on site"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(opinion)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn btn-secondary disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-neutral-600">
              Page {page + 1} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="btn btn-secondary disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && selectedOpinion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Opinion Details</h2>
                <button onClick={() => setShowViewModal(false)} className="text-neutral-500 hover:text-neutral-700">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm text-neutral-500">Title</label>
                <p className="font-semibold text-lg">{selectedOpinion.title}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-neutral-500">Author</label>
                  <p>{selectedOpinion.author?.fullName}</p>
                </div>
                <div>
                  <label className="text-sm text-neutral-500">Status</label>
                  <div className="mt-1">
                    <StatusBadge status={selectedOpinion.status} />
                  </div>
                </div>
              </div>
              {selectedOpinion.excerpt && (
                <div>
                  <label className="text-sm text-neutral-500">Excerpt</label>
                  <p className="text-neutral-700">{selectedOpinion.excerpt}</p>
                </div>
              )}
              {selectedOpinion.content && (
                <div>
                  <label className="text-sm text-neutral-500">Content</label>
                  <div
                    className="prose prose-sm max-w-none mt-2 p-4 bg-neutral-50 rounded-lg"
                    dangerouslySetInnerHTML={{ __html: selectedOpinion.content }}
                  />
                </div>
              )}
            </div>
            <div className="p-6 border-t flex justify-end gap-2">
              {selectedOpinion.status === 'PENDING' && (
                <>
                  <button
                    onClick={() => {
                      handleApprove(selectedOpinion.id);
                      setShowViewModal(false);
                    }}
                    className="btn btn-primary"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      setShowViewModal(false);
                      handleReject(selectedOpinion);
                    }}
                    className="btn btn-outline text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Reject
                  </button>
                </>
              )}
              <button onClick={() => setShowViewModal(false)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && selectedOpinion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">Reject Opinion</h2>
            </div>
            <div className="p-6">
              <p className="text-neutral-600 mb-4">
                You are about to reject: <strong>{selectedOpinion.title}</strong>
              </p>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Reason for rejection (optional)
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter reason..."
              />
            </div>
            <div className="p-6 border-t flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={submitReject}
                disabled={rejectMutation.isLoading}
                className="btn bg-red-600 text-white hover:bg-red-700"
              >
                {rejectMutation.isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <X className="w-4 h-4 mr-2" />
                )}
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmModal.show && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold">{confirmModal.title}</h2>
            </div>
            <div className="p-6">
              <p className="text-neutral-600">{confirmModal.message}</p>
            </div>
            <div className="p-6 border-t flex justify-end gap-2">
              <button
                onClick={() => setConfirmModal({ show: false, title: '', message: '', onConfirm: null })}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                disabled={deleteMutation.isLoading}
                className="btn bg-red-600 text-white hover:bg-red-700"
              >
                {deleteMutation.isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Trash2 className="w-4 h-4 mr-2" />
                )}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Sidebar */}
      <ChatSidebar 
        isOpen={showChat} 
        onClose={() => setShowChat(false)} 
        opinionId={chatOpinion?.id}
        title={chatOpinion?.title}
      />
    </div>
  );
};

export default OpinionManagement;
