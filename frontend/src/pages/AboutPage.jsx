import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users, Target, Award, Globe, Mail, ArrowRight } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';

const AboutPage = () => {
  const { t } = useTranslation();

  const values = [
    {
      icon: Target,
      title: 'Accuracy',
      description: 'We are committed to factual, verified reporting. Every story is thoroughly researched before publication.'
    },
    {
      icon: Users,
      title: 'Independence',
      description: 'We maintain editorial independence, free from political or commercial influence in our news coverage.'
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'We strive for the highest standards in journalism, upholding ethics and professionalism in every article.'
    },
    {
      icon: Globe,
      title: 'Accessibility',
      description: 'We believe news should be accessible to everyone, providing content in both English and Amharic.'
    }
  ];

  const team = [
    { name: 'Editorial Team', count: '15+', description: 'Experienced journalists and editors' },
    { name: 'Contributors', count: '50+', description: 'Expert writers and opinion columnists' },
    { name: 'Years Active', count: '5+', description: 'Serving Ethiopian readers' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="mb-6">
                <BrandLogo variant="horizontal" theme="dark" size="lg" showTagline />
              </div>
              <h1 className="font-serif text-4xl lg:text-5xl font-bold mb-6">
                About BEFA Press
              </h1>
              <p className="text-xl text-blue-100 leading-relaxed">
                Breaking Ethiopian Facts &amp; Articles. Your trusted source for accurate,
                unbiased news coverage of Ethiopia and the Horn of Africa.
              </p>
            </div>
            <div className="lg:col-span-5 flex justify-center">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm shadow-2xl max-w-sm w-full text-center">
                <img
                  src="/brand/befa-press-3d-emblem.png"
                  alt="BEFA Press 3D Editorial Emblem"
                  className="w-44 h-44 mx-auto object-contain drop-shadow-2xl"
                />
                <p className="text-xs uppercase tracking-[0.2em] text-amber-400 font-semibold mt-3">
                  Editorial Mark &amp; Identity
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-6">Our Mission</h2>
              <p className="text-neutral-600 text-lg leading-relaxed mb-4">
                BEFA Press was founded with a singular mission: to provide the Ethiopian 
                diaspora and global audience with reliable, fact-based news coverage of 
                Ethiopia and the broader African continent.
              </p>
              <p className="text-neutral-600 text-lg leading-relaxed mb-4">
                In an era of misinformation and biased reporting, we stand as a beacon 
                of journalistic integrity. Our team of experienced journalists and editors 
                work tirelessly to bring you stories that matter, presented with accuracy 
                and balance.
              </p>
              <p className="text-neutral-600 text-lg leading-relaxed">
                We believe in the power of informed citizens. By providing comprehensive 
                coverage of politics, economy, sports, education, and culture, we empower 
                our readers to understand the forces shaping their world.
              </p>
            </div>
            <div className="bg-blue-900 text-white p-8 rounded-2xl">
              <h3 className="font-serif text-2xl font-bold mb-6">By The Numbers</h3>
              <div className="space-y-6">
                {team.map((stat) => (
                  <div key={stat.name} className="border-b border-blue-800 pb-4 last:border-0">
                    <div className="text-4xl font-bold text-yellow-400 mb-1">{stat.count}</div>
                    <div className="text-lg font-medium">{stat.name}</div>
                    <div className="text-blue-200 text-sm">{stat.description}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold text-neutral-900 mb-4">Our Values</h2>
            <p className="text-neutral-600 text-lg max-w-2xl mx-auto">
              The principles that guide our journalism and define our commitment to you.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => (
              <div key={value.title} className="bg-white border border-neutral-200 rounded-xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-blue-900" />
                </div>
                <h3 className="font-serif text-xl font-bold text-neutral-900 mb-2">{value.title}</h3>
                <p className="text-neutral-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Brand & Motion Identity Section */}
      <section className="py-16 bg-neutral-50 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
                Visual Identity
              </span>
              <h2 className="font-serif text-3xl font-bold text-neutral-900 mt-1">
                Editorial Emblem &amp; Newsroom Motion
              </h2>
            </div>
            <a
              href="/brand/canva/befa-press-brand-guidelines.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors self-start"
            >
              Download Brand Guidelines (PDF)
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-slate-950 rounded-2xl overflow-hidden shadow-lg border border-slate-800 flex flex-col">
              <video
                src="/brand/befa-press-intro.mp4"
                poster="/brand/befa-press-3d-showcase.png"
                controls
                muted
                playsInline
                className="w-full aspect-video object-cover bg-slate-950"
              />
              <div className="p-4 flex items-center justify-between text-xs text-slate-400">
                <span>Editorial Broadcast Logo Sting (HyperFrames Motion)</span>
                <span className="text-amber-400 font-semibold">1920 × 1080</span>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-rows-2 gap-6">
              <div className="bg-white rounded-2xl border border-neutral-200 p-6 flex items-center justify-between shadow-sm">
                <BrandLogo variant="horizontal" theme="light" size="md" showTagline />
                <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">Light Lockup</span>
              </div>
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex items-center justify-between shadow-sm">
                <BrandLogo variant="horizontal" theme="dark" size="md" showTagline />
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Dark Lockup</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-4">Join Our Community</h2>
          <p className="text-neutral-300 text-lg mb-8 max-w-2xl mx-auto">
            Stay informed with our daily newsletter and become part of a community 
            that values truth and accuracy in journalism.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="px-8 py-4 bg-white text-neutral-900 font-semibold rounded-lg hover:bg-neutral-100 transition-colors inline-flex items-center justify-center"
            >
              <Mail className="w-5 h-5 mr-2" />
              Contact Us
            </Link>
            <Link
              to="/"
              className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center"
            >
              Read Latest News
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
