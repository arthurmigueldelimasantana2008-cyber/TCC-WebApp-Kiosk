import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export const useCategories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCategories = useCallback(async () => {
    setLoading(true); setError(null)
    try { const { data } = await api.get('/categories'); setCategories(data) }
    catch (err) { setError(err.response?.data?.error || 'Erro ao carregar.') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { fetchCategories() }, [fetchCategories])

  const createCategory = async (payload) => {
    const { data } = await api.post('/categories', payload)
    setCategories((c) => [...c, data])
    return data
  }

  const updateCategory = async (id, payload) => {
    const { data } = await api.put(`/categories/${id}`, payload)
    setCategories((c) => c.map((x) => x.id === id ? data : x))
    return data
  }

  const deleteCategory = async (id) => {
    await api.delete(`/categories/${id}`)
    setCategories((c) => c.filter((x) => x.id !== id))
  }

  const reorderCategories = async (orderedIds) => {
    setCategories((c) => orderedIds.map((id) => c.find((x) => x.id === id)))
    await api.put('/categories/reorder', { order: orderedIds })
  }

  return { categories, loading, error, fetchCategories, createCategory, updateCategory, deleteCategory, reorderCategories }
}
