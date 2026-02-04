import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from '../common/ConfirmationModal';
import { 
  ThumbsUp, MessageCircle, Flag, Trash2, 
  MoreVertical, User, CornerDownRight 
} from 'lucide-react';
import CommentForm from './CommentForm';

const CommentItem = ({ 
  comment, 
  onReply, 
  onLike, 
  onUnlike, 
  onReport, 
  onDelete 
}) => {
  const { user } = useAuth();
  const [isReplying, setIsReplying] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [likes, setLikes] = useState(comment.likeCount || 0);
  const [isLiked, setIsLiked] = useState(false); // In a real app, check if user liked this
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
      Math.ceil((date - new Date()) / (1000 * 60 * 60 * 24)),
      'day'
    );
  };

  const handleLike = () => {
    if (!user) return toast.error('Please login to like comments');
    
    if (isLiked) {
      setLikes(prev => prev - 1);
      setIsLiked(false);
      onUnlike(comment.id);
    } else {
      setLikes(prev => prev + 1);
      setIsLiked(true);
      onLike(comment.id);
    }
  };

  const handleReplySubmit = async (data) => {
    await onReply(comment.id, data);
    setIsReplying(false);
  };

  const isAuthor = user?.email === (comment.authorEmail || ''); // Adjust based on API response

  return (
    <div className="group">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div className="w-10 h-10 rounded-full bg-neutral-200 flex items-center justify-center overflow-hidden">
            {comment.authorProfilePic ? (
              <img 
                src={comment.authorProfilePic} 
                alt={comment.authorName} 
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-5 h-5 text-neutral-500" />
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-grow">
          <div className="bg-neutral-50 rounded-2xl px-4 py-3 relative group-hover:bg-neutral-100 transition-colors">
            <div className="flex justify-between items-start mb-1">
              <div>
                <span className="font-semibold text-neutral-900 text-sm">
                  {comment.authorName}
                </span>
                {comment.isGuest && (
                  <span className="ml-2 px-1.5 py-0.5 bg-neutral-200 text-neutral-600 text-xs rounded">
                    Guest
                  </span>
                )}
                <span className="mx-2 text-neutral-300">•</span>
                <span className="text-xs text-neutral-500">
                  {formatDate(comment.createdAt)}
                </span>
              </div>
              
              {/* Options Menu */}
              <div className="relative">
                <button 
                  onClick={() => setShowOptions(!showOptions)}
                  className="p-1 rounded-full hover:bg-neutral-200 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="w-4 h-4 text-neutral-500" />
                </button>
                
                {showOptions && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowOptions(false)}
                    />
                    <div className="absolute right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-neutral-100 py-1 z-20">
                      <button
                        onClick={() => {
                          onReport(comment.id);
                          setShowOptions(false);
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-neutral-50 flex items-center"
                      >
                        <Flag className="w-4 h-4 mr-2" />
                        Report
                      </button>
                      {/* Only show delete if user owns comment (requires valid logic) */}
                      {onDelete && ( 
                         <button
                          onClick={() => {
                            setDeleteModalOpen(true);
                            setShowOptions(false);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 flex items-center"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            <p className="text-neutral-800 text-sm whitespace-pre-wrap">{comment.content}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4 mt-1 ml-4">
            <button 
              onClick={handleLike}
              className={`flex items-center text-xs font-medium transition-colors ${
                isLiked ? 'text-primary-600' : 'text-neutral-500 hover:text-primary-600'
              }`}
            >
              <ThumbsUp className={`w-3 h-3 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              {likes > 0 ? likes : 'Like'}
            </button>
            
            <button 
              onClick={() => setIsReplying(!isReplying)}
              className="flex items-center text-xs font-medium text-neutral-500 hover:text-primary-600 transition-colors"
            >
              <MessageCircle className="w-3 h-3 mr-1" />
              Reply
            </button>
          </div>

          {/* Reply Form */}
          {isReplying && (
            <div className="mt-3">
              <CommentForm 
                onSubmit={handleReplySubmit}
                onCancel={() => setIsReplying(false)}
                isReply
              />
            </div>
          )}

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4 space-y-4 pl-4 border-l-2 border-neutral-100 ml-5">
              {comment.replies.map(reply => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  onLike={onLike}
                  onUnlike={onUnlike}
                  onReport={onReport}
                  onDelete={onDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModalOpen}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        onConfirm={() => onDelete(comment.id)}
        onClose={() => setDeleteModalOpen(false)}
        isDanger
        confirmText="Delete"
      />
    </div>
  );
};

export default CommentItem;
