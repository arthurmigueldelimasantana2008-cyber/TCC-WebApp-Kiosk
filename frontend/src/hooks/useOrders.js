import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export const useOrders = ({ adminAll = false } = {}) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchOrders = useCallback(async (statusFilter = '') => {
    setLoading(true); setError(null)
    try {
      const endpoint = adminAll
        ? `/orders${statusFilter ? `?status=${statusFilter}` : ''}`
        : '/orders/mine'
      const { data } = await api.get(endpoint)
      setOrders(data)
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

  return { orders, loading, error, fetchOrders, createOrder, advanceStatus, cancelOrder }
}