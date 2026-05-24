// src/pages/LoginPage.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handle = async () => {
    if (!form.email || !form.password) { setError('Preencha email e senha.'); return }
    setError(''); setLoading(true)
    try {
      const user = await login(form.email, form.password)
      navigate(user.role === 'admin' ? '/admin' : '/menu', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Credenciais inválidas.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Painel esquerdo — branding */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-blue-600 p-10 text-white">
        <div>
          <div className="flex items-center gap-2.5 mb-16">
            <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
              <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7A1 1 0 007 17h10a1 1 0 00.95-.68L19 13M9 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" />
              </svg>
            </div>
            <span className="font-bold text-lg">TotemFood</span>
          </div>
          <h1 className="text-3xl font-bold leading-snug">Cantina escolar digital da ETEC</h1>
          <p className="mt-3 text-blue-200 text-sm leading-relaxed">Faça pedidos, acompanhe o status em tempo real e retire na cantina sem fila.</p>
        </div>
        <p className="text-blue-300 text-xs">© 2025 TotemFood — Projeto TCC ETEC</p>
      </div>

      {/* Formulário */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-2 mb-8">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
                <svg width="13" height="13" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.35 2.7A1 1 0 007 17h10M9 21a1 1 0 100-2 1 1 0 000 2zm10 0a1 1 0 100-2 1 1 0 000 2z" />
                </svg>
              </div>
              <span className="font-bold text-gray-900">TotemFood</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Entrar na conta</h2>
            <p className="mt-1 text-sm text-gray-500">Use seu email institucional da ETEC</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="form-label">Email institucional</label>
              <input className="input" type="email" placeholder="seu@aluno.etec.sp.gov.br" value={form.email} onChange={set('email')} onKeyDown={(e) => e.key === 'Enter' && handle()} autoFocus />
            </div>
            <div>
              <label className="form-label">Senha</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} onKeyDown={(e) => e.key === 'Enter' && handle()} />
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className="flex-shrink-0"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                {error}
              </div>
            )}

            <button onClick={handle} disabled={loading} className="btn-primary w-full h-10">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Entrando...</> : 'Entrar'}
            </button>

            <p className="text-center text-sm text-gray-500">
              Não tem conta?{' '}
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">Cadastrar-se</Link>
            </p>
          </div>

          {/* Demo hint */}
          <div className="mt-8 p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-500 space-y-1">
            <p className="font-semibold text-gray-700">Credenciais de demonstração</p>
            <p>Admin: admin@totemfood.com.br / admin123</p>
            <p>Aluno: ana@aluno.etec.sp.gov.br / aluno123</p>
          </div>
        </div>
      </div>
    </div>
  )
}