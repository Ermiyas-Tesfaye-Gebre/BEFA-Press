import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Send, Loader2 } from 'lucide-react';
import { opinionApi } from '../../api/opinionApi';
import MultiEditor from '../../components/common/MultiEditor';

const EditOpinion = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    status: ''
  });

  useEffect(() => {
    const fetchOpinion = async () => {
      try {
        setLoading(true);
        // Use getMyOpinions and find the opinion by id
        const response = await opinionApi.getMyOpinions({ size: 100 });
        const opinions = response.content || response || [];
        const opinion = opinions.find(o => o.id === parseInt(id));
        
        if (opinion) {
          setFormData({
            title: opinion.title || '',
            slug: opinion.slug || '',
            excerpt: opinion.excerpt || '',
            content: opinion.content || '',
            coverImage: opinion.coverImage || '',
            status: opinion.status || 'DRAFT'
          });
        } else {
          setError('Opinion not found');
        }
      } catch (err) {
        setError('Failed to load opinion');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOpinion();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (submitForReview = false) => {
    // Validation
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!formData.content.trim()) {
      setError('Content is required');
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        title: formData.title,
        slug: formData.slug,
        excerpt: formData.excerpt,
        content: formData.content,
        coverImage: formData.coverImage,
      };

      await opinionApi.updateOpinion(id, payload);

      // If submitting for review, call the submit endpoint
      if (submitForReview) {
        await opinionApi.submitForReview(id);
      }

      navigate('/my-opinions');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update opinion');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  const canEdit = formData.status === 'DRAFT' || formData.status === 'REJECTED';
  const canSubmit = formData.status === 'DRAFT' || formData.status === 'REJECTED';

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container-fluid py-4">
          <Link 
            to="/my-opinions" 
            className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Opinions
          </Link>
        </div>
      </div>

      <div className="container-fluid py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-display font-bold text-2xl text-neutral-900">
                Edit Opinion
              </h1>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                formData.status === 'DRAFT' ? 'bg-neutral-100 text-neutral-700' :
                formData.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                formData.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                'bg-green-100 text-green-700'
              }`}>
                {formData.status}
              </span>
            </div>

            {!canEdit && (
              <div className="bg-yellow-50 text-yellow-700 p-4 rounded-lg mb-6">
                This opinion cannot be edited because it is {formData.status.toLowerCase()}.
              </div>
            )}

            {error && (
              <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              {/* Title */}
              <div>
                <label className="block font-medium text-neutral-700 mb-2">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  disabled={!canEdit}
                  placeholder="Enter a compelling title..."
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="block font-medium text-neutral-700 mb-2">
                  URL Slug
                </label>
                <div className="flex items-center">
                  <span className="text-neutral-500 mr-2">/opinions/</span>
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    disabled={!canEdit}
                    placeholder="url-friendly-slug"
                    className="flex-1 px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-100 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block font-medium text-neutral-700 mb-2">
                  Excerpt / Summary
                </label>
                <textarea
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  disabled={!canEdit}
                  rows={2}
                  placeholder="A brief summary of your opinion..."
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none disabled:bg-neutral-100 disabled:cursor-not-allowed"
                />
              </div>

              {/* Cover Image URL */}
              <div>
                <label className="block font-medium text-neutral-700 mb-2">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  name="coverImage"
                  value={formData.coverImage}
                  onChange={handleChange}
                  disabled={!canEdit}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-neutral-100 disabled:cursor-not-allowed"
                />
                {formData.coverImage && (
                  <div className="mt-3">
                    <p className="text-sm text-neutral-500 mb-2">Preview:</p>
                    <img 
                      src={formData.coverImage} 
                      alt="Cover preview" 
                      className="max-h-48 rounded-lg object-cover border border-neutral-200"
                      onError={(e) => e.target.style.display = 'none'}
                    />
                  </div>
                )}
              </div>

              {/* Content */}
              <div>
                <label className="block font-medium text-neutral-700 mb-2">
                  Content <span className="text-red-500">*</span>
                </label>
                {canEdit ? (
                  <MultiEditor
                    value={formData.content}
                    onChange={(html) => setFormData({ ...formData, content: html })}
                    placeholder="Write your opinion here... Use the toolbar to format your text."
                    minHeight="400px"
                  />
                ) : (
                  <div 
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg bg-neutral-100 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: formData.content }}
                  />
                )}
              </div>

              {/* Actions */}
              {canEdit && (
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => handleSubmit(false)}
                    disabled={saving}
                    className="btn btn-secondary flex-1 flex items-center justify-center"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    Save Changes
                  </button>
                  {canSubmit && (
                    <button
                      type="button"
                      onClick={() => handleSubmit(true)}
                      disabled={saving}
                      className="btn btn-primary flex-1 flex items-center justify-center"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Submit for Review
                    </button>
                  )}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditOpinion;
