// src/pages/RegisterPage.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'', serie:'', turma:'' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handle = async () => {
    setError('')
    if (!form.name || !form.email || !form.password || !form.serie || !form.turma) return setError('Preencha todos os campos.')
    if (!form.email.endsWith('@aluno.etec.sp.gov.br')) return setError('Use apenas email institucional (@aluno.etec.sp.gov.br).')
    if (form.password.length < 6) return setError('Senha deve ter ao menos 6 caracteres.')
    if (form.password !== form.confirm) return setError('As senhas não coincidem.')
    setLoading(true)
    try {
      await api.post('/auth/register', { name: form.name, email: form.email, password: form.password, serie: form.serie, turma: form.turma })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) { setError(err.response?.data?.error || 'Erro ao cadastrar.') }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Voltar ao login
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Criar conta</h1>
          <p className="mt-1 text-sm text-gray-500">Apenas emails institucionais são aceitos</p>
        </div>

        {success ? (
          <div className="card p-8 text-center space-y-3">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <svg width="20" height="20" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h3 className="font-semibold text-gray-900">Cadastro realizado!</h3>
            <p className="text-sm text-gray-500">Redirecionando para o login...</p>
          </div>
        ) : (
          <div className="card p-6 space-y-4">
            <div>
              <label className="form-label">Nome completo</label>
              <input className="input" type="text" placeholder="João da Silva" value={form.name} onChange={set('name')} />
            </div>
            <div>
              <label className="form-label">Email institucional</label>
              <input className="input" type="email" placeholder="joao@aluno.etec.sp.gov.br" value={form.email} onChange={set('email')} />
              <p className="mt-1 text-xs text-gray-400">Somente @aluno.etec.sp.gov.br</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Senha</label>
                <input className="input" type="password" placeholder="Mín. 6 caracteres" value={form.password} onChange={set('password')} />
              </div>
              <div>
                <label className="form-label">Confirmar senha</label>
                <input className="input" type="password" placeholder="••••••••" value={form.confirm} onChange={set('confirm')} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Série</label>
                <select className="select" value={form.serie} onChange={set('serie')}>
                  <option value="">Selecione</option>
                  {['1º EM','2º EM','3º EM'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Turma</label>
                <select className="select" value={form.turma} onChange={set('turma')}>
                  <option value="">Selecione</option>
                  {['A','B','C','D'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" className="flex-shrink-0"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                {error}
              </div>
            )}
            <button onClick={handle} disabled={loading} className="btn-primary w-full h-10">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Criando conta...</> : 'Criar conta'}
            </button>
            <p className="text-center text-sm text-gray-500">
              Já tem conta? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Entrar</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}