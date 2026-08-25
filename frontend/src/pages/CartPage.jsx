import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../hooks/useToast'
import api from '../services/api'
import Toast from '../components/ui/Toast'
import EmptyState from '../components/ui/EmptyState'
import { formatCurrency, isCantinOpen } from '../utils/formatters'

const PAYMENTS = [
  { value: 'pix',      label: 'PIX',              sub: 'Aprovação imediata' },
  { value: 'credito',  label: 'Cartão de crédito', sub: 'Em breve' },
  { value: 'debito',   label: 'Cartão de débito',  sub: 'Em breve' },
  { value: 'dinheiro', label: 'Dinheiro',           sub: 'Pague na retirada' },
]

export default function CartPage() {
  const { cart, removeItem, updateQty, clearCart, total, count } = useCart()
  const { toast, showToast, hideToast } = useToast()
  const navigate = useNavigate()
  const [payment, setPayment] = useState('pix')
  const [geoStatus, setGeoStatus] = useState('idle')
  const [coords, setCoords] = useState(null)
  const [placing, setPlacing] = useState(false)

  const checkGeo = () => {
    setGeoStatus('checking')
    if (!navigator.geolocation) { setGeoStatus('error'); return }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        try {
          const { data } = await api.post('/users/geo/check', { latitude, longitude })
          setCoords({ latitude, longitude })
          setGeoStatus(data.dentro ? 'ok' : 'far')
        } catch { setGeoStatus('error') }
      },
      () => setGeoStatus('error'),
      { timeout: 8000 }
    )
  }

  const placeOrder = async () => {
    if (!isCantinOpen()) { showToast('A cantina está fechada no momento.', 'warning'); return }
    if (count === 0) return
    if (geoStatus === 'far') { showToast('Você precisa estar dentro da área da escola.', 'error'); return }
    if (geoStatus !== 'ok') { showToast('Verifique sua localização antes de finalizar o pedido.', 'warning'); return }
    setPlacing(true)
    try {
      const { data } = await api.post('/orders', {
        items: cart.map(i => ({ product_id: i.id, quantity: i.qty })),
        payment_method: payment,
        ...(geoStatus === 'ok' && coords ? coords : {}),
      })
      clearCart()
      showToast(`Pedido #${data.order_number} realizado com sucesso!`)
      setTimeout(() => navigate('/my-orders'), 1500)
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao realizar pedido.', 'error')
    } finally { setPlacing(false) }
  }

  if (count === 0) return (
    <div className="max-w-lg mx-auto pt-8">
      <EmptyState
        icon={<svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7A1 1 0 007 17h10a1 1 0 00.95-.68L19 13M9 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" /></svg>}
        title="Carrinho vazio"
        description="Adicione itens do cardápio para continuar."
        action={<button onClick={() => navigate('/menu')} className="btn-primary">Ver Cardápio</button>}
      />
      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Carrinho</h1>
        <p className="text-sm text-gray-500">{count} {count === 1 ? 'item' : 'itens'}</p>
      </div>

      <div className="card divide-y divide-gray-50">
        {cart.map(item => (
          <div key={item.id} className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-xl flex-shrink-0">
              {item.image?.length <= 2 ? item.image : '🍽'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
              <p className="text-xs text-gray-500">{formatCurrency(item.price)} cada</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQty(item.id, item.qty - 1)}
                className="w-7 h-7 rounded-lg border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-sm font-bold">−</button>
              <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
              <button onClick={() => updateQty(item.id, item.qty + 1)}
                className="w-7 h-7 rounded-lg border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50 text-sm font-bold">+</button>
            </div>
            <span className="text-sm font-bold text-gray-900 min-w-[56px] text-right">
              {formatCurrency(item.price * item.qty)}
            </span>
            <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-400 transition-colors">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
        <div className="flex items-center justify-between p-4 bg-gray-50/50">
          <span className="text-sm font-semibold text-gray-700">Total</span>
          <span className="text-lg font-bold text-gray-900">{formatCurrency(total)}</span>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Forma de pagamento</h3>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENTS.map(m => (
            <label key={m.value}
              className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                payment === m.value ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}>
              <input type="radio" name="payment" value={m.value} checked={payment === m.value}
                onChange={() => setPayment(m.value)} className="accent-blue-600" />
              <div>
                <p className={`text-xs font-semibold ${payment === m.value ? 'text-blue-700' : 'text-gray-700'}`}>{m.label}</p>
                <p className="text-[10px] text-gray-400">{m.sub}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-gray-800">Verificar localização</h3>
            <p className="text-xs text-gray-400">Pedidos permitidos apenas dentro da área da escola</p>
          </div>
          {geoStatus === 'idle' && (
            <button onClick={checkGeo} className="btn-secondary text-xs h-8">Verificar</button>
          )}
          {geoStatus === 'checking' && (
            <span className="text-xs text-gray-400 flex items-center gap-1.5">
              <span className="w-3 h-3 border border-gray-400 border-t-transparent rounded-full animate-spin" />
              Verificando...
            </span>
          )}
        </div>
        {geoStatus === 'ok' && (
          <div className="flex items-center gap-2 text-green-700 text-xs bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            Você está dentro da área permitida
          </div>
        )}
        {geoStatus === 'far' && (
          <div className="flex items-center gap-2 text-red-700 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            Você está fora da área da escola
          </div>
        )}
        {geoStatus === 'error' && (
          <div className="flex items-center gap-2 text-amber-700 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
            Não foi possível obter sua localização. Tente novamente para poder finalizar o pedido.
          </div>
        )}
      </div>

      <button onClick={placeOrder} disabled={placing || geoStatus !== 'ok'}
        className="btn-primary w-full h-11 text-base">
        {placing
          ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processando...</>
          : `Finalizar Pedido — ${formatCurrency(total)}`}
      </button>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}