import { Link } from 'react-router-dom';
import { Cookie, Mail, Settings } from 'lucide-react';

const CookiePage = () => {
  const lastUpdated = 'January 31, 2026';

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <Cookie className="w-8 h-8" />
            <span className="text-blue-200 font-medium">Legal</span>
          </div>
          <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-4">Cookie Policy</h1>
          <p className="text-blue-100 text-lg">Last Updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 prose prose-lg max-w-none">
          <p className="text-neutral-600 text-lg mb-8">
            This Cookie Policy explains how BEFA Press uses cookies and similar technologies.
          </p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">What Are Cookies?</h2>
          <p className="text-neutral-600">Cookies are small text files stored on your device when you visit websites. They help websites remember your preferences and improve your experience.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">Types of Cookies We Use</h2>
          
          <h3 className="font-serif text-xl font-bold text-neutral-800 mt-6 mb-3">Essential Cookies</h3>
          <p className="text-neutral-600">Required for basic website functionality: login sessions, security, and navigation. Cannot be disabled.</p>

          <h3 className="font-serif text-xl font-bold text-neutral-800 mt-6 mb-3">Analytics Cookies</h3>
          <p className="text-neutral-600">Help us understand how visitors use our site through anonymized data collection (page views, time on site, etc.).</p>

          <h3 className="font-serif text-xl font-bold text-neutral-800 mt-6 mb-3">Preference Cookies</h3>
          <p className="text-neutral-600">Remember your settings like language preference and display options.</p>

          <h3 className="font-serif text-xl font-bold text-neutral-800 mt-6 mb-3">Advertising Cookies</h3>
          <p className="text-neutral-600">Deliver relevant ads and measure ad campaign effectiveness. May be set by our advertising partners.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">Managing Cookies</h2>
          <p className="text-neutral-600 mb-4">You can control cookies through your browser settings:</p>
          <ul className="list-disc pl-6 text-neutral-600 space-y-2">
            <li><strong>Chrome:</strong> Settings → Privacy and Security → Cookies</li>
            <li><strong>Firefox:</strong> Options → Privacy & Security → Cookies</li>
            <li><strong>Safari:</strong> Preferences → Privacy → Cookies</li>
            <li><strong>Edge:</strong> Settings → Privacy → Cookies</li>
          </ul>
          <p className="text-neutral-600 mt-4">Note: Disabling cookies may affect website functionality.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">Third-Party Cookies</h2>
          <p className="text-neutral-600">We use services that may set their own cookies: Google Analytics, social media plugins, and advertising networks. Each has its own privacy policy.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">Updates to This Policy</h2>
          <p className="text-neutral-600">We may update this policy periodically. Changes will be posted here with an updated revision date.</p>

          <div className="mt-12 bg-neutral-50 rounded-xl p-8">
            <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-4">Questions?</h2>
            <div className="flex items-center gap-3 text-blue-900">
              <Mail className="w-5 h-5" />
              <a href="mailto:privacy@befapress.com" className="font-medium hover:underline">privacy@befapress.com</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CookiePage;
