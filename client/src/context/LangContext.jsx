import { createContext, useContext, useEffect, useState } from 'react';

const LangContext = createContext(null);

const DICT = {
  en: {
    brand: 'Jan Aushadhi Kendra',
    brandSub: 'Rampur Basti, Jamalpur · 811214',
    navHome: 'Home',
    navMedicines: 'Medicines',
    navRx: 'Upload Rx',
    navOrders: 'My Orders',
    navStore: 'Store & Address',
    navAdmin: 'Admin',
    login: 'Sign In',
    cart: 'Cart',
    heroKicker: 'Pradhan Mantri Bhartiya Janaushadhi Pariyojana · Jamalpur',
    heroTitle: 'Quality generic medicines for every family in Jamalpur',
    heroSubtitle:
      'Same active salt, WHO-GMP certified manufacturing, and NABL lab-tested batches — typically 50% to 90% lower than branded retail prices.',
    searchPlaceholder: 'Search salt, medicine, or brand (e.g. Dolo, Pan 40, Metformin)...',
    searchBtn: 'Search',
    uploadCta: 'Upload Prescription',
    browseCta: 'Browse All Medicines',
    trust1T: 'WHO-GMP Certified',
    trust1S: 'NABL lab tested batches',
    trust2T: '2,000+ Generic Drugs',
    trust2S: 'Plus surgical essentials',
    trust3T: 'Save 50% to 90%',
    trust3S: 'Vs. branded retail MRP',
    trust4T: 'Jamalpur Pickup & Delivery',
    trust4S: 'Rampur Basti, Munger 811214',
    featuredTitle: 'Top Generic Savings',
    featuredDesc: 'Most requested chronic-care and everyday medicines at our Jamalpur Kendra.',
    viewAll: 'View Full Catalog',
  },
  hi: {
    brand: 'जन औषधि केंद्र',
    brandSub: 'रामपुर बस्ती, जमालपुर · 811214',
    navHome: 'होम',
    navMedicines: 'दवाइयां',
    navRx: 'पर्चा अपलोड',
    navOrders: 'मेरे ऑर्डर',
    navStore: 'केंद्र और पता',
    navAdmin: 'एडमिन',
    login: 'लॉग इन',
    cart: 'कार्ट',
    heroKicker: 'प्रधानमंत्री भारतीय जनऔषधि परियोजना · जमालपुर',
    heroTitle: 'जमालपुर के हर परिवार के लिए किफायती जेनेरिक दवाइयां',
    heroSubtitle:
      'वही सक्रिय साल्ट, WHO-GMP प्रमाणित निर्माण और NABL लैब जाँच — ब्रांडेड दवाओं से 50% से 90% तक कम कीमत।',
    searchPlaceholder: 'दवा, साल्ट या ब्रांड नाम खोजें (जैसे Dolo, Pan 40, Metformin)...',
    searchBtn: 'खोजें',
    uploadCta: 'पर्चा अपलोड करें',
    browseCta: 'सभी दवाइयां देखें',
    trust1T: 'WHO-GMP प्रमाणित',
    trust1S: 'NABL लैब परीक्षित बैच',
    trust2T: '2,000+ जेनेरिक दवाइयां',
    trust2S: 'सर्जिकल उत्पाद भी उपलब्ध',
    trust3T: '50% से 90% बचत',
    trust3S: 'ब्रांडेड MRP की तुलना में',
    trust4T: 'जमालपुर पिकअप व डिलीवरी',
    trust4S: 'रामपुर बस्ती, मुंगेर 811214',
    featuredTitle: 'सर्वाधिक बचत वाली दवाइयां',
    featuredDesc: 'हमारे जमालपुर केंद्र पर सबसे ज़्यादा मांगी जाने वाली जेनेरिक दवाइयां।',
    viewAll: 'सभी दवाइयां देखें',
  },
};

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('jak_lang') || 'en');

  useEffect(() => {
    localStorage.setItem('jak_lang', lang);
    document.body.classList.toggle('lang-hi', lang === 'hi');
  }, [lang]);

  const t = (key) => DICT[lang][key] || DICT.en[key] || key;

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
