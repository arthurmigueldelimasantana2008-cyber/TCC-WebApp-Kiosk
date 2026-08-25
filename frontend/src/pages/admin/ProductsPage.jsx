import { useState, useMemo } from 'react'
import { useProducts } from '../../hooks/useProducts'
import { useCategories } from '../../hooks/useCategories'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { formatCurrency } from '../../utils/formatters'

const emptyForm = (categoryId) => ({
  name: '', description: '', price: '', stock: '', min_stock: '5', category_id: categoryId || '', image: '🍽️',
})

export default function ProductsPage() {
  const { products, loading, createProduct, updateProduct, deleteProduct, restockProduct } = useProducts()
  const { categories, loading: loadingCategories } = useCategories()
  const { toast, showToast, hideToast } = useToast()
  const [form, setForm] = useState(emptyForm())
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [restockModal, setRestockModal] = useState(null)
  const [restockQty, setRestockQty] = useState(10)
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const openNew = (categoryId) => { setForm(emptyForm(categoryId)); setEditing(null); setShowForm(true) }
  const openEdit = (p) => {
    setForm({
      name: p.name, description: p.description || '', price: String(p.price),
      stock: String(p.stock), min_stock: String(p.min_stock),
      category_id: p.category_id || '', image: p.image || '🍽️',
    })
    setEditing(p.id); setShowForm(true)
  }

  const save = async () => {
    if (!form.name || !form.price) { showToast('Nome e preço são obrigatórios.', 'error'); return }
    setSaving(true)
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
        min_stock: parseInt(form.min_stock) || 5,
        category_id: form.category_id || null,
      }
      if (editing) { await updateProduct(editing, payload); showToast('Produto atualizado!') }
      else { await createProduct(payload); showToast('Produto adicionado!') }
      setShowForm(false)
    } catch (err) { showToast(err.response?.data?.error || 'Erro ao salvar.', 'error') }
    finally { setSaving(false) }
  }

  const confirmDelete = async () => {
    try { await deleteProduct(deleteModal.id); showToast('Produto removido.'); setDeleteModal(null) }
    catch { showToast('Erro ao remover.', 'error') }
  }

  const confirmRestock = async () => {
    try { await restockProduct(restockModal.id, restockQty); showToast(`+${restockQty} unidades adicionadas!`); setRestockModal(null) }
    catch { showToast('Erro ao repor estoque.', 'error') }
  }

  // Agrupa produtos por categoria, na ordem das categorias, com "Sem categoria" por último
  const groups = useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, { ...c, items: [] }]))
    const semCategoria = { id: null, name: 'Sem categoria', icon: '❔', items: [] }

    for (const p of products) {
      const target = p.category_id && byId.has(p.category_id) ? byId.get(p.category_id) : semCategoria
      target.items.push(p)
    }

    const result = categories.map((c) => byId.get(c.id))
    if (semCategoria.items.length > 0) result.push(semCategoria)
    return result
  }, [products, categories])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Produtos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{products.length} produtos cadastrados em {categories.length} categorias</p>
        </div>
        <button onClick={() => openNew()} className="btn-primary">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
          Novo produto
        </button>
      </div>

      {showForm && (
        <div className="card p-5 border-t-4 border-t-blue-600">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">{editing ? 'Editar produto' : 'Novo produto'}</h3>
            <button onClick={() => setShowForm(false)} className="btn-ghost p-1.5">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="form-label">Nome *</label>
              <input className="input" placeholder="Ex: Pão de Queijo" value={form.name} onChange={set('name')} />
            </div>
            <div className="sm:col-span-2">
              <label className="form-label">Descrição</label>
              <input className="input" placeholder="Breve descrição" value={form.description} onChange={set('description')} />
            </div>
            <div>
              <label className="form-label">Preço (R$) *</label>
              <input className="input" type="number" step="0.01" min="0" placeholder="0,00" value={form.price} onChange={set('price')} />
            </div>
            <div>
              <label className="form-label">Ícone / Emoji</label>
              <input className="input" placeholder="🍽️" value={form.image} onChange={set('image')} />
            </div>
            <div>
              <label className="form-label">Estoque inicial</label>
              <input className="input" type="number" min="0" placeholder="0" value={form.stock} onChange={set('stock')} />
            </div>
            <div>
              <label className="form-label">Estoque mínimo (alerta)</label>
              <input className="input" type="number" min="0" placeholder="5" value={form.min_stock} onChange={set('min_stock')} />
            </div>
            <div>
              <label className="form-label">Categoria</label>
              <select className="select" value={form.category_id} onChange={set('category_id')}>
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.icon ? `${c.icon} ` : ''}{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2 mt-4 justify-end">
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancelar</button>
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Adicionar produto'}
            </button>
          </div>
        </div>
      )}

      {loading || loadingCategories ? <SkeletonTable rows={6} cols={5} /> : products.length === 0 ? (
        <EmptyState
          icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>}
          title="Nenhum produto cadastrado"
          description="Clique em 'Novo produto' para adicionar."
        />
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <div key={group.id ?? 'sem-categoria'} className="card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50/70 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-base">{group.icon || '🍽️'}</span>
                  <h3 className="text-sm font-semibold text-gray-800">{group.name}</h3>
                  <span className="text-xs text-gray-400">({group.items.length})</span>
                </div>
                {group.id && (
                  <button onClick={() => openNew(group.id)} className="btn-ghost text-xs h-7 px-2 text-blue-600 hover:bg-blue-50">
                    + Adicionar aqui
                  </button>
                )}
              </div>

              {group.items.length === 0 ? (
                <p className="text-xs text-gray-400 px-4 py-4">Nenhum produto nesta categoria ainda.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <tbody className="divide-y divide-gray-50">
                      {group.items.map((p) => {
                        const sb = p.stock === 0 ? { v: 'red', l: 'Esgotado' } : p.stock <= p.min_stock ? { v: 'amber', l: `${p.stock} restantes` } : { v: 'green', l: `${p.stock} un.` }
                        return (
                          <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                            <td className="px-4 py-3 w-1/2">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-base flex-shrink-0">
                                  {p.image?.length <= 2 ? p.image : '🍽'}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                                  {p.description && <p className="text-xs text-gray-400 truncate max-w-[220px]">{p.description}</p>}
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatCurrency(p.price)}</td>
                            <td className="px-4 py-3"><Badge variant={sb.v}>{sb.l}</Badge></td>
                            <td className="px-4 py-3"><Badge variant={p.available ? 'green' : 'red'} dot>{p.available ? 'Ativo' : 'Inativo'}</Badge></td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                <button onClick={() => { setRestockModal(p); setRestockQty(10) }} className="btn-ghost text-xs h-7 px-2 text-blue-600 hover:bg-blue-50">+Estoque</button>
                                <button onClick={() => openEdit(p)} className="btn-ghost text-xs h-7 px-2">Editar</button>
                                <button onClick={() => setDeleteModal(p)} className="btn-ghost text-xs h-7 px-2 text-red-500 hover:bg-red-50">Remover</button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!restockModal} title={`Repor estoque — ${restockModal?.name}`} confirmLabel="Repor" onCancel={() => setRestockModal(null)} onConfirm={confirmRestock}>
        <div>
          <label className="form-label">Quantidade a adicionar</label>
          <input className="input" type="number" min="1" value={restockQty} onChange={e => setRestockQty(parseInt(e.target.value)||1)} />
        </div>
      </Modal>

      <Modal open={!!deleteModal} title="Remover produto" description={`Deseja remover "${deleteModal?.name}"? Esta ação não pode ser desfeita.`} confirmLabel="Remover" variant="danger" onCancel={() => setDeleteModal(null)} onConfirm={confirmDelete} />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}
