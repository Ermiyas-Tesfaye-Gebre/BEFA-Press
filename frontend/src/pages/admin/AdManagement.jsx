import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Plus, Trash2, Edit2, Image, Video, Code, Layout, Upload, X } from 'lucide-react';
import adApi from '../../api/adApi';
import api from '../../api/axios';

const AD_TYPES = [
  { value: 'DISPLAY_IMAGE', label: 'Display Image', icon: Image },
  { value: 'DISPLAY_SCRIPT', label: 'Script / Programmatic', icon: Code },
  { value: 'NATIVE', label: 'Native Ad', icon: Layout },
  { value: 'VIDEO', label: 'Video Ad', icon: Video },
  { value: 'INTERSTITIAL', label: 'Interstitial / Popup', icon: Layout }
];

const ZONES = [
  { value: 'HOME_BANNER', label: 'Home Banner' },
  { value: 'SIDEBAR', label: 'Sidebar' },
  { value: 'IN_ARTICLE', label: 'In Article' },
  { value: 'IN_FEED', label: 'In Feed' },
  { value: 'POPUP', label: 'Popup Overlay' }
];

// Backend base URL for serving uploaded files
const BACKEND_URL = '';

// Helper to get full URL for uploaded files
const getFullUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) {
        return path; // Already a full URL
    }
    return `${BACKEND_URL}${path}`; // Prepend backend URL
};

const AdManagement = () => {
    const [ads, setAds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingAd, setEditingAd] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [deleteModal, setDeleteModal] = useState({ show: false, adId: null });
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        adType: 'DISPLAY_IMAGE',
        placementZone: 'SIDEBAR',
        imageUrl: '',
        videoUrl: '',
        targetUrl: '',
        scriptContent: '',
        heading: '',
        description: '',
        ctaText: 'Learn More',
        startDate: '',
        endDate: '',
        status: 'ACTIVE'
    });

    useEffect(() => {
        fetchAds();
    }, []);

    const fetchAds = async () => {
        setLoading(true);
        try {
            const response = await adApi.getAllAds(0, 50);
            setAds(response.content || []);
        } catch (error) {
            console.error('Failed to load ads:', error);
            toast.error('Failed to load ads');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const formDataUpload = new FormData();
            formDataUpload.append('file', file);

            const response = await api.post('/upload/ad-media', formDataUpload, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const { url, type } = response.data;
            
            if (type === 'image') {
                setFormData(prev => ({ ...prev, imageUrl: url }));
                toast.success('Image uploaded successfully');
            } else if (type === 'video') {
                setFormData(prev => ({ ...prev, videoUrl: url }));
                toast.success('Video uploaded successfully');
            }
        } catch (error) {
            console.error('Upload failed:', error);
            toast.error(error.response?.data?.error || 'Failed to upload file');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        const dataToSend = {
            ...formData,
            startDate: formData.startDate || null,
            endDate: formData.endDate || null
        };

        try {
            if (editingAd) {
                await adApi.updateAd(editingAd.id, dataToSend);
                toast.success('Ad updated successfully');
            } else {
                await adApi.createAd(dataToSend);
                toast.success('Ad created successfully');
            }
            setShowForm(false);
            setEditingAd(null);
            resetForm();
            fetchAds();
        } catch (error) {
            console.error('Save failed:', error);
            toast.error('Failed to save ad');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = (id) => {
        setDeleteModal({ show: true, adId: id });
    };

    const confirmDelete = async () => {
        const id = deleteModal.adId;
        if (!id) return;

        try {
            await adApi.deleteAd(id);
            setAds(prev => prev.filter(a => a.id !== id));
            toast.success('Ad deleted');
        } catch (error) {
            toast.error('Failed to delete ad');
        } finally {
            setDeleteModal({ show: false, adId: null });
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            adType: 'DISPLAY_IMAGE',
            placementZone: 'SIDEBAR',
            imageUrl: '',
            videoUrl: '',
            targetUrl: '',
            scriptContent: '',
            heading: '',
            description: '',
            ctaText: 'Learn More',
            startDate: '',
            endDate: '',
            status: 'ACTIVE'
        });
    };

    const handleEdit = (ad) => {
        setEditingAd(ad);
        setFormData({
            title: ad.title || '',
            adType: ad.adType || 'DISPLAY_IMAGE',
            placementZone: ad.placementZone || 'SIDEBAR',
            imageUrl: ad.imageUrl || '',
            videoUrl: ad.videoUrl || '',
            targetUrl: ad.targetUrl || '',
            scriptContent: ad.scriptContent || '',
            heading: ad.heading || '',
            description: ad.description || '',
            ctaText: ad.ctaText || '',
            startDate: ad.startDate || '',
            endDate: ad.endDate || '',
            status: ad.status || 'ACTIVE'
        });
        setShowForm(true);
    };

    const getAcceptedFileTypes = () => {
        if (formData.adType === 'VIDEO') {
            return 'video/mp4,video/webm,video/ogg,video/avi,video/quicktime,video/x-matroska';
        }
        return 'image/jpeg,image/png,image/gif,image/webp,image/bmp,image/tiff,image/svg+xml,image/heic,image/heif,image/apng';
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="font-display font-bold text-2xl text-neutral-900">Ad Management</h1>
                <button
                    onClick={() => {
                        resetForm();
                        setEditingAd(null);
                        setShowForm(!showForm);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                >
                   {showForm ? 'Cancel' : <><Plus className="w-4 h-4" /> Create Ad</>}
                </button>
            </div>

            {/* CREATE/EDIT FORM */}
            {showForm && (
                <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-lg mb-8">
                    <h2 className="text-xl font-bold mb-4">{editingAd ? 'Edit Ad' : 'Create New Ad'}</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Internal Title</label>
                                <input 
                                    type="text" 
                                    required
                                    className="w-full rounded border-neutral-300 px-3 py-2 border focus:ring-2 focus:ring-primary-500"
                                    value={formData.title}
                                    onChange={e => setFormData({...formData, title: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Status</label>
                                <select 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    value={formData.status}
                                    onChange={e => setFormData({...formData, status: e.target.value})}
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Ad Type</label>
                                <select 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    value={formData.adType}
                                    onChange={e => setFormData({...formData, adType: e.target.value, imageUrl: '', videoUrl: ''})}
                                >
                                    {AD_TYPES.map(t => (
                                        <option key={t.value} value={t.value}>{t.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Placement Zone</label>
                                <select 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    value={formData.placementZone}
                                    onChange={e => setFormData({...formData, placementZone: e.target.value})}
                                >
                                    {ZONES.map(z => (
                                        <option key={z.value} value={z.value}>{z.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* FILE UPLOAD for Image/Video types */}
                        {(formData.adType === 'DISPLAY_IMAGE' || formData.adType === 'INTERSTITIAL' || formData.adType === 'NATIVE' || formData.adType === 'VIDEO') && (
                            <div className="space-y-3 p-4 bg-neutral-50 rounded-lg border border-dashed border-neutral-300">
                                <label className="block text-sm font-medium">
                                    {formData.adType === 'VIDEO' ? 'Upload Video' : 'Upload Image'}
                                </label>
                                
                                <div className="flex items-center gap-4">
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept={getAcceptedFileTypes()}
                                        onChange={handleFileUpload}
                                        className="hidden"
                                        id="ad-file-upload"
                                    />
                                    <label
                                        htmlFor="ad-file-upload"
                                        className={`flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer transition ${
                                            uploading 
                                                ? 'bg-neutral-200 text-neutral-500' 
                                                : 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                                        }`}
                                    >
                                        {uploading ? (
                                            <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                                        ) : (
                                            <><Upload className="w-4 h-4" /> Choose File</>
                                        )}
                                    </label>
                                    <span className="text-xs text-neutral-500">
                                        {formData.adType === 'VIDEO' 
                                            ? 'MP4, WEBM, OGG (max 50MB)' 
                                            : 'JPG, PNG, GIF, WEBP, HEIC, TIFF, SVG (max 10MB)'}
                                    </span>
                                </div>

                                {/* Preview */}
                                {formData.adType === 'VIDEO' && formData.videoUrl && (
                                    <div className="relative mt-2 inline-block">
                                        <video src={getFullUrl(formData.videoUrl)} className="max-w-xs max-h-32 rounded border" controls />
                                        <button
                                            type="button"
                                            onClick={() => setFormData({...formData, videoUrl: ''})}
                                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}
                                {formData.adType !== 'VIDEO' && formData.imageUrl && (
                                    <div className="relative mt-2 inline-block">
                                        <img src={getFullUrl(formData.imageUrl)} alt="Preview" className="max-w-xs max-h-32 rounded border object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => setFormData({...formData, imageUrl: ''})}
                                            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                )}

                                {/* Alt: Manual URL */}
                                <div className="pt-2 border-t border-neutral-200 mt-3">
                                    <label className="block text-xs text-neutral-500 mb-1">Or enter URL directly:</label>
                                    <input 
                                        type="text" 
                                        className="w-full rounded border-neutral-300 px-3 py-2 border text-sm"
                                        placeholder={formData.adType === 'VIDEO' ? '/uploads/... or https://...' : '/uploads/... or https://...'}
                                        value={formData.adType === 'VIDEO' ? formData.videoUrl : formData.imageUrl}
                                        onChange={e => setFormData({
                                            ...formData, 
                                            [formData.adType === 'VIDEO' ? 'videoUrl' : 'imageUrl']: e.target.value
                                        })}
                                    />
                                </div>
                            </div>
                        )}

                        {/* SCRIPT for Programmatic */}
                        {formData.adType === 'DISPLAY_SCRIPT' && (
                            <div>
                                <label className="block text-sm font-medium mb-1">Script / Code (AdSense)</label>
                                <textarea 
                                    rows={5}
                                    className="w-full rounded border-neutral-300 font-mono text-xs px-3 py-2 border"
                                    placeholder="<script>...</script>"
                                    value={formData.scriptContent}
                                    onChange={e => setFormData({...formData, scriptContent: e.target.value})}
                                />
                            </div>
                        )}

                        {/* Native Ad fields */}
                        {formData.adType === 'NATIVE' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Heading</label>
                                    <input type="text" className="w-full rounded border-neutral-300 px-3 py-2 border" value={formData.heading} onChange={e => setFormData({...formData, heading: e.target.value})} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description</label>
                                    <input type="text" className="w-full rounded border-neutral-300 px-3 py-2 border" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                                </div>
                                <div className="md:col-span-2">
                                     <label className="block text-sm font-medium mb-1">Call to Action</label>
                                     <input type="text" className="w-full rounded border-neutral-300 px-3 py-2 border" value={formData.ctaText} onChange={e => setFormData({...formData, ctaText: e.target.value})} />
                                </div>
                            </div>
                        )}

                        {/* Target URL (Except Script) */}
                        {formData.adType !== 'DISPLAY_SCRIPT' && (
                            <div>
                                <label className="block text-sm font-medium mb-1">Target URL (On Click)</label>
                                <input 
                                    type="text" 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    placeholder="https://advertiser.com"
                                    value={formData.targetUrl}
                                    onChange={e => setFormData({...formData, targetUrl: e.target.value})}
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Start Date (Optional)</label>
                                <input 
                                    type="datetime-local" 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    value={formData.startDate}
                                    onChange={e => setFormData({...formData, startDate: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">End Date (Optional)</label>
                                <input 
                                    type="datetime-local" 
                                    className="w-full rounded border-neutral-300 px-3 py-2 border"
                                    value={formData.endDate}
                                    onChange={e => setFormData({...formData, endDate: e.target.value})}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <button 
                                type="button" 
                                onClick={() => { setShowForm(false); resetForm(); setEditingAd(null); }} 
                                className="px-4 py-2 text-neutral-600 hover:bg-neutral-100 rounded"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={submitting}
                                className="px-6 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50 flex items-center gap-2"
                            >
                                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                {editingAd ? 'Update Ad' : 'Create Ad'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* AD LIST */}
            {loading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
            ) : ads.length === 0 ? (
                <div className="text-center p-12 bg-neutral-50 rounded-xl border border-neutral-200">
                    <p className="text-neutral-500">No ads created yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {ads.map(ad => (
                         <div key={ad.id} className="bg-white p-4 rounded-lg border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                            <div className="flex items-center gap-4 flex-1">
                                <div className="w-16 h-16 bg-neutral-100 rounded flex items-center justify-center text-neutral-400 overflow-hidden flex-shrink-0">
                                    {ad.imageUrl ? (
                                        <img src={getFullUrl(ad.imageUrl)} alt="" className="w-full h-full object-cover" />
                                    ) : ad.videoUrl ? (
                                        <Video className="w-6 h-6" />
                                    ) : (
                                        <Layout className="w-6 h-6" />
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                                        <h3 className="font-bold text-neutral-900 truncate">{ad.title}</h3>
                                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                                            ad.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-600'
                                        }`}>{ad.status}</span>
                                    </div>
                                    <div className="flex gap-4 text-xs text-neutral-500 flex-wrap">
                                        <span>Type: {ad.adType}</span>
                                        <span>Zone: {ad.placementZone}</span>
                                        <span>Views: {ad.views || 0}</span>
                                        <span>Clicks: {ad.clicks || 0}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                <button onClick={() => handleEdit(ad)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(ad.id)} className="p-2 text-red-600 hover:bg-red-50 rounded" title="Delete">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                         </div>
                    ))}
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {deleteModal.show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                                <Trash2 className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-bold text-neutral-900 mb-2">Delete Ad?</h3>
                            <p className="text-neutral-500 mb-6">
                                Are you sure you want to delete this ad? This action cannot be undone.
                            </p>
                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={() => setDeleteModal({ show: false, adId: null })}
                                    className="flex-1 px-4 py-2 border border-neutral-300 text-neutral-700 rounded-lg hover:bg-neutral-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdManagement;
