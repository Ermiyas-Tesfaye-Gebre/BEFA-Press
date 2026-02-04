import CommentItem from './CommentItem';

const CommentList = ({ comments, onReply, onLike, onUnlike, onReport, onDelete }) => {
  if (!comments || comments.length === 0) {
    return (
      <div className="text-center py-8 text-neutral-500">
        <p>No comments yet. Be the first to share your thoughts!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onReply={onReply}
          onLike={onLike}
          onUnlike={onUnlike}
          onReport={onReport}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default CommentList;
