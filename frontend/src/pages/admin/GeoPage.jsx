import { useState, useEffect } from 'react'
import api from '../../services/api'
import { useToast } from '../../hooks/useToast'
import Toast from '../../components/ui/Toast'

const EMPTY_POINT = { latitude: '', longitude: '' }

export default function GeoPage() {
  const { toast, showToast, hideToast } = useToast()
  const [points, setPoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)

  useEffect(() => {
    api.get('/users/geo/polygon')
      .then(r => {
        if (r.data.length > 0) {
          setPoints(r.data.map(p => ({ latitude: String(p.latitude), longitude: String(p.longitude) })))
        } else {
          setPoints(Array.from({ length: 6 }, () => ({ ...EMPTY_POINT })))
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const setPoint = (index, field, value) => {
    setPoints(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p))
  }

  const addPoint = () => setPoints(prev => [...prev, { ...EMPTY_POINT }])

  const removePoint = (index) => {
    if (points.length <= 3) { showToast('O polígono precisa ter ao menos 3 pontos.', 'error'); return }
    setPoints(prev => prev.filter((_, i) => i !== index))
  }

  const save = async () => {
    const valid = points.every(p => p.latitude !== '' && p.longitude !== '')
    if (!valid) { showToast('Preencha latitude e longitude de todos os pontos.', 'error'); return }
    if (points.length < 3) { showToast('O polígono precisa ter ao menos 3 pontos.', 'error'); return }

    setSaving(true)
    try {
      await api.put('/users/geo/polygon', {
        points: points.map(p => ({ latitude: parseFloat(p.latitude), longitude: parseFloat(p.longitude) }))
      })
      showToast('Área salva com sucesso!')
    } catch (err) {
      showToast(err.response?.data?.error || 'Erro ao salvar.', 'error')
    } finally { setSaving(false) }
  }

  const testLocation = () => {
    setTesting(true)
    setTestResult(null)
    if (!navigator.geolocation) {
      showToast('Geolocalização não suportada neste navegador.', 'error')
      setTesting(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { data } = await api.post('/users/geo/check', {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          })
          setTestResult({
            dentro: data.dentro,
            lat: pos.coords.latitude.toFixed(6),
            lng: pos.coords.longitude.toFixed(6),
          })
        } catch {
          showToast('Erro ao verificar localização.', 'error')
        } finally { setTesting(false) }
      },
      () => {
        showToast('Não foi possível obter sua localização. Verifique as permissões do navegador.', 'error')
        setTesting(false)
      },
      { timeout: 10000 }
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Área Geográfica</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Defina o polígono da área permitida para realização de pedidos
        </p>
      </div>

      {/* Explicação */}
      <div className="card p-4 bg-blue-50 border-blue-200 space-y-2">
        <h3 className="text-sm font-semibold text-blue-900">Como funciona</h3>
        <ul className="text-xs text-blue-700 space-y-1 leading-relaxed">
          <li>• Cadastre os pontos GPS que formam o contorno da área da escola</li>
          <li>• O sistema usa algoritmo Ray Casting para verificar se o aluno está dentro</li>
          <li>• Pedidos só podem ser feitos de dentro dessa área</li>
          <li>• Para obter coordenadas: abra o Google Maps, clique com botão direito no ponto e copie as coordenadas</li>
        </ul>
      </div>

      {loading ? (
        <div className="card p-6 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-10 rounded-lg" />)}
        </div>
      ) : (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800">Pontos do polígono ({points.length} pontos)</h3>
            <button onClick={addPoint} className="btn-ghost text-xs text-blue-600">
              <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Adicionar ponto
            </button>
          </div>

          <div className="space-y-2">
            {points.map((point, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {index + 1}
                </span>
                <div className="grid grid-cols-2 gap-2 flex-1">
                  <input
                    className="input"
                    type="number"
                    step="0.000001"
                    placeholder="Latitude (ex: -23.5505)"
                    value={point.latitude}
                    onChange={e => setPoint(index, 'latitude', e.target.value)}
                  />
                  <input
                    className="input"
                    type="number"
                    step="0.000001"
                    placeholder="Longitude (ex: -46.6333)"
                    value={point.longitude}
                    onChange={e => setPoint(index, 'longitude', e.target.value)}
                  />
                </div>
                <button
                  onClick={() => removePoint(index)}
                  className="text-gray-300 hover:text-red-400 transition-colors flex-shrink-0"
                  title="Remover ponto">
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <button onClick={save} disabled={saving} className="btn-primary">
              {saving ? 'Salvando...' : 'Salvar polígono'}
            </button>
          </div>
        </div>
      )}

      {/* Testar localização */}
      <div className="card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-800">Testar localização atual</h3>
        <p className="text-xs text-gray-500">
          Clique no botão abaixo para verificar se a sua localização atual está dentro da área configurada.
        </p>
        <button onClick={testLocation} disabled={testing} className="btn-secondary">
          {testing ? (
            <><span className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />Obtendo localização...</>
          ) : (
            <>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Testar minha localização
            </>
          )}
        </button>

        {testResult && (
          <div className={`flex items-start gap-3 p-3 rounded-xl border ${
            testResult.dentro
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              testResult.dentro ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {testResult.dentro ? (
                <svg width="14" height="14" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              ) : (
                <svg width="14" height="14" fill="none" stroke="#dc2626" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              )}
            </div>
            <div>
              <p className={`text-sm font-semibold ${testResult.dentro ? 'text-green-800' : 'text-red-800'}`}>
                {testResult.dentro ? 'Dentro da área permitida' : 'Fora da área da escola'}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Lat: {testResult.lat} | Lng: {testResult.lng}
              </p>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast {...toast} onClose={hideToast} />}
    </div>
  )
}