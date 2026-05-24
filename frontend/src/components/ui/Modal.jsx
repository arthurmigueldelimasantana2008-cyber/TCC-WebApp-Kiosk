import { useEffect } from 'react'

export default function Modal({
  open, title, description,
  confirmLabel = 'Confirmar', cancelLabel = 'Cancelar',
  variant = 'default', onConfirm, onCancel,
  loading = false, children,
}) {
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onCancel?.() }
    if (open) document.addEventListener('keydown', fn)
    return () => document.removeEventListener('keydown', fn)
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {description && <p className="mt-1 text-sm text-gray-500 leading-relaxed">{description}</p>}
        </div>
        {children}
        <div className="flex gap-2 justify-end">
          <button onClick={onCancel} className="btn-secondary" disabled={loading}>{cancelLabel}</button>
          <button onClick={onConfirm} disabled={loading} className={variant === 'danger' ? 'btn-danger' : 'btn-primary'}>
            {loading ? 'Aguarde...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}