/**
 * Theme hook - extends next-themes useTheme with additional utilities.
 */

import { useTheme as useNextTheme } from 'next-themes'
import { useEffect } from 'react'

export function useTheme() {
  const { theme, setTheme, systemTheme, ...rest } = useNextTheme()

  // Get the actual current theme (resolved for system)
  const currentTheme = theme === 'system' ? systemTheme : theme

  /**
   * Toggle between light and dark
   */
  const toggleTheme = () => {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark')
  }

  /**
   * Set theme and persist to localStorage
   */
  const setThemeWithPersistence = (newTheme: string) => {
    setTheme(newTheme)
    try {
      localStorage.setItem('roomly-theme', newTheme)
    } catch (e) {
      console.warn('Failed to persist theme preference:', e)
    }
  }

  return {
    theme: currentTheme,
    setTheme: setThemeWithPersistence,
    systemTheme,
    toggleTheme,
    isDark: currentTheme === 'dark',
    isLight: currentTheme === 'light',
    ...rest
  }
}
