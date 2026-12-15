import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const isAmharic = (i18n.language || '').toLowerCase().startsWith('am');

  const toggleLanguage = () => {
    const newLang = isAmharic ? 'en' : 'am';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors text-sm font-medium border border-neutral-200"
      title="Switch Language / ቋንቋ ቀይር"
    >
      <Globe className="w-4 h-4" />
      <span className="font-display">
        {isAmharic ? 'አማ' : 'EN'}
      </span>
    </button>
  );
};

export default LanguageSwitcher;
