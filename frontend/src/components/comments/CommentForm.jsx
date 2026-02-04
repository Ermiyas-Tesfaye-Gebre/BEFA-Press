import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Send, Loader2, X } from 'lucide-react';

const CommentForm = ({ onSubmit, onCancel, initialValue = '', isReply = false, loading = false }) => {
  const { user } = useAuth();
  const [content, setContent] = useState(initialValue);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [errors, setErrors] = useState({});

  const validate = () => {
    const newErrors = {};
    if (!content.trim()) newErrors.content = 'Comment cannot be empty';
    
    if (!user) {
      if (!guestName.trim()) newErrors.guestName = 'Name is required';
      if (guestEmail && !/\S+@\S+\.\S+/.test(guestEmail)) {
        newErrors.guestEmail = 'Invalid email address';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      content,
      ...(user ? {} : { guestName, guestEmail })
    };

    onSubmit(data);
    if (!loading) {
      setContent('');
      setGuestName('');
      setGuestEmail('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`bg-neutral-50 rounded-lg p-4 ${isReply ? 'mt-4 border-l-4 border-primary-500' : ''}`}>
      {!user && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.guestName ? 'border-red-500' : 'border-neutral-300'
              }`}
              placeholder="Your Name"
            />
            {errors.guestName && <p className="text-red-500 text-xs mt-1">{errors.guestName}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Email <span className="text-neutral-500">(Optional)</span>
            </label>
            <input
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
                errors.guestEmail ? 'border-red-500' : 'border-neutral-300'
              }`}
              placeholder="your@email.com"
            />
            {errors.guestEmail && <p className="text-red-500 text-xs mt-1">{errors.guestEmail}</p>}
          </div>
        </div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          {isReply ? 'Reply' : 'Comment'} <span className="text-red-500">*</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={isReply ? 3 : 4}
          className={`w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 ${
            errors.content ? 'border-red-500' : 'border-neutral-300'
          }`}
          placeholder={isReply ? "Write your reply..." : "Share your thoughts..."}
        />
        {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
      </div>

      <div className="flex justify-end items-center gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-800 flex items-center"
            disabled={loading}
          >
            <X className="w-4 h-4 mr-1" />
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary px-6 py-2 flex items-center disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <Send className="w-4 h-4 mr-2" />
          )}
          {loading ? 'Submitting...' : (isReply ? 'Post Reply' : 'Post Comment')}
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
