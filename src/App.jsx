import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Birds from './pages/Birds'
import './App.css'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/aves" element={<Birds />} />
    </Routes>
  )
}