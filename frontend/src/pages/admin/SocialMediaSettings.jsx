import React, { useState, useEffect } from 'react';
import { socialMediaApi } from '../../api/socialMediaApi';
import { 
  FaTelegram, FaFacebook, FaTwitter, FaLinkedin, FaWhatsapp, 
  FaCheck, FaTimes, FaSync, FaHistory, FaCog, FaPaperPlane 
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const SocialMediaSettings = () => {
  const [activeTab, setActiveTab] = useState('config'); // 'config' or 'queue'
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pending: 0, success: 0, failed: 0 });
  const [queue, setQueue] = useState([]);
  const DEFAULT_MESSAGE_TEMPLATE = `🌍 Introducing BEFA Press – News & Opinions That Matter

Stay informed. Stay inspired. Stay connected.

BEFA Press is your trusted platform for:
📰 Breaking News
🗣️ Expert Opinions
📊 In-Depth Analysis
🌍 Local & Global Updates
🎙️ Voices That Shape the Future

Whether you're a professional, student, entrepreneur, or policy enthusiast, BEFA Press delivers reliable, insightful, and engaging content tailored for today's world.

📱 Access anytime, anywhere
💬 Share your thoughts and join the conversation
🔔 Get real-time updates

Follow BEFA Press today and be part of an informed community!

#BEFAPress #News #Opinion #StayInformed #DigitalMedia #Ethiopia #GlobalNews`;

  const [telegramConfig, setTelegramConfig] = useState({
    botToken: '',
    channelId: '',
    channelUrl: '',
    enabled: true,
    shareNews: true,
    shareOpinions: true,
    messageTemplate: ''
  });
  const [facebookConfig, setFacebookConfig] = useState({
    pageId: '',
    accessToken: '',
    channelUrl: '',
    enabled: false,
    shareNews: true,
    shareOpinions: true,
    messageTemplate: ''
  });
  const [activePlatform, setActivePlatform] = useState('TELEGRAM');
  const [testingConnection, setTestingConnection] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [platformsRes, statsRes] = await Promise.all([
        socialMediaApi.getAllPlatforms(),
        socialMediaApi.getStats()
      ]);
      setPlatforms(platformsRes);
      setStats(statsRes);
      
      // Find Telegram config if exists and parse credentials
      const telegram = platformsRes.find(p => p.platform === 'TELEGRAM');
      if (telegram) {
          let creds = {};
          try {
            if (telegram.credentials) creds = JSON.parse(telegram.credentials);
          } catch (e) { /* credentials might be empty */ }
          setTelegramConfig(prev => ({
              ...prev,
              botToken: creds.botToken || prev.botToken || '',
              channelId: creds.channelId || prev.channelId || '',
              enabled: telegram.enabled,
              channelUrl: telegram.channelUrl || '',
              shareNews: telegram.shareNews,
              shareOpinions: telegram.shareOpinions,
              messageTemplate: telegram.messageTemplate || ''
          }));
      }
      
      // Find Facebook config if exists and parse credentials
      const facebook = platformsRes.find(p => p.platform === 'FACEBOOK');
      if (facebook) {
          let creds = {};
          try {
            if (facebook.credentials) creds = JSON.parse(facebook.credentials);
          } catch (e) { /* credentials might be empty */ }
          setFacebookConfig(prev => ({
              ...prev,
              pageId: creds.pageId || prev.pageId || '',
              accessToken: creds.accessToken || prev.accessToken || '',
              enabled: facebook.enabled,
              channelUrl: facebook.channelUrl || '',
              shareNews: facebook.shareNews,
              shareOpinions: facebook.shareOpinions,
              messageTemplate: facebook.messageTemplate || ''
          }));
      }
    } catch (error) {
      console.error("Error fetching social data:", error);
      toast.error("Failed to load social media settings");
    } finally {
      setLoading(false);
    }
  };

  const fetchQueue = async () => {
      try {
          const res = await socialMediaApi.getQueue(0, 50); // Fetch last 50
          setQueue(res.content);
      } catch(err) {
          toast.error("Failed to fetch share history");
      }
  };

  useEffect(() => {
      if (activeTab === 'queue') {
          fetchQueue();
          // Auto-refresh queue every 10s while on tab
          const interval = setInterval(fetchQueue, 10000);
          return () => clearInterval(interval);
      }
  }, [activeTab]);

  const handleTelegramSave = async (e) => {
    e.preventDefault();
    try {
      await socialMediaApi.configureTelegram(telegramConfig);
      toast.success("Telegram configuration saved!");
      fetchData();
    } catch (error) {
      toast.error("Failed to save configuration");
    }
  };

  const testTelegramConnection = async () => {
    setTestingConnection(true);
    try {
      await socialMediaApi.testTelegram();
      toast.success("Connection successful! Bot is reachable.");
    } catch (error) {
      toast.error("Connection failed. Check your Bot Token.");
    } finally {
      setTestingConnection(false);
    }
  };
  
  const handleFacebookSave = async (e) => {
    e.preventDefault();
    try {
      await socialMediaApi.configureFacebook(facebookConfig);
      toast.success("Facebook configuration saved!");
      fetchData();
    } catch (error) {
      toast.error("Failed to save configuration");
    }
  };

  const testFacebookConnection = async () => {
    setTestingConnection(true);
    try {
      await socialMediaApi.testFacebook();
      toast.success("Connection successful! Test post published.");
    } catch (error) {
      toast.error("Connection failed. Check Page ID and Token.");
    } finally {
      setTestingConnection(false);
    }
  };

  const sendTestMessage = async (platform) => {
      try {
          const config = platform === 'FACEBOOK' ? facebookConfig : telegramConfig;
          const msg = config.messageTemplate || DEFAULT_MESSAGE_TEMPLATE;
          await socialMediaApi.sendTestMessage(msg);
          toast.success("Test message sent to channel!");
      } catch(err) {
          toast.error("Failed to send test message");
      }
  }

  const handleRetry = async (id) => {
      try {
          await socialMediaApi.retryShare(id);
          toast.success("Retry initiated");
          fetchQueue();
      } catch(e) {
          toast.error("Retry failed");
      }
  };

  const PlatformCard = ({ name, icon, color, enabled, connected, onToggle, onClick }) => (
    <div 
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border p-6 cursor-pointer transition-all ${
        connected ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200 dark:border-gray-700 hover:border-blue-500'
      }`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-full ${color} text-white`}>
          {icon}
        </div>
        <div className="flex flex-col items-end">
           <label className="relative inline-flex items-center cursor-pointer" onClick={e => e.stopPropagation()}>
            <input type="checkbox" className="sr-only peer" checked={enabled} onChange={onToggle} />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
          </label>
          <span className={`text-xs mt-1 font-medium ${connected ? 'text-green-500' : 'text-gray-400'}`}>
            {connected ? 'Connected' : 'Not Configured'}
          </span>
        </div>
      </div>
      <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{name}</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {connected ? 'Auto-publishing enabled' : 'Click to configure'}
      </p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Social Media Manager</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage auto-posting to social platforms</p>
        </div>
        <div className="flex gap-4">
             <div className="bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-lg text-center">
                 <span className="block text-2xl font-bold text-blue-600">{stats.pending}</span>
                 <span className="text-xs text-blue-600 font-medium">Pending</span>
             </div>
             <div className="bg-green-50 dark:bg-green-900/30 px-4 py-2 rounded-lg text-center">
                 <span className="block text-2xl font-bold text-green-600">{stats.success}</span>
                 <span className="text-xs text-green-600 font-medium">Shared</span>
             </div>
             <div className="bg-red-50 dark:bg-red-900/30 px-4 py-2 rounded-lg text-center">
                 <span className="block text-2xl font-bold text-red-600">{stats.failed}</span>
                 <span className="text-xs text-red-600 font-medium">Failed</span>
             </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('config')}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
              activeTab === 'config'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaCog /> Configuration
          </button>
          <button
            onClick={() => setActiveTab('queue')}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
              activeTab === 'queue'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <FaHistory /> Share History
          </button>
        </nav>
      </div>

      {activeTab === 'config' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           {/* Platforms Grid */}
           <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              <PlatformCard 
                 name="Telegram" 
                 icon={<FaTelegram className="text-2xl" />} 
                 color="bg-blue-500" 
                 connected={platforms.some(p => p.platform === 'TELEGRAM' && p.enabled)}
                 enabled={telegramConfig.enabled}
                 onToggle={() => setTelegramConfig(p => ({...p, enabled: !p.enabled}))}
                 onClick={() => setActivePlatform('TELEGRAM')}
              />

              <PlatformCard 
                 name="Facebook" 
                 icon={<FaFacebook className="text-2xl" />} 
                 color="bg-blue-600" 
                 connected={platforms.some(p => p.platform === 'FACEBOOK' && p.enabled)}
                 enabled={facebookConfig.enabled}
                 onToggle={() => setFacebookConfig(p => ({...p, enabled: !p.enabled}))}
                 onClick={() => setActivePlatform('FACEBOOK')}
              />
              <PlatformCard 
                 name="X (Twitter)" 
                 icon={<FaTwitter className="text-2xl" />} 
                 color="bg-black" 
                 connected={false}
                 enabled={false}
                 onToggle={() => toast.error("X integration coming soon")}
                 onClick={() => toast('Configure in Phase 2')}
              />
              <PlatformCard 
                 name="LinkedIn" 
                 icon={<FaLinkedin className="text-2xl" />} 
                 color="bg-blue-700" 
                 connected={false}
                 enabled={false}
                 onToggle={() => toast.error("LinkedIn integration coming soon")}
                 onClick={() => toast('Configure in Phase 3')}
              />
           </div>

           {/* Configuration Form (Telegram Only for Phase 1) */}
           {/* Configuration Forms */}
            {activePlatform === 'TELEGRAM' && (
               <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-3 mb-6">
                 <FaTelegram className="text-3xl text-blue-500" />
                 <h2 className="text-xl font-bold">Telegram Config</h2>
              </div>
              
              <form onSubmit={handleTelegramSave} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bot Token</label>
                    <input 
                      type="password" 
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                      value={telegramConfig.botToken}
                      onChange={e => setTelegramConfig({...telegramConfig, botToken: e.target.value})}
                      placeholder="123456:ABC-DEF..."
                    />
                    <p className="text-xs text-gray-500 mt-1">From @BotFather</p>
                 </div>
                 
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Channel ID</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                      value={telegramConfig.channelId}
                      onChange={e => setTelegramConfig({...telegramConfig, channelId: e.target.value})}
                      placeholder="@befapress or -100..."
                    />
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Channel Link (Optional)</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                      value={telegramConfig.channelUrl}
                      onChange={e => setTelegramConfig({...telegramConfig, channelUrl: e.target.value})}
                      placeholder="https://t.me/befapress"
                    />
                 </div>

                 <div className="flex gap-4 pt-2">
                    <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <input 
                            type="checkbox" 
                            checked={telegramConfig.shareNews}
                            onChange={e => setTelegramConfig({...telegramConfig, shareNews: e.target.checked})}
                            className="rounded text-blue-600"
                        /> Share News
                    </label>
                     <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <input 
                            type="checkbox" 
                            checked={telegramConfig.shareOpinions}
                            onChange={e => setTelegramConfig({...telegramConfig, shareOpinions: e.target.checked})}
                            className="rounded text-blue-600"
                        /> Share Opinions
                    </label>
                  </div>

                  {/* (3) Add message template textarea fields to Telegram config form */}
                  <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Test Message Template</label>
                     <textarea 
                       className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 text-sm"
                       rows={6}
                       value={telegramConfig.messageTemplate || DEFAULT_MESSAGE_TEMPLATE}
                       onChange={e => setTelegramConfig({...telegramConfig, messageTemplate: e.target.value})}
                       placeholder="Custom message template..."
                     />
                     <p className="text-xs text-gray-500 mt-1">This message is sent when you click "Send Test Msg"</p>
                  </div>

                 <div className="pt-4 flex flex-col gap-3">
                    <button 
                       type="submit" 
                       className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                    >
                       <FaCheck /> Save Configuration
                    </button>
                    
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                        type="button"
                        onClick={testTelegramConnection}
                        disabled={testingConnection}
                        className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-medium py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"
                        >
                            {testingConnection ? <FaSync className="animate-spin" /> : <FaSync />} Test Connection
                        </button>
                        <button 
                        type="button"
                        onClick={() => sendTestMessage('TELEGRAM')}
                        className="w-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-medium py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"
                        >
                            <FaPaperPlane /> Send Test Msg
                        </button>
                    </div>
                 </div>
              </form>
           </div>
           )}

            {activePlatform === 'FACEBOOK' && (
               <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center gap-3 mb-6">
                     <FaFacebook className="text-3xl text-blue-600" />
                     <h2 className="text-xl font-bold">Facebook Config</h2>
                  </div>
                  
                  <form onSubmit={handleFacebookSave} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Page ID</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                          value={facebookConfig.pageId}
                          onChange={e => setFacebookConfig({...facebookConfig, pageId: e.target.value})}
                          placeholder="1234567890"
                        />
                        <p className="text-xs text-gray-500 mt-1">Found in Page Settings &gt; About</p>
                     </div>
                     
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Page Access Token</label>
                        <input 
                          type="password" 
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                          value={facebookConfig.accessToken}
                          onChange={e => setFacebookConfig({...facebookConfig, accessToken: e.target.value})}
                          placeholder="EAA..."
                        />
                        <p className="text-xs text-gray-500 mt-1">Long-lived token with 'pages_manage_posts'</p>
                     </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Page URL</label>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                          value={facebookConfig.channelUrl}
                          onChange={e => setFacebookConfig({...facebookConfig, channelUrl: e.target.value})}
                          placeholder="https://facebook.com/befapress"
                        />
                     </div>

                     <div className="flex gap-4 pt-2">
                        <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                            <input 
                                type="checkbox" 
                                checked={facebookConfig.shareNews}
                                onChange={e => setFacebookConfig({...facebookConfig, shareNews: e.target.checked})}
                                className="rounded text-blue-600"
                            /> Share News
                        </label>
                         <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                            <input 
                                type="checkbox" 
                                checked={facebookConfig.shareOpinions}
                                onChange={e => setFacebookConfig({...facebookConfig, shareOpinions: e.target.checked})}
                                className="rounded text-blue-600"
                            /> Share Opinions
                        </label>
                  </div>

                  <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Test Message Template</label>
                     <textarea 
                       className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 text-sm"
                       rows={6}
                       value={facebookConfig.messageTemplate || DEFAULT_MESSAGE_TEMPLATE}
                       onChange={e => setFacebookConfig({...facebookConfig, messageTemplate: e.target.value})}
                       placeholder="Custom message template..."
                     />
                     <p className="text-xs text-gray-500 mt-1">This message is sent when testing the Facebook connection</p>
                  </div>

                     <div className="pt-4 flex flex-col gap-3">
                        <button 
                           type="submit" 
                           className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-2"
                        >
                           <FaCheck /> Save Configuration
                        </button>
                        
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                            type="button"
                            onClick={testFacebookConnection}
                            disabled={testingConnection}
                            className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white font-medium py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"
                            >
                                {testingConnection ? <FaSync className="animate-spin" /> : <FaSync />} Test Connection
                            </button>
                            <button 
                            type="button"
                            onClick={() => sendTestMessage('FACEBOOK')}
                            className="w-full bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-medium py-2 px-4 rounded-lg text-sm flex items-center justify-center gap-2"
                            >
                                <FaPaperPlane /> Send Test Msg
                            </button>
                        </div>
                     </div>
                  </form>
               </div>
            )}
            
            {/* Fallback for others */}
            {!['TELEGRAM', 'FACEBOOK'].includes(activePlatform) && (
                <div className="lg:col-span-1 bg-gray-50 dark:bg-gray-900 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 flex items-center justify-center p-6 text-gray-500">
                    <div className="text-center">
                        <FaCog className="text-4xl mx-auto mb-2 opacity-50" />
                        <p>Configuration for {activePlatform} coming soon.</p>
                    </div>
                </div>
            )}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
           <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Entity</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Platform</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Time</th>
                      <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {queue.length === 0 ? (
                      <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                             No share history found.
                          </td>
                      </tr>
                  ) : (
                      queue.map(item => (
                          <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                              <td className="px-6 py-4">
                                  <span className="font-medium text-gray-900 dark:text-white">{item.entityType}</span>
                                  <span className="text-xs text-gray-500 ml-2">#{item.entityId}</span>
                              </td>
                              <td className="px-6 py-4">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                                      <FaTelegram className="text-sm" /> Telegram
                                  </span>
                              </td>
                              <td className="px-6 py-4">
                                  {item.status === 'SUCCESS' && (
                                      <span className="inline-flex items-center gap-1 text-green-600 text-sm font-medium">
                                          <FaCheck /> Shared
                                      </span>
                                  )}
                                  {item.status === 'FAILED' && (
                                      <span className="inline-flex items-center gap-1 text-red-600 text-sm font-medium">
                                          <FaTimes /> Failed
                                      </span>
                                  )}
                                  {item.status === 'PENDING' && (
                                      <span className="inline-flex items-center gap-1 text-yellow-600 text-sm font-medium">
                                          <FaSync className="animate-spin" /> PENDING
                                      </span>
                                  )}
                                  {item.status === 'PROCESSING' && (
                                    <span className="inline-flex items-center gap-1 text-blue-600 text-sm font-medium">
                                        <FaSync className="animate-spin" /> Processing
                                    </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                  {new Date(item.sharedAt || item.createdAt).toLocaleString()}
                              </td>
                              <td className="px-6 py-4">
                                  {item.status === 'FAILED' && (
                                      <button 
                                        onClick={() => handleRetry(item.id)}
                                        className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline"
                                      >
                                          Retry
                                      </button>
                                  )}
                              </td>
                          </tr>
                      ))
                  )}
              </tbody>
           </table>
        </div>
      )}
    </div>
  );
};

export default SocialMediaSettings;
