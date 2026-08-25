import { useEffect, useState } from 'react'
import { useOrders } from '../hooks/useOrders'
import { useToast } from '../hooks/useToast'
import { SkeletonTable } from '../components/ui/Skeleton'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Toast from '../components/ui/Toast'
import { formatCurrency, formatDateTime, ORDER_STATUS, STATUS_BADGE_VARIANT } from '../utils/formatters'

export default function MyOrdersPage() {
  const { orders, loading, fetchOrders, cancelOrder } = useOrders({ adminAll: false })
  const { toast, showToast, hideToast } = useToast()
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    const interval = setInterval(fetchOrders, 30000)
    return () => clearInterval(interval)
  }, [fetchOrders])

  const confirmCancel = async () => {
    setCancelling(true)
    try {
      await cancelOrder(toCancel.id)
      showToast('Pedido cancelado.')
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
          <h1 className="text-xl font-bold text-gray-900">Meus Pedidos</h1>
          <p className="text-sm text-gray-500 mt-0.5">Acompanhe o status dos seus pedidos em tempo real</p>
        </div>
        <button onClick={fetchOrders} className="btn-ghost text-xs">
          <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Atualizar
        </button>
      </div>

      {loading ? (
        <SkeletonTable rows={4} cols={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          title="Nenhum pedido ainda"
          description="Seus pedidos aparecerão aqui após a confirmação."
        />
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className={`card border-l-4 ${ORDER_STATUS[order.status]?.border || 'border-l-gray-300'} p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-base">#{order.order_number}</span>
                    <Badge variant={STATUS_BADGE_VARIANT[order.status]} dot>
                      {ORDER_STATUS[order.status]?.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(order.created_at)}</p>
                </div>
                <span className="font-bold text-gray-900">{formatCurrency(order.total)}</span>
              </div>

              <div className="mt-3 text-sm text-gray-600">
                {order.items?.map((item, i) => (
                  <span key={i}>
                    {item.quantity}× {item.product_name}
                    {i < order.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>

              <div className="mt-2">
                <span className="text-xs text-gray-400 uppercase tracking-wide">{order.payment_method}</span>
              </div>

              {order.status === 'pronto' && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <svg width="16" height="16" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-green-800">Pedido pronto para retirada!</p>
                    <p className="text-xs text-green-600">Retire na cantina — número #{order.order_number}</p>
                  </div>
                </div>
              )}

              {order.status === 'recebido' && (
                <div className="mt-3">
                  <button onClick={() => setToCancel(order)} className="btn-ghost text-xs text-red-600 hover:bg-red-50">
                    Cancelar pedido
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!toCancel}
        title="Cancelar pedido"
        description={toCancel ? `Tem certeza que deseja cancelar o pedido #${toCancel.order_number}? Essa ação não pode ser desfeita.` : ''}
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