import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Birds() {
  const navigate = useNavigate()

  const [birds, setBirds] = useState([])
  const [totalSpecies, setTotalSpecies] = useState(0)
  const [totalRecordings, setTotalRecordings] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadBirds() {
      try {
        const response = await fetch('/api/birds', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('No fue posible obtener las aves.')
        }

        const data = await response.json()

        if (!Array.isArray(data.recordings)) {
          throw new Error('La API devolvió una respuesta inesperada.')
        }

        setBirds(data.recordings)
        setTotalSpecies(data.numSpecies)
        setTotalRecordings(data.numRecordings)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadBirds()

    return () => controller.abort()
  }, [])

  return (
    <main>
      <button onClick={() => navigate('/')}>
        Regresar
      </button>

      <h1>Aves de Guatemala</h1>

      {loading && (
        <p>Cargando información de las aves...</p>
      )}

      {error && (
        <p>{error}</p>
      )}

      {!loading && !error && (
        <>
          <p>Especies registradas: {totalSpecies}</p>

          <p>Grabaciones disponibles: {totalRecordings}</p>

          <p>Grabaciones cargadas: {birds.length}</p>

          {birds.map((bird) => (
            <article key={bird.id}>
              <h2>{bird.en}</h2>

              <p>
                Nombre científico: {bird.gen} {bird.sp}
              </p>

              <p>Ubicación: {bird.loc}</p>

              <p>País: {bird.cnt}</p>

              <p>Grabador: {bird.rec}</p>

              <hr />
            </article>
          ))}
        </>
      )}
    </main>
  )
}