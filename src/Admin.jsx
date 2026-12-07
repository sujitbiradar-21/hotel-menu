import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, auth, subscribe, demo, STATUSES } from './store'
import { CATEGORIES } from './seed'
import { FILTERS, VegMark, inr } from './ui'

export default function Admin() {
  const [ses, setSes] = useState(undefined)
  const refresh = () => auth.session().then(setSes)
  useEffect(() => { refresh() }, [])
  if (ses === undefined) return <p className="empty">Loading…</p>
  return ses ? <Dash onOut={async () => { await auth.logout(); refresh() }} /> : <Login onDone={refresh} />
}

function Login({ onDone }) {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState('')
  const submit = async (e) => { e.preventDefault(); const m = await auth.login(email, pw); m ? setErr(m) : onDone() }
  return (
    <div className="login">
      <h1>Staff Login</h1>
      {demo ? <><p>Running in demo mode (no Supabase keys found).</p><button className="btn big" onClick={() => { auth.demoLogin(); onDone() }}>Demo Admin Login</button></>
        : <form onSubmit={submit}>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} required />
          {err && <p className="err">{err}</p>}<button className="btn big">Sign in</button></form>}
      <Link to="/">← Back to menu</Link>
    </div>
  )
}

function Dash({ onOut }) {
  const [tab, setTab] = useState('orders'), [items, setItems] = useState([]), [orders, setOrders] = useState([]), [edit, setEdit] = useState(null)
  useEffect(() => { const load = () => { api.items().then(setItems); api.orders().then(setOrders) }; load(); return subscribe(load) }, [])
  const pending = orders.filter((o) => o.status === 'Pending').length
  return (
    <div className="admin">
      <div className="row between topbar"><h1>Staff Dashboard</h1><span><Link to="/">View menu</Link> · <button className="link" onClick={onOut}>Log out</button></span></div>
      <div className="cats"><button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Live Orders{pending ? ` (${pending})` : ''}</button><button className={tab === 'menu' ? 'active' : ''} onClick={() => setTab('menu')}>Menu</button></div>
      {tab === 'orders' ? (
        <div className="board">{STATUSES.map((s, si) => (
          <div className="col" key={s}><h2>{s}</h2>
            {orders.filter((o) => o.status === s).map((o) => (
              <div className="order" key={o.id}>
                <div className="row between"><b>{o.location_type} {o.location_no}</b><small>{new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>
                <ul>{o.items.map((i) => <li key={i.id}>{i.qty} × {i.name}</li>)}</ul>
                {o.notes && <p className="note">📝 {o.notes}</p>}
                <div className="row between"><b>{inr(o.total)}</b>{si < 2 && <button className="btn" onClick={() => api.setStatus(o.id, STATUSES[si + 1])}>Mark {STATUSES[si + 1]}</button>}</div>
              </div>))}
          </div>))}
        </div>
      ) : edit ? <ItemForm item={edit} onCancel={() => setEdit(null)} onSave={async (i) => { await api.saveItem(i); setEdit(null) }} /> : (
        <div>
          <div className="row" style={{ marginTop: 14 }}><button className="btn" onClick={() => setEdit({ name: '', description: '', price: '', category: CATEGORIES[0], emoji: '🍽️', image: '', tags: ['veg'], available: true })}>+ Add dish</button>
            {!items.length && <button className="btn ghost" onClick={() => api.loadSample()}>Load sample dishes</button>}</div>
          {items.map((i) => (
            <div className={'mrow' + (i.available ? '' : ' sold')} key={i.id}>
              <span className="em">{i.emoji}</span><VegMark tags={i.tags} />
              <span className="grow"><b>{i.name}</b><small>{i.category} · {inr(i.price)}</small></span>
              <button className={'pill ' + (i.available ? 'ok' : 'no')} onClick={() => api.saveItem({ ...i, available: !i.available })}>{i.available ? 'Available' : 'Sold Out'}</button>
              <button className="link" onClick={() => setEdit(i)}>Edit</button>
              <button className="link danger" onClick={() => confirm(`Delete ${i.name}?`) && api.deleteItem(i.id)}>Delete</button>
            </div>))}
        </div>)}
    </div>
  )
}

function ItemForm({ item, onSave, onCancel }) {
  const [v, setV] = useState(item)
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })
  const tog = (t) => setV({ ...v, tags: v.tags.includes(t) ? v.tags.filter((x) => x !== t) : [...v.tags, t] })
  return (
    <form className="iform" onSubmit={(e) => { e.preventDefault(); onSave(v) }}>
      <h2>{v.id ? 'Edit dish' : 'New dish'}</h2>
      <input placeholder="Dish name" value={v.name} onChange={set('name')} required />
      <textarea placeholder="Short description" value={v.description} onChange={set('description')} />
      <div className="row"><input type="number" min="0" step="1" placeholder="Price (₹)" value={v.price} onChange={set('price')} required />
        <select value={v.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input placeholder="Emoji" value={v.emoji} onChange={set('emoji')} style={{ width: 70 }} /></div>
      <input placeholder="Image URL (optional)" value={v.image} onChange={set('image')} />
      <div className="chips">{FILTERS.map(([k, l]) => <button type="button" key={k} className={v.tags.includes(k) ? 'active' : ''} onClick={() => tog(k)}>{l}</button>)}</div>
      <label><input type="checkbox" checked={v.available} onChange={(e) => setV({ ...v, available: e.target.checked })} /> Available</label>
      <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  )
}
