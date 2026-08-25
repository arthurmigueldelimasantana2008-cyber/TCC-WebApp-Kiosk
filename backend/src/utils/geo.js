const pontoEstaNoPoligono = (lat, lng, polygon) => {
  let dentro = false

  const n = polygon.length

  // O Postgres retorna colunas DECIMAL como string. Sem o parseFloat, o `+ xi`
  // no cálculo abaixo vira concatenação de string (não soma), quebrando o
  // resultado do ray casting silenciosamente.
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = parseFloat(polygon[i].longitude)
    const yi = parseFloat(polygon[i].latitude)

    const xj = parseFloat(polygon[j].longitude)
    const yj = parseFloat(polygon[j].latitude)

    const cruzaAresta =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi

    if (cruzaAresta) dentro = !dentro
  }

  return dentro
}

export { pontoEstaNoPoligono }
