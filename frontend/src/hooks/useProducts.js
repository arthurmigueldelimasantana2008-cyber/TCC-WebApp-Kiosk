import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export const useProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProducts = useCallback(async () => {
    setLoading(true); setError(null)
    try { const { data } = await api.get('/products'); setProducts(data) }
    catch (err) { setError(err.response?.data?.error || 'Erro ao carregar.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

  const createProduct = async (payload) => {
    const { data } = await api.post('/products', payload)
    setProducts((p) => [...p, data])
    return data
  }

  const updateProduct = async (id, payload) => {
    const { data } = await api.put(`/products/${id}`, payload)
    setProducts((p) => p.map((x) => x.id === id ? data : x))
    return data
  }

  const deleteProduct = async (id) => {
    await api.delete(`/products/${id}`)
    setProducts((p) => p.filter((x) => x.id !== id))
  }

  const restockProduct = async (id, quantity) => {
    const { data } = await api.patch(`/products/${id}/stock`, { quantity })
    setProducts((p) => p.map((x) => x.id === id ? { ...x, stock: data.stock_atual, available: true } : x))
    return data
  }

  return { products, loading, error, fetchProducts, createProduct, updateProduct, deleteProduct, restockProduct }
}