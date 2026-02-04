import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../lib/api';
import { useAuth } from '../lib/AuthContext';

interface Comment {
  id: number;
  content: string;
  authorName: string;
  authorEmail?: string;
  guestName?: string;
  createdAt: string;
  likeCount: number;
  replyCount?: number;
  isOwner?: boolean;
}

interface CommentsSectionProps {
  type: 'news' | 'opinion';
  articleId: number;
}

export function CommentsSection({ type, articleId }: CommentsSectionProps) {
  const { isLoggedIn, user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState('');
  const [showGuestFields, setShowGuestFields] = useState(false);
  const [commentCount, setCommentCount] = useState(0);

  // Reply state
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyGuestName, setReplyGuestName] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<{ [key: number]: Comment[] }>({});
  const [loadingReplies, setLoadingReplies] = useState<{ [key: number]: boolean }>({});

  const fetchComments = async () => {
    try {
      const response = type === 'news'
        ? await api.getNewsComments(articleId)
        : await api.getOpinionComments(articleId);
      setComments(response.data.content || []);
      
      // Get count
      const countResponse = type === 'news'
        ? await api.getNewsCommentCount(articleId)
        : { data: response.data.totalElements || 0 };
      setCommentCount(typeof countResponse.data === 'number' ? countResponse.data : response.data.totalElements || 0);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [articleId, type]);

  const handleSubmitComment = async (parentId?: number) => {
    const text = parentId ? replyText : newComment;
    const guest = parentId ? replyGuestName : guestName;
    
    if (!text.trim()) return;
    
    if (!isLoggedIn && !guest.trim()) {
      if (parentId) {
        Alert.alert('ስምዎን ያስገቡ', 'ለመመለስ ስምዎን ማስገባት ያስፈልጋል');
        return;
      }
      setShowGuestFields(true);
      return;
    }

    setSubmitting(true);
    try {
      const commentData: any = { content: text.trim() };
      if (!isLoggedIn && guest.trim()) {
        commentData.guestName = guest.trim();
      }
      if (parentId) {
        commentData.parentId = parentId;
      }

      if (type === 'news') {
        await api.createNewsComment(articleId, commentData);
      } else {
        await api.createOpinionComment(articleId, commentData);
      }

      if (parentId) {
        setReplyText('');
        setReplyGuestName('');
        setReplyingTo(null);
        // Refresh replies for this comment
        handleLoadReplies(parentId);
      } else {
        setNewComment('');
        setGuestName('');
        setShowGuestFields(false);
        fetchComments();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadReplies = async (commentId: number) => {
    // Toggle off if already expanded
    if (expandedReplies[commentId]) {
      setExpandedReplies(prev => {
        const newState = { ...prev };
        delete newState[commentId];
        return newState;
      });
      return;
    }

    setLoadingReplies(prev => ({ ...prev, [commentId]: true }));
    try {
      const response = await api.getCommentReplies(commentId);
      setExpandedReplies(prev => ({ ...prev, [commentId]: response.data || [] }));
    } catch (err) {
      console.error('Failed to load replies:', err);
    } finally {
      setLoadingReplies(prev => ({ ...prev, [commentId]: false }));
    }
  };

  const handleLikeComment = async (commentId: number, isReply = false, parentId?: number) => {
    if (!isLoggedIn) {
      Alert.alert('Login Required', 'Please login to like comments');
      return;
    }
    try {
      await api.likeComment(commentId);
      if (isReply && parentId && expandedReplies[parentId]) {
        setExpandedReplies(prev => ({
          ...prev,
          [parentId]: prev[parentId].map(c =>
            c.id === commentId ? { ...c, likeCount: c.likeCount + 1 } : c
          ),
        }));
      } else {
        setComments(prev =>
          prev.map(c => c.id === commentId ? { ...c, likeCount: c.likeCount + 1 } : c)
        );
      }
    } catch (err) {
      console.error('Failed to like comment:', err);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    Alert.alert(
      'Delete Comment',
      'Are you sure you want to delete this comment?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteComment(commentId);
              setComments(prev => prev.filter(c => c.id !== commentId));
              setCommentCount(prev => prev - 1);
            } catch (err) {
              console.error('Failed to delete comment:', err);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const ReplyItem = ({ reply, parentId }: { reply: Comment; parentId: number }) => (
    <View className="py-3 pl-12 border-l-2 border-gray-100 ml-5">
      <View className="flex-row items-start">
        <View className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center mr-2">
          <Text className="text-gray-600 font-bold text-xs">
            {(reply.authorName || reply.guestName || 'A').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View className="flex-1">
          <View className="flex-row items-center mb-1">
            <Text className="font-medium text-gray-800 text-sm mr-2">
              {reply.authorName || reply.guestName || 'Anonymous'}
            </Text>
            <Text className="text-gray-400 text-xs">
              {formatDate(reply.createdAt)}
            </Text>
          </View>
          <Text className="text-gray-600 text-sm leading-5">{reply.content}</Text>
          <TouchableOpacity
            onPress={() => handleLikeComment(reply.id, true, parentId)}
            className="flex-row items-center mt-1"
          >
            <Ionicons name="heart-outline" size={14} color="#9ca3af" />
            <Text className="text-gray-400 text-xs ml-1">{reply.likeCount || 0}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const CommentItem = ({ comment }: { comment: Comment }) => {
    const isReplying = replyingTo === comment.id;
    const replies = expandedReplies[comment.id];
    const isLoadingReplies = loadingReplies[comment.id];

    return (
      <View className="py-4 border-b border-gray-100">
        <View className="flex-row items-start">
          {/* Avatar */}
          <View className="w-10 h-10 rounded-full bg-[#1E41EB]/10 items-center justify-center mr-3">
            <Text className="text-[#1E41EB] font-bold">
              {(comment.authorName || comment.guestName || 'A').charAt(0).toUpperCase()}
            </Text>
          </View>

          {/* Content */}
          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              <Text className="font-semibold text-gray-900 mr-2">
                {comment.authorName || comment.guestName || 'Anonymous'}
              </Text>
              <Text className="text-gray-400 text-xs">
                {formatDate(comment.createdAt)}
              </Text>
            </View>
            <Text className="text-gray-700 leading-5">{comment.content}</Text>

            {/* Actions */}
            <View className="flex-row items-center mt-2">
              <TouchableOpacity
                onPress={() => handleLikeComment(comment.id)}
                className="flex-row items-center mr-4"
              >
                <Ionicons name="heart-outline" size={16} color="#6b7280" />
                <Text className="text-gray-500 text-sm ml-1">{comment.likeCount || 0}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setReplyingTo(isReplying ? null : comment.id)}
                className="flex-row items-center mr-4"
              >
                <Ionicons name="chatbubble-outline" size={16} color="#6b7280" />
                <Text className="text-gray-500 text-sm ml-1">መለስ</Text>
              </TouchableOpacity>

              {(comment.replyCount || 0) > 0 && (
                <TouchableOpacity
                  onPress={() => handleLoadReplies(comment.id)}
                  className="flex-row items-center"
                >
                  {isLoadingReplies ? (
                    <ActivityIndicator size="small" color="#6b7280" />
                  ) : (
                    <>
                      <Ionicons 
                        name={replies ? "chevron-up" : "chevron-down"} 
                        size={16} 
                        color="#1E41EB" 
                      />
                      <Text className="text-[#1E41EB] text-sm ml-1">
                        {replies ? 'ደብቅ' : `${comment.replyCount} ምላሾች`}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )}

              {comment.isOwner && (
                <TouchableOpacity
                  onPress={() => handleDeleteComment(comment.id)}
                  className="flex-row items-center ml-4"
                >
                  <Ionicons name="trash-outline" size={16} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* Reply Input */}
        {isReplying && (
          <View className="mt-3 ml-12 pl-3 border-l-2 border-[#1E41EB]">
            {!isLoggedIn && (
              <TextInput
                value={replyGuestName}
                onChangeText={setReplyGuestName}
                placeholder="ስምዎ..."
                className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-900 border border-gray-200 mb-2"
                placeholderTextColor="#9ca3af"
              />
            )}
            <View className="flex-row items-end">
              <TextInput
                value={replyText}
                onChangeText={setReplyText}
                placeholder="ምላሽዎን ይጻፉ..."
                multiline
                maxLength={300}
                className="flex-1 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-900 border border-gray-200 max-h-20"
                placeholderTextColor="#9ca3af"
                autoFocus
              />
              <TouchableOpacity
                onPress={() => handleSubmitComment(comment.id)}
                disabled={submitting || !replyText.trim()}
                className={`ml-2 w-8 h-8 rounded-full items-center justify-center ${
                  replyText.trim() ? 'bg-[#1E41EB]' : 'bg-gray-200'
                }`}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Ionicons name="send" size={14} color={replyText.trim() ? 'white' : '#9ca3af'} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Replies List */}
        {replies && replies.length > 0 && (
          <View className="mt-2">
            {replies.map((reply) => (
              <ReplyItem key={reply.id} reply={reply} parentId={comment.id} />
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View className="bg-white">
      {/* Header */}
      <View className="flex-row items-center py-4 border-b border-gray-100">
        <Ionicons name="chatbubble-outline" size={20} color="#1E41EB" />
        <Text className="text-lg font-bold text-gray-900 ml-2">
          አስተያየቶች
        </Text>
        <View className="bg-[#1E41EB] px-2 py-0.5 rounded-full ml-2">
          <Text className="text-white text-xs font-bold">{commentCount}</Text>
        </View>
      </View>

      {/* Comment Input */}
      <View className="py-4">
        {showGuestFields && !isLoggedIn && (
          <View className="mb-3">
            <TextInput
              value={guestName}
              onChangeText={setGuestName}
              placeholder="ስምዎን ያስገቡ..."
              className="bg-gray-50 rounded-lg px-4 py-3 text-gray-900 border border-gray-200"
              placeholderTextColor="#9ca3af"
            />
          </View>
        )}
        <View className="flex-row items-end">
          <TextInput
            value={newComment}
            onChangeText={setNewComment}
            placeholder="አስተያየትዎን ይጻፉ..."
            multiline
            maxLength={500}
            className="flex-1 bg-gray-50 rounded-xl px-4 py-3 text-gray-900 border border-gray-200 max-h-24"
            placeholderTextColor="#9ca3af"
          />
          <TouchableOpacity
            onPress={() => handleSubmitComment()}
            disabled={submitting || !newComment.trim()}
            className={`ml-2 w-10 h-10 rounded-full items-center justify-center ${
              newComment.trim() ? 'bg-[#1E41EB]' : 'bg-gray-200'
            }`}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="send" size={18} color={newComment.trim() ? 'white' : '#9ca3af'} />
            )}
          </TouchableOpacity>
        </View>
        {!isLoggedIn && !showGuestFields && (
          <Text className="text-gray-400 text-xs mt-2">
            ለመስጠት ስምዎን ማስገባት ያስፈልጋል
          </Text>
        )}
      </View>

      {/* Comments List */}
      {loading ? (
        <View className="py-8 items-center">
          <ActivityIndicator size="large" color="#1E41EB" />
        </View>
      ) : comments.length === 0 ? (
        <View className="py-8 items-center">
          <Ionicons name="chatbubble-ellipses-outline" size={40} color="#d1d5db" />
          <Text className="text-gray-400 mt-2">ምንም አስተያየት የለም</Text>
          <Text className="text-gray-400 text-sm">የመጀመሪያው ይሁኑ!</Text>
        </View>
      ) : (
        <View>
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </View>
      )}
    </View>
  );
}

export default CommentsSection;
