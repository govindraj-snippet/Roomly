'use client'

/**
 * ThemeProvider component using next-themes for dark mode support.
 * Provides smooth theme transitions and system preference detection.
 */

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { type ThemeProviderProps } from 'next-themes'

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange={false}
      {...props}
    >
      {children}
    </NextThemesProvider>
  )
}

/**
 * Custom hook to use theme
 */
export { useTheme } from 'next-themes'
