'use client'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

// Aqui criamos a conexão manualmente para evitar erros de versão
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) {
      alert('Erro: ' + error.message)
    } else {
      router.push('/dashboard') 
    }
    setLoading(false)
  }

  const handleCadastro = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: 'Novo Responsável' }
      }
    })
    if (error) alert(error.message)
    else alert('Verifique seu email para confirmar o cadastro!')
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-sm bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">⚽ Escolinha App</h1>
        
        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
        <input 
          type="email"
          className="w-full p-2 mb-4 border rounded text-black outline-none focus:ring-2 focus:ring-green-500"
          onChange={e => setEmail(e.target.value)}
        />
        
        <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
        <input 
          type="password"
          className="w-full p-2 mb-6 border rounded text-black outline-none focus:ring-2 focus:ring-green-500"
          onChange={e => setPassword(e.target.value)}
        />
        
        <button 
          onClick={handleLogin} 
          disabled={loading}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold p-2 rounded mb-3 transition-colors"
        >
          {loading ? 'Entrando...' : 'Entrar'}
        </button>
        
        <button 
          onClick={handleCadastro}
          disabled={loading}
          className="w-full bg-white border border-gray-300 text-gray-700 p-2 rounded hover:bg-gray-50 transition-colors"
        >
          Criar Conta
        </button>
      </div>
    </div>
  )
}