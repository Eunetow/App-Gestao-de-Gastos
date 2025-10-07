import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

const lightTheme = {
  background: '#f2f4f7',
  card: '#ffffff',
  text: '#333333',
  primary: '#2E86DE',
  accent: '#27ae60',
  border: '#dbe1ea',
  hint: '#999999',
};

const darkTheme = {
  background: '#121212',
  card: '#1e1e1e',
  text: '#f2f2f2',
  primary: '#4da3ff',
  accent: '#6fcf97',
  border: '#2a2a2a',
  hint: '#aaaaaa',
};

type ThemeContextType = {
  theme: typeof lightTheme;
  modoEscuro: boolean;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scheme = useColorScheme();
  const [modoEscuro, setModoEscuro] = useState(scheme === 'dark');
  const theme = modoEscuro ? darkTheme : lightTheme;

  function toggleTheme() {
    setModoEscuro(prev => !prev);
  }

  return (
    <ThemeContext.Provider value={{ theme, modoEscuro, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  }
  return ctx;
}