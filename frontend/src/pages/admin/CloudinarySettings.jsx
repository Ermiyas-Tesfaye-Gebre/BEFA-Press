import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import cloudinaryApi from '../../api/cloudinaryApi';
import {
    FaCloud, FaKey, FaSave, FaSync, FaCheck, FaTimes,
    FaCloudUploadAlt, FaFolder, FaImage, FaVideo,
    FaInfoCircle, FaExclamationTriangle, FaCog
} from 'react-icons/fa';

const CloudinarySettings = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [usage, setUsage] = useState(null);

    const [config, setConfig] = useState({
        cloudName: '',
        apiKey: '',
        apiSecret: '',
        defaultFolder: 'befa-press',
        enabled: false,
        maxImageSizeMb: 10,
        maxVideoSizeMb: 50,
        uploadPreset: ''
    });

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            setLoading(true);
            const data = await cloudinaryApi.getConfig();
            if (data.configured) {
                setConfig({
                    cloudName: data.cloudName || '',
                    apiKey: data.apiKey || '',
                    apiSecret: data.apiSecretFull || '',
                    defaultFolder: data.defaultFolder || 'befa-press',
                    enabled: data.enabled || false,
                    maxImageSizeMb: data.maxImageSizeMb || 10,
                    maxVideoSizeMb: data.maxVideoSizeMb || 50,
                    uploadPreset: data.uploadPreset || ''
                });
            }
        } catch (error) {
            console.error('Failed to load Cloudinary config:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!config.cloudName || !config.apiKey || !config.apiSecret) {
            toast.error('Cloud Name, API Key, and API Secret are required');
            return;
        }
        try {
            setSaving(true);
            await cloudinaryApi.updateConfig(config);
            toast.success('Cloudinary configuration saved successfully!');
        } catch (error) {
            toast.error('Failed to save configuration');
        } finally {
            setSaving(false);
        }
    };

    const handleTestConnection = async () => {
        try {
            setTesting(true);
            setConnectionStatus(null);
            const result = await cloudinaryApi.testConnection();
            setConnectionStatus({ success: true, ...result });
            setUsage(result);
            toast.success('Connection successful!');
        } catch (error) {
            const errData = error.response?.data || {};
            setConnectionStatus({
                success: false,
                message: errData.message || 'Connection failed. Check your credentials.'
            });
            toast.error('Connection test failed');
        } finally {
            setTesting(false);
        }
    };

    const formatBytes = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const getUsagePercent = (used, limit) => {
        if (!used || !limit) return 0;
        return Math.min(100, Math.round((used / limit) * 100));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <FaSync className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white">
                            <FaCloud className="w-6 h-6" />
                        </div>
                        Cloud Storage Settings
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Configure Cloudinary for permanent image & video storage
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleTestConnection}
                        disabled={testing || !config.cloudName}
                        className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg transition disabled:opacity-50"
                    >
                        {testing ? <FaSync className="animate-spin" /> : <FaSync />}
                        Test Connection
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg transition shadow-lg shadow-blue-500/25 disabled:opacity-50"
                    >
                        {saving ? <FaSync className="animate-spin" /> : <FaSave />}
                        {saving ? 'Saving...' : 'Save Configuration'}
                    </button>
                </div>
            </div>

            {/* Connection Status Banner */}
            {connectionStatus && (
                <div className={`rounded-xl p-4 flex items-start gap-3 ${
                    connectionStatus.success 
                        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                        : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                }`}>
                    {connectionStatus.success 
                        ? <FaCheck className="text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                        : <FaTimes className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                    }
                    <div>
                        <p className={`font-medium ${connectionStatus.success ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                            {connectionStatus.message}
                        </p>
                        {connectionStatus.success && connectionStatus.plan && (
                            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                                Plan: <span className="font-semibold capitalize">{connectionStatus.plan}</span> • 
                                Cloud: <span className="font-semibold">{connectionStatus.cloudName}</span>
                            </p>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Config Card */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Enable/Disable Toggle */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${config.enabled ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                                    <FaCloudUploadAlt className={`w-5 h-5 ${config.enabled ? 'text-green-600 dark:text-green-400' : 'text-gray-400'}`} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Cloud Storage</h3>
                                    <p className="text-sm text-gray-500">
                                        {config.enabled 
                                            ? 'All uploads go to Cloudinary' 
                                            : 'Uploads stored locally on server'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setConfig({...config, enabled: !config.enabled})}
                                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                                    config.enabled ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
                                }`}
                            >
                                <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm ${
                                    config.enabled ? 'translate-x-6' : 'translate-x-1'
                                }`} />
                            </button>
                        </div>
                    </div>

                    {/* Credentials Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <FaKey className="text-amber-500" /> API Credentials
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    Cloud Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={config.cloudName}
                                    onChange={e => setConfig({...config, cloudName: e.target.value})}
                                    placeholder="dgae2umqz"
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    API Key <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={config.apiKey}
                                    onChange={e => setConfig({...config, apiKey: e.target.value})}
                                    placeholder="787382524226246"
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    API Secret <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    value={config.apiSecret}
                                    onChange={e => setConfig({...config, apiSecret: e.target.value})}
                                    placeholder="Enter API Secret"
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                                    <FaInfoCircle /> Your secret is stored securely in the database
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Upload Settings Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <FaCog className="text-gray-500" /> Upload Settings
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    <FaFolder className="inline mr-1 text-yellow-500" /> Default Folder
                                </label>
                                <input
                                    type="text"
                                    value={config.defaultFolder}
                                    onChange={e => setConfig({...config, defaultFolder: e.target.value})}
                                    placeholder="befa-press"
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <p className="text-xs text-gray-500 mt-1">Files organized as: folder/ads/, folder/news/, etc.</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    Upload Preset (Optional)
                                </label>
                                <input
                                    type="text"
                                    value={config.uploadPreset}
                                    onChange={e => setConfig({...config, uploadPreset: e.target.value})}
                                    placeholder="Leave empty for default"
                                    className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    <FaImage className="inline mr-1 text-blue-500" /> Max Image Size
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="range"
                                        min="1"
                                        max="25"
                                        value={config.maxImageSizeMb}
                                        onChange={e => setConfig({...config, maxImageSizeMb: parseInt(e.target.value)})}
                                        className="flex-1 accent-blue-500"
                                    />
                                    <span className="text-sm font-mono font-bold text-gray-700 dark:text-gray-300 w-14 text-right">
                                        {config.maxImageSizeMb} MB
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                    <FaVideo className="inline mr-1 text-purple-500" /> Max Video Size
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="range"
                                        min="5"
                                        max="100"
                                        step="5"
                                        value={config.maxVideoSizeMb}
                                        onChange={e => setConfig({...config, maxVideoSizeMb: parseInt(e.target.value)})}
                                        className="flex-1 accent-purple-500"
                                    />
                                    <span className="text-sm font-mono font-bold text-gray-700 dark:text-gray-300 w-14 text-right">
                                        {config.maxVideoSizeMb} MB
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar — Info & Usage */}
                <div className="space-y-6">
                    {/* Status Card */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Status</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Storage</span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                    config.enabled 
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                                }`}>
                                    {config.enabled ? '☁️ Cloudinary' : '💾 Local Storage'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Cloud Name</span>
                                <span className="font-mono text-gray-700 dark:text-gray-300">
                                    {config.cloudName || '—'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">API Key</span>
                                <span className="font-mono text-gray-700 dark:text-gray-300 text-xs">
                                    {config.apiKey ? config.apiKey.substring(0, 6) + '...' : '—'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Usage Card */}
                    {usage && usage.success && (
                        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                                Usage ({usage.plan || 'Free'} Plan)
                            </h3>
                            <div className="space-y-4">
                                {/* Storage */}
                                <div>
                                    <div className="flex items-center justify-between text-sm mb-1">
                                        <span className="text-gray-500">Storage</span>
                                        <span className="text-gray-700 dark:text-gray-300">
                                            {formatBytes(usage.storageUsed)} / {formatBytes(usage.storageLimit)}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all"
                                            style={{ width: `${getUsagePercent(usage.storageUsed, usage.storageLimit)}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Bandwidth */}
                                <div>
                                    <div className="flex items-center justify-between text-sm mb-1">
                                        <span className="text-gray-500">Bandwidth</span>
                                        <span className="text-gray-700 dark:text-gray-300">
                                            {formatBytes(usage.bandwidthUsed)} / {formatBytes(usage.bandwidthLimit)}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all"
                                            style={{ width: `${getUsagePercent(usage.bandwidthUsed, usage.bandwidthLimit)}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Transformations */}
                                <div>
                                    <div className="flex items-center justify-between text-sm mb-1">
                                        <span className="text-gray-500">Transformations</span>
                                        <span className="text-gray-700 dark:text-gray-300">
                                            {usage.transformationsUsed?.toLocaleString() || 0} / {usage.transformationsLimit?.toLocaleString() || 0}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                        <div
                                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
                                            style={{ width: `${getUsagePercent(usage.transformationsUsed, usage.transformationsLimit)}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Info Card */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-5 border border-blue-200 dark:border-blue-800">
                        <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                            <FaInfoCircle /> Free Tier Includes
                        </h4>
                        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1.5">
                            <li>• 25 credits / month</li>
                            <li>• ~25 GB storage</li>
                            <li>• ~25 GB bandwidth / month</li>
                            <li>• 25,000 transformations</li>
                            <li>• Auto image optimization</li>
                            <li>• CDN delivery worldwide</li>
                        </ul>
                    </div>

                    {/* Warning if not configured */}
                    {config.enabled && (!config.cloudName || !config.apiKey || !config.apiSecret) && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-5 border border-amber-200 dark:border-amber-800">
                            <h4 className="font-semibold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-2">
                                <FaExclamationTriangle /> Missing Credentials
                            </h4>
                            <p className="text-sm text-amber-700 dark:text-amber-400">
                                Cloudinary is enabled but credentials are incomplete. Uploads will fail until configured.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CloudinarySettings;
