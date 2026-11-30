# Aves de Guatemala

Aplicación web móvil desarrollada con React que permite consultar las especies de aves registradas en Guatemala, visualizar sus fotografías, conocer su información taxonómica y escuchar sus sonidos.

## Datos del estudiante

- Nombre: Rubén Fernando Espinoza Fernández
- Carnet: 25008248

## Tecnologías utilizadas

- React
- Vite
- JavaScript
- CSS
- React Router DOM
- Lucide React
- Github
- Vercel

## Funcionalidades

- Pantalla de bienvenida con los datos del estudiante.
- Catálogo de aves con fotografías, familia taxonómica, nombre común y científico.
- Visualización de ubicaciones y autoría científica.
- Reproducción y selección de grabaciones.
- Agrupación de registros para evitar especies duplicadas.
- Paginación de resultados.
- Diseño adaptable a dispositivos móviles.

## Servicios REST

### Xeno-canto

Es la fuente principal de información del proyecto. Se utiliza para obtener los nombres de las aves, ubicaciones, autores de las grabaciones y archivos de audio.

La versión 2 de la API proporcionada en las instrucciones fue descontinuada, por lo que se utilizó la versión 3.

Endpoint utilizado:

https://xeno-canto.org/api/3/recordings?query=cnt:guatemala%20grp:birds

### GBIF

Se utiliza como servicio complementario para obtener fotografías, familias taxonómicas y autoría científica, debido a que estos datos no están disponibles en los registros de grabaciones de Xeno-canto.

https://api.gbif.org/v1/

## Estructura del proyecto

```text
aves-guatemala/
├── api/
│   └── birds.js
├── src/
│   ├── pages/
│   │   ├── Home.jsx
│   │   └── Birds.jsx
│   ├── QuetzalLogo.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── Birds.css
│   ├── index.css
│   └── main.jsx
├── package.json
├── vite.config.js
├── vercel.json
└── README.md
```

## Guía para compilar el código y ejecutarlo

### 1. Requisitos

- Node.js 24 LTS (recomendado).
- npm.
- Git.
- API Key de Xeno-canto.
- Conexión a Internet.

### 2. Clonar el repositorio

```bash
git clone https://github.com/Ruben-online/aves-guatemala.git
cd aves-guatemala
```

### 3. Instalar las dependencias

```bash
npm ci
```

### 4. Configurar la API Key

Crear un archivo `.env.local` en la raíz del proyecto:

```env
XENO_CANTO_API_KEY=TU_API_KEY
```

La clave se obtiene al crear una cuenta en https://xeno-canto.org/.

El archivo `.env.local` está excluido de Git para evitar que la clave sea publicada en el repositorio.

### 5. Ejecutar el proyecto

```bash
npm run dev
```

Abrir en el navegador:

http://localhost:5173/

### 6. Compilar el proyecto

```bash
npm run build
```

La compilación se genera en la carpeta `dist/`.

### 7. Verificar el código

```bash
npm run lint
```

## Despliegue

La aplicación está desplegada en Vercel. Se utiliza una función serverless ubicada en `api/birds.js` para consultar Xeno-canto sin exponer la API Key en el navegador.

Durante el desarrollo local, esta comunicación se realiza mediante el proxy configurado en Vite.

Para realizar un nuevo despliegue, es necesario configurar la variable de entorno `XENO_CANTO_API_KEY` en Vercel.

## Fuentes de información

- Xeno-canto: https://xeno-canto.org/
- GBIF: https://www.gbif.org/

Las fotografías y grabaciones pertenecen a sus respectivos autores y están sujetas a sus licencias originales.

---

Desarrollado por Rubén Fernando Espinoza Fernández, Guatemala, 2026.