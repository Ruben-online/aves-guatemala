import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  UserRound,
  ExternalLink,
} from 'lucide-react'

import QuetzalLogo from '../QuetzalLogo'

export default function Home() {
  const navigate = useNavigate()

  return (
    <main className="home-page">
      <section className="welcome-card">

        <div className="brand-icon">
          <QuetzalLogo />
        </div>

        <span className="eyebrow">
          BIODIVERSIDAD DE GUATEMALA
        </span>

        <h1>¡Bienvenido!</h1>

        <p className="welcome-description">
          Descubre la diversidad de aves de Guatemala,
          conoce sus características y escucha sus sonidos.
        </p>

        <div className="student-information">

          <div className="student-item">
            <UserRound size={24} />

            <div>
              <span>Estudiante</span>
              <strong>
                Rubén Fernando Espinoza Fernández
              </strong>
            </div>
          </div>

          <div className="student-item">
            <GraduationCap size={25} />

            <div>
              <span>Carnet</span>
              <strong>25008248</strong>
            </div>
          </div>

        </div>

        <button
          className="load-button"
          onClick={() => navigate('/aves')}
        >
          Cargar
          <ArrowRight size={23} />
        </button>

        <footer className="data-source">

          <p className="source-title">
            Fuentes de información
          </p>

          <p>Xeno-canto — API v3</p>

          <a
            className="source-link"
            href="https://xeno-canto.org/explore/api"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://xeno-canto.org/api/3/recordings?query=cnt:guatemala
            <ExternalLink size={15} />
          </a>

          <p style={{ marginTop: 16 }}>
            Información taxonómica y fotografías
          </p>

          <a
            className="source-link"
            href="https://api.gbif.org/v1/"
            target="_blank"
            rel="noopener noreferrer"
          >
            https://api.gbif.org/v1/
            <ExternalLink size={15} />
          </a>

        </footer>

      </section>
    </main>
  )
}