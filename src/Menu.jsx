import { useEffect, useMemo, useState } from 'react'
import { api, subscribe, GST_RATE, demo } from './store'
import { BRAND, CATEGORIES } from './seed'
import { FILTERS, VegMark, Media, inr } from './ui'

export default function Menu() {
  const [items, setItems] = useState(null)
  const [cat, setCat] = useState('All'), [q, setQ] = useState(''), [f, setF] = useState([])
  const [cart, setCart] = useState({}), [open, setOpen] = useState(false)
  const [loc, setLoc] = useState({ type: 'Table', no: '' }), [notes, setNotes] = useState('')
  const [done, setDone] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('')

  useEffect(() => { const load = () => api.items().then(setItems); load(); return subscribe(load) }, [])
  const h = new Date().getHours(), isOpen = h >= BRAND.open && h < BRAND.close

  const groups = useMemo(() => {
    const s = q.trim().toLowerCase()
    const ok = (i) => {
      const t = i.tags || []
      if (s && !(i.name + ' ' + i.description).toLowerCase().includes(s)) return false
      if (!s && cat !== 'All' && i.category !== cat) return false
      return f.every((x) => (x === 'veg' ? t.includes('veg') || t.includes('vegan') : t.includes(x)))
    }
    const shown = (items || []).filter(ok)
    return CATEGORIES.map((c) => [c, shown.filter((i) => i.category === c)]).filter((g) => g[1].length)
  }, [items, q, cat, f])

  const lines = Object.entries(cart).map(([id, n]) => ({ item: (items || []).find((i) => i.id === id), n })).filter((l) => l.item)
  const count = lines.reduce((a, l) => a + l.n, 0)
  const subtotal = lines.reduce((a, l) => a + l.n * l.item.price, 0)
  const gst = Math.round(subtotal * GST_RATE * 100) / 100, total = subtotal + gst
  const add = (id, d) => setCart((c) => { const n = (c[id] || 0) + d; const x = { ...c }; n > 0 ? (x[id] = n) : delete x[id]; return x })

  async function place() {
    if (!loc.no.trim()) return setErr(`Please enter your ${loc.type.toLowerCase()} number.`)
    setBusy(true); setErr('')
    try {
      const ref = await api.placeOrder({
        location_type: loc.type, location_no: loc.no.trim(), notes: notes.trim(), subtotal, gst, total,
        items: lines.map((l) => ({ id: l.item.id, name: l.item.name, price: l.item.price, qty: l.n })),
      })
      setDone(ref); setCart({}); setNotes('')
    } catch { setErr('Could not place the order. Please try again or call the front desk.') }
    setBusy(false)
  }

  return (
    <div className="page">
      <header className="hero">
        <span className={'badge ' + (isOpen ? 'on' : 'off')}>{isOpen ? 'Open now' : 'Closed'} · {BRAND.open}:00–{BRAND.close}:00</span>
        <h1>{BRAND.name}</h1><p>{BRAND.tagline}</p>
        <input className="search" placeholder="Search dishes…" value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <nav className="cats">
        {['All', ...CATEGORIES].map((c) => <button key={c} className={cat === c && !q ? 'active' : ''} onClick={() => { setCat(c); setQ('') }}>{c}</button>)}
      </nav>
      <div className="chips">
        {FILTERS.map(([k, label]) => <button key={k} className={f.includes(k) ? 'active' : ''} onClick={() => setF((x) => x.includes(k) ? x.filter((y) => y !== k) : [...x, k])}>{label}</button>)}
      </div>
      <main>
        {items && !groups.length && <p className="empty">{items.length ? 'No dishes match your filters.' : 'The menu is being prepared. Please check back soon.'}</p>}
        {groups.map(([c, list]) => (
          <section key={c}><h2>{c}</h2>
            <div className="grid">{list.map((i) => (
              <article className={'card' + (i.available ? '' : ' sold')} key={i.id}>
                <Media item={i} />
                <div className="body">
                  <div className="row"><VegMark tags={i.tags} /><h3>{i.name}</h3></div>
                  <p>{i.description}</p>
                  <div className="tags">{(i.tags || []).filter((t) => t !== 'veg' && t !== 'non-veg').map((t) => <em key={t} className={t === 'spicy' ? 'hot' : ''}>{t === 'spicy' ? '🌶 Spicy' : t}</em>)}</div>
                  <div className="row between"><strong>{inr(i.price)}</strong>
                    {!i.available ? <span className="soldtag">Sold Out</span> : cart[i.id]
                      ? <span className="qty"><button onClick={() => add(i.id, -1)}>−</button>{cart[i.id]}<button onClick={() => add(i.id, 1)}>+</button></span>
                      : <button className="btn" onClick={() => add(i.id, 1)}>Add</button>}
                  </div>
                </div>
              </article>))}
            </div>
          </section>))}
      </main>
      <footer>{demo && <small>Demo mode: orders are saved in this browser only. Add Supabase keys to go live.</small>}</footer>

      {count > 0 && !open && <button className="tray-bar" onClick={() => setOpen(true)}>View tray · {count} item{count > 1 ? 's' : ''}<b>{inr(total)}</b></button>}
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
      <aside className={'drawer' + (open ? ' open' : '')}>
        <div className="row between"><h2>Your Order</h2><button className="x" onClick={() => { setOpen(false); setDone(null) }}>✕</button></div>
        {done ? <div className="done"><div>✅</div><h3>Order placed!</h3><p>Reference <b>#{done}</b>. Our kitchen has your order and will bring it to you shortly.</p><button className="btn" onClick={() => { setOpen(false); setDone(null) }}>Back to menu</button></div>
          : !lines.length ? <p className="empty">Your tray is empty.</p> : <>
            <div className="lines">{lines.map(({ item, n }) => (
              <div className="line" key={item.id}><VegMark tags={item.tags} /><span>{item.name}<small>{inr(item.price)}</small></span>
                <span className="qty"><button onClick={() => add(item.id, -1)}>−</button>{n}<button onClick={() => add(item.id, 1)}>+</button></span><b>{inr(n * item.price)}</b></div>))}</div>
            <div className="row loc">
              <select value={loc.type} onChange={(e) => setLoc({ ...loc, type: e.target.value })}><option>Table</option><option>Room</option></select>
              <input placeholder={loc.type + ' number'} value={loc.no} onChange={(e) => setLoc({ ...loc, no: e.target.value })} />
            </div>
            <textarea placeholder="Special kitchen notes (allergies, less spicy…)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <div className="sum"><span>Subtotal</span><span>{inr(subtotal)}</span><span>CGST ({GST_RATE * 50}%)</span><span>{inr(gst / 2)}</span><span>SGST ({GST_RATE * 50}%)</span><span>{inr(gst / 2)}</span><b>Total</b><b>{inr(total)}</b></div>
            {err && <p className="err">{err}</p>}
            <button className="btn big" disabled={busy} onClick={place}>{busy ? 'Placing…' : 'Place Order'}</button>
          </>}
      </aside>
    </div>
  )
}
