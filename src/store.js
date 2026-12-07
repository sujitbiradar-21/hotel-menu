import { createClient } from '@supabase/supabase-js'
import { SEED } from './seed'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const sb = url && key ? createClient(url, key) : null
export const demo = !sb
export const GST_RATE = 0.05 // 2.5% CGST + 2.5% SGST; change if your property bills differently
export const STATUSES = ['Pending', 'Preparing', 'Served']

const bus = new EventTarget()
const L = (k, fb) => { try { return JSON.parse(localStorage.getItem(k)) ?? fb } catch { return fb } }
const W = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); bus.dispatchEvent(new Event('change')) }
const uid = () => Math.random().toString(36).slice(2, 10)
const pick = ({ name, description, price, category, emoji, image, tags, available }) => ({ name, description, price: Number(price), category, emoji, image, tags, available })

export function subscribe(fn) {
  if (sb) {
    const ch = sb.channel('live-' + uid()).on('postgres_changes', { event: '*', schema: 'public' }, fn).subscribe()
    return () => sb.removeChannel(ch)
  }
  bus.addEventListener('change', fn); window.addEventListener('storage', fn) // storage = other tabs
  return () => { bus.removeEventListener('change', fn); window.removeEventListener('storage', fn) }
}

export const api = sb ? {
  items: async () => (await sb.from('menu_items').select('*').order('created_at')).data || [],
  orders: async () => (await sb.from('orders').select('*').order('created_at', { ascending: false })).data || [],
  saveItem: async (i) => (i.id ? sb.from('menu_items').update(pick(i)).eq('id', i.id) : sb.from('menu_items').insert(pick(i))),
  deleteItem: (id) => sb.from('menu_items').delete().eq('id', id),
  loadSample: () => sb.from('menu_items').insert(SEED.map(pick)),
  placeOrder: async (o) => { const { error } = await sb.from('orders').insert(o); if (error) throw error; return uid().slice(0, 4).toUpperCase() },
  setStatus: (id, status) => sb.from('orders').update({ status }).eq('id', id),
} : {
  items: async () => L('hm_items', null) || (localStorage.setItem('hm_items', JSON.stringify(SEED)), SEED),
  orders: async () => L('hm_orders', []),
  saveItem: async (i) => { const all = L('hm_items', SEED); W('hm_items', i.id ? all.map((x) => (x.id === i.id ? { ...x, ...pick(i) } : x)) : [...all, { id: uid(), ...pick(i) }]) },
  deleteItem: async (id) => W('hm_items', L('hm_items', []).filter((x) => x.id !== id)),
  loadSample: async () => W('hm_items', SEED),
  placeOrder: async (o) => { const id = uid(); W('hm_orders', [{ id, status: 'Pending', created_at: new Date().toISOString(), ...o }, ...L('hm_orders', [])]); return id.slice(0, 4).toUpperCase() },
  setStatus: async (id, status) => W('hm_orders', L('hm_orders', []).map((o) => (o.id === id ? { ...o, status } : o))),
}

export const auth = {
  session: async () => (sb ? (await sb.auth.getSession()).data.session : localStorage.getItem('hm_admin') ? { demo: true } : null),
  login: async (email, password) => { const { error } = await sb.auth.signInWithPassword({ email, password }); return error?.message },
  demoLogin: () => localStorage.setItem('hm_admin', '1'),
  logout: async () => (sb ? sb.auth.signOut() : localStorage.removeItem('hm_admin')),
}
