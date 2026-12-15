import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import settingsApi from '../../api/settingsApi';
import { Facebook, Twitter, Send, Mail, Phone, MapPin, Youtube, Linkedin, ArrowRight } from 'lucide-react';

import { useTranslation } from 'react-i18next';
import BrandLogo from './BrandLogo';
import { getLocalizedCategoryName } from '../../utils/categoryI18n';

const Footer = () => {
  const { t, i18n } = useTranslation();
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
    { name: 'Social Affairs', slug: 'social-affairs', path: '/category/social-affairs' },
    { name: 'International', slug: 'international', path: '/category/international' },
    { name: 'Sport', slug: 'sport', path: '/category/sport' },
    { name: 'Opinion', slug: 'opinion', path: '/opinions' },
  ];

  const aboutLinks = [
    { name: 'About Us', key: 'about', path: '/about' },
    { name: 'Contact', key: 'contact', path: '/contact' },
    { name: 'Careers', key: 'careers', path: '/careers' },
    { name: 'Advertise', key: 'advertise', path: '/advertise' },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', key: 'privacy', path: '/privacy' },
    { name: 'Terms of Service', key: 'terms', path: '/terms' },
    { name: 'Cookie Policy', key: 'cookies', path: '/cookies' },
    { name: 'Accessibility', key: 'accessibility', path: '/accessibility' },
  ];

  return (
    <footer className="bg-neutral-900 text-white">
      {/* Newsletter Section */}
      <div className="bg-blue-900">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6">
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold mb-1.5 sm:mb-2">{t('footer.newsletter.title')}</h3>
              <p className="text-blue-200 text-sm sm:text-base">{t('footer.newsletter.subtitle')}</p>
            </div>
            <form className="flex flex-col sm:flex-row w-full md:w-auto gap-2.5">
              <input
                type="email"
                placeholder={t('footer.newsletter.placeholder', 'Enter your email')}
                className="flex-1 min-h-[44px] md:w-80 px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              />
              <button
                type="submit"
                className="min-h-[44px] px-6 py-3 bg-white text-blue-900 font-semibold rounded-lg hover:bg-blue-50 active:scale-[0.98] transition-all inline-flex items-center justify-center whitespace-nowrap"
              >
                {t('footer.newsletter.button')}
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          
          {/* Brand Column */}
          <div className="sm:col-span-2 md:col-span-4 lg:col-span-1 mb-2 lg:mb-0">
            <Link to="/" className="inline-block mb-4" aria-label="BEFA Press Home">
              <BrandLogo variant="horizontal" theme="dark" size="md" />
            </Link>
            <p className="text-neutral-400 text-sm leading-relaxed mb-4">
              {t('footer.description')}
            </p>
            
            {/* Social Links */}
            <div className="flex flex-wrap gap-2.5">
              <a
                href="https://facebook.com/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-400 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://youtube.com/@befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a
                href="https://t.me/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-500 transition-colors"
                aria-label="Telegram"
              >
                <Send className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com/company/befapress"
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 bg-neutral-800 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Sections */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.sections')}</h4>
            <ul className="space-y-1">
              {mainSections.map((section) => (
                <li key={section.slug}>
                  <Link
                    to={section.path}
                    className="inline-flex items-center min-h-[36px] text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {getLocalizedCategoryName(section, section.slug, t, i18n.language)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.company')}</h4>
            <ul className="space-y-1">
              {aboutLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="inline-flex items-center min-h-[36px] text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {t(`footer.company_links.${link.key}`, link.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-neutral-400 mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-1">
              {legalLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="inline-flex items-center min-h-[36px] text-neutral-300 hover:text-white transition-colors text-sm"
                  >
                    {t(`footer.legal_links.${link.key}`, link.name)}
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
