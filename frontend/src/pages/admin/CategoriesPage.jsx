import { useState } from 'react'
import { useCategories } from '../../hooks/useCategories'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'

export default function CategoriesPage() {
  const { categories, loading, createCategory, updateCategory, deleteCategory, reorderCategories } = useCategories()
  const { toast, showToast, hideToast } = useToast()
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editIcon, setEditIcon] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)

  const handleCreate = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      await createCategory({ name: name.trim(), icon: icon.trim() || null })
      setName(''); setIcon('')
      showToast('Categoria adicionada!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao adicionar categoria.', 'error')
    } finally { setSaving(false) }
  }

  const startEdit = (c) => { setEditingId(c.id); setEditName(c.name); setEditIcon(c.icon || '') }

  const saveEdit = async () => {
    if (!editName.trim()) return
    try {
      await updateCategory(editingId, { name: editName.trim(), icon: editIcon.trim() || null })
      setEditingId(null)
      showToast('Categoria atualizada!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao atualizar categoria.', 'error')
    }
  }

  const move = async (index, dir) => {
    const target = index + dir
    if (target < 0 || target >= categories.length) return
    const reordered = [...categories]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    try { await reorderCategories(reordered.map((c) => c.id)) }
    catch { showToast('Erro ao reordenar.', 'error') }
  }

  const confirmDelete = async () => {
    try {
      await deleteCategory(deleteModal.id)
      showToast('Categoria removida. Produtos dela ficaram sem categoria.')
      setDeleteModal(null)
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao remover categoria.', 'error')
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Categorias</h1>
        <p className="text-sm text-gray-500 mt-0.5">Organize as categorias do cardápio e a ordem em que aparecem</p>
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Nova categoria</h3>
        <div className="flex flex-col sm:flex-row gap-2">
          <input className="input flex-1" placeholder="Nome (ex: Salgados)" value={name}
            onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
          <input className="input sm:w-24" placeholder="Ícone" value={icon}
            onChange={(e) => setIcon(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
          <button onClick={handleCreate} disabled={saving || !name.trim()} className="btn-primary sm:w-auto">
            Adicionar
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7" /></svg>}
          title="Nenhuma categoria cadastrada"
          description="Adicione a primeira categoria acima."
        />
      ) : (
        <div className="card divide-y divide-gray-50">
          {categories.map((c, i) => (
            <div key={c.id} className="flex items-center gap-3 p-3">
              <div className="flex flex-col gap-0.5">
                <button onClick={() => move(i, -1)} disabled={i === 0} className="text-gray-300 hover:text-gray-600 disabled:opacity-30 disabled:hover:text-gray-300">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
                </button>
                <button onClick={() => move(i, 1)} disabled={i === categories.length - 1} className="text-gray-300 hover:text-gray-600 disabled:opacity-30 disabled:hover:text-gray-300">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                </button>
              </div>

              <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-base flex-shrink-0">
                {c.icon || '🍽️'}
              </div>

              {editingId === c.id ? (
                <div className="flex-1 flex flex-col sm:flex-row gap-2">
                  <input className="input flex-1" value={editName} onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()} autoFocus />
                  <input className="input sm:w-24" value={editIcon} onChange={(e) => setEditIcon(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit()} />
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="btn-primary text-xs h-8 px-3">Salvar</button>
                    <button onClick={() => setEditingId(null)} className="btn-secondary text-xs h-8 px-3">Cancelar</button>
                  </div>
                </div>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium text-gray-900">{c.name}</span>
                  <button onClick={() => startEdit(c)} className="btn-ghost text-xs h-7 px-2">Editar</button>
                  <button onClick={() => setDeleteModal(c)} className="btn-ghost text-xs h-7 px-2 text-red-500 hover:bg-red-50">Remover</button>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!deleteModal}
        title="Remover categoria"
        description={deleteModal ? `Remover "${deleteModal.name}"? Produtos dessa categoria ficarão sem categoria (não serão excluídos).` : ''}
        confirmLabel="Remover"
        variant="danger"
        onCancel={() => setDeleteModal(null)}
        onConfirm={confirmDelete}
      />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}
