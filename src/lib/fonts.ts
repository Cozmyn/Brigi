import localFont from 'next/font/local'

// Keep the existing CSS variable contract, including the PDF planner, but use
// a single welcoming sans-serif family everywhere on the public website.
export const serif = localFont({
  src: [
    { path: '../assets/fonts/DMSans.ttf', weight: '400 500', style: 'normal' },
    { path: '../assets/fonts/DMSans-Italic.ttf', weight: '400 500', style: 'italic' },
  ],
  variable: '--font-serif',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
})
export const sans = localFont({
  src: [
    { path: '../assets/fonts/DMSans.ttf', weight: '200 800', style: 'normal' },
    { path: '../assets/fonts/DMSans-Italic.ttf', weight: '200 800', style: 'italic' },
  ],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
})
