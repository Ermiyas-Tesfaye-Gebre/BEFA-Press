import { Link } from 'react-router-dom';
import { Shield, Mail } from 'lucide-react';

const PrivacyPage = () => {
  const lastUpdated = 'January 31, 2026';

  const sections = [
    {
      title: '1. Information We Collect',
      content: `We collect information you provide directly to us, such as when you create an account, subscribe to our newsletter, post comments, or contact us. This may include:
      
• Name and email address
• Account credentials
• Comments and feedback you submit
• Communication preferences
• IP address and device information
• Browsing behavior on our platform`
    },
    {
      title: '2. How We Use Your Information',
      content: `We use the information we collect to:

• Provide, maintain, and improve our services
• Send you newsletters and updates you've subscribed to
• Respond to your comments, questions, and requests
• Monitor and analyze trends, usage, and activities
• Detect, investigate, and prevent security incidents
• Personalize your experience and content recommendations
• Comply with legal obligations`
    },
    {
      title: '3. Information Sharing',
      content: `We do not sell your personal information. We may share information with:

• Service providers who assist in our operations
• Analytics partners to help us understand site usage
• Legal authorities when required by law
• Business partners with your consent

We require all third parties to maintain the confidentiality of your information.`
    },
    {
      title: '4. Cookies and Tracking',
      content: `We use cookies and similar technologies to:

• Keep you logged in to your account
• Remember your preferences and settings
• Analyze traffic and usage patterns
• Deliver relevant advertisements
• Improve our services

You can control cookie settings through your browser preferences. See our Cookie Policy for more details.`
    },
    {
      title: '5. Data Security',
      content: `We implement appropriate technical and organizational measures to protect your personal information, including:

• Encryption of data in transit and at rest
• Regular security assessments and updates
• Access controls and authentication
• Employee training on data protection

However, no method of transmission over the Internet is 100% secure.`
    },
    {
      title: '6. Your Rights',
      content: `You have the right to:

• Access your personal information
• Correct inaccurate data
• Request deletion of your data
• Opt out of marketing communications
• Withdraw consent where applicable
• Lodge a complaint with a supervisory authority

To exercise these rights, please contact us at privacy@befapress.com.`
    },
    {
      title: '7. Data Retention',
      content: `We retain your personal information for as long as necessary to:

• Provide our services to you
• Comply with legal obligations
• Resolve disputes and enforce agreements

When no longer needed, we securely delete or anonymize your data.`
    },
    {
      title: '8. Children\'s Privacy',
      content: `Our services are not intended for children under 13 years of age. We do not knowingly collect personal information from children. If you believe we have collected information from a child, please contact us immediately.`
    },
    {
      title: '9. International Transfers',
      content: `Your information may be transferred to and processed in countries other than your country of residence. We ensure appropriate safeguards are in place for such transfers in accordance with applicable laws.`
    },
    {
      title: '10. Changes to This Policy',
      content: `We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date. We encourage you to review this policy periodically.`
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8" />
            <span className="text-blue-200 font-medium">Legal</span>
          </div>
          <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-blue-100 text-lg">
            Last Updated: {lastUpdated}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="prose prose-lg max-w-none">
            <p className="text-neutral-600 text-lg leading-relaxed mb-8">
              BEFA Press ("we," "our," or "us") is committed to protecting your privacy. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard 
              your information when you visit our website and use our services.
            </p>

            <div className="space-y-8">
              {sections.map((section) => (
                <div key={section.title} className="border-b border-neutral-200 pb-8 last:border-0">
                  <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-4">
                    {section.title}
                  </h2>
                  <div className="text-neutral-600 whitespace-pre-line leading-relaxed">
                    {section.content}
                  </div>
                </div>
              ))}
            </div>

            {/* Contact */}
            <div className="mt-12 bg-neutral-50 rounded-xl p-8">
              <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-4">
                Contact Us
              </h2>
              <p className="text-neutral-600 mb-4">
                If you have any questions about this Privacy Policy or our data practices, 
                please contact us:
              </p>
              <div className="flex items-center gap-3 text-blue-900">
                <Mail className="w-5 h-5" />
                <a href="mailto:privacy@befapress.com" className="font-medium hover:underline">
                  privacy@befapress.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPage;
