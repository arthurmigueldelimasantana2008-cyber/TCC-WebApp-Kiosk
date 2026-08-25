import { useState } from 'react'
import { useOrders } from '../../hooks/useOrders'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import EmptyState from '../../components/ui/EmptyState'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { formatCurrency, formatDateTime, ORDER_STATUS, STATUS_BADGE_VARIANT, NEXT_STATUS } from '../../utils/formatters'

const FILTERS = [
  { value: '', label: 'Todos' },
  { value: 'recebido', label: 'Recebido' },
  { value: 'preparando', label: 'Preparando' },
  { value: 'pronto', label: 'Pronto' },
  { value: 'entregue', label: 'Entregue' },
  { value: 'cancelado', label: 'Cancelado' },
]

export default function OrdersPage() {
  const { orders, loading, fetchOrders, advanceStatus, cancelOrder, page, totalPages } = useOrders({ adminAll: true })
  const { toast, showToast, hideToast } = useToast()
  const [filter, setFilter] = useState('')
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const handleFilter = (value) => {
    setFilter(value)
    fetchOrders(value, 1)
  }

  const handleAdvance = async (id, status) => {
    try {
      await advanceStatus(id, status)
      showToast(`Status atualizado para "${ORDER_STATUS[status]?.label}"`)
    } catch {
      showToast('Erro ao atualizar status.', 'error')
    }
  }

  const confirmCancel = async () => {
    setCancelling(true)
    try {
      await cancelOrder(toCancel.id)
      showToast('Pedido cancelado e estoque restaurado.')
      setToCancel(null)
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao cancelar pedido.', 'error')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-sm text-gray-500 mt-0.5">{orders.length} pedido{orders.length !== 1 ? 's' : ''} encontrado{orders.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => fetchOrders(filter, page)} className="btn-ghost text-xs">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Atualizar
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-1.5 flex-wrap">
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => handleFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              filter === f.value
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? <SkeletonTable rows={6} cols={5} /> : orders.length === 0 ? (
        <EmptyState
          icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
          title="Nenhum pedido encontrado"
          description="Tente mudar o filtro de status."
        />
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const next = NEXT_STATUS[order.status]
            return (
              <div key={order.id} className={`card border-l-4 ${ORDER_STATUS[order.status]?.border || 'border-l-gray-300'} p-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-gray-900 text-base">#{order.order_number}</span>
                      <Badge variant={STATUS_BADGE_VARIANT[order.status]} dot>
                        {ORDER_STATUS[order.status]?.label}
                      </Badge>
                      {order.user_name && (
                        <span className="text-sm text-gray-500">{order.user_name}</span>
                      )}
                      {order.user_serie && (
                        <span className="text-xs text-gray-400">{order.user_serie} — Turma {order.user_turma}</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(order.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-bold text-gray-900">{formatCurrency(order.total)}</span>
                    {next && (
                      <button
                        onClick={() => handleAdvance(order.id, next)}
                        className="btn-primary text-xs h-8 px-3">
                        → {ORDER_STATUS[next]?.label}
                      </button>
                    )}
                    {!['entregue', 'cancelado'].includes(order.status) && (
                      <button
                        onClick={() => setToCancel(order)}
                        className="btn-ghost text-xs h-8 px-3 text-red-600 hover:bg-red-50">
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-sm text-gray-600">
                  {order.items?.map((item, i) => (
                    <span key={i}>
                      {item.quantity}× {item.product_name}
                      {i < order.items.length - 1 ? ' • ' : ''}
                    </span>
                  ))}
                </div>

                <div className="mt-2">
                  <span className="text-xs text-gray-400 uppercase tracking-wide">{order.payment_method}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!loading && orders.length > 0 && totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => fetchOrders(filter, page - 1)} disabled={page <= 1} className="btn-secondary text-xs h-8 px-3 disabled:opacity-40">
            Anterior
          </button>
          <span className="text-xs text-gray-500">Página {page} de {totalPages}</span>
          <button onClick={() => fetchOrders(filter, page + 1)} disabled={page >= totalPages} className="btn-secondary text-xs h-8 px-3 disabled:opacity-40">
            Próxima
          </button>
        </div>
      )}

      <Modal
        open={!!toCancel}
        title="Cancelar pedido"
        description={toCancel ? `Cancelar o pedido #${toCancel.order_number}? O estoque dos itens será restaurado. Essa ação não pode ser desfeita.` : ''}
        confirmLabel="Cancelar pedido"
        cancelLabel="Voltar"
        variant="danger"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}