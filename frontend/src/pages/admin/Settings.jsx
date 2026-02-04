import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import settingsApi from "../../api/settingsApi";
import {
  Cog6ToothIcon,
  GlobeAltIcon,
  MagnifyingGlassIcon,
  EnvelopeIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

const tabs = [
  { id: "general", name: "General", icon: Cog6ToothIcon },
  { id: "localization", name: "Localization", icon: GlobeAltIcon },
  { id: "seo", name: "SEO & Social", icon: MagnifyingGlassIcon },
  { id: "subscriptions", name: "Subscriptions", icon: CreditCardIcon },
  { id: "system", name: "System", icon: ShieldCheckIcon },
];

const Settings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [timezones, setTimezones] = useState([]);
  const [languages, setLanguages] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [settingsData, tzData, langData] = await Promise.all([
        settingsApi.getSettings(),
        settingsApi.getTimezones(),
        settingsApi.getLanguages(),
      ]);
      setSettings(settingsData);
      setTimezones(tzData);
      setLanguages(langData);
    } catch (error) {
      toast.error("Failed to load settings");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setSettings((prev) => ({
      ...prev,
      socialLinks: { ...prev.socialLinks, [platform]: value },
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await settingsApi.updateSettings(settings);
      toast.success("Settings saved successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <ArrowPathIcon className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Site Settings
          </h1>
          <p className="text-neutral-500 mt-1">
            Configure your site's global settings
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition disabled:opacity-50"
        >
          {saving ? (
            <ArrowPathIcon className="w-5 h-5 animate-spin" />
          ) : (
            <CheckIcon className="w-5 h-5" />
          )}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-neutral-200 dark:border-neutral-700">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-3 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-neutral-500 hover:text-neutral-700"
              }`}
            >
              <tab.icon className="w-5 h-5" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-neutral-800 rounded-xl p-6 shadow-sm border border-neutral-200 dark:border-neutral-700">
        {activeTab === "general" && (
          <GeneralTab settings={settings} onChange={handleChange} />
        )}
        {activeTab === "localization" && (
          <LocalizationTab
            settings={settings}
            onChange={handleChange}
            timezones={timezones}
            languages={languages}
          />
        )}
        {activeTab === "seo" && (
          <SeoSocialTab
            settings={settings}
            onChange={handleChange}
            onSocialChange={handleSocialLinkChange}
          />
        )}
        {activeTab === "subscriptions" && (
          <SubscriptionsTab settings={settings} onChange={handleChange} />
        )}
        {activeTab === "system" && (
          <SystemTab settings={settings} onChange={handleChange} />
        )}
      </div>

      {/* Last Updated */}
      {settings?.updatedAt && (
        <p className="text-sm text-neutral-500 text-right">
          Last updated: {new Date(settings.updatedAt).toLocaleString()} by{" "}
          {settings.updatedBy || "System"}
        </p>
      )}
    </div>
  );
};

// ========== Tab Components ==========

const GeneralTab = ({ settings, onChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Site Name (English)
      </label>
      <input
        type="text"
        value={settings.siteName || ""}
        onChange={(e) => onChange("siteName", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Site Name (Amharic)
      </label>
      <input
        type="text"
        value={settings.siteNameAmharic || ""}
        onChange={(e) => onChange("siteNameAmharic", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div className="md:col-span-2">
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Tagline (English)
      </label>
      <input
        type="text"
        value={settings.tagline || ""}
        onChange={(e) => onChange("tagline", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div className="md:col-span-2">
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Tagline (Amharic)
      </label>
      <input
        type="text"
        value={settings.taglineAmharic || ""}
        onChange={(e) => onChange("taglineAmharic", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Contact Email
      </label>
      <input
        type="email"
        value={settings.contactEmail || ""}
        onChange={(e) => onChange("contactEmail", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Contact Phone
      </label>
      <input
        type="tel"
        value={settings.contactPhone || ""}
        onChange={(e) => onChange("contactPhone", e.target.value)}
        placeholder="+251 912 345 678"
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div className="md:col-span-2">
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Contact Address
      </label>
      <input
        type="text"
        value={settings.contactAddress || ""}
        onChange={(e) => onChange("contactAddress", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
  </div>
);

const LocalizationTab = ({ settings, onChange, timezones, languages }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Default Language
      </label>
      <select
        value={settings.defaultLanguage || "en"}
        onChange={(e) => onChange("defaultLanguage", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} ({lang.name})
          </option>
        ))}
      </select>
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Timezone
      </label>
      <select
        value={settings.timezone || "Africa/Addis_Ababa"}
        onChange={(e) => onChange("timezone", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      >
        {timezones.slice(0, 100).map((tz) => (
          <option key={tz} value={tz}>
            {tz}
          </option>
        ))}
      </select>
      <p className="text-xs text-neutral-500 mt-1">
        Showing first 100 timezones
      </p>
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Date Format
      </label>
      <select
        value={settings.dateFormat || "DD/MM/YYYY"}
        onChange={(e) => onChange("dateFormat", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      >
        <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2026)</option>
        <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2026)</option>
        <option value="YYYY-MM-DD">YYYY-MM-DD (2026-12-31)</option>
      </select>
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Time Format
      </label>
      <select
        value={settings.timeFormat || "HH:mm"}
        onChange={(e) => onChange("timeFormat", e.target.value)}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      >
        <option value="HH:mm">24-hour (14:30)</option>
        <option value="hh:mm A">12-hour (02:30 PM)</option>
      </select>
    </div>
  </div>
);

const SeoSocialTab = ({ settings, onChange, onSocialChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Meta Description (English)
        </label>
        <textarea
          value={settings.metaDescription || ""}
          onChange={(e) => onChange("metaDescription", e.target.value)}
          rows={3}
          maxLength={160}
          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
        />
        <p className="text-xs text-neutral-500 mt-1">
          {settings.metaDescription?.length || 0}/160 characters
        </p>
      </div>
      <div className="md:col-span-2">
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          Meta Description (Amharic)
        </label>
        <textarea
          value={settings.metaDescriptionAmharic || ""}
          onChange={(e) => onChange("metaDescriptionAmharic", e.target.value)}
          rows={3}
          maxLength={160}
          className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
        />
      </div>
    </div>

    <hr className="border-neutral-200 dark:border-neutral-700" />

    <h3 className="font-semibold text-neutral-900 dark:text-white">
      Social Media Links
    </h3>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {["facebook", "twitter", "telegram", "youtube"].map((platform) => (
        <div key={platform}>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2 capitalize">
            {platform}
          </label>
          <input
            type="url"
            value={settings.socialLinks?.[platform] || ""}
            onChange={(e) => onSocialChange(platform, e.target.value)}
            placeholder={`https://${platform}.com/befapress`}
            className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
          />
        </div>
      ))}
    </div>
  </div>
);

const SubscriptionsTab = ({ settings, onChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Default Subscription Duration (days)
      </label>
      <input
        type="number"
        min={1}
        value={settings.subscriptionDays || 30}
        onChange={(e) => onChange("subscriptionDays", parseInt(e.target.value))}
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
    <div>
      <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
        Expiry Reminder (days before)
      </label>
      <input
        type="number"
        min={1}
        value={settings.expiryReminderDays || 3}
        onChange={(e) =>
          onChange("expiryReminderDays", parseInt(e.target.value))
        }
        className="w-full px-4 py-2.5 rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white focus:ring-2 focus:ring-primary-500"
      />
    </div>
  </div>
);

const SystemTab = ({ settings, onChange }) => (
  <div className="space-y-6">
    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg">
      <div>
        <h4 className="font-medium text-neutral-900 dark:text-white">
          Maintenance Mode
        </h4>
        <p className="text-sm text-neutral-500">
          Show maintenance page to visitors
        </p>
      </div>
      <Toggle
        checked={settings.maintenanceMode}
        onChange={(v) => onChange("maintenanceMode", v)}
      />
    </div>
    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg">
      <div>
        <h4 className="font-medium text-neutral-900 dark:text-white">
          Analytics Tracking
        </h4>
        <p className="text-sm text-neutral-500">
          Track page views and user engagement
        </p>
      </div>
      <Toggle
        checked={settings.analyticsEnabled}
        onChange={(v) => onChange("analyticsEnabled", v)}
      />
    </div>
    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg">
      <div>
        <h4 className="font-medium text-neutral-900 dark:text-white">
          Comments
        </h4>
        <p className="text-sm text-neutral-500">
          Allow users to comment on articles
        </p>
      </div>
      <Toggle
        checked={settings.commentsEnabled}
        onChange={(v) => onChange("commentsEnabled", v)}
      />
    </div>
    <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-700/50 rounded-lg">
      <div>
        <h4 className="font-medium text-neutral-900 dark:text-white">
          User Registration
        </h4>
        <p className="text-sm text-neutral-500">Allow new users to register</p>
      </div>
      <Toggle
        checked={settings.registrationEnabled}
        onChange={(v) => onChange("registrationEnabled", v)}
      />
    </div>
  </div>
);

// Toggle Component
const Toggle = ({ checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
      checked ? "bg-primary-600" : "bg-neutral-300 dark:bg-neutral-600"
    }`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
        checked ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

export default Settings;
