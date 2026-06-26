import { useEffect } from 'react';
import { useSettings } from '../context/SettingsContext';

export function usePageTitle(title) {
  const { settings } = useSettings();

  useEffect(() => {
    const base = settings.companyName || 'Tempo Travel';
    document.title = title ? `${title} — ${base}` : base;
    return () => {
      document.title = base;
    };
  }, [title, settings.companyName]);
}
