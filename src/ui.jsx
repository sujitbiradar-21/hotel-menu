import { useState } from 'react'
export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const FILTERS = [['veg', 'Veg'], ['non-veg', 'Non-Veg'], ['vegan', 'Vegan'], ['gluten-free', 'Gluten-Free'], ['spicy', 'Spicy']]
export const VegMark = ({ tags = [] }) => <span className={'vm ' + (tags.includes('non-veg') ? 'nv' : 'v')} title={tags.includes('non-veg') ? 'Non-Veg' : 'Veg'}><i /></span>
export function Media({ item }) {
  const [bad, setBad] = useState(false)
  return <div className="media">{item.image && !bad ? <img src={item.image} alt={item.name} loading="lazy" onError={() => setBad(true)} /> : <span>{item.emoji || '🍽️'}</span>}</div>
}
