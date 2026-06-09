// Convert hex to HSL for CSS variables
export function hexToHSL(hex) {
  hex = hex.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16) / 255
  const g = parseInt(hex.substring(2, 4), 16) / 255
  const b = parseInt(hex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h, s, l = (max + min) / 2

  if (max === min) {
    h = s = 0
  } else {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

export function applyTheme(settings) {
  const root = document.documentElement

  if (settings.theme_primary) {
    root.style.setProperty('--primary', hexToHSL(settings.theme_primary))
  }
  if (settings.theme_accent) {
    root.style.setProperty('--ring', hexToHSL(settings.theme_accent))
    root.style.setProperty('--accent', hexToHSL(settings.theme_accent))
  }
  if (settings.theme_background) {
    root.style.setProperty('--background', hexToHSL(settings.theme_background))
  }
  if (settings.theme_surface) {
    root.style.setProperty('--card', hexToHSL(settings.theme_surface))
    root.style.setProperty('--popover', hexToHSL(settings.theme_surface))
  }
  if (settings.theme_border) {
    root.style.setProperty('--border', hexToHSL(settings.theme_border))
    root.style.setProperty('--input', hexToHSL(settings.theme_border))
  }
  if (settings.theme_text_primary) {
    root.style.setProperty('--foreground', hexToHSL(settings.theme_text_primary))
    root.style.setProperty('--card-foreground', hexToHSL(settings.theme_text_primary))
  }
  if (settings.theme_text_secondary) {
    root.style.setProperty('--muted-foreground', hexToHSL(settings.theme_text_secondary))
  }
  if (settings.theme_font_family) {
    document.body.style.fontFamily = `'${settings.theme_font_family}', sans-serif`
  }
  if (settings.theme_border_radius) {
    const radiusMap = { sharp: '0', rounded: '0.5rem', pill: '1rem' }
    root.style.setProperty('--radius', radiusMap[settings.theme_border_radius] || '0.5rem')
  }
  if (settings.theme_dark_mode === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}
