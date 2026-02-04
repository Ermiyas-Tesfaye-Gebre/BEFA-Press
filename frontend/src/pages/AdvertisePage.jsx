import { Link } from 'react-router-dom';
import { BarChart3, Users, Monitor, Megaphone, Mail, ArrowRight, CheckCircle } from 'lucide-react';

const AdvertisePage = () => {
  const adFormats = [
    {
      title: 'Display Ads',
      description: 'High-visibility banner ads on our homepage and article pages',
      features: ['Homepage Banner', 'Sidebar Ads', 'In-Article Placements']
    },
    {
      title: 'Sponsored Content',
      description: 'Native articles that engage readers with your brand story',
      features: ['Editorial Quality', 'Social Promotion', 'SEO Optimized']
    },
    {
      title: 'Newsletter Ads',
      description: 'Reach our engaged subscriber base directly in their inbox',
      features: ['Daily Newsletter', 'Weekly Digest', 'Exclusive Placement']
    },
    {
      title: 'Video Ads',
      description: 'Pre/mid-roll video ads on our multimedia content',
      features: ['Pre-roll Ads', 'Mid-roll Ads', 'Branded Content']
    }
  ];

  const stats = [
    { value: '500K+', label: 'Monthly Readers' },
    { value: '200K+', label: 'Newsletter Subscribers' },
    { value: '1M+', label: 'Social Media Reach' },
    { value: '70%', label: 'Ethiopian Diaspora' }
  ];

  const reasons = [
    'Reach the Ethiopian diaspora worldwide',
    'Access premium, educated audience',
    'Flexible ad formats and placements',
    'Transparent reporting and analytics',
    'Competitive pricing packages',
    'Dedicated account management'
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-6">
                Advertise With Us
              </h1>
              <p className="text-xl text-blue-100 leading-relaxed mb-8">
                Connect your brand with Ethiopia's most engaged audience. BEFA Press 
                offers premium advertising solutions to reach millions of readers worldwide.
              </p>
              <Link
                to="/contact?subject=advertising"
                className="px-8 py-4 bg-white text-blue-900 font-semibold rounded-lg hover:bg-blue-50 transition-colors inline-flex items-center"
              >
                <Mail className="w-5 h-5 mr-2" />
                Request Media Kit
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white/10 backdrop-blur rounded-xl p-6 text-center">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">{stat.value}</div>
                  <div className="text-blue-200 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Advertise */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-6">
                Why Advertise with BEFA Press?
              </h2>
              <p className="text-neutral-600 text-lg mb-8">
                As Ethiopia's leading independent news platform, we offer unparalleled 
                access to a highly engaged, educated, and affluent audience across the 
                Ethiopian diaspora and beyond.
              </p>
              <ul className="space-y-4">
                {reasons.map((reason) => (
                  <li key={reason} className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    </div>
                    <span className="text-neutral-700">{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <BarChart3 className="w-10 h-10 text-blue-900 mb-4" />
                <h4 className="font-semibold text-neutral-900 mb-2">Data-Driven</h4>
                <p className="text-neutral-600 text-sm">Real-time analytics and performance tracking</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <Users className="w-10 h-10 text-blue-900 mb-4" />
                <h4 className="font-semibold text-neutral-900 mb-2">Targeted</h4>
                <p className="text-neutral-600 text-sm">Reach specific demographics and interests</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <Monitor className="w-10 h-10 text-blue-900 mb-4" />
                <h4 className="font-semibold text-neutral-900 mb-2">Multi-Platform</h4>
                <p className="text-neutral-600 text-sm">Web, mobile, and social media coverage</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-sm">
                <Megaphone className="w-10 h-10 text-blue-900 mb-4" />
                <h4 className="font-semibold text-neutral-900 mb-2">Brand Safe</h4>
                <p className="text-neutral-600 text-sm">Professional, trusted content environment</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ad Formats */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-4">Advertising Formats</h2>
            <p className="text-neutral-600 text-lg max-w-2xl mx-auto">
              Choose from a variety of ad formats designed to maximize your brand's impact
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {adFormats.map((format) => (
              <div key={format.title} className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                <h3 className="font-serif text-xl font-bold text-neutral-900 mb-3">{format.title}</h3>
                <p className="text-neutral-600 text-sm mb-4">{format.description}</p>
                <ul className="space-y-2">
                  {format.features.map((feature) => (
                    <li key={feature} className="flex items-center text-sm text-neutral-500">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-neutral-300 text-lg mb-8 max-w-2xl mx-auto">
            Contact our advertising team to discuss your campaign needs and receive 
            a customized proposal with competitive rates.
          </p>
          <Link
            to="/contact?subject=advertising"
            className="px-8 py-4 bg-white text-neutral-900 font-semibold rounded-lg hover:bg-neutral-100 transition-colors inline-flex items-center"
          >
            Contact Advertising Team
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AdvertisePage;
