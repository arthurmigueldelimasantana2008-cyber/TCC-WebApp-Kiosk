// src/pages/MenuPage.jsx
import { useState, useEffect, useMemo } from 'react'
import api from '../services/api'
import { useCart } from '../context/CartContext'
import { useToast } from '../hooks/useToast'
import Toast from '../components/ui/Toast'
import { SkeletonCard } from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import { formatCurrency, isCantinOpen } from '../utils/formatters'

export default function MenuPage() {
  const { addItem } = useCart()
  const { toast, showToast, hideToast } = useToast()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('Todos')
  const open = isCantinOpen()

  useEffect(() => {
    api.get('/products')
      .then(r => setProducts(r.data))
      .catch(() => showToast('Erro ao carregar produtos.', 'error'))
      .finally(() => setLoading(false))
  }, [])

  const categories = useMemo(() => ['Todos', ...new Set(products.map(p => p.category_name).filter(Boolean))], [products])

  const filtered = useMemo(() =>
    products.filter(p =>
      (cat === 'Todos' || p.category_name === cat) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    ), [products, cat, search])

  const handleAdd = (product) => {
    if (!open) { showToast('A cantina está fechada agora.', 'warning'); return }
    addItem(product)
    showToast(`${product.name} adicionado ao carrinho`)
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Cardápio</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {open ? 'Cantina aberta — faça seu pedido' : 'Cantina fechada — pedidos das 09:00 às 15:30'}
        </p>
      </div>

      {/* Banner fechada */}
      {!open && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <svg width="16" height="16" fill="none" stroke="#92400e" strokeWidth="2" viewBox="0 0 24 24" className="flex-shrink-0">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-900">Cantina fechada</p>
            <p className="text-xs text-amber-700">Pedidos aceitos de segunda a sexta, das 09:00 às 15:30</p>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input className="input pl-9" placeholder="Buscar produto..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${cat === c ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({length: 6}).map((_,i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
          title="Nenhum produto encontrado"
          description="Tente buscar por outro nome ou categoria."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(p => <ProductCard key={p.id} product={p} onAdd={() => handleAdd(p)} />)}
        </div>
      )}

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}

function ProductCard({ product: p, onAdd }) {
  const stockBadge = () => {
    if (p.stock === 0) return <Badge variant="red">Esgotado</Badge>
    if (p.stock <= p.min_stock) return <Badge variant="amber">{p.stock} restantes</Badge>
    return <Badge variant="green">{p.stock} em estoque</Badge>
  }

  return (
    <div className={`card flex flex-col overflow-hidden transition-shadow hover:shadow-md ${!p.available ? 'opacity-60' : ''}`}>
      {/* "Imagem" do produto (emoji centralizado ou placeholder) */}
      <div className="h-28 bg-gray-50 flex items-center justify-center border-b border-gray-100">
        {p.image && p.image.length <= 2 ? (
          <span className="text-4xl select-none">{p.image}</span>
        ) : (
          <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
        )}
      </div>
      <div className="p-4 flex flex-col flex-1 gap-2">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-gray-900 text-sm leading-snug">{p.name}</h3>
            {p.category_name && <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium flex-shrink-0">{p.category_name}</span>}
          </div>
          {p.description && <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{p.description}</p>}
        </div>
        <div className="flex items-center justify-between mt-auto">
          <span className="font-bold text-gray-900 text-base">{formatCurrency(p.price)}</span>
          {stockBadge()}
        </div>
        <button onClick={onAdd} disabled={!p.available}
          className="btn-primary w-full h-9 text-xs mt-1">
          {p.available ? 'Adicionar ao carrinho' : 'Indisponível'}
        </button>
      </div>
    </div>
  )
}