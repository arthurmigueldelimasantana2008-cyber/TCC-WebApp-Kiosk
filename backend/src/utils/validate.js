// Sanitização/validação simples de texto vindo do cliente: remove espaços nas
// pontas e garante um tamanho razoável. React já escapa JSX por padrão (sem
// risco de XSS na renderização), mas validar tamanho evita dados absurdos
// chegando ao banco (nomes/descrições gigantes, só espaços, etc).
const sanitizeText = (value, { max = 255 } = {}) => {
  if (value === undefined || value === null) return { value: undefined, error: null }

  const trimmed = String(value).trim()

  if (trimmed.length > max) {
    return { value: null, error: `Texto muito longo (máximo ${max} caracteres).` }
  }

  return { value: trimmed, error: null }
}

export { sanitizeText }
