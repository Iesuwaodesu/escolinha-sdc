'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export default function Dashboard() {
  const router = useRouter()
  const [alunos, setAlunos] = useState([])
  const [alunoSelecionado, setAlunoSelecionado] = useState(null)
  const [mensalidades, setMensalidades] = useState([])
  const [eventos, setEventos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function carregar() {
      // 1. Verifica usuário
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }

      // 2. Busca filhos
      const { data: dadosAlunos } = await supabase
        .from('alunos')
        .select('*')
        .eq('responsavel_id', user.id)
      
      if (dadosAlunos && dadosAlunos.length > 0) {
        setAlunos(dadosAlunos)
        setAlunoSelecionado(dadosAlunos[0]) 
      }

      // 3. Busca Eventos (Campeonatos/Treinos)
      const { data: dadosEventos } = await supabase
        .from('eventos')
        .select('*')
        .order('data_hora', { ascending: true })

      setEventos(dadosEventos || [])
      setLoading(false)
    }
    carregar()
  }, [])

  // Carrega financeiro quando troca de filho
  useEffect(() => {
    if (!alunoSelecionado) return
    async function carregarFinanceiro() {
      const { data } = await supabase
        .from('mensalidades')
        .select('*')
        .eq('aluno_id', alunoSelecionado.id)
      setMensalidades(data || [])
    }
    carregarFinanceiro()
  }, [alunoSelecionado])

  // Função de Inscrição
  async function inscrever(eventoId, nomeEvento) {
    if (!confirm(`Deseja inscrever ${alunoSelecionado.nome} no evento "${nomeEvento}"?`)) return;

    const { error } = await supabase
      .from('inscricoes')
      .insert({ evento_id: eventoId, aluno_id: alunoSelecionado.id })

    if (error) {
      alert('Erro: Talvez o aluno já esteja inscrito.')
    } else {
      alert('Inscrição confirmada com sucesso!')
    }
  }

  if (loading) return <div className="p-10 text-center text-gray-500">Carregando painel...</div>

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        
        {/* CABEÇALHO */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">⚽ Painel do Responsável</h1>
            <p className="text-gray-500 text-sm">Gerencie pagamentos e atividades</p>
          </div>
          <button 
            onClick={async () => { await supabase.auth.signOut(); router.push('/') }}
            className="text-sm text-red-600 hover:bg-red-50 px-3 py-1 rounded transition"
          >
            Sair
          </button>
        </div>

        {alunos.length === 0 ? (
          <div className="bg-yellow-100 p-4 rounded text-yellow-800">
            ⚠️ Nenhuma conta de aluno encontrada.
          </div>
        ) : (
          <>
            {/* SELETOR DE ALUNO */}
            <div className="mb-8">
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Atleta Selecionado</label>
              <select 
                className="w-full md:w-1/3 p-3 rounded-lg border border-gray-200 bg-white text-gray-700 font-medium shadow-sm focus:ring-2 focus:ring-green-500 outline-none"
                onChange={(e) => setAlunoSelecionado(alunos.find(a => a.id === e.target.value))}
              >
                {alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              
              {/* COLUNA 1: FINANCEIRO */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-800">
                  💰 Mensalidades
                </h2>
                {mensalidades.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">Tudo em dia! Nenhuma cobrança pendente.</p>
                ) : (
                  <div className="space-y-3">
                    {mensalidades.map(m => (
                      <div key={m.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div>
                          <p className="font-semibold text-gray-700 text-sm">Vencimento: {m.vencimento}</p>
                          <p className="text-xs text-gray-500">Valor: R$ {m.valor}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide ${
                          m.status === 'pago' ? 'bg-green-100 text-green-700' : 
                          m.status === 'atrasado' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {m.status.toUpperCase()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* COLUNA 2: EVENTOS */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
                <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-800">
                  🏆 Próximos Eventos
                </h2>
                {eventos.length === 0 ? (
                  <p className="text-gray-400 text-sm italic">Nenhum evento agendado no momento.</p>
                ) : (
                  <div className="space-y-4">
                    {eventos.map(evento => (
                      <div key={evento.id} className="border-l-4 border-green-500 pl-4 py-1">
                        <h3 className="font-bold text-gray-800 text-sm">{evento.titulo}</h3>
                        <p className="text-xs text-gray-500 mt-1">📅 {new Date(evento.data_hora).toLocaleString()}</p>
                        <p className="text-xs text-gray-400 mb-3">📍 {evento.local}</p>
                        <button 
                          onClick={() => inscrever(evento.id, evento.titulo)}
                          className="w-full bg-black hover:bg-gray-800 text-white text-xs font-bold py-2 rounded transition-colors"
                        >
                          Inscrever {alunoSelecionado?.nome.split(' ')[0]}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </div>
    </div>
  )
}