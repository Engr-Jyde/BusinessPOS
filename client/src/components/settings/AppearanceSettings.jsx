import { useState } from 'react'

export default function AppearanceSettings({ settings, updateSettings }) {
  const [form, setForm] = useState({
    theme_primary: settings.theme_primary || '#2C1A0E',
    theme_accent: settings.theme_accent || '#D4A017',
    theme_background: settings.theme_background || '#FAFAF8',
    theme_surface: settings.theme_surface || '#FFFFFF',
    theme_border: settings.theme_border || '#E8E0D5',
    theme_text_primary: settings.theme_text_primary || '#1A1109',
    theme_text_secondary: settings.theme_text_secondary || '#8C7B6B',
    theme_font_family: settings.theme_font_family || 'Inter',
    theme_border_radius: settings.theme_border_radius || 'rounded',
  })

  const save = () => updateSettings(form)

  const ColorInput = ({ label, field }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <input type="color" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} className="w-8 h-8 rounded border cursor-pointer" />
    </div>
  )

  return (
    <div className="space-y-3">
      <ColorInput label="Primary" field="theme_primary" />
      <ColorInput label="Accent" field="theme_accent" />
      <ColorInput label="Background" field="theme_background" />
      <ColorInput label="Surface" field="theme_surface" />
      <ColorInput label="Border" field="theme_border" />
      <ColorInput label="Text Primary" field="theme_text_primary" />
      <ColorInput label="Text Secondary" field="theme_text_secondary" />
      <div>
        <label className="text-sm font-medium">Font</label>
        <select value={form.theme_font_family} onChange={e => setForm({ ...form, theme_font_family: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          {['Inter', 'Poppins', 'Roboto', 'Open Sans', 'Nunito', 'Lato', 'Montserrat'].map(f => <option key={f} value={f}>{f}</option>)}
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Border Radius</label>
        <select value={form.theme_border_radius} onChange={e => setForm({ ...form, theme_border_radius: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          <option value="sharp">Sharp</option>
          <option value="rounded">Rounded</option>
          <option value="pill">Pill</option>
        </select>
      </div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-2">Save & Apply</button>
    </div>
  )
}
