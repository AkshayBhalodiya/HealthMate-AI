'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/components/providers/language-provider';
import { LANGUAGE_LABELS, LanguageCode } from '@/lib/i18n/translations';

const LANGUAGES: LanguageCode[] = ['en', 'hi', 'gu'];

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5">
      <Globe className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
      <label htmlFor="language-select" className="sr-only">
        Preferred language
      </label>
      <select
        id="language-select"
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className="bg-transparent text-xs font-medium text-[#0F172A] focus:outline-none"
      >
        {LANGUAGES.map((code) => (
          <option key={code} value={code}>
            {LANGUAGE_LABELS[code]}
          </option>
        ))}
      </select>
    </div>
  );
}
