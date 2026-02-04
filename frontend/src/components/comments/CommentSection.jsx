import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { commentApi } from '../../api/commentApi';
import CommentForm from './CommentForm';
import CommentList from './CommentList';
import ReportModal from './ReportModal';
import { Loader2, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const CommentSection = ({ articleId, type = 'news' }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Report modal state
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportingCommentId, setReportingCommentId] = useState(null);

  useEffect(() => {
    if (articleId) {
      fetchComments();
    }
  }, [articleId, type]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      let response;
      if (type === 'news') {
        response = await commentApi.getNewsComments(articleId);
        try {
          const countData = await commentApi.getNewsCommentCount(articleId);
          setCount(countData);
        } catch (e) {
            console.error("Failed to fetch count", e);
        }
      } else {
        response = await commentApi.getOpinionComments(articleId);
      }
      
      setComments(response.content || []);
      if (type === 'opinion') setCount(response.totalElements || 0);
    } catch (error) {
      console.error('Failed to fetch comments:', error);
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      if (type === 'news') {
        await commentApi.createNewsComment(articleId, data);
      } else {
        await commentApi.createOpinionComment(articleId, data);
      }
      toast.success(user ? 'Comment posted!' : 'Comment submitted for approval');
      fetchComments();
    } catch (error) {
      console.error('Failed to post comment:', error);
      toast.error(error.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, data) => {
    try {
      const payload = { ...data, parentId };
      if (type === 'news') {
        await commentApi.createNewsComment(articleId, payload);
      } else {
        await commentApi.createOpinionComment(articleId, payload);
      }
      toast.success(user ? 'Reply posted!' : 'Reply submitted for approval');
      fetchComments();
    } catch (error) {
        console.error('Reply failed:', error);
        toast.error('Failed to post reply');
    }
  };

  const handleLike = async (commentId) => {
    try {
      await commentApi.likeComment(commentId);
    } catch (error) {
      console.error('Like failed:', error);
      toast.error('Failed to like comment');
    }
  };

  const handleUnlike = async (commentId) => {
    try {
      await commentApi.unlikeComment(commentId);
    } catch (error) {
      console.error('Unlike failed:', error);
    }
  };

  // Open modal when user clicks Report
  const handleReport = (commentId) => {
    setReportingCommentId(commentId);
    setReportModalOpen(true);
  };

  // Submit report with reason
  const handleReportSubmit = async (commentId, data) => {
    try {
      await commentApi.reportComment(commentId, data);
      toast.success('Comment reported. Thank you for helping us maintain a safe community.');
    } catch (error) {
      console.error('Report failed:', error);
      toast.error('Failed to report comment');
      throw error;
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await commentApi.deleteComment(commentId);
      toast.success('Comment deleted');
      fetchComments();
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete comment');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 lg:p-10 mt-8" id="comments">
      <div className="flex items-center gap-3 mb-8">
        <MessageSquare className="w-6 h-6 text-primary-600" />
        <h3 className="text-xl font-display font-bold text-neutral-900">
          Comments ({count})
        </h3>
      </div>

      <div className="mb-10">
        {type === 'news' ? (
          <p className="text-sm text-neutral-500 mb-4">
            💬 Comments are auto-moderated. Inappropriate content will be rejected.
          </p>
        ) : (
          <p className="text-sm text-neutral-500 mb-4">
            💬 Comments on opinions require admin approval before being published.
          </p>
        )}
        <CommentForm 
          onSubmit={handleSubmit} 
          loading={submitting}
        />
      </div>

      <CommentList 
        comments={comments}
        onReply={handleReply}
        onLike={handleLike}
        onUnlike={handleUnlike}
        onReport={handleReport}
        onDelete={handleDelete}
      />

      {/* Report Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        onSubmit={handleReportSubmit}
        commentId={reportingCommentId}
      />
    </div>
  );
};

export default CommentSection;
