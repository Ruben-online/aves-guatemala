import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  GraduationCap,
  UserRound,
  ExternalLink
} from 'lucide-react'

function QuetzalLogo() {
  return (
    <svg
      viewBox="0 0 120 140"
      width="100"
      height="116"
      role="img"
      aria-label="Quetzal, ave nacional de Guatemala"
    >
      {/* Cola larga */}
      <path
        d="M49 71 C32 94 42 120 17 134 C52 124 67 96 61 73Z"
        fill="#245C43"
      />

      <path
        d="M56 76 C48 100 58 121 35 137 C69 123 75 97 66 74Z"
        fill="#438A65"
      />

      {/* Cuerpo */}
      <path
        d="M40 42 C20 58 31 87 53 91 C78 94 94 66 76 43Z"
        fill="#238B65"
      />

      {/* Pecho rojo */}
      <path
        d="M71 42 C90 54 87 78 66 87 C57 74 60 55 71 42Z"
        fill="#C83F46"
      />

      {/* Ala */}
      <path
        d="M43 46 C25 62 35 83 51 84 C67 69 67 56 43 46Z"
        fill="#176347"
      />

      <path
        d="M43 53 C36 64 40 75 49 78"
        fill="none"
        stroke="#65B88C"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Cabeza */}
      <circle
        cx="70"
        cy="31"
        r="22"
        fill="#238B65"
      />

      {/* Cresta */}
      <path
        d="M49 25 C43 11 57 5 65 13 C71 2 85 11 87 24Z"
        fill="#176347"
      />

      {/* Pico */}
      <path
        d="M89 29 L105 35 L89 41Z"
        fill="#E5B84B"
      />

      {/* Ojo */}
      <circle
        cx="79"
        cy="28"
        r="4"
        fill="#19352A"
      />

      <circle
        cx="80"
        cy="27"
        r="1.3"
        fill="#FFFFFF"
      />

      {/* Patas */}
      <path
        d="M59 87 L57 96 M70 86 L70 96"
        stroke="#68786E"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Rama */}
      <path
        d="M39 99 Q66 91 96 99"
        stroke="#82664D"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export default function Home() {
  const navigate = useNavigate()

  const apiUrl =
    'https://xeno-canto.org/api/2/recordings?query=cnt:guatemala'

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
            Fuente de información
          </p>

          <p>
            Servicio REST de Xeno-canto
          </p>

          <a
            className="source-link"
            href={apiUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {apiUrl}
            <ExternalLink size={15} />
          </a>
        </footer>

      </section>
    </main>
  )
}