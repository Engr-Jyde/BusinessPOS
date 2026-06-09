import { supabase } from './supabase'

// Supabase-powered API layer
// This replaces the Express backend for production deployment

export const api = {
  // AUTH
  async login(passcode) {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, role, avatar_color')
      .eq('passcode', passcode)
      .eq('is_active', 1)
      .single()
    if (error || !data) throw new Error('Invalid passcode')
    // Update last login
    await supabase.from('users').update({ last_login: new Date().toISOString() }).eq('id', data.id)
    await supabase.from('activity_logs').insert({ user_name: data.name, user_role: data.role, action: 'login', details: `${data.name} logged in` })
    return { user: data }
  },

  async logout(userName, userRole) {
    if (userName) {
      await supabase.from('activity_logs').insert({ user_name: userName, user_role: userRole || 'staff', action: 'logout', details: `${userName} logged out` })
    }
    return { message: 'Logged out' }
  },

  // SETTINGS
  async getSettings() {
    const { data, error } = await supabase.from('settings').select('key, value').eq('shop_id', 'default')
    if (error) throw new Error(error.message)
    const settings = {}
    for (const row of data) settings[row.key] = row.value
    return settings
  },

  async updateSettings(settings) {
    for (const [key, value] of Object.entries(settings)) {
      const { error } = await supabase
        .from('settings')
        .upsert({ shop_id: 'default', key, value: String(value), updated_at: new Date().toISOString() }, { onConflict: 'shop_id,key' })
      if (error) throw new Error(error.message)
    }
    return { message: 'Settings updated' }
  },

  // MENU
  async getMenu() {
    const { data, error } = await supabase.from('menu_items').select('*').eq('shop_id', 'default').order('sort_order').order('category').order('name')
    if (error) throw new Error(error.message)
    return data
  },

  async createMenuItem(item) {
    const { data, error } = await supabase.from('menu_items').insert({ shop_id: 'default', ...item }).select().single()
    if (error) throw new Error(error.message)
    return data
  },

  async updateMenuItem(id, item) {
    const { data, error } = await supabase.from('menu_items').update(item).eq('id', id).eq('shop_id', 'default').select().single()
    if (error) throw new Error(error.message)
    return data
  },

  async deleteMenuItem(id) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id).eq('shop_id', 'default')
    if (error) throw new Error(error.message)
    return { message: 'Deleted' }
  },

  // INVENTORY
  async getInventory() {
    const { data, error } = await supabase.from('inventory_items').select('*').eq('shop_id', 'default').order('name')
    if (error) throw new Error(error.message)
    return data
  },

  async createInventoryItem(item) {
    const { data, error } = await supabase.from('inventory_items').insert({ shop_id: 'default', ...item }).select().single()
    if (error) throw new Error(error.message)
    return data
  },

  async updateInventoryItem(id, item) {
    const { data, error } = await supabase.from('inventory_items').update({ ...item, updated_at: new Date().toISOString() }).eq('id', id).eq('shop_id', 'default').select().single()
    if (error) throw new Error(error.message)
    return data
  },

  async deleteInventoryItem(id) {
    const { error } = await supabase.from('inventory_items').delete().eq('id', id).eq('shop_id', 'default')
    if (error) throw new Error(error.message)
    return { message: 'Deleted' }
  },

  async updateStock(id, { action, quantity, note, updated_by }) {
    const { data: item } = await supabase.from('inventory_items').select('*').eq('id', id).single()
    if (!item) throw new Error('Item not found')

    let newTotal
    if (action === 'add') newTotal = item.stock_qty + quantity
    else if (action === 'reduce') newTotal = Math.max(0, item.stock_qty - quantity)
    else if (action === 'set') newTotal = quantity
    else throw new Error('Invalid action')

    await supabase.from('inventory_items').update({ stock_qty: newTotal, updated_at: new Date().toISOString() }).eq('id', id)
    await supabase.from('inventory_logs').insert({ shop_id: 'default', inventory_item_id: id, item_name: item.name, change_qty: quantity, new_total: newTotal, action, note: note || '', updated_by: updated_by || '' })

    const { data } = await supabase.from('inventory_items').select('*').eq('id', id).single()
    return data
  },

  async getInventoryLogs() {
    const { data, error } = await supabase.from('inventory_logs').select('*').eq('shop_id', 'default').order('created_at', { ascending: false }).limit(100)
    if (error) throw new Error(error.message)
    return data
  },

  // ORDERS
  async getOrders(params = {}) {
    let query = supabase.from('orders').select('*').eq('shop_id', 'default')
    if (params.status) query = query.eq('status', params.status)
    if (params.date) query = query.gte('created_at', `${params.date}T00:00:00`).lte('created_at', `${params.date}T23:59:59`)
    query = query.order('created_at', { ascending: false })
    if (params.limit) query = query.limit(parseInt(params.limit))
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data
  },

  async createOrder(orderData) {
    const { items, ...order } = orderData

    // Get next order number for today
    const today = new Date().toISOString().slice(0, 10)
    const { data: lastOrders } = await supabase
      .from('orders')
      .select('order_number')
      .eq('shop_id', 'default')
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`)
      .order('order_number', { ascending: false })
      .limit(1)

    const orderNumber = (lastOrders?.[0]?.order_number || 0) + 1

    const { data: newOrder, error } = await supabase
      .from('orders')
      .insert({ shop_id: 'default', order_number: orderNumber, ...order })
      .select()
      .single()
    if (error) throw new Error(error.message)

    // Insert order items
    if (items && items.length > 0) {
      const orderItems = items.map(item => ({
        order_id: newOrder.id,
        menu_item_id: item.menu_item_id || null,
        menu_item_name: item.menu_item_name,
        menu_item_price: item.menu_item_price,
        quantity: item.quantity,
        notes: item.notes || null,
        subtotal: item.menu_item_price * item.quantity
      }))
      await supabase.from('order_items').insert(orderItems)
    }

    // Log activity
    if (order.served_by) {
      await supabase.from('activity_logs').insert({ user_name: order.served_by, user_role: 'staff', action: 'create_order', details: `Order #${orderNumber} created - ₱${order.total}` })
    }

    const { data: orderItemsData } = await supabase.from('order_items').select('*').eq('order_id', newOrder.id)
    return { ...newOrder, items: orderItemsData }
  },

  async getOrder(id) {
    const { data: order, error } = await supabase.from('orders').select('*').eq('id', id).eq('shop_id', 'default').single()
    if (error) throw new Error(error.message)
    const { data: items } = await supabase.from('order_items').select('*').eq('order_id', id)
    return { ...order, items }
  },

  async voidOrder(id, reason, voidedBy) {
    await supabase.from('orders').update({ status: 'voided', void_reason: reason || 'No reason provided' }).eq('id', id).eq('shop_id', 'default')
    if (voidedBy) {
      await supabase.from('activity_logs').insert({ user_name: voidedBy, user_role: 'admin', action: 'void_order', details: `Order #${id} voided: ${reason}` })
    }
    const { data } = await supabase.from('orders').select('*').eq('id', id).single()
    return data
  },

  // STAFF
  async getStaff() {
    const { data, error } = await supabase.from('users').select('id, name, role, avatar_color, is_active, last_login, created_at').eq('shop_id', 'default').order('name')
    if (error) throw new Error(error.message)
    return data
  },

  async createStaff(member) {
    // Check duplicate passcode
    const { data: existing } = await supabase.from('users').select('id').eq('passcode', member.passcode).eq('shop_id', 'default')
    if (existing && existing.length > 0) throw new Error('Passcode already in use')

    const { data, error } = await supabase.from('users').insert({ shop_id: 'default', ...member }).select('id, name, role, avatar_color, is_active, created_at').single()
    if (error) throw new Error(error.message)
    return data
  },

  async updateStaff(id, member) {
    if (member.passcode) {
      const { data: existing } = await supabase.from('users').select('id').eq('passcode', member.passcode).eq('shop_id', 'default').neq('id', id)
      if (existing && existing.length > 0) throw new Error('Passcode already in use')
    }
    const updateData = { ...member }
    if (!updateData.passcode) delete updateData.passcode

    const { data, error } = await supabase.from('users').update(updateData).eq('id', id).eq('shop_id', 'default').select('id, name, role, avatar_color, is_active, last_login, created_at').single()
    if (error) throw new Error(error.message)
    return data
  },

  async deleteStaff(id) {
    const { error } = await supabase.from('users').delete().eq('id', id).eq('shop_id', 'default')
    if (error) throw new Error(error.message)
    return { message: 'Deleted' }
  },

  async getActivity(limit = 50) {
    const { data, error } = await supabase.from('activity_logs').select('*').eq('shop_id', 'default').order('created_at', { ascending: false }).limit(limit)
    if (error) throw new Error(error.message)
    return data
  },

  // DASHBOARD
  async getDashboardSummary() {
    const today = new Date().toISOString().slice(0, 10)

    const { data: todayOrders } = await supabase
      .from('orders')
      .select('total')
      .eq('shop_id', 'default')
      .eq('status', 'completed')
      .gte('created_at', `${today}T00:00:00`)
      .lte('created_at', `${today}T23:59:59`)

    const { data: allOrders } = await supabase
      .from('orders')
      .select('total')
      .eq('shop_id', 'default')
      .eq('status', 'completed')

    const { data: lowStockItems } = await supabase
      .from('inventory_items')
      .select('id, stock_qty, min_threshold')
      .eq('shop_id', 'default')

    const todaySales = todayOrders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0
    const totalRevenue = allOrders?.reduce((sum, o) => sum + (o.total || 0), 0) || 0
    const lowStock = lowStockItems?.filter(i => i.stock_qty <= i.min_threshold).length || 0

    return {
      today_sales: todaySales,
      today_orders: todayOrders?.length || 0,
      total_orders: allOrders?.length || 0,
      total_revenue: totalRevenue,
      low_stock_count: lowStock
    }
  },

  async getTopItems() {
    const { data, error } = await supabase
      .from('order_items')
      .select('menu_item_name, quantity, subtotal, orders!inner(shop_id, status)')
      .eq('orders.shop_id', 'default')
      .eq('orders.status', 'completed')

    if (error) throw new Error(error.message)

    // Aggregate client-side
    const map = {}
    for (const item of (data || [])) {
      if (!map[item.menu_item_name]) map[item.menu_item_name] = { menu_item_name: item.menu_item_name, total_qty: 0, total_revenue: 0 }
      map[item.menu_item_name].total_qty += item.quantity
      map[item.menu_item_name].total_revenue += item.subtotal
    }
    return Object.values(map).sort((a, b) => b.total_qty - a.total_qty).slice(0, 10)
  },
}
