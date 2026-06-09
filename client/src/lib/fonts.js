export const availableFonts = [
  'Inter',
  'Poppins',
  'Roboto',
  'Open Sans',
  'Nunito',
  'Lato',
  'Montserrat',
  'Raleway',
]

export function loadFont(fontFamily) {
  if (!fontFamily || fontFamily === 'Inter') return // Inter is loaded by default

  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(' ', '+')}:wght@300;400;500;600;700&display=swap`
  document.head.appendChild(link)
}
