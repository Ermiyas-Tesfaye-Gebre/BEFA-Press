import { Link } from 'react-router-dom';
import { FileText, Mail } from 'lucide-react';

const TermsPage = () => {
  const lastUpdated = 'January 31, 2026';

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <FileText className="w-8 h-8" />
            <span className="text-blue-200 font-medium">Legal</span>
          </div>
          <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-4">Terms of Service</h1>
          <p className="text-blue-100 text-lg">Last Updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 prose prose-lg max-w-none">
          <p className="text-neutral-600 text-lg mb-8">
            Welcome to BEFA Press. By using our services, you agree to these terms.
          </p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">1. Acceptance of Terms</h2>
          <p className="text-neutral-600">By accessing BEFA Press, you accept these Terms of Service. If you disagree, please do not use our services.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">2. User Accounts</h2>
          <p className="text-neutral-600">You must provide accurate information, maintain account security, and are responsible for all account activities.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">3. User Conduct</h2>
          <p className="text-neutral-600">Do not post false content, harass users, impersonate others, or violate laws. We may remove violating content.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">4. Intellectual Property</h2>
          <p className="text-neutral-600">All content is property of BEFA Press. You may share via our features and quote with attribution. Commercial use requires permission.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">5. User-Generated Content</h2>
          <p className="text-neutral-600">By posting, you grant us license to use your content. You retain ownership but give us distribution rights.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">6. Disclaimer</h2>
          <p className="text-neutral-600">Services provided "as is" without warranties. We don't guarantee uninterrupted service or complete accuracy.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">7. Limitation of Liability</h2>
          <p className="text-neutral-600">We are not liable for indirect damages. Maximum liability limited to fees paid in past 12 months.</p>

          <h2 className="font-serif text-2xl font-bold text-neutral-900 mt-8 mb-4">8. Governing Law</h2>
          <p className="text-neutral-600">Governed by Ethiopian law. Disputes resolved in Addis Ababa courts.</p>

          <div className="mt-12 bg-neutral-50 rounded-xl p-8">
            <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-4">Questions?</h2>
            <div className="flex items-center gap-3 text-blue-900">
              <Mail className="w-5 h-5" />
              <a href="mailto:legal@befapress.com" className="font-medium hover:underline">legal@befapress.com</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TermsPage;
