import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bird,
  LoaderCircle,
  AlertCircle,
  ExternalLink,
  AudioLines,
  ChevronDown,
} from 'lucide-react'

import QuetzalLogo from '../QuetzalLogo'
import '../Birds.css'

const GBIF_API = 'https://api.gbif.org/v1'
const speciesCache = new Map()

/* =========================
   Consultas a GBIF
   ========================= */

async function getJson(url) {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error('No fue posible obtener la información.')
  }

  return response.json()
}

function getSpeciesInformation(scientificName) {
  if (!speciesCache.has(scientificName)) {
    const request = loadSpeciesInformation(scientificName)
      .catch((error) => {
        speciesCache.delete(scientificName)
        throw error
      })

    speciesCache.set(scientificName, request)
  }

  return speciesCache.get(scientificName)
}

async function loadSpeciesInformation(scientificName) {
  const params = new URLSearchParams({
    name: scientificName,
    kingdom: 'Animalia',
    class: 'Aves',
    strict: 'true',
  })

  const match = await getJson(
    `${GBIF_API}/species/match?${params}`
  )

  if (
    !match.usageKey ||
    match.matchType !== 'EXACT' ||
    match.rank !== 'SPECIES'
  ) {
    return {}
  }

  const taxonKey = match.acceptedUsageKey || match.usageKey

  const details = await getJson(
    `${GBIF_API}/species/${taxonKey}`
  )

  let image = null

  try {
    const mediaParams = new URLSearchParams({
      taxonKey: String(taxonKey),
      mediaType: 'StillImage',
      basisOfRecord: 'HUMAN_OBSERVATION',
      limit: '20',
    })

    const occurrences = await getJson(
      `${GBIF_API}/occurrence/search?${mediaParams}`
    )

    for (const occurrence of occurrences.results || []) {
      const photo = occurrence.media?.find((media) => {
        const license = String(media.license || '')

        return (
          media.type === 'StillImage' &&
          media.identifier?.startsWith('https://') &&
          (
            license.includes('creativecommons.org/licenses/') ||
            license.includes('creativecommons.org/publicdomain/')
          )
        )
      })

      if (photo) {
        image = {
          url: photo.identifier,
          credit:
            photo.creator ||
            photo.rightsHolder ||
            'Consultar registro original',
          license: photo.license,
          source: `https://www.gbif.org/occurrence/${occurrence.key}`,
        }

        break
      }
    }
  } catch {
    // La fotografía es opcional.
  }

  return {
    family: details.family || match.family,
    authorship: details.authorship,
    image,
    source: `https://www.gbif.org/species/${taxonKey}`,
  }
}

/* =========================
   Agrupar especies
   ========================= */

function groupBirds(recordings) {
  const species = new Map()
  const recordingIds = new Set()

  for (const bird of recordings) {
    if (
      bird.grp !== 'birds' ||
      !bird.gen ||
      !bird.sp ||
      recordingIds.has(bird.id)
    ) {
      continue
    }

    recordingIds.add(bird.id)

    const scientificName = `${bird.gen} ${bird.sp}`
    const key = scientificName.toLowerCase()

    if (!species.has(key)) {
      species.set(key, {
        key,
        scientificName,
        commonName: bird.en || scientificName,
        locations: new Set(),
        recordings: [],
      })
    }

    const currentSpecies = species.get(key)

    const location = bird.loc?.trim()

    if (location) {
      currentSpecies.locations.add(location)
    }

    currentSpecies.recordings.push(bird)
  }

  return Array.from(species.values()).map((bird) => ({
    ...bird,
    locations: Array.from(bird.locations),
  }))
}

/* =========================
   Consultar Xeno-canto
   ========================= */

async function getBirdsPage(page, signal) {
  const response = await fetch(
    `/api/birds?page=${page}`,
    { signal }
  )

  if (!response.ok) {
    throw new Error('No fue posible cargar las aves.')
  }

  const data = await response.json()

  if (!Array.isArray(data.recordings)) {
    throw new Error('Respuesta inesperada de la API.')
  }

  return data
}

/* =========================
   Tarjeta de cada especie
   ========================= */

function BirdCard({ bird }) {
  const [information, setInformation] = useState(null)
  const [imageError, setImageError] = useState(false)
  const [selectedRecording, setSelectedRecording] = useState('')
  const [showLocations, setShowLocations] = useState(false)

  useEffect(() => {
    let active = true

    getSpeciesInformation(bird.scientificName)
      .then((data) => {
        if (active) {
          setInformation(data)
        }
      })
      .catch(() => {
        if (active) {
          setInformation({})
        }
      })

    return () => {
      active = false
    }
  }, [bird.scientificName])

  const audioRecordings = bird.recordings.filter(
    (recording) => recording.file
  )

  const currentRecording =
    audioRecordings.find(
      (recording) => recording.id === selectedRecording
    ) ||
    audioRecordings[0] ||
    bird.recordings[0]

  const photo = information?.image

  const visibleLocations = showLocations
    ? bird.locations
    : bird.locations.slice(0, 3)

  return (
    <article className="bird-card">

      {/* Fotografía única */}

      <div className="bird-photo">

        {photo && !imageError ? (
          <img
            src={photo.url}
            alt={bird.commonName}
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="bird-photo-placeholder">
            <Bird size={56} strokeWidth={1.4} />

            <span>
              {information === null
                ? 'Buscando fotografía...'
                : 'Fotografía no disponible'}
            </span>
          </div>
        )}

      </div>

      {photo && !imageError && (
        <div className="photo-credit">

          <a
            href={photo.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fotografía: {photo.credit}
          </a>

          {' · '}

          <a
            href={photo.license}
            target="_blank"
            rel="noopener noreferrer"
          >
            Licencia
          </a>

        </div>
      )}

      <div className="bird-card-content">

        {/* Familia y nombre */}

        <div className="bird-family">
          {information === null
            ? 'Consultando familia...'
            : information.family || 'Familia no disponible'}
        </div>

        <h2>{bird.commonName}</h2>

        <p className="scientific-name">
          {bird.scientificName}
        </p>

        {/* Información de la especie */}

        <div className="bird-details">

          <div className="bird-detail">
            <span>
              {bird.locations.length === 1
                ? 'Ubicación'
                : 'Ubicaciones registradas'}
            </span>

            <div className="bird-locations">

              {visibleLocations.length > 0 ? (
                visibleLocations.map((location) => (
                  <strong key={location}>
                    {location}
                  </strong>
                ))
              ) : (
                <strong>No disponible</strong>
              )}

            </div>

            {bird.locations.length > 3 && (
              <button
                type="button"
                className="locations-button"
                aria-expanded={showLocations}
                onClick={() =>
                  setShowLocations((value) => !value)
                }
              >
                {showLocations
                  ? 'Ver menos ubicaciones'
                  : `Ver las ${bird.locations.length} ubicaciones`}

                <ChevronDown
                  size={16}
                  className={
                    showLocations ? 'chevron-open' : ''
                  }
                />
              </button>
            )}

          </div>

          <div className="bird-detail">

            <span>Autoría científica</span>

            <strong>
              {information === null
                ? 'Consultando...'
                : information.authorship || 'No disponible'}
            </strong>

          </div>

        </div>

        {/* Grabaciones disponibles */}

        {audioRecordings.length > 0 && (
          <div className="bird-audio">

            <div className="bird-audio-title">
              <AudioLines size={22} />

              <span>Escuchar sonido</span>
            </div>

            <p className="recordings-count">
              {audioRecordings.length}{' '}
              {audioRecordings.length === 1
                ? 'grabación disponible'
                : 'grabaciones disponibles'}
            </p>

            {audioRecordings.length > 1 && (
              <div className="recording-selector">

                <label htmlFor={`recording-${bird.key}`}>
                  Seleccionar grabación
                </label>

                <select
                  id={`recording-${bird.key}`}
                  value={currentRecording.id}
                  onChange={(event) =>
                    setSelectedRecording(event.target.value)
                  }
                >
                  {audioRecordings.map((recording, index) => (
                    <option
                      key={recording.id}
                      value={recording.id}
                    >
                      {index + 1}.{' '}
                      {recording.loc || 'Ubicación no disponible'}
                    </option>
                  ))}
                </select>

              </div>
            )}

            <audio
              key={currentRecording.id}
              controls
              preload="none"
              src={currentRecording.file}
              aria-label={`Sonido de ${bird.commonName}`}
            />

            <div className="recording-author">
              Grabación de{' '}
              <strong>
                {currentRecording.rec || 'Autor no disponible'}
              </strong>
            </div>

          </div>
        )}

        {/* Fuentes */}

        <div className="bird-sources">

          {currentRecording?.url && (
            <a
              href={currentRecording.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Xeno-canto
              <ExternalLink size={14} />
            </a>
          )}

          {currentRecording?.lic && (
            <a
              href={currentRecording.lic}
              target="_blank"
              rel="noopener noreferrer"
            >
              Licencia del audio
            </a>
          )}

          {information?.source && (
            <a
              href={information.source}
              target="_blank"
              rel="noopener noreferrer"
            >
              GBIF
              <ExternalLink size={14} />
            </a>
          )}

        </div>

      </div>

    </article>
  )
}

/* =========================
   Pantalla principal
   ========================= */

export default function Birds() {
  const navigate = useNavigate()

  const [recordings, setRecordings] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [moreError, setMoreError] = useState('')

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [visibleCount, setVisibleCount] = useState(10)

  useEffect(() => {
    const controller = new AbortController()

    async function loadBirds() {
      try {
        const data = await getBirdsPage(
          1,
          controller.signal
        )

        setRecordings(data.recordings)
        setTotalPages(Number(data.numPages) || 1)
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

  const birds = groupBirds(recordings)

  const hasMore =
    visibleCount < birds.length ||
    page < totalPages

  async function loadMoreBirds() {
    if (loadingMore) {
      return
    }

    setMoreError('')

    if (visibleCount < birds.length) {
      setVisibleCount((count) => count + 10)
      return
    }

    if (page >= totalPages) {
      return
    }

    setLoadingMore(true)

    try {
      const nextPage = page + 1

      const data = await getBirdsPage(nextPage)

      setRecordings((previous) => [
        ...previous,
        ...data.recordings,
      ])

      setPage(nextPage)
      setTotalPages(Number(data.numPages) || totalPages)
      setVisibleCount((count) => count + 10)

    } catch (err) {
      setMoreError(err.message)

    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <main className="birds-page">

      <div className="birds-container">

        {/* Encabezado */}

        <header className="birds-header">

          <button
            className="back-button"
            onClick={() => navigate('/')}
          >
            <ArrowLeft size={22} />
            Regresar
          </button>

          <div className="birds-logo">
            <QuetzalLogo />
          </div>

          <span className="birds-eyebrow">
            BIODIVERSIDAD DE GUATEMALA
          </span>

          <h1>Aves de Guatemala</h1>

          <p>
            Conoce nuestras aves y sus sonidos.
          </p>

        </header>

        {/* Estado de carga */}

        {loading && (
          <div className="birds-feedback" role="status">

            <LoaderCircle
              size={38}
              className="loading-spinner"
            />

            <h2>Cargando aves...</h2>

            <p>Consultando Xeno-canto.</p>

          </div>
        )}

        {/* Estado de error */}

        {error && (
          <div className="birds-feedback" role="alert">

            <AlertCircle size={38} />

            <h2>No se pudieron cargar las aves</h2>

            <p>{error}</p>

            <button
              className="more-button"
              onClick={() => window.location.reload()}
            >
              Intentar nuevamente
            </button>

          </div>
        )}

        {!loading && !error && (
          <>
            <section className="birds-list">

              {birds.length === 0 && (
                <div className="birds-feedback">
                  No se encontraron especies.
                </div>
              )}

              {birds.slice(0, visibleCount).map((bird) => (
                <BirdCard
                  key={bird.key}
                  bird={bird}
                />
              ))}

            </section>

            {moreError && (
              <p className="pagination-error" role="alert">
                {moreError}
              </p>
            )}

            {hasMore && (
              <button
                className="more-button"
                disabled={loadingMore}
                onClick={loadMoreBirds}
              >
                {loadingMore ? (
                  <>
                    <LoaderCircle
                      size={20}
                      className="loading-spinner"
                    />
                    Cargando...
                  </>
                ) : (
                  'Cargar más especies'
                )}
              </button>
            )}

            <p className="birds-counter">
              Mostrando {Math.min(visibleCount, birds.length)}
              {' '}especies diferentes
            </p>
          </>
        )}

        {/* Fuentes de información */}

        <footer className="birds-page-footer">

          <p>Fuentes de información</p>

          <a
            href="https://xeno-canto.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Xeno-canto
          </a>

          {' · '}

          <a
            href="https://www.gbif.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            GBIF
          </a>

        </footer>

      </div>

    </main>
  )
}