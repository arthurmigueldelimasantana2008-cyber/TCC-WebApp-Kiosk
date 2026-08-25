export const formatCurrency = (v) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0)

export const formatDate = (iso) => new Date(iso).toLocaleDateString('pt-BR')

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

export const formatDateTime = (iso) => `${formatDate(iso)} às ${formatTime(iso)}`

export const isCantinOpen = () => {
  const now = new Date()
  const mins = now.getHours() * 60 + now.getMinutes()
  return mins >= 540 && mins <= 930
}

export const ORDER_STATUS = {
  recebido:   { label: 'Recebido',   dot: 'bg-blue-500',  border: 'border-l-blue-500' },
  preparando: { label: 'Preparando', dot: 'bg-amber-500', border: 'border-l-amber-500' },
  pronto:     { label: 'Pronto',     dot: 'bg-green-500', border: 'border-l-green-500' },
  entregue:   { label: 'Entregue',   dot: 'bg-gray-400',  border: 'border-l-gray-300' },
  cancelado:  { label: 'Cancelado',  dot: 'bg-red-500',   border: 'border-l-red-300' },
}

export const STATUS_BADGE_VARIANT = {
  recebido: 'blue', preparando: 'amber', pronto: 'green', entregue: 'gray', cancelado: 'red',
}

export const NEXT_STATUS = {
  recebido: 'preparando', preparando: 'pronto', pronto: 'entregue',
}