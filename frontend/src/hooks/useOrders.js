import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export const useOrders = ({ adminAll = false } = {}) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchOrders = useCallback(async (statusFilter = '', pageArg = 1) => {
    setLoading(true); setError(null)
    try {
      if (adminAll) {
        const params = new URLSearchParams({ page: String(pageArg) })
        if (statusFilter) params.set('status', statusFilter)
        const { data } = await api.get(`/orders?${params}`)
        setOrders(data.data)
        setPage(data.page)
        setTotalPages(data.totalPages)
      } else {
        const { data } = await api.get('/orders/mine')
        setOrders(data)
      }
    } catch (err) { setError(err.response?.data?.error || 'Erro ao carregar.') }
    finally { setLoading(false) }
  }, [adminAll])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const createOrder = async (payload) => {
    const { data } = await api.post('/orders', payload)
    setOrders((p) => [data, ...p])
    return data
  }

  const advanceStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status`, { status })
    setOrders((p) => p.map((o) => o.id === id ? { ...o, status } : o))
  }

  const cancelOrder = async (id) => {
    await api.patch(`/orders/${id}/cancel`)
    setOrders((p) => p.map((o) => o.id === id ? { ...o, status: 'cancelado' } : o))
  }

  return { orders, loading, error, fetchOrders, createOrder, advanceStatus, cancelOrder, page, totalPages }
}