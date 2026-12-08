export type SupportedLanguage =
  | 'en'
  | 'hi'
  | 'pa'
  | 'bn'
  | 'ta'
  | 'te'
  | 'gu'
  | 'ml'
  | 'mr'
  | 'kn'
  | 'as';

export const LANGUAGE_METADATA: { code: SupportedLanguage; label: string; nativeLabel: string; ready: boolean }[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', ready: true },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', ready: true },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', ready: false },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', ready: false },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', ready: false },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', ready: false },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી', ready: false },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം', ready: false },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी', ready: false },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', ready: false },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া', ready: false },
];

const DICTIONARY: Record<'en' | 'hi', Record<string, string>> = {
  en: {
    brandSubtitle: 'The Culinary Atlas of India',
    tagline: 'Every Flavour Has a Homeland.',
    navHome: 'Home',
    navExplore: 'Explore India',
    navDishes: 'Dishes',
    navChronicles: 'Food Chronicles',
    navRestaurants: 'Restaurants',
    navTrails: 'Food Trails',
    navCommunity: 'Community',
    navSwaad: 'Swaad AI',
    navLogin: 'Sign In',
    navProfile: 'Profile',
    heroHeadline: 'Every city has a flavour. Every flavour has a story.',
    heroSubtext:
      'Discover forgotten recipes, heritage kitchens, local flavours and stories waiting to be explored.',
    searchPlaceholder: 'Search cities, dishes, states, or heritage kitchens...',
    exploreCta: 'Explore India',
    askSwaadCta: 'Ask Swaad AI',
    sampleNotice: 'Development Sample Data — For Demonstration',
    verifiedHistory: 'Verified Historical Source',
    oralTradition: 'Oral Culinary Tradition',
    popularLegend: 'Popular Folklore / Legend',
  },
  hi: {
    brandSubtitle: 'भारत का पाक मानचित्र',
    tagline: 'हर स्वाद की अपनी एक मातृभूमि है।',
    navHome: 'मुख्य पृष्ठ',
    navExplore: 'भारत भ्रमण',
    navDishes: 'व्यंजन',
    navChronicles: 'पाक गाथाएँ',
    navRestaurants: 'भोजनालय',
    navTrails: 'स्वाद यात्राएँ',
    navCommunity: 'समुदाय',
    navSwaad: 'स्वाद AI',
    navLogin: 'लॉगिन',
    navProfile: 'प्रोफ़ाइल',
    heroHeadline: 'हर शहर का एक स्वाद है। हर स्वाद की एक कहानी है।',
    heroSubtext:
      'भूले हुए व्यंजनों, विरासत रसोइयों, स्थानीय स्वादों और अनकही पाक कथाओं की खोज करें।',
    searchPlaceholder: 'शहर, व्यंजन, राज्य या विरासत रसोई खोजें...',
    exploreCta: 'भारत की खोज करें',
    askSwaadCta: 'स्वाद AI से पूछें',
    sampleNotice: 'विकास नमूना डेटा — प्रदर्शन हेतु',
    verifiedHistory: 'प्रमाणित ऐतिहासिक स्रोत',
    oralTradition: 'मौखिक पाक परंपरा',
    popularLegend: 'लोक कथा / किंवदंती',
  },
};

export function translateUi(lang: SupportedLanguage, key: string): string {
  const active = lang === 'hi' ? 'hi' : 'en';
  return DICTIONARY[active][key] || DICTIONARY.en[key] || key;
}
