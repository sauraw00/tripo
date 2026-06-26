import { createContext, useContext, useEffect, useState } from 'react';
import { settingsApi } from '../api/client';

const SettingsContext = createContext(null);

const defaultSettings = {
  companyName: 'Tempo Travel',
  tagline: '',
  logo: '',
  phones: [],
  whatsapp: '',
  email: '',
  socialLinks: [],
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsApi
      .getPublic()
      .then((res) => setSettings({ ...defaultSettings, ...res.data }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
