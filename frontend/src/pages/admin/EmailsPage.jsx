import { useState, useEffect, useRef } from 'react'
import api from '../../services/api'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { SkeletonTable } from '../../components/ui/Skeleton'

export default function EmailsPage() {
  const { toast, showToast, hideToast } = useToast()
  const [emails, setEmails] = useState([])
  const [loading, setLoading] = useState(true)
  const [newEmail, setNewEmail] = useState('')
  const [adding, setAdding] = useState(false)
  const [deleteModal, setDeleteModal] = useState(null)
  const [importing, setImporting] = useState(false)
  const fileRef = useRef()

  const fetchEmails = () => {
    setLoading(true)
    api.get('/users/emails')
      .then(r => setEmails(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchEmails() }, [])

  const handleAdd = async () => {
    if (!newEmail) return
    if (!newEmail.endsWith('@aluno.etec.sp.gov.br')) {
      showToast('Use apenas email institucional (@aluno.etec.sp.gov.br).', 'error')
      return
    }
    setAdding(true)
    try {
      await api.post('/users/emails', { email: newEmail.trim().toLowerCase() })
      showToast('Email adicionado com sucesso!')
      setNewEmail('')
      fetchEmails()
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao adicionar.', 'error')
    } finally { setAdding(false) }
  }

  const confirmDelete = async () => {
    try {
      await api.delete(`/users/emails/${deleteModal.id}`)
      showToast('Email removido.')
      setDeleteModal(null)
      fetchEmails()
    } catch {
      showToast('Erro ao remover.', 'error')
    }
  }

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImporting(true)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const { data } = await api.post('/users/emails/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      showToast(`${data.adicionados} email(s) importado(s) de ${data.total_lidos} linha(s).`)
      fetchEmails()
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao importar planilha.', 'error')
    } finally {
      setImporting(false)
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">E-mails Autorizados</h1>
        <p className="text-sm text-gray-500 mt-0.5">Apenas estes emails podem se cadastrar no sistema</p>
      </div>

      {/* Adicionar email */}
      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Adicionar email manualmente</h3>
        <div className="flex gap-2">
          <input
            className="input flex-1"
            placeholder="email@aluno.etec.sp.gov.br"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <button onClick={handleAdd} disabled={adding || !newEmail} className="btn-primary flex-shrink-0">
            {adding ? 'Adicionando...' : 'Adicionar'}
          </button>
        </div>
      </div>

      {/* Importar planilha */}
      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Importar via planilha Excel</h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          Crie uma planilha <strong>.xlsx</strong> com uma coluna chamada <strong>email</strong> e faça o upload abaixo.
          Apenas emails com domínio <strong>@aluno.etec.sp.gov.br</strong> serão importados.
        </p>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImport}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={importing}
            className="btn-secondary">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {importing ? 'Importando...' : 'Selecionar planilha (.xlsx)'}
          </button>
        </div>
      </div>

      {/* Lista de emails */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-800">Lista de emails ({emails.length})</h3>
        </div>

        {loading ? <SkeletonTable rows={5} cols={2} /> : emails.length === 0 ? (
          <EmptyState
            icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
            title="Nenhum email cadastrado"
            description="Adicione emails manualmente ou importe uma planilha."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Email</th>
                  <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Cadastrado em</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {emails.map(e => (
                  <tr key={e.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-700 font-medium">{e.email}</td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {e.created_at ? new Date(e.created_at).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDeleteModal(e)}
                        className="btn-ghost text-xs h-7 px-2 text-red-500 hover:bg-red-50">
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!deleteModal}
        title="Remover email autorizado"
        description={`Deseja remover "${deleteModal?.email}"? O aluno não conseguirá mais se cadastrar com este email.`}
        confirmLabel="Remover"
        variant="danger"
        onCancel={() => setDeleteModal(null)}
        onConfirm={confirmDelete}
      />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}