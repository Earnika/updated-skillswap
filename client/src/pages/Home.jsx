import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [status, setStatus] = useState('')

  useEffect(() => {
    axios.get('/api/health')
      .then(res => setStatus(res.data.message || 'OK'))
      .catch(() => setStatus('API not reachable'))
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome to SkillSwap Network</h1>
      <p className="text-gray-600">Backend status: <span className="font-medium">{status}</span></p>
      <p className="text-gray-600">This is a starter scaffold using React + Vite + Tailwind.</p>
    </div>
  )
}
