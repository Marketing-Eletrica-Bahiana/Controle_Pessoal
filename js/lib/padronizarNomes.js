// "Padronizar nomes" (pedido de 16/12/2026): põe no padrão "Ubirajara Martins Costa" (padronizarNome) os nomes que já
// estavam gravados: colaboradores, eletricistas (e o nome do vendedor), Outras pessoas, pessoas e contato das marcas, e o
// nome copiado em cada presença das listas. Regras puras; a tela fica em js/telas/padronizarNomes.js.
import { padronizarNome } from './texto.js'

// O nome no padrão, ou null quando já está (ou é vazio).
const nomeNovo = (nome) => {
  const novo = padronizarNome(nome)
  return novo && novo !== nome ? novo : null
}

// dados: as coleções lidas; presencas vêm da leitura em grupo, cada uma com paiId (o ID da lista).
// Devolve { operacoes (para gravarLote), conta, exemplos ([antes, depois], até 5), pessoas (nomes de cadastro que
// mudam), naListas (presenças que mudam) }.
export function mudancasDeNomes({ colaboradores = [], eletricistas = [], outrasPessoas = [], fornecedores = [], presencas = [] }) {
  const operacoes = []
  const exemplos = []
  const conta = { colaboradores: 0, eletricistas: 0, outrasPessoas: 0, pessoasDasMarcas: 0, presencas: 0 }
  const anotar = (antes, depois) => {
    if (exemplos.length < 5 && !exemplos.some(([a]) => a === antes)) exemplos.push([antes, depois])
  }
  const atualizar = (caminho, dados) => operacoes.push({ tipo: 'atualizar', caminho, dados })

  for (const c of colaboradores) {
    const novo = nomeNovo(c.nome)
    if (!novo) continue
    atualizar(`colaboradores/${c.id}`, { nome: novo })
    conta.colaboradores++
    anotar(c.nome, novo)
  }
  for (const e of eletricistas) {
    const dados = {}
    const novo = nomeNovo(e.nome)
    if (novo) {
      dados.nome = novo
      conta.eletricistas++
      anotar(e.nome, novo)
    }
    const vendedor = nomeNovo(e.vendedorNome)
    if (vendedor) dados.vendedorNome = vendedor
    if (Object.keys(dados).length) atualizar(`eletricistas/${e.id}`, dados)
  }
  for (const o of outrasPessoas) {
    const novo = nomeNovo(o.nome)
    if (!novo) continue
    atualizar(`outrasPessoas/${o.id}`, { nome: novo })
    conta.outrasPessoas++
    anotar(o.nome, novo)
  }
  for (const f of fornecedores) {
    const dados = {}
    let mudou = 0
    const pessoas = (f.pessoas ?? []).map((p) => {
      const novo = nomeNovo(p.nome)
      if (!novo) return p
      mudou++
      anotar(p.nome, novo)
      return { ...p, nome: novo }
    })
    if (mudou) dados.pessoas = pessoas
    const contato = nomeNovo(f.contatoNome)
    if (contato) {
      dados.contatoNome = contato
      mudou++
    }
    if (Object.keys(dados).length) {
      atualizar(`fornecedores/${f.id}`, dados)
      conta.pessoasDasMarcas += mudou
    }
  }
  for (const p of presencas) {
    const novo = nomeNovo(p.nome)
    if (!novo || !p.paiId) continue
    atualizar(`listas/${p.paiId}/presencas/${p.id}`, { nome: novo })
    conta.presencas++
    anotar(p.nome, novo)
  }
  const pessoas = conta.colaboradores + conta.eletricistas + conta.outrasPessoas + conta.pessoasDasMarcas
  return { operacoes, conta, exemplos, pessoas, naListas: conta.presencas }
}
