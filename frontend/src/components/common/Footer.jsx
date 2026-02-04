import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import settingsApi from '../../api/settingsApi';
import { Facebook, Twitter, Send, Mail, Phone, MapPin, Youtube, Linkedin, ArrowRight } from 'lucide-react';

import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [contactInfo, setContactInfo] = useState({
    email: 'contact@befapress.com',
    phone: '+251 911 123 456',
    address: 'Addis Ababa, Ethiopia'
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await settingsApi.getPublicSettings();
        if (data) {
          setContactInfo({
            email: data.contactEmail || 'contact@befapress.com',
            phone: data.contactPhone || '+251 911 123 456',
            address: data.contactAddress || 'Addis Ababa, Ethiopia'
          });
        }
      } catch (err) {
        console.error('Failed to fetch footer settings', err);
      }
    };
    fetchSettings();
  }, []);

  const mainSections = [
    { name: 'Politics', slug: 'politics', path: '/category/politics' },
    { name: 'Economy', slug: 'economy', path: '/category/economy' },
    { name: 'Sports', slug: 'sports', path: '/category/sports' },
    { name: 'International', slug: 'international', path: '/category/international' },
    { name: 'Education', slug: 'education', path: '/category/education' },
    { name: 'Opinion', slug: 'opinion', path: '/opinions' },
  ];

  const aboutLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Careers', path: '/careers' },
    { name: 'Advertise', path: '/advertise' },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'Cookie Policy', path: '/cookies' },
    { name: 'Accessibility', path: '/accessibility' },
  ];

  return (
    <footer className="bg-neutral-900 text-white">
      {/* Newsletter Section */}
      <div className="bg-blue-900">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-serif text-2xl font-bold mb-2">{t('footer.newsletter.title')}</h3>
              <p className="text-blue-200">{t('footer.newsletter.subtitle')}</p>
            </div>
            <form className="flex w-full md:w-auto gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 md:w-80 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg hover:bg-blue-50 transition-colors flex items-center"
              >
                {t('footer.newsletter.button')}
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-6 lg:mb-0">
            <Link to="/" className="inline-block mb-4">
              <div className="flex flex-col">
                <span className="font-serif text-2xl font-bold tracking-tight text-white leading-none">
                  BEFA
                </span>
                <div className="flex items-center">
                  <span className="font-serif text-base font-medium tracking-widest text-neutral-300 uppercase">
                    Press
                  </span>
                  <div className="ml-2 h-0.5 w-5 bg-yellow-500"></div>
                </div>
              </div>
            </Link>
            <p className="text-neutral-400 text-sm leading-relaxed mb-4">
              {t('footer.description')}
            </p>
            
            {/* Social Links */}
            <div className="flex space-x-3">
              <a
                href="https://facebook.com/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-400 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://youtube.com/@befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a
                href="https://t.me/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors"
                aria-label="Telegram"
              >
                <Send className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com/company/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Sections */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.sections')}</h4>
            <ul className="space-y-2">
              {mainSections.map((section) => (
                <li key={section.slug}>
                  <Link
                    to={section.path}
                    className="text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {t(`categories.${section.slug?.toLowerCase()}`, section.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.company')}</h4>
            <ul className="space-y-2">
              {aboutLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {t(`footer.company_links.${link.name.toLowerCase().replace(' ', '_').replace(' ', '_') === 'about_us' ? 'about' : link.name.toLowerCase()}`, link.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {t(`footer.legal_links.${link.name.toLowerCase().replace(' ', '_').replace(' ', '_') === 'privacy_policy' ? 'privacy' : link.name.toLowerCase().replace(' ', '_').replace(' ', '_') === 'terms_of_service' ? 'terms' : 'cookies'}`, link.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.contact')}</h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <Mail className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5" />
                <a href={`mailto:${contactInfo.email}`} className="text-neutral-300 hover:text-white text-sm">
                  {contactInfo.email}
                </a>
              </li>
              <li className="flex items-start space-x-3">
                <Phone className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5" />
                <a href={`tel:${contactInfo.phone.replace(/\s+/g, '')}`} className="text-neutral-300 hover:text-white text-sm">
                  {contactInfo.phone}
                </a>
              </li>
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5" />
                <span className="text-neutral-400 text-sm">
                  {contactInfo.address}
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-neutral-500 text-sm text-center md:text-left">
              © {currentYear} BEFA Press. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-sm text-neutral-500">
              <Link to="/privacy" className="hover:text-white transition-colors">{t('footer.nav.privacy')}</Link>
              <Link to="/terms" className="hover:text-white transition-colors">{t('footer.nav.terms')}</Link>
              <Link to="/cookies" className="hover:text-white transition-colors">{t('footer.nav.cookies')}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
