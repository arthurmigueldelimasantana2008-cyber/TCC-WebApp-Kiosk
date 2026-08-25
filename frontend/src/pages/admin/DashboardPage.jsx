import { useState, useEffect } from 'react'
import api from '../../services/api'
import StatCard from '../../components/ui/StatCard'
import Badge from '../../components/ui/Badge'
import { SkeletonStat, SkeletonTable } from '../../components/ui/Skeleton'
import { formatCurrency, formatDate, formatDateTime, ORDER_STATUS, STATUS_BADGE_VARIANT } from '../../utils/formatters'

const todayISO = () => new Date().toISOString().slice(0, 10)
const daysAgoISO = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10)

export default function DashboardPage() {
  const [summary, setSummary] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [from, setFrom] = useState(daysAgoISO(6))
  const [to, setTo] = useState(todayISO())
  const [period, setPeriod] = useState(null)
  const [periodLoading, setPeriodLoading] = useState(false)

  useEffect(() => {
    Promise.all([api.get('/users/reports/summary'), api.get('/orders')])
      .then(([s, o]) => { setSummary(s.data); setRecentOrders(o.data.data.slice(0, 8)) })
      .finally(() => setLoading(false))
  }, [])

  const fetchPeriod = () => {
    if (!from || !to) return
    setPeriodLoading(true)
    api.get(`/users/reports/period?from=${from}&to=${to}`)
      .then((r) => setPeriod(r.data))
      .finally(() => setPeriodLoading(false))
  }

  useEffect(() => { fetchPeriod() }, [])

  const statusMap = summary?.status_counts?.reduce((acc, s) => { acc[s.status] = s.total; return acc }, {}) || {}

  const icons = {
    money: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    orders: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>,
    chart: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>,
    users: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-0.5">Visão geral da operação da cantina</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />) : (
          <>
            <StatCard label="Receita Hoje" value={formatCurrency(summary?.receita_hoje || 0)} sub="faturamento do dia" color="blue" icon={icons.money} />
            <StatCard label="Pedidos Hoje" value={summary?.pedidos_hoje || 0} sub="pedidos registrados" color="amber" icon={icons.orders} />
            <StatCard label="Receita Total" value={formatCurrency(summary?.receita_total || 0)} sub="todos os tempos" color="green" icon={icons.chart} />
            <StatCard label="Alunos" value={summary?.total_alunos || 0} sub="cadastrados" color="purple" icon={icons.users} />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Status dos Pedidos</h3>
          {loading ? <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-lg" />)}</div> : (
            <div className="space-y-1">
              {Object.entries(ORDER_STATUS).map(([key, cfg]) => (
                <div key={key} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    <span className="text-sm text-gray-600">{cfg.label}</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">{statusMap[key] || 0}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Mais Vendidos</h3>
          {loading ? <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-7 rounded" />)}</div> : (
            summary?.top_produtos?.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">Sem vendas registradas</p>
            ) : (
              <div className="space-y-1">
                {summary?.top_produtos?.map((p, i) => (
                  <div key={p.product_name} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                    <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    <span className="text-sm text-gray-700 flex-1 truncate">{p.product_name}</span>
                    <span className="text-xs font-semibold text-gray-900 bg-gray-50 px-2 py-0.5 rounded">{p.total_vendido}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Alertas de Estoque</h3>
          {loading ? <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-8 rounded-lg" />)}</div> : (
            summary?.alerta_estoque?.esgotado?.length === 0 && summary?.alerta_estoque?.baixo?.length === 0 ? (
              <div className="text-center py-4">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                  <svg width="14" height="14" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-xs text-gray-400">Estoque normalizado</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {summary?.alerta_estoque?.esgotado?.map(p => (
                  <div key={p.id} className="flex items-center gap-2 p-2 bg-red-50 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                    <span className="text-xs text-red-700 flex-1 truncate font-medium">{p.name}</span>
                    <Badge variant="red">Esgotado</Badge>
                  </div>
                ))}
                {summary?.alerta_estoque?.baixo?.map(p => (
                  <div key={p.id} className="flex items-center gap-2 p-2 bg-amber-50 rounded-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                    <span className="text-xs text-amber-700 flex-1 truncate font-medium">{p.name}</span>
                    <Badge variant="amber">{p.stock} un</Badge>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>

      <div className="card p-4 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-semibold text-gray-800">Relatório por período</h3>
          <div className="flex items-center gap-2">
            <input type="date" className="input h-9 text-xs" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
            <span className="text-xs text-gray-400">até</span>
            <input type="date" className="input h-9 text-xs" value={to} min={from} max={todayISO()} onChange={(e) => setTo(e.target.value)} />
            <button onClick={fetchPeriod} disabled={periodLoading} className="btn-primary text-xs h-9 px-3">
              {periodLoading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
        </div>

        {periodLoading ? (
          <div className="skeleton h-24 rounded-lg" />
        ) : period ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-xs text-gray-500">Receita no período</span>
                <span className="text-sm font-bold text-gray-900">{formatCurrency(period.receita)}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-xs text-gray-500">Pedidos no período</span>
                <span className="text-sm font-bold text-gray-900">{period.pedidos}</span>
              </div>
              {period.por_dia.length > 0 && (
                <div className="max-h-40 overflow-y-auto divide-y divide-gray-50 border border-gray-100 rounded-lg">
                  {period.por_dia.map((d) => (
                    <div key={d.dia} className="flex items-center justify-between px-3 py-1.5 text-xs">
                      <span className="text-gray-500">{formatDate(d.dia)}</span>
                      <span className="text-gray-700">{d.pedidos} pedido{d.pedidos !== 1 ? 's' : ''}</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(d.receita)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2">Mais vendidos no período</p>
              {period.top_produtos.length === 0 ? (
                <p className="text-xs text-gray-400 py-4 text-center">Sem vendas no período</p>
              ) : (
                <div className="space-y-1">
                  {period.top_produtos.map((p, i) => (
                    <div key={p.product_name} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                      <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-[10px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                      <span className="text-sm text-gray-700 flex-1 truncate">{p.product_name}</span>
                      <span className="text-xs font-semibold text-gray-900 bg-gray-50 px-2 py-0.5 rounded">{p.total_vendido}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>

      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-sm font-semibold text-gray-800">Pedidos Recentes</h3>
        </div>
        {loading ? <SkeletonTable rows={5} cols={5} /> : recentOrders.length === 0 ? (
          <p className="text-center py-8 text-sm text-gray-400">Nenhum pedido encontrado</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Número', 'Aluno', 'Total', 'Pagamento', 'Status', 'Horário'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentOrders.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">#{o.order_number}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{o.user_name}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatCurrency(o.total)}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 uppercase">{o.payment_method}</td>
                    <td className="px-4 py-3"><Badge variant={STATUS_BADGE_VARIANT[o.status]} dot>{ORDER_STATUS[o.status]?.label}</Badge></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{formatDateTime(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}