// Regras dos orçamentos (29/12/2026): cada orçamento é uma coisa que se quer contratar ou comprar e junta as propostas de
// várias empresas. A mais barata, a diferença entre elas e a economia são sempre calculadas aqui, nunca digitadas nem
// guardadas. Valores em centavos, como nas verbas (js/lib/verbas.js).
import { formatarData, lerData } from './datas.js'
import { combinaBusca, compararTexto, limparEspacos, normalizar } from './texto.js'
import { anoDe, lerValor, problemaDaData, problemaDoValor } from './verbas.js'

export const CATEGORIAS_DE_ORCAMENTO = [
  'Brindes', 'Buffet e alimentação', 'Decoração', 'Espaço e estrutura', 'Foto, vídeo e som', 'Gráfica e impressos', 'Publicidade e mídia',
  'Serviços', 'Uniformes', 'Outro',
]
export const SITUACOES_DO_ORCAMENTO = [
  { valor: 'aberto', rotulo: 'Em aberto' },
  { valor: 'decidido', rotulo: 'Decididos' },
]

// entrada: { nome, categoria, data ("DD/MM/AAAA"), observacao }. Só a observação é opcional.
export function validarOrcamento(entrada, { anoAtual }) {
  const erros = {}
  const nome = limparEspacos(entrada.nome)
  const observacao = String(entrada.observacao ?? '').trim()
  if (!nome) erros.nome = 'Escreva o que está sendo orçado.'
  else if (nome.length > 120) erros.nome = 'Use até 120 letras.'
  if (!CATEGORIAS_DE_ORCAMENTO.includes(entrada.categoria)) erros.categoria = 'Escolha a categoria.'
  const daData = problemaDaData(entrada.data, { anoAtual })
  if (daData) erros.data = daData
  if (observacao.length > 500) erros.observacao = 'Use até 500 letras.'
  return { erros, valido: Object.keys(erros).length === 0, dados: { nome, categoria: entrada.categoria, data: lerData(entrada.data), observacao } }
}

// entrada: { empresa, valor, prazo, pagamento, observacao }. Empresa e valor são obrigatórios.
export function validarProposta(entrada) {
  const erros = {}
  const dados = {
    empresa: limparEspacos(entrada.empresa),
    valor: lerValor(entrada.valor),
    prazo: limparEspacos(entrada.prazo),
    pagamento: limparEspacos(entrada.pagamento),
    observacao: String(entrada.observacao ?? '').trim(),
  }
  if (!dados.empresa) erros.empresa = 'Informe a empresa.'
  else if (dados.empresa.length > 80) erros.empresa = 'Use até 80 letras.'
  const doValor = problemaDoValor(entrada.valor)
  if (doValor) erros.valor = doValor
  if (dados.prazo.length > 80) erros.prazo = 'Use até 80 letras.'
  if (dados.pagamento.length > 80) erros.pagamento = 'Use até 80 letras.'
  if (dados.observacao.length > 300) erros.observacao = 'Use até 300 letras.'
  return { erros, valido: Object.keys(erros).length === 0, dados }
}

// Proposta nova (id novo) ou trocada (mesmo id), e a lista sem uma proposta.
export const propostasComAlteracao = (propostas = [], proposta) =>
  propostas.some((p) => p.id === proposta.id) ? propostas.map((p) => (p.id === proposta.id ? proposta : p)) : [...propostas, proposta]
export const propostasSem = (propostas = [], id) => propostas.filter((p) => p.id !== id)
export const novoIdDeProposta = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

const percentual = (parte, base) => (base ? Math.round((parte / base) * 100) : 0)

// Compara as propostas de um orçamento. propostas: da mais barata para a mais cara, com `acima` (quanto passa da mais
// barata) e `acimaPorCento`. comparado: tem pelo menos duas. economia: a mais cara menos a escolhida; null quando ainda
// não há escolha ou não há com o que comparar.
export function analisar(o) {
  const ordenadas = [...(o?.propostas ?? [])].sort((a, b) => a.valor - b.valor || compararTexto(a.empresa, b.empresa))
  const menor = ordenadas[0] ?? null
  const maior = ordenadas.at(-1) ?? null
  const comparado = ordenadas.length > 1
  const propostas = ordenadas.map((p) => ({
    ...p,
    acima: p.valor - menor.valor,
    acimaPorCento: percentual(p.valor - menor.valor, menor.valor),
    maisBarata: comparado && p.valor === menor.valor,
    escolhida: p.id === o.escolhida,
  }))
  const escolhida = propostas.find((p) => p.escolhida) ?? null
  return {
    propostas,
    comparado,
    maisBarata: menor,
    maisCara: maior,
    diferenca: comparado ? maior.valor - menor.valor : 0,
    diferencaPorCento: comparado ? percentual(maior.valor - menor.valor, menor.valor) : 0,
    escolhida,
    economia: escolhida && comparado ? maior.valor - escolhida.valor : null,
  }
}

const estaDecidido = (o) => Boolean(analisar(o).escolhida)

// busca: nome do orçamento ou empresa. Os mais novos primeiro.
export function filtrarOrcamentos(orcamentos, { busca = '', ano = '', categoria = '', situacao = '' } = {}) {
  return (orcamentos ?? [])
    .filter(
      (o) =>
        (!ano || anoDe(o.data) === Number(ano)) &&
        (!categoria || o.categoria === categoria) &&
        (!situacao || (situacao === 'decidido') === estaDecidido(o)) &&
        combinaBusca(`${o.nome} ${(o.propostas ?? []).map((p) => p.empresa).join(' ')}`, busca),
    )
    .sort((a, b) => compararTexto(b.data, a.data) || compararTexto(a.nome, b.nome))
}

// Anos do filtro: os que têm orçamento e o atual, do mais novo para o mais antigo.
export const anosDosOrcamentos = (orcamentos, anoAtual) =>
  [...new Set([anoAtual, ...(orcamentos ?? []).map((o) => anoDe(o.data)).filter(Boolean)])].sort((a, b) => b - a)

// Empresas já usadas (nos orçamentos e nas marcas), uma vez cada, para sugerir o mesmo nome ao digitar.
export function empresasConhecidas(orcamentos, fornecedores) {
  const nomes = new Map()
  for (const nome of [...(fornecedores ?? []).map((f) => f.nome), ...(orcamentos ?? []).flatMap((o) => (o.propostas ?? []).map((p) => p.empresa))]) {
    if (nome && !nomes.has(normalizar(nome))) nomes.set(normalizar(nome), nome)
  }
  return [...nomes.values()].sort(compararTexto)
}

// Números do BI, em centavos. acimaDaMaisBarata: quanto se pagou a mais por não escolher a mais barata.
export function resumoDosOrcamentos(orcamentos) {
  const total = { orcamentos: 0, propostas: 0, decididos: 0, contratado: 0, economia: 0, acimaDaMaisBarata: 0 }
  for (const o of orcamentos ?? []) {
    const a = analisar(o)
    total.orcamentos++
    total.propostas += a.propostas.length
    if (!a.escolhida) continue
    total.decididos++
    total.contratado += a.escolhida.valor
    total.economia += a.economia ?? 0
    total.acimaDaMaisBarata += a.escolhida.acima
  }
  return total
}

// Valor contratado em cada categoria, da maior para a menor. Só as que têm proposta escolhida.
export function contratadoPorCategoria(orcamentos) {
  const soma = new Map()
  for (const o of orcamentos ?? []) {
    const { escolhida } = analisar(o)
    if (escolhida) soma.set(o.categoria, (soma.get(o.categoria) ?? 0) + escolhida.valor)
  }
  return [...soma].map(([categoria, valor]) => ({ categoria, valor })).sort((a, b) => b.valor - a.valor || compararTexto(a.categoria, b.categoria))
}

// Doze valores, de janeiro a dezembro.
export function contratadoPorMes(orcamentos, ano) {
  const meses = Array(12).fill(0)
  for (const o of orcamentos ?? []) {
    const { escolhida } = analisar(o)
    if (escolhida && anoDe(o.data) === Number(ano)) meses[Number(o.data.slice(5, 7)) - 1] += escolhida.valor
  }
  return meses
}

// [{ ano, valor }] do mais antigo para o mais novo, só com os anos que têm proposta escolhida.
export function contratadoPorAno(orcamentos) {
  const soma = new Map()
  for (const o of orcamentos ?? []) {
    const { escolhida } = analisar(o)
    if (escolhida) soma.set(anoDe(o.data), (soma.get(anoDe(o.data)) ?? 0) + escolhida.valor)
  }
  return [...soma].map(([ano, valor]) => ({ ano, valor })).sort((a, b) => a.ano - b.ano)
}

// Uma linha por empresa (sem diferenciar maiúsculas e acentos). comparadas: orçamentos com outra proposta para comparar;
// mediaAcima: em média, quantos % ela fica acima da mais barata nesses (null quando nunca foi comparada).
export function resumoPorEmpresa(orcamentos) {
  const empresas = new Map()
  for (const o of orcamentos ?? []) {
    const a = analisar(o)
    for (const p of a.propostas) {
      const id = normalizar(p.empresa)
      const e = empresas.get(id) ?? { id, empresa: p.empresa, propostas: 0, comparadas: 0, maisBarata: 0, escolhida: 0, contratado: 0, somaAcima: 0 }
      e.propostas++
      if (a.comparado) {
        e.comparadas++
        e.somaAcima += p.acimaPorCento
        if (p.maisBarata) e.maisBarata++
      }
      if (p.escolhida) {
        e.escolhida++
        e.contratado += p.valor
      }
      empresas.set(id, e)
    }
  }
  return [...empresas.values()]
    .map(({ somaAcima, ...e }) => ({ ...e, mediaAcima: e.comparadas ? Math.round(somaAcima / e.comparadas) : null }))
    .sort((a, b) => b.contratado - a.contratado || b.propostas - a.propostas || compararTexto(a.empresa, b.empresa))
}

// Planilha do BI. Valores em reais, como número.
const reais = (centavos) => (centavos === null || centavos === undefined ? '' : centavos / 100)

export const CABECALHO_DOS_ORCAMENTOS = [
  'Orçamento', 'Categoria', 'Data', 'Propostas', 'Mais barata (R$)', 'Empresa mais barata', 'Mais cara (R$)', 'Diferença (R$)', 'Diferença (%)',
  'Empresa escolhida', 'Valor escolhido (R$)', 'Economia (R$)', 'Observação',
]
export const linhasDosOrcamentos = (orcamentos) =>
  orcamentos.map((o) => {
    const a = analisar(o)
    return [
      o.nome, o.categoria, formatarData(o.data), a.propostas.length, reais(a.maisBarata?.valor), a.maisBarata?.empresa ?? '', reais(a.maisCara?.valor),
      a.comparado ? reais(a.diferenca) : '', a.comparado ? a.diferencaPorCento : '', a.escolhida?.empresa ?? '', reais(a.escolhida?.valor),
      reais(a.economia), o.observacao ?? '',
    ]
  })

export const CABECALHO_DAS_PROPOSTAS = [
  'Orçamento', 'Data', 'Empresa', 'Valor (R$)', 'Acima da mais barata (R$)', 'Acima da mais barata (%)', 'Prazo', 'Pagamento', 'Escolhida', 'Observação',
]
export const linhasDasPropostas = (orcamentos) =>
  orcamentos.flatMap((o) =>
    analisar(o).propostas.map((p) => [
      o.nome, formatarData(o.data), p.empresa, reais(p.valor), reais(p.acima), p.acimaPorCento, p.prazo ?? '', p.pagamento ?? '', p.escolhida ? 'Sim' : 'Não',
      p.observacao ?? '',
    ]),
  )

export const CABECALHO_DAS_EMPRESAS = ['Empresa', 'Propostas', 'Vezes mais barata', 'Vezes escolhida', 'Contratado (R$)', 'Média acima da mais barata (%)']
export const linhasDasEmpresas = (empresas) =>
  empresas.map((e) => [e.empresa, e.propostas, e.maisBarata, e.escolhida, reais(e.contratado), e.mediaAcima ?? ''])
