import { Link } from 'react-router-dom';
import { Clock, Eye, Quote } from 'lucide-react';

const OpinionCard = ({ opinion, featured = false }) => {
  const {
    title,
    slug,
    excerpt,
    author,
    publishedAt,
    viewCount,
    coverImage,
  } = opinion;

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (featured) {
    return (
      <article className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
        <Link to={`/opinions/${slug}`} className="block">
          {coverImage && (
            <div className="aspect-[16/9] overflow-hidden">
              <img 
                src={coverImage} 
                alt={title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          )}
          <div className="p-6">
            <div className="flex items-center gap-2 mb-3">
              <Quote className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-bold text-yellow-600 uppercase tracking-wider">Featured Opinion</span>
            </div>
            
            <h3 className="font-serif text-xl font-bold text-neutral-900 group-hover:text-blue-800 transition-colors line-clamp-2 mb-3">
              {title}
            </h3>
            
            <p className="text-neutral-600 line-clamp-2 mb-4">{excerpt}</p>
            
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-800 to-blue-900 flex items-center justify-center">
                  {author?.profilePic ? (
                    <img 
                      src={author.profilePic} 
                      alt={author.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-white font-medium">{author?.fullName?.charAt(0) || 'A'}</span>
                  )}
                </div>
                <div className="ml-3">
                  <p className="font-medium text-neutral-900 text-sm">{author?.fullName || 'Anonymous'}</p>
                  <p className="text-xs text-neutral-500">{author?.department || 'Contributor'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 text-xs text-neutral-400">
                <span className="flex items-center">
                  <Clock className="w-3.5 h-3.5 mr-1" />
                  {formatTimeAgo(publishedAt)}
                </span>
                {viewCount > 0 && (
                  <span className="flex items-center">
                    <Eye className="w-3.5 h-3.5 mr-1" />
                    {viewCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  // Standard card layout
  return (
    <article className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-neutral-100">
      <Link to={`/opinions/${slug}`} className="block p-6">
        {/* Opinion Icon */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
            <Quote className="w-4 h-4 text-yellow-600" />
          </div>
          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Opinion</span>
        </div>
        
        {/* Title */}
        <h3 className="font-serif font-bold text-lg text-neutral-900 group-hover:text-blue-800 transition-colors line-clamp-2 mb-2">
          {title}
        </h3>
        
        {/* Excerpt */}
        <p className="text-neutral-500 text-sm line-clamp-2 mb-4">{excerpt}</p>
        
        {/* Author & Meta */}
        <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
          <div className="flex items-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-neutral-700 to-neutral-800 flex items-center justify-center">
              {author?.profilePic ? (
                <img 
                  src={author.profilePic} 
                  alt={author.fullName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-white text-sm font-medium">{author?.fullName?.charAt(0) || 'A'}</span>
              )}
            </div>
            <div className="ml-2">
              <p className="text-sm font-medium text-neutral-800">{author?.fullName || 'Anonymous'}</p>
            </div>
          </div>
          
          <span className="text-xs text-neutral-400 flex items-center">
            <Clock className="w-3.5 h-3.5 mr-1" />
            {formatTimeAgo(publishedAt)}
          </span>
        </div>
      </Link>
    </article>
  );
};

export default OpinionCard;
