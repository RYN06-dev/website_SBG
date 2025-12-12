import React, { useEffect, useState } from 'react'

const STORAGE_KEY = 'warehouse_stock_v1'

function uid() {
  return Math.random().toString(36).slice(2,9)
}

export default function App() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({name: '', brand: '', qty: ''})
  const [editingId, setEditingId] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try { setItems(JSON.parse(raw)) } catch(e){}
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const resetForm = () => setForm({name: '', brand: '', qty: ''})

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return alert('Masukkan nama barang')
    const qty = parseInt(form.qty) || 0
    if (editingId) {
      setItems(items.map(it => it.id === editingId ? {...it, name: form.name, brand: form.brand, qty} : it))
      setEditingId(null)
    } else {
      setItems([{ id: uid(), name: form.name, brand: form.brand, qty }, ...items])
    }
    resetForm()
  }

  const handleEdit = (it) => {
    setEditingId(it.id)
    setForm({name: it.name, brand: it.brand, qty: String(it.qty)})
    window.scrollTo({top:0, behavior:'smooth'})
  }

  const handleDelete = (id) => {
    if (!confirm('Hapus barang ini?')) return
    setItems(items.filter(i => i.id !== id))
    if (editingId === id) { setEditingId(null); resetForm() }
  }

  const filtered = items.filter(it =>
    it.name.toLowerCase().includes(query.toLowerCase()) ||
    it.brand.toLowerCase().includes(query.toLowerCase())
  )

  const increase = (id) => {
    setItems(items.map(it => it.id === id ? {...it, qty: it.qty + 1} : it))
  }
  const decrease = (id) => {
    setItems(items.map(it => it.id === id ? {...it, qty: Math.max(0, it.qty - 1)} : it))
  }

  return (
    <div className="container">
      <header>
        <h1>Stock Barang Gudang</h1>
        <p>Silakan isi Nama_Barang, Merek & Jumlah_Barang </p>
      </header>

      <main>
        <form className="card form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit Barang' : 'Tambah Barang'}</h2>
          <div className="row">
            <label>Nama Barang
              <input value={form.name} onChange={e=>setForm({...form, name:e.target.value})} placeholder="Contoh: Snack" />
            </label>
            <label>Merek
              <input value={form.brand} onChange={e=>setForm({...form, brand:e.target.value})} placeholder="Contoh: Taro" />
            </label>
            <label>Jumlah
              <input value={form.qty} onChange={e=>setForm({...form, qty:e.target.value})} placeholder="0" type="number" min="0" />
            </label>
          </div>
          <div className="actions">
            <button type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah'}</button>
            <button type="button" className="muted" onClick={()=>{resetForm(); setEditingId(null)}}>Reset</button>
          </div>
        </form>

        <section className="controls">
          <input className="search" placeholder="Cari nama atau merek..." value={query} onChange={e=>setQuery(e.target.value)} />
          <div className="stats">Total item: {items.length}</div>
        </section>

        <section className="grid">
          {filtered.length === 0 ? <div className="empty">Tidak ada barang.</div> :
            filtered.map(it => (
              <div key={it.id} className="card item">
                <div className="item-head">
                  <h3>{it.name}</h3>
                  <div className="brand">{it.brand || '—'}</div>
                </div>
                <div className="qty">Jumlah: <strong>{it.qty}</strong></div>
                <div className="item-actions">
                  <button onClick={()=>increase(it.id)}>+1</button>
                  <button onClick={()=>decrease(it.id)}>-1</button>
                  <button onClick={()=>handleEdit(it)}>Edit</button>
                  <button className="danger" onClick={()=>handleDelete(it.id)}>Hapus</button>
                </div>
              </div>
            ))
          }
        </section>
      </main>

      <footer>
        <small>Built with @RYN</small>
      </footer>
    </div>
  )
}
