// src/context/ThemeContext.tsx
import { createContext, useContext, ReactNode } from 'react';

interface ThemeContextProps {
  // placeholder for future theme toggling (dark/light)
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextProps>({ isDark: true });

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  return <ThemeContext.Provider value={{ isDark: true }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
