// Ramais (aba Ramal): o telefone fixo da empresa de cada colaborador e de cada setor.
// - Colaborador: campos `ramal` ("3159") e `telefoneFixo` (só números com DDD, 10) no próprio cadastro. O `telefone`
//   do cadastro continua sendo o contato pessoal.
// - Setor: lista `ramais` ([{ id, nome, loja, ramal, telefoneFixo }]) no documento do setor, para os números que são
//   do setor e não de uma pessoa (Recebimento, Depósito, Transporte...).
// O ramal é o final do telefone fixo: (71) 3496-3159 tem o ramal 3159.
import { LOJAS } from '../config.js'
import { formatarWhatsapp } from './contato.js'
import { combinaBusca, compararTexto, limparEspacos, normalizar } from './texto.js'

export const TIPOS_DE_RAMAL = [
  { valor: 'colaborador', rotulo: 'Colaboradores' },
  { valor: 'setor', rotulo: 'Setores' },
]

export const LIMITE_DO_NOME_DO_RAMAL = 60

// Só os números. '' quando vazio; null quando não parece um ramal (de 2 a 6 números).
export function normalizarRamal(texto) {
  const numeros = String(texto ?? '').replace(/\D/g, '')
  if (!numeros) return ''
  return numeros.length >= 2 && numeros.length <= 6 ? numeros : null
}

// Telefone fixo com DDD (10 números), com ou sem máscara, +55 ou 0 na frente. '' quando vazio; null quando não é um
// fixo (celular, sem DDD ou incompleto).
export function normalizarTelefoneFixo(texto) {
  let numeros = String(texto ?? '').replace(/\D/g, '')
  if (!numeros) return ''
  if (numeros.length === 12 && numeros.startsWith('55')) numeros = numeros.slice(2)
  if (numeros.length === 11 && numeros.startsWith('0')) numeros = numeros.slice(1)
  if (numeros.length !== 10 || numeros[0] === '0' || numeros[1] === '0' || !'2345'.includes(numeros[2])) return null
  return numeros
}

export const ramalDoTelefone = (telefoneFixo) => (/^\d{10}$/.test(telefoneFixo ?? '') ? telefoneFixo.slice(-4) : '')

// "(71) 3496-3159".
export const formatarTelefoneFixo = (telefoneFixo) => formatarWhatsapp(telefoneFixo)

export const temRamal = (item) => Boolean(item?.ramal || item?.telefoneFixo)

// Pelo menos um dos dois. Sem ramal, ele sai do final do telefone fixo.
function lerNumeros(entrada, erros) {
  const telefoneFixo = normalizarTelefoneFixo(entrada.telefoneFixo)
  let ramal = normalizarRamal(entrada.ramal)
  if (telefoneFixo === null) erros.telefoneFixo = 'Use o telefone fixo com DDD, por exemplo (71) 3496-3159.'
  if (ramal === null) erros.ramal = 'O ramal tem só números, por exemplo 3159.'
  if (ramal === '' && telefoneFixo) ramal = ramalDoTelefone(telefoneFixo)
  if (!ramal && !telefoneFixo && !erros.ramal && !erros.telefoneFixo) erros.ramal = 'Informe o ramal ou o telefone fixo.'
  return { ramal: ramal ?? '', telefoneFixo: telefoneFixo ?? '' }
}

export function validarRamalDoColaborador(entrada) {
  const erros = {}
  const dados = lerNumeros(entrada, erros)
  return { erros, valido: Object.keys(erros).length === 0, dados }
}

// ramais: os que o setor escolhido já tem (o nome não se repete na mesma loja).
export function validarRamalDoSetor(entrada, { ramais = [], idAtual = null } = {}) {
  const erros = {}
  const nome = limparEspacos(entrada.nome)
  const loja = entrada.loja ?? ''
  if (!entrada.setorId) erros.setorId = 'Escolha o setor.'
  if (!nome) erros.nome = 'Informe o nome, por exemplo Recebimento.'
  else if (nome.length > LIMITE_DO_NOME_DO_RAMAL) erros.nome = `Use até ${LIMITE_DO_NOME_DO_RAMAL} letras.`
  else if (ramais.some((r) => r.id !== idAtual && r.loja === loja && normalizar(r.nome) === normalizar(nome))) {
    erros.nome = 'Esse setor já tem um ramal com esse nome nesta loja.'
  }
  if (!LOJAS.includes(loja)) erros.loja = 'Escolha a loja.'
  const numeros = lerNumeros(entrada, erros)
  return { erros, valido: Object.keys(erros).length === 0, dados: { nome, loja, ...numeros } }
}

// Nova lista de ramais do setor com o ramal incluído (id novo) ou trocado (mesmo id).
export function ramaisComAlteracao(ramais = [], ramal) {
  const existe = ramais.some((r) => r.id === ramal.id)
  return existe ? ramais.map((r) => (r.id === ramal.id ? ramal : r)) : [...ramais, ramal]
}

export const ramaisSem = (ramais = [], id) => ramais.filter((r) => r.id !== id)

// ID curto para cada ramal dentro do setor (não precisa ser único fora dele).
export const novoIdDeRamal = () => `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const ordemDaLoja = (loja) => {
  const i = LOJAS.indexOf(loja)
  return i === -1 ? LOJAS.length : i
}

// Loja (na ordem de LOJAS), ramal, os do setor antes das pessoas e nome.
export function compararRamais(a, b) {
  return (
    ordemDaLoja(a.loja) - ordemDaLoja(b.loja) ||
    Number(!a.ramal) - Number(!b.ramal) ||
    compararTexto(a.ramal, b.ramal) ||
    (a.tipo === b.tipo ? 0 : a.tipo === 'setor' ? -1 : 1) ||
    compararTexto(a.nome, b.nome)
  )
}

// Uma linha por ramal: colaboradores ativos com ramal ou telefone fixo e os ramais guardados nos setores.
export function linhasDosRamais({ colaboradores = [], setores = [] } = {}) {
  const linhas = []
  for (const c of colaboradores) {
    if (c.ativo === false || !temRamal(c)) continue
    linhas.push({
      tipo: 'colaborador',
      chave: `colaborador_${c.id}`,
      id: c.id,
      nome: c.nome ?? '',
      setor: c.setor ?? '',
      loja: c.loja ?? '',
      cargo: c.cargo ?? '',
      ramal: c.ramal ?? '',
      telefoneFixo: c.telefoneFixo ?? '',
    })
  }
  for (const s of setores) {
    for (const r of s.ramais ?? []) {
      linhas.push({
        tipo: 'setor',
        chave: `setor_${s.id}_${r.id}`,
        id: r.id,
        setorId: s.id,
        nome: r.nome ?? '',
        setor: s.nome ?? '',
        loja: r.loja ?? '',
        cargo: '',
        ramal: r.ramal ?? '',
        telefoneFixo: r.telefoneFixo ?? '',
      })
    }
  }
  return linhas.sort(compararRamais)
}

// busca: nome, setor, cargo, ramal ou telefone (com ou sem máscara).
export function filtrarRamais(linhas, { busca = '', loja = '', setor = '', tipo = '' } = {}) {
  const setorBuscado = normalizar(setor)
  return linhas.filter(
    (l) =>
      (!loja || l.loja === loja) &&
      (!setorBuscado || normalizar(l.setor) === setorBuscado) &&
      (!tipo || l.tipo === tipo) &&
      combinaBusca(`${l.nome} ${l.setor} ${l.cargo} ${l.ramal} ${l.telefoneFixo}`, busca),
  )
}

export function contarRamais(linhas) {
  const porLoja = Object.fromEntries(LOJAS.map((loja) => [loja, 0]))
  for (const l of linhas) if (Object.hasOwn(porLoja, l.loja)) porLoja[l.loja] += 1
  return { total: linhas.length, setores: linhas.filter((l) => l.tipo === 'setor').length, porLoja }
}

// Setores que aparecem nos ramais, para o filtro.
export const setoresDosRamais = (linhas) => [...new Set(linhas.map((l) => l.setor).filter(Boolean))].sort(compararTexto)

export const CABECALHO_DOS_RAMAIS = ['Loja', 'Ramal', 'Telefone fixo', 'Nome', 'Tipo', 'Setor', 'Cargo']

export const linhaDoRamal = (l) => [
  l.loja,
  l.ramal,
  formatarTelefoneFixo(l.telefoneFixo),
  l.nome,
  l.tipo === 'setor' ? 'Setor' : 'Colaborador',
  l.setor,
  l.cargo,
]
