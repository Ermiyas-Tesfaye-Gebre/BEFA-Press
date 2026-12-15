import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const isAmharic = (i18n.language || '').toLowerCase().startsWith('am');

  useEffect(() => {
    document.documentElement.lang = isAmharic ? 'am' : 'en';
  }, [isAmharic]);

  const toggleLanguage = () => {
    const newLang = isAmharic ? 'en' : 'am';
    i18n.changeLanguage(newLang);
  };

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 sm:px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-700 transition-all text-sm font-medium border border-neutral-200"
      title="Switch Language / ቋንቋ ቀይር"
      aria-label="Switch Language / ቋንቋ ቀይር"
    >
      <Globe className="w-4 h-4" />
      <span className="font-display">
        {isAmharic ? 'አማ' : 'EN'}
      </span>
    </button>
  );
};

export default LanguageSwitcher;
