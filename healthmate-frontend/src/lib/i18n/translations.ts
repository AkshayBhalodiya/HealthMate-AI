export type LanguageCode = 'en' | 'hi' | 'gu';

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
  gu: 'ગુજરાતી',
};

export interface UiDictionary {
  appName: string;
  tagline: string;
  nav: {
    dashboard: string;
    reports: string;
    uploadReport: string;
    healthTimeline: string;
    aiAssistant: string;
    medicalHistory: string;
    appointments: string;
    sharedRecords: string;
    notifications: string;
    profile: string;
    settings: string;
  };
  actions: {
    signIn: string;
    register: string;
    signOut: string;
    uploadReport: string;
    askAssistant: string;
    viewReports: string;
    downloadSummary: string;
    retry: string;
  };
  states: {
    loading: string;
    emptyTitle: string;
    emptyDescription: string;
    errorTitle: string;
    errorDescription: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UiDictionary> = {
  en: {
    appName: 'HealthMate AI',
    tagline: 'Personal Health Record & AI Report Analysis',
    nav: {
      dashboard: 'Dashboard',
      reports: 'My Reports',
      uploadReport: 'Upload Report',
      healthTimeline: 'Health Timeline',
      aiAssistant: 'AI Assistant',
      medicalHistory: 'Medical History',
      appointments: 'Appointments',
      sharedRecords: 'Shared Records',
      notifications: 'Notifications',
      profile: 'Health Profile',
      settings: 'Settings',
    },
    actions: {
      signIn: 'Sign In',
      register: 'Create Account',
      signOut: 'Sign Out',
      uploadReport: 'Upload Medical Report',
      askAssistant: 'Ask AI Assistant',
      viewReports: 'View My Reports',
      downloadSummary: 'Download Health Summary',
      retry: 'Try Again',
    },
    states: {
      loading: 'Loading...',
      emptyTitle: 'No records yet',
      emptyDescription: 'Upload your first medical report to get started.',
      errorTitle: 'Something went wrong',
      errorDescription: 'We could not load this section. Please try again.',
    },
  },
  hi: {
    appName: 'HealthMate AI',
    tagline: 'व्यक्तिगत स्वास्थ्य रिकॉर्ड और AI रिपोर्ट विश्लेषण',
    nav: {
      dashboard: 'डैशबोर्ड',
      reports: 'मेरी रिपोर्ट्स',
      uploadReport: 'रिपोर्ट अपलोड करें',
      healthTimeline: 'स्वास्थ्य टाइमलाइन',
      aiAssistant: 'AI सहायक',
      medicalHistory: 'चिकित्सा इतिहास',
      appointments: 'अपॉइंटमेंट्स',
      sharedRecords: 'साझा किए गए रिकॉर्ड',
      notifications: 'सूचनाएं',
      profile: 'स्वास्थ्य प्रोफ़ाइल',
      settings: 'सेटिंग्स',
    },
    actions: {
      signIn: 'लॉग इन करें',
      register: 'खाता बनाएं',
      signOut: 'लॉग आउट',
      uploadReport: 'मेडिकल रिपोर्ट अपलोड करें',
      askAssistant: 'AI सहायक से पूछें',
      viewReports: 'मेरी रिपोर्ट्स देखें',
      downloadSummary: 'स्वास्थ्य सारांश डाउनलोड करें',
      retry: 'पुनः प्रयास करें',
    },
    states: {
      loading: 'लोड हो रहा है...',
      emptyTitle: 'अभी कोई रिकॉर्ड नहीं है',
      emptyDescription: 'शुरू करने के लिए अपनी पहली मेडिकल रिपोर्ट अपलोड करें।',
      errorTitle: 'कुछ गलत हो गया',
      errorDescription: 'यह अनुभाग लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
    },
  },
  gu: {
    appName: 'HealthMate AI',
    tagline: 'વ્યક્તિગત આરોગ્ય રેકોર્ડ અને AI રિપોર્ટ વિશ્લેષણ',
    nav: {
      dashboard: 'ડેશબોર્ડ',
      reports: 'મારા રિપોર્ટ્સ',
      uploadReport: 'રિપોર્ટ અપલોડ કરો',
      healthTimeline: 'આરોગ્ય ટાઇમલાઇન',
      aiAssistant: 'AI સહાયક',
      medicalHistory: 'તબીબી ઇતિહાસ',
      appointments: 'એપોઇન્ટમેન્ટ્સ',
      sharedRecords: 'શેર કરેલા રેકોર્ડ્સ',
      notifications: 'સૂચનાઓ',
      profile: 'આરોગ્ય પ્રોફાઇલ',
      settings: 'સેટિંગ્સ',
    },
    actions: {
      signIn: 'સાઇન ઇન કરો',
      register: 'ખાતું બનાવો',
      signOut: 'સાઇન આઉટ',
      uploadReport: 'મેડિકલ રિપોર્ટ અપલોડ કરો',
      askAssistant: 'AI સહાયકને પૂછો',
      viewReports: 'મારા રિપોર્ટ્સ જુઓ',
      downloadSummary: 'આરોગ્ય સારાંશ ડાઉનલોડ કરો',
      retry: 'ફરી પ્રયાસ કરો',
    },
    states: {
      loading: 'લોડ થઈ રહ્યું છે...',
      emptyTitle: 'હજી કોઈ રેકોર્ડ નથી',
      emptyDescription: 'શરૂ કરવા માટે તમારો પ્રથમ મેડિકલ રિપોર્ટ અપલોડ કરો.',
      errorTitle: 'કંઈક ખોટું થયું',
      errorDescription: 'આ વિભાગ લોડ થઈ શક્યો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    },
  },
};
