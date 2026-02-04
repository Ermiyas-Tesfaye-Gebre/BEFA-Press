import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Loader2, Plus, Edit, Send, Trash2, Eye,
  Clock, CheckCircle, XCircle,
  BookOpen
} from 'lucide-react';
import { opinionApi } from '../../api/opinionApi';

const MyOpinions = () => {
  const [opinions, setOpinions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedOpinionForSubmit, setSelectedOpinionForSubmit] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedOpinionForDelete, setSelectedOpinionForDelete] = useState(null);

  useEffect(() => {
    fetchMyOpinions();
  }, []);

  const fetchMyOpinions = async () => {
    try {
      setLoading(true);
      const response = await opinionApi.getMyOpinions({ size: 50 });
      setOpinions(response.content || response || []);
    } catch (err) {
      setError('Failed to load your opinions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForReview = async (opinion) => {
    setSelectedOpinionForSubmit(opinion);
    setShowSubmitModal(true);
  };

  const confirmSubmit = async () => {
    if (!selectedOpinionForSubmit) return;
    
    try {
      setSubmitting(selectedOpinionForSubmit.id);
      await opinionApi.submitForReview(selectedOpinionForSubmit.id);
      setShowSubmitModal(false);
      setSelectedOpinionForSubmit(null);
      // Refresh list
      fetchMyOpinions();
    } catch (err) {
      alert('Failed to submit for review');
      console.error(err);
    } finally {
      setSubmitting(null);
    }
  };

  const handleDeleteClick = (opinion) => {
    setSelectedOpinionForDelete(opinion);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedOpinionForDelete) return;

    try {
      setSubmitting('delete');
      await opinionApi.deleteOpinion(selectedOpinionForDelete.id);
      // Remove from list immediately
      setOpinions(prev => prev.filter(p => p.id !== selectedOpinionForDelete.id));
      setShowDeleteModal(false);
      setSelectedOpinionForDelete(null);
    } catch (err) {
      alert('Failed to delete opinion');
      console.error(err);
    } finally {
      setSubmitting(null);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      DRAFT: { 
        icon: Edit, 
        class: 'bg-neutral-100 text-neutral-700',
        label: 'Draft'
      },
      PENDING: { 
        icon: Clock, 
        class: 'bg-yellow-100 text-yellow-700',
        label: 'Pending Review'
      },
      APPROVED: { 
        icon: CheckCircle, 
        class: 'bg-green-100 text-green-700',
        label: 'Approved'
      },
      PUBLISHED: { 
        icon: CheckCircle, 
        class: 'bg-green-100 text-green-700',
        label: 'Published'
      },
      REJECTED: { 
        icon: XCircle, 
        class: 'bg-red-100 text-red-700',
        label: 'Rejected'
      }
    };
    const badge = badges[status] || badges.DRAFT;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${badge.class}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="container-fluid py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container-fluid py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="font-display font-bold text-2xl text-neutral-900">
                My Opinions
              </h1>
              <p className="text-neutral-600 mt-1">
                Manage and track your opinion articles
              </p>
            </div>
            <Link 
              to="/my-opinions/create"
              className="btn btn-primary mt-4 md:mt-0 inline-flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Write New Opinion
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container-fluid py-8">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {opinions.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="text-xl font-display font-bold text-neutral-900 mb-2">
              No Opinions Yet
            </h2>
            <p className="text-neutral-600 mb-6">
              Start sharing your expertise with the world.
            </p>
            <Link to="/my-opinions/create" className="btn btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Write Your First Opinion
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b">
                <tr>
                  <th className="text-left px-6 py-4 font-semibold text-neutral-700">Title</th>
                  <th className="text-left px-6 py-4 font-semibold text-neutral-700">Status</th>
                  <th className="text-left px-6 py-4 font-semibold text-neutral-700">Created</th>
                  <th className="text-right px-6 py-4 font-semibold text-neutral-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {opinions.map((opinion) => (
                  <tr key={opinion.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-neutral-900 line-clamp-1">
                          {opinion.title}
                        </p>
                        <p className="text-sm text-neutral-500 line-clamp-1">
                          {opinion.excerpt}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        {getStatusBadge(opinion.status)}
                        {opinion.status === 'REJECTED' && opinion.rejectionReason && (
                          <div className="mt-2 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg max-w-xs">
                            <span className="font-semibold">Reason: </span>
                            {opinion.rejectionReason}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-neutral-600 text-sm">
                      {formatDate(opinion.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end space-x-2">
                        {/* View (if published) */}
                        {(opinion.status === 'APPROVED' || opinion.status === 'PUBLISHED') && (
                          <Link
                            to={opinion.slug ? `/opinions/${opinion.slug}` : `/opinions/id/${opinion.id}`}
                            className="p-2 text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        )}
                        
                        {/* Edit (only if not published) */}
                        {opinion.status !== 'PUBLISHED' && opinion.status !== 'APPROVED' && (
                          <Link
                            to={`/my-opinions/${opinion.id}/edit`}
                            className="p-2 text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                        )}
                        
                        {/* Submit for Review (only if DRAFT or REJECTED) */}
                        {(opinion.status === 'DRAFT' || opinion.status === 'REJECTED') && (
                          <button
                            onClick={() => handleSubmitForReview(opinion)}
                            disabled={submitting === opinion.id}
                            className="p-2 text-neutral-600 hover:text-secondary-600 hover:bg-secondary-50 rounded-lg disabled:opacity-50"
                            title="Submit for Review"
                          >
                            {submitting === opinion.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4" />
                            )}
                          </button>
                        )}

                        {/* Delete (only if DRAFT or REJECTED) */}
                        {(opinion.status === 'DRAFT' || opinion.status === 'REJECTED') && (
                          <button
                            onClick={() => handleDeleteClick(opinion)}
                            className="p-2 text-neutral-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && selectedOpinionForSubmit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-neutral-900 mb-2">
              Submit for Review?
            </h3>
            <p className="text-neutral-600 mb-4">
              You are about to submit <strong>"{selectedOpinionForSubmit.title}"</strong> for admin review.
            </p>
            {selectedOpinionForSubmit.status === 'REJECTED' && selectedOpinionForSubmit.rejectionReason && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-800">
                  <strong>Previous rejection reason:</strong> {selectedOpinionForSubmit.rejectionReason}
                </p>
                <p className="text-sm text-yellow-700 mt-2">
                  Make sure you've addressed the feedback before resubmitting.
                </p>
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowSubmitModal(false);
                  setSelectedOpinionForSubmit(null);
                }}
                className="flex-1 btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={confirmSubmit}
                disabled={submitting}
                className="flex-1 btn btn-primary"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedOpinionForDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-neutral-900 mb-2">
              Delete Opinion?
            </h3>
            <p className="text-neutral-600 mb-6">
              Are you sure you want to delete <strong>"{selectedOpinionForDelete.title}"</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedOpinionForDelete(null);
                }}
                className="flex-1 btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={submitting === 'delete'}
                className="flex-1 btn bg-red-600 hover:bg-red-700 text-white"
              >
                {submitting === 'delete' ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOpinions;
