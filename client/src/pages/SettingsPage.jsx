import { useState } from 'react'
import { useSettings } from '../hooks/useSettings'
import { useToast } from '../components/shared/Toast'
import { Store, Receipt, ShoppingCart, Palette, Grid3X3 } from 'lucide-react'

const tabs = [
  { id: 'business', label: 'Business', icon: Store },
  { id: 'receipt', label: 'Receipt', icon: Receipt },
  { id: 'pos', label: 'POS', icon: ShoppingCart },
  { id: 'categories', label: 'Categories', icon: Grid3X3 },
  { id: 'appearance', label: 'Appearance', icon: Palette },
]

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('business')
  const { settings, updateSettings, getSetting, getCategories } = useSettings()
  const { toast } = useToast()

  const handleSave = async (data) => {
    try {
      await updateSettings(data)
      toast({ title: 'Settings saved successfully', type: 'success' })
    } catch (err) {
      toast({ title: 'Failed to save settings', type: 'error' })
    }
  }

  return (
    <div className="p-4 pb-20 space-y-4">
      <h2 className="text-lg font-semibold">Settings</h2>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
              activeTab === id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />{label}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-lg p-4">
        {activeTab === 'business' && <BusinessTab settings={settings} updateSettings={handleSave} />}
        {activeTab === 'receipt' && <ReceiptTab settings={settings} updateSettings={handleSave} />}
        {activeTab === 'pos' && <POSTab settings={settings} updateSettings={handleSave} />}
        {activeTab === 'categories' && <CategoriesTab settings={settings} updateSettings={handleSave} getCategories={getCategories} />}
        {activeTab === 'appearance' && <AppearanceTab settings={settings} updateSettings={handleSave} />}
      </div>
    </div>
  )
}

function SettingInput({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" />
    </div>
  )
}

function BusinessTab({ settings, updateSettings }) {
  const [form, setForm] = useState({
    business_name: settings.business_name || '',
    tagline: settings.tagline || '',
    address: settings.address || '',
    contact_number: settings.contact_number || '',
    business_initial: settings.business_initial || '',
  })
  const save = () => updateSettings(form)
  return (
    <div className="space-y-3">
      <SettingInput label="Business Name" value={form.business_name} onChange={v => setForm({ ...form, business_name: v })} />
      <SettingInput label="Tagline" value={form.tagline} onChange={v => setForm({ ...form, tagline: v })} />
      <SettingInput label="Address" value={form.address} onChange={v => setForm({ ...form, address: v })} />
      <SettingInput label="Contact Number" value={form.contact_number} onChange={v => setForm({ ...form, contact_number: v })} />
      <SettingInput label="Initial (for logo)" value={form.business_initial} onChange={v => setForm({ ...form, business_initial: v })} />
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-3">Save</button>
    </div>
  )
}

function ReceiptTab({ settings, updateSettings }) {
  const [form, setForm] = useState({
    tin: settings.tin || '',
    vat_registered: settings.vat_registered || 'false',
    receipt_footer: settings.receipt_footer || '',
  })
  const save = () => updateSettings(form)
  return (
    <div className="space-y-3">
      <SettingInput label="TIN" value={form.tin} onChange={v => setForm({ ...form, tin: v })} />
      <div>
        <label className="text-sm font-medium">VAT Registered</label>
        <select value={form.vat_registered} onChange={e => setForm({ ...form, vat_registered: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background">
          <option value="true">Yes</option>
          <option value="false">No</option>
        </select>
      </div>
      <div>
        <label className="text-sm font-medium">Receipt Footer</label>
        <textarea value={form.receipt_footer} onChange={e => setForm({ ...form, receipt_footer: e.target.value })} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" rows={2} />
      </div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-3">Save</button>
    </div>
  )
}

function POSTab({ settings, updateSettings }) {
  const [form, setForm] = useState({
    order_types: settings.order_types || 'dine-in,takeout,delivery',
    enable_table_numbers: settings.enable_table_numbers || 'true',
    enable_delivery_fields: settings.enable_delivery_fields || 'true',
    enable_discount: settings.enable_discount || 'true',
    enable_order_hold: settings.enable_order_hold || 'true',
    receipt_clear_timer: settings.receipt_clear_timer || '60',
  })
  const save = () => updateSettings(form)
  const Toggle = ({ label, field }) => (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <button onClick={() => setForm({ ...form, [field]: form[field] === 'true' ? 'false' : 'true' })} className={`w-10 h-5 rounded-full transition-colors ${form[field] === 'true' ? 'bg-primary' : 'bg-muted'}`}>
        <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] === 'true' ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  )
  return (
    <div className="space-y-3">
      <SettingInput label="Order Types (comma-separated)" value={form.order_types} onChange={v => setForm({ ...form, order_types: v })} />
      <Toggle label="Table Numbers" field="enable_table_numbers" />
      <Toggle label="Delivery Fields" field="enable_delivery_fields" />
      <Toggle label="Discounts" field="enable_discount" />
      <Toggle label="Order Hold" field="enable_order_hold" />
      <SettingInput label="Receipt Clear Timer (seconds)" value={form.receipt_clear_timer} onChange={v => setForm({ ...form, receipt_clear_timer: v })} type="number" />
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-3">Save</button>
    </div>
  )
}

function CategoriesTab({ settings, updateSettings, getCategories }) {
  const [categories, setCategories] = useState(getCategories().join(', '))
  const save = () => updateSettings({ categories: categories.split(',').map(c => c.trim()).filter(Boolean).join(',') })
  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm font-medium">Menu Categories (comma-separated)</label>
        <textarea value={categories} onChange={e => setCategories(e.target.value)} className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg bg-background" rows={3} />
      </div>
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">Save</button>
    </div>
  )
}

function AppearanceTab({ settings, updateSettings }) {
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
      <input type="color" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} className="w-8 h-8 rounded border border-border cursor-pointer" />
    </div>
  )

  return (
    <div className="space-y-3">
      <ColorInput label="Primary Color" field="theme_primary" />
      <ColorInput label="Accent Color" field="theme_accent" />
      <ColorInput label="Background" field="theme_background" />
      <ColorInput label="Surface" field="theme_surface" />
      <ColorInput label="Border" field="theme_border" />
      <ColorInput label="Text Primary" field="theme_text_primary" />
      <ColorInput label="Text Secondary" field="theme_text_secondary" />
      <div>
        <label className="text-sm font-medium">Font Family</label>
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
      <button onClick={save} className="w-full py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium mt-3">Save & Apply</button>
    </div>
  )
}
