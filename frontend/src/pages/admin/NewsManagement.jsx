import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Plus, Filter, Edit, Trash2, CheckCircle, Archive, Clock, X, Search } from 'lucide-react';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import dayjs from 'dayjs';

import adminApi from '../../api/adminApi';
import categoryApi from '../../api/categoryApi';

const Font = Quill.import('formats/font');
Font.whitelist = [
  'roboto', 'open-sans', 'lato', 
  'lobster', 'pacifico', 'cinzel', 'gothic', 'dancing-script',
  'noto-sans-ethiopic', 'noto-serif-ethiopic'
];
Quill.register(Font, true);

const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
    [{ 'font': Font.whitelist }],
    ['bold', 'italic', 'underline', 'strike', 'blockquote'],
    [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'align': [] }],
    ['link', 'image', 'video'],
    ['clean'],
    ['code-block']
  ],
};

const quillFormats = [
  'header', 'font', 'size',
  'bold', 'italic', 'underline', 'strike', 'blockquote',
  'list', 'bullet', 'indent',
  'link', 'image', 'video', 'color', 'background', 'align', 'code-block'
];

const NewsManagement = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  
  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState({ open: false, title: '', message: '', onConfirm: null });

  // Fetch News
  const { data: newsData, isLoading } = useQuery(
    ['admin-news', page, statusFilter],
    () => adminApi.getNews({ page, size: 10, status: statusFilter || undefined }),
    { keepPreviousData: true }
  );

  // Fetch Categories
  const { data: categories } = useQuery('admin-categories', categoryApi.getAllCategories);

  // Mutations
  const createMutation = useMutation(adminApi.createNews, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-news');
      toast.success('News created successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to create news')
  });

  const updateMutation = useMutation(({ id, data }) => adminApi.updateNews(id, data), {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-news');
      toast.success('News updated successfully');
      closeModal();
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to update news')
  });

  const deleteMutation = useMutation(adminApi.deleteNews, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-news');
      toast.success('News deleted successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to delete news')
  });

  const publishMutation = useMutation(adminApi.publishNews, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-news');
      toast.success('News published successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to publish news')
  });

  const archiveMutation = useMutation(adminApi.archiveNews, {
    onSuccess: () => {
      queryClient.invalidateQueries('admin-news');
      toast.success('News archived successfully');
    },
    onError: (error) => toast.error(error.response?.data?.message || 'Failed to archive news')
  });

  // Modal Handlers
  const openCreateModal = () => {
    setEditingNews(null);
    setIsModalOpen(true);
  };

  const openEditModal = (news) => {
    setEditingNews(news);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingNews(null);
  };

  // Confirmation Modal Handlers
  const showConfirm = (title, message, onConfirm) => {
    setConfirmModal({ open: true, title, message, onConfirm });
  };

  const closeConfirm = () => {
    setConfirmModal({ open: false, title: '', message: '', onConfirm: null });
  };

  const handleDelete = (id) => {
    showConfirm(
      'Delete News',
      'Are you sure you want to delete this news article? This action cannot be undone.',
      () => {
        deleteMutation.mutate(id);
        closeConfirm();
      }
    );
  };

  const handlePublish = (id) => {
    showConfirm(
      'Publish News',
      'Are you sure you want to publish this news article? It will be visible to all users.',
      () => {
        publishMutation.mutate(id);
        closeConfirm();
      }
    );
  };

  const handleArchive = (id) => {
    showConfirm(
      'Archive News',
      'Are you sure you want to archive this news article? It will no longer be visible to users.',
      () => {
        archiveMutation.mutate(id);
        closeConfirm();
      }
    );
  };

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    const styles = {
      PUBLISHED: 'bg-green-100 text-green-800',
      DRAFT: 'bg-gray-100 text-gray-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      ARCHIVED: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">News Management</h1>
          <p className="mt-1 text-sm text-gray-500">Manage, create, and publish news articles.</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Create News
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
              className="input pl-9 py-2 w-64"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
              className="input py-2 pr-8"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="PENDING">Pending</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>
        
        {/* Pagination Info */}
        <div className="text-sm text-gray-600">
          Page {page + 1} of {newsData?.totalPages || 1}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">Loading...</td>
                </tr>
              ) : (newsData?.content?.filter(n => 
                  !searchTerm || n.title?.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0) ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">No news found.</td>
                </tr>
              ) : (
                newsData?.content?.filter(n => 
                  !searchTerm || n.title?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((news) => (
                  <tr key={news.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 line-clamp-1" title={news.title}>{news.title}</div>
                      <div className="text-xs text-gray-500 line-clamp-1">{news.excerpt}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {news.categoryName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {news.authorName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={news.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {dayjs(news.createdAt).format('MMM D, YYYY')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        {/* Publish Button - Show for DRAFT and PENDING */}
                        {(news.status === 'DRAFT' || news.status === 'PENDING') && (
                          <button
                            onClick={() => handlePublish(news.id)}
                            className="text-green-600 hover:text-green-900 p-1"
                            title="Publish"
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                        )}
                        {/* Set to Pending Button - Show for DRAFT only */}
                        {news.status === 'DRAFT' && (
                          <button
                            onClick={() => {
                              updateMutation.mutate({ id: news.id, data: { ...news, status: 'PENDING', categoryId: news.categoryId } });
                            }}
                            className="text-yellow-600 hover:text-yellow-900 p-1"
                            title="Set to Pending Review"
                          >
                            <Clock className="w-5 h-5" />
                          </button>
                        )}
                        {/* Archive Button - Show for PUBLISHED and PENDING */}
                        {(news.status === 'PUBLISHED' || news.status === 'PENDING') && (
                          <button
                            onClick={() => handleArchive(news.id)}
                            className="text-orange-600 hover:text-orange-900 p-1"
                            title="Archive"
                          >
                            <Archive className="w-5 h-5" />
                          </button>
                        )}
                        {/* Edit Button */}
                        <button
                          onClick={() => openEditModal(news)}
                          className="text-blue-600 hover:text-blue-900 p-1"
                          title="Edit"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(news.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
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
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing page <span className="font-medium">{page + 1}</span> of <span className="font-medium">{newsData?.totalPages || 1}</span>
                {' '}(<span className="font-medium">{newsData?.totalElements || 0}</span> total items)
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="relative inline-flex items-center px-4 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= (newsData?.totalPages || 1) - 1}
                  className="relative inline-flex items-center px-4 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* News Form Modal */}
      {isModalOpen && (
        <NewsModal
          isOpen={isModalOpen}
          onClose={closeModal}
          news={editingNews}
          categories={categories}
          createMutation={createMutation}
          updateMutation={updateMutation}
        />
      )}

      {/* Confirmation Modal */}
      {confirmModal.open && (
        <ConfirmModal
          title={confirmModal.title}
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={closeConfirm}
        />
      )}
    </div>
  );
};

// Confirmation Modal Component
const ConfirmModal = ({ title, message, onConfirm, onCancel }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="confirm-modal" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onCancel} aria-hidden="true"></div>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 sm:mx-0 sm:h-10 sm:w-10">
                <Archive className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3 className="text-lg leading-6 font-medium text-gray-900" id="confirm-modal">
                  {title}
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">{message}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onConfirm}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// News Form Modal Component
const NewsModal = ({ onClose, news, categories, createMutation, updateMutation }) => {
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: news?.title || '',
      titleAmharic: news?.titleAmharic || '',
      excerpt: news?.excerpt || '',
      content: news?.content || '',
      categoryId: news?.categoryId || (categories?.[0]?.id || ''),
      coverImage: news?.coverImage || '',
      isFeatured: news?.isFeatured || false,
      isBreaking: news?.isBreaking || false,
      status: news?.status || 'DRAFT',
      metaTitle: news?.metaTitle || '',
      metaDescription: news?.metaDescription || '',
      metaKeywords: news?.metaKeywords || '',
      scheduledAt: news?.scheduledAt ? dayjs(news.scheduledAt).format('YYYY-MM-DDTHH:mm') : ''
    }
  });

  // Fetch full details if editing, to ensure we get the content body
  const { isLoading: isLoadingDetails } = useQuery(
    ['admin-news-detail', news?.id],
    () => news ? adminApi.getNewsById(news.id) : Promise.resolve(null),
    {
      enabled: !!news?.id,
      onSuccess: (data) => {
        if (data) {
          reset({
            title: data.title || '',
            titleAmharic: data.titleAmharic || '',
            excerpt: data.excerpt || '',
            content: data.content || '',
            categoryId: data.category?.id || data.categoryId || '',
            coverImage: data.coverImage || '',
            isFeatured: data.isFeatured || false,
            isBreaking: data.isBreaking || false,
            status: data.status || 'DRAFT',
            metaTitle: data.metaTitle || '',
            metaDescription: data.metaDescription || '',
            metaKeywords: data.metaKeywords || '',
            scheduledAt: data.scheduledAt ? dayjs(data.scheduledAt).format('YYYY-MM-DDTHH:mm') : ''
          });
        }
      }
    }
  );

  const [isSourceView, setIsSourceView] = useState(false);

  const onSubmit = (data) => {
    const formattedData = {
      ...data,
      categoryId: Number(data.categoryId),
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt).toISOString() : null
    };

    if (news) {
      updateMutation.mutate({ id: news.id, data: formattedData });
    } else {
      createMutation.mutate(formattedData);
    }
  };

  const isSubmitting = createMutation.isLoading || updateMutation.isLoading;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} aria-hidden="true"></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {news ? 'Edit News Article' : 'Create News Article'}
              </h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {isLoadingDetails ? (
                 <div className="flex justify-center py-12">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                 </div>
              ) : (
                <>
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title *</label>
                  <input
                    type="text"
                    className="input mt-1"
                    {...register('title', { required: 'Title is required', maxLength: 500 })}
                  />
                  {errors.title && <span className="text-red-500 text-xs">{errors.title.message}</span>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title (Amharic)</label>
                  <input
                    type="text"
                    className="input mt-1"
                    {...register('titleAmharic')}
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Excerpt *</label>
                  <textarea
                    rows={3}
                    className="input mt-1"
                    {...register('excerpt', { required: 'Excerpt is required' })}
                  />
                   {errors.excerpt && <span className="text-red-500 text-xs">{errors.excerpt.message}</span>}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Category *</label>
                  <select className="input mt-1" {...register('categoryId', { required: true })}>
                    <option value="">Select Category</option>
                    {categories?.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select className="input mt-1" {...register('status')}>
                    <option value="DRAFT">Draft</option>
                    <option value="PENDING">Pending Review</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700">Cover Image URL</label>
                   <input
                    type="text"
                    className="input mt-1"
                    placeholder="https://example.com/image.jpg"
                    {...register('coverImage')}
                   />
                </div>
              </div>

              {/* Rich Text Editor */}
              <div>
                 <div className="flex justify-between items-center mb-2">
                   <label className="block text-sm font-medium text-gray-700">Content *</label>
                   <button
                     type="button"
                     onClick={() => setIsSourceView(!isSourceView)}
                     className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                   >
                     {isSourceView ? 'Switch to Visual Editor' : 'Switch to HTML Editor'}
                   </button>
                 </div>
                 
                 <Controller
                   name="content"
                   control={control}
                   rules={{ required: 'Content is required' }}
                   render={({ field }) => (
                     isSourceView ? (
                       <textarea
                         className="input font-mono text-sm h-96 w-full"
                         value={field.value}
                         onChange={field.onChange}
                         placeholder="Enter HTML content..."
                       />
                     ) : (
                       <ReactQuill 
                         theme="snow"
                         value={field.value} 
                         onChange={field.onChange}
                         className="h-96 mb-12"
                         modules={quillModules}
                         formats={quillFormats}
                       />
                     )
                   )}
                 />
                 {errors.content && <span className="text-red-500 text-xs">{errors.content.message}</span>}
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap gap-6 pt-4 border-t border-gray-200">
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" {...register('isFeatured')} />
                  <span className="text-sm text-gray-700">Featured</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" {...register('isBreaking')} />
                  <span className="text-sm text-gray-700">Breaking News</span>
                </label> 
              </div>

              {/* SEO */}
              <div className="space-y-4 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-900">SEO Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500">Meta Title</label>
                    <input type="text" className="input mt-1 py-1 text-sm" {...register('metaTitle')} />
                  </div>
                   <div>
                    <label className="block text-xs font-medium text-gray-500">Meta Keywords</label>
                    <input type="text" className="input mt-1 py-1 text-sm" {...register('metaKeywords')} />
                  </div>
                  <div className="md:col-span-2">
                     <label className="block text-xs font-medium text-gray-500">Meta Description</label>
                     <textarea rows={2} className="input mt-1 py-1 text-sm" {...register('metaDescription')} />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse -mx-6 -mb-6 mt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : (news ? 'Update News' : 'Create News')}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
                </>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsManagement;
