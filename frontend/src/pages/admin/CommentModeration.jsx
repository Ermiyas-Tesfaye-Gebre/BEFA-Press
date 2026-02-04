import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Check, X, Loader2, Trash2, Plus, AlertTriangle, MessageSquare, Flag } from 'lucide-react';
import moderationApi from '../../api/moderationApi';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const CommentModeration = () => {
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(false);
  const [pendingComments, setPendingComments] = useState([]);
  const [reportedComments, setReportedComments] = useState([]);
  const [userReports, setUserReports] = useState([]); // Reports with reasons
  const [rules, setRules] = useState([]);
  
  // Rule form state
  const [newRule, setNewRule] = useState({ category: 'INSULT', language: 'AMHARIC', pattern: '' });

  const [addingRule, setAddingRule] = useState(false);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDanger: false,
    confirmText: 'Confirm'
  });

  useEffect(() => {
    if (activeTab === 'pending') {
      fetchPendingComments();
    } else if (activeTab === 'reported') {
      fetchReportedComments();
    } else if (activeTab === 'reports') {
      fetchUserReports();
    } else {
      fetchRules();
    }
  }, [activeTab]);

  const fetchPendingComments = async () => {
    setLoading(true);
    try {
      const response = await moderationApi.getPendingComments(0, 50);
      setPendingComments(response.content || []);
    } catch (error) {
      console.error("Failed to fetch pending comments", error);
      toast.error("Failed to load pending comments");
    } finally {
      setLoading(false);
    }
  };

  const fetchReportedComments = async () => {
    setLoading(true);
    try {
      const response = await moderationApi.getReportedComments(0, 50);
      setReportedComments(response.content || []);
    } catch (error) {
      console.error("Failed to fetch reported comments", error);
      toast.error("Failed to load reported comments");
    } finally {
      setLoading(false);
    }
  };

  const fetchRules = async () => {
    setLoading(true);
    try {
      const data = await moderationApi.getAllRules();
      setRules(data);
    } catch (error) {
      console.error("Failed to fetch rules", error);
      toast.error("Failed to load moderation rules");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserReports = async () => {
    setLoading(true);
    try {
      const response = await moderationApi.getReports(0, 50);
      setUserReports(response.content || []);
    } catch (error) {
      console.error("Failed to fetch user reports", error);
      toast.error("Failed to load user reports");
    } finally {
      setLoading(false);
    }
  };

  const handleResolveReport = async (reportId, resolution) => {
    try {
      await moderationApi.resolveReport(reportId, resolution);
      setUserReports(prev => prev.filter(r => r.id !== reportId));
      toast.success(resolution === 'APPROVE' ? 'Report dismissed, comment kept' : 'Comment removed');
    } catch (error) {
      toast.error('Failed to resolve report');
    }
  };

  const handleApprove = async (id, isReported = false) => {
    try {
      await moderationApi.approveComment(id);
      if (isReported) {
        setReportedComments(prev => prev.filter(c => c.id !== id));
        toast.success("Comment approved (kept)");
      } else {
        setPendingComments(prev => prev.filter(c => c.id !== id));
        toast.success("Comment approved");
      }
    } catch (error) {
      toast.error("Failed to approve comment");
    }
  };

  const handleReject = async (id, isReported = false) => {
    try {
      await moderationApi.rejectComment(id);
      if (isReported) {
        setReportedComments(prev => prev.filter(c => c.id !== id));
        toast.success("Comment rejected (removed)");
      } else {
        setPendingComments(prev => prev.filter(c => c.id !== id));
        toast.success("Comment rejected");
      }
    } catch (error) {
      toast.error("Failed to reject comment");
    }
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    if (!newRule.pattern.trim()) return;

    setAddingRule(true);
    try {
      const rule = await moderationApi.addRule(newRule);
      setRules(prev => [...prev, rule]);
      setNewRule({ ...newRule, pattern: '' });
      toast.success("Rule added successfully");
    } catch (error) {
      toast.error("Failed to add rule");
    } finally {
      setAddingRule(false);
    }
  };

  const handleDeleteRule = (id) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Rule',
      message: 'Are you sure you want to delete this rule?',
      onConfirm: () => executeDeleteRule(id),
      isDanger: true,
      confirmText: 'Delete Rule'
    });
  };

  const executeDeleteRule = async (id) => {
    try {
      await moderationApi.deleteRule(id);
      setRules(prev => prev.filter(r => r.id !== id));
      toast.success("Rule deleted");
    } catch (error) {
      toast.error("Failed to delete rule");
    }
  };

  const CommentCard = ({ comment, isReported }) => (
    <div className="bg-white p-4 rounded-lg border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-start">
      <div className="flex-1">
        {/* Context: Opinion or News Title */}
        {comment.opinionTitle && (
            <div className="text-xs font-bold text-primary-600 mb-2 uppercase tracking-wide">
                Opinion: {comment.opinionTitle}
            </div>
        )}
        {comment.newsTitle && (
            <div className="text-xs font-bold text-primary-600 mb-2 uppercase tracking-wide">
                News: {comment.newsTitle}
            </div>
        )}

        <div className="flex items-center gap-2 mb-2">
            <span className="font-bold text-neutral-900">{comment.authorName}</span>
            <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-1 rounded-full">
                {comment.isGuest ? 'Guest' : 'User'}
            </span>
            <span className="text-sm text-neutral-500">• {new Date(comment.createdAt).toLocaleString()}</span>
        </div>
        
        <p className="text-neutral-800 mb-3">{comment.content}</p>
        
        {/* Moderation Flags */}
        {comment.moderationFlags && comment.moderationFlags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
                 {comment.moderationFlags.map((flag, idx) => (
                     <span key={idx} className="flex items-center gap-1 text-xs font-semibold bg-red-100 text-red-700 px-2 py-1 rounded border border-red-200">
                         <AlertTriangle className="w-3 h-3" />
                         {flag}
                     </span>
                 ))}
            </div>
        )}
      </div>

      <div className="flex gap-2">
        <button 
            onClick={() => handleApprove(comment.id, isReported)}
            className="flex items-center gap-1 px-3 py-2 bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors"
            title={isReported ? "Keep / Ignore Report" : "Approve"}
        >
            <Check className="w-4 h-4" />
            <span className="hidden md:inline">{isReported ? "Keep" : "Approve"}</span>
        </button>
        <button 
            onClick={() => handleReject(comment.id, isReported)}
            className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition-colors"
            title={isReported ? "Remove / Ban" : "Reject"}
        >
            <X className="w-4 h-4" />
            <span className="hidden md:inline">{isReported ? "Remove" : "Reject"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display font-bold text-2xl text-neutral-900">Comment Moderation</h1>
        
        {/* Tab Navigation */}
        <div className="bg-neutral-100 p-1 rounded-lg flex gap-1">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'pending' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setActiveTab('reported')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'reported' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Reported
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'rules' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Rules
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'reports' 
                ? 'bg-white text-primary-600 shadow-sm' 
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            User Reports
          </button>
        </div>
      </div>

      {activeTab === 'pending' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
          ) : pendingComments.length === 0 ? (
            <div className="text-center p-12 bg-neutral-50 rounded-lg border border-neutral-200">
              <MessageSquare className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600">No pending comments found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingComments.map((comment) => (
                <CommentCard key={comment.id} comment={comment} isReported={false} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reported' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
          ) : reportedComments.length === 0 ? (
            <div className="text-center p-12 bg-neutral-50 rounded-lg border border-neutral-200">
              <Flag className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600">No reported comments found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reportedComments.map((comment) => (
                <CommentCard key={comment.id} comment={comment} isReported={true} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'rules' && (
        // === RULES TAB ===
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Add Rule Form */}
          <div className="bg-white p-6 rounded-lg border border-neutral-200 shadow-sm h-fit">
            <h2 className="text-lg font-bold text-neutral-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Add New Rule
            </h2>
            <form onSubmit={handleAddRule} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Category</label>
                <select
                  className="w-full rounded-md border-neutral-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  value={newRule.category}
                  onChange={(e) => setNewRule({...newRule, category: e.target.value})}
                >
                  <option value="INSULT">Insult</option>
                  <option value="HATE_SPEECH">Hate Speech</option>
                  <option value="THREAT">Threat</option>
                  <option value="MOCKERY">Mockery</option>
                  <option value="AD_HOMINEM">Ad Hominem</option>
                  <option value="OFF_TOPIC">Off Topic</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Language</label>
                <select
                  className="w-full rounded-md border-neutral-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  value={newRule.language}
                  onChange={(e) => setNewRule({...newRule, language: e.target.value})}
                >
                  <option value="AMHARIC">Amharic</option>
                  <option value="ENGLISH">English</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Word or Phrase</label>
                <input
                  type="text"
                  className="w-full rounded-md border-neutral-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  placeholder="e.g. stupid"
                  value={newRule.pattern}
                  onChange={(e) => setNewRule({...newRule, pattern: e.target.value})}
                />
              </div>

              <button
                type="submit"
                disabled={addingRule || !newRule.pattern}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
              >
                {addingRule ? <Loader2 className="animate-spin w-5 h-5" /> : 'Add Rule'}
              </button>
            </form>
          </div>

          {/* Rules List */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden">
             <div className="bg-neutral-50 px-6 py-4 border-b border-neutral-200">
                <h2 className="text-lg font-bold text-neutral-900">Custom Rules</h2>
             </div>
             
             {loading ? (
                <div className="flex justify-center p-12">
                  <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
                </div>
             ) : rules.length === 0 ? (
                <div className="p-8 text-center text-neutral-500">
                    No custom rules added yet. Moderation relies on built-in lists.
                </div>
             ) : (
                <div className="max-h-[600px] overflow-y-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Word/Phrase</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Language</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {rules.map((rule) => (
                                <tr key={rule.id} className="hover:bg-neutral-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">{rule.pattern}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                        <span className={`px-2 py-1 rounded-full text-xs ${
                                            rule.category === 'INSULT' ? 'bg-red-100 text-red-800' :
                                            rule.category === 'HATE_SPEECH' ? 'bg-purple-100 text-purple-800' :
                                            'bg-neutral-100 text-neutral-800'
                                        }`}>
                                            {rule.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{rule.language}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleDeleteRule(rule.id)}
                                            className="text-red-600 hover:text-red-900"
                                            title="Delete Rule"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
             )}
          </div>
        </div>
      )}

      {activeTab === 'reports' && (
        // === USER REPORTS TAB ===
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
          ) : userReports.length === 0 ? (
            <div className="text-center p-12 bg-neutral-50 rounded-lg border border-neutral-200">
              <AlertTriangle className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
              <p className="text-neutral-600">No pending user reports.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {userReports.map((report) => (
                <div key={report.id} className="bg-white p-4 rounded-lg border border-neutral-200 shadow-sm">
                  {/* Article Context */}
                  {report.opinionTitle && (
                    <div className="text-xs font-bold text-primary-600 mb-2 uppercase tracking-wide">
                      Opinion: {report.opinionTitle}
                    </div>
                  )}
                  {report.newsTitle && (
                    <div className="text-xs font-bold text-primary-600 mb-2 uppercase tracking-wide">
                      News: {report.newsTitle}
                    </div>
                  )}

                  {/* Comment Info */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold text-neutral-900">{report.commentAuthor}</span>
                    <span className="text-sm text-neutral-500">• {new Date(report.createdAt).toLocaleString()}</span>
                  </div>
                  
                  <blockquote className="text-neutral-700 bg-neutral-50 border-l-4 border-neutral-300 px-4 py-2 mb-3 italic">
                    "{report.commentContent}"
                  </blockquote>

                  {/* Report Details */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="text-sm font-medium text-neutral-600">Reported as:</span>
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded">
                      {report.reason}
                    </span>
                    {report.reporterEmail && (
                      <span className="text-xs text-neutral-500">by {report.reporterEmail}</span>
                    )}
                  </div>

                  {report.description && (
                    <p className="text-sm text-neutral-600 mb-3 bg-neutral-50 p-2 rounded">
                      <strong>Details:</strong> {report.description}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleResolveReport(report.id, 'APPROVE')}
                      className="flex items-center gap-1 px-3 py-2 bg-green-50 text-green-700 rounded-md hover:bg-green-100 transition-colors"
                      title="Dismiss report, keep comment"
                    >
                      <Check className="w-4 h-4" />
                      <span className="hidden md:inline">Dismiss Report</span>
                    </button>
                    <button 
                      onClick={() => handleResolveReport(report.id, 'REJECT')}
                      className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition-colors"
                      title="Remove comment"
                    >
                      <X className="w-4 h-4" />
                      <span className="hidden md:inline">Remove Comment</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        isDanger={confirmModal.isDanger}
        confirmText={confirmModal.confirmText}
      />
    </div>
  );
};

export default CommentModeration;
