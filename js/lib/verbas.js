// Regras das verbas dos fornecedores (23/12/2026): cada lançamento é uma verba (soma) ou um gasto (subtrai), e o saldo
// é sempre calculado aqui, nunca digitado nem guardado. Valores em centavos (número inteiro), para a conta não ter
// erro de arredondamento. Cada ano tem a própria conta: o saldo não passa sozinho para o ano seguinte.
import { formatarData, lerData } from './datas.js'
import { compararTexto, limparEspacos } from './texto.js'

export const TIPOS_DE_LANCAMENTO = {
  verba: { rotulo: 'Verba', sinal: 1 },
  gasto: { rotulo: 'Gasto', sinal: -1 },
}
const VALOR_MAXIMO = 100_000_000_00
const PRIMEIRO_ANO = 2020

const formatoReais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
// 150000 vira "R$ 1.500,00"; saldo negativo sai com o sinal na frente ("-R$ 200,00").
export const formatarReais = (centavos) => formatoReais.format((centavos ?? 0) / 100)
// Sem o "R$", para o campo de valor: 150000 vira "1.500,00".
export const formatarValor = (centavos) => ((centavos ?? 0) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

// Valor digitado, em centavos: "1500", "1.500", "1.500,00", "1500,5", "1500.50" e "R$ 1.500,00". null quando não dá
// para ter certeza (por exemplo "1,500", que pode ser mil e quinhentos ou um e meio).
export function lerValor(texto) {
  const t = String(texto ?? '').replace(/R\$/i, '').replace(/\s/g, '')
  const partes = t.match(/^(\d{1,3}(?:\.\d{3})+)(?:,(\d{1,2}))?$/) ?? t.match(/^(\d+)(?:[.,](\d{1,2}))?$/)
  if (!partes) return null
  const centavos = Number(partes[1].replace(/\./g, '')) * 100 + Number((partes[2] ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(centavos) ? centavos : null
}

// Mensagem do problema, ou '' quando o valor digitado serve.
export function problemaDoValor(texto) {
  const valor = lerValor(texto)
  if (!limparEspacos(texto)) return 'Informe o valor.'
  if (valor === null) return 'Escreva o valor assim: 1.500,00.'
  if (valor <= 0) return 'O valor precisa ser maior que zero.'
  if (valor > VALOR_MAXIMO) return 'Esse valor parece alto demais. Confira os zeros.'
  return ''
}

export function problemaDaData(texto, { anoAtual }) {
  const data = lerData(texto)
  if (!limparEspacos(texto)) return 'Informe a data.'
  if (!data) return 'Use DD/MM/AAAA, por exemplo 15/01/2027.'
  if (anoDe(data) < PRIMEIRO_ANO || anoDe(data) > anoAtual + 2) return 'Confira o ano dessa data.'
  return ''
}

// entrada: { tipo, valor, data ("DD/MM/AAAA"), descricao }. Tudo é obrigatório.
export function validarLancamento(entrada, { anoAtual }) {
  const erros = {}
  const tipo = entrada.tipo
  const valor = lerValor(entrada.valor)
  const data = lerData(entrada.data)
  const descricao = limparEspacos(entrada.descricao)

  if (!Object.hasOwn(TIPOS_DE_LANCAMENTO, tipo)) erros.tipo = 'Escolha Verba ou Gasto.'
  const doValor = problemaDoValor(entrada.valor)
  if (doValor) erros.valor = doValor
  const daData = problemaDaData(entrada.data, { anoAtual })
  if (daData) erros.data = daData
  if (!descricao) erros.descricao = 'Escreva do que se trata.'
  else if (descricao.length > 160) erros.descricao = 'Use até 160 letras.'

  return { erros, valido: Object.keys(erros).length === 0, dados: { tipo, valor, data, descricao } }
}

export const anoDe = (iso) => Number(String(iso ?? '').slice(0, 4))
const valorComSinal = (l) => (TIPOS_DE_LANCAMENTO[l.tipo]?.sinal ?? 0) * (l.valor ?? 0)

export const lancamentosDoAno = (lancamentos, ano) => (lancamentos ?? []).filter((l) => anoDe(l.data) === Number(ano))

// { verbas, gastos, saldo } em centavos.
export function totaisDeVerbas(lancamentos) {
  const total = { verbas: 0, gastos: 0, saldo: 0 }
  for (const l of lancamentos ?? []) {
    if (l.tipo === 'verba') total.verbas += l.valor ?? 0
    else if (l.tipo === 'gasto') total.gastos += l.valor ?? 0
  }
  total.saldo = total.verbas - total.gastos
  return total
}

// Extrato: do mais novo para o mais antigo, cada lançamento com o saldo que ficou depois dele. No mesmo dia, as verbas
// entram antes dos gastos (senão o saldo pareceria negativo sem ter ficado).
export function extrato(lancamentos) {
  const ordem = (l) => (l.tipo === 'verba' ? 0 : 1)
  const criado = (l) => (l.criadoEm instanceof Date ? l.criadoEm.getTime() : Number.MAX_SAFE_INTEGER)
  let saldo = 0
  return [...(lancamentos ?? [])]
    .sort((a, b) => compararTexto(a.data, b.data) || ordem(a) - ordem(b) || criado(a) - criado(b))
    .map((l) => ({ ...l, saldo: (saldo += valorComSinal(l)) }))
    .reverse()
}

// Uma linha por marca no ano: as ativas sempre (mesmo sem lançamento) e as desativadas só se tiverem lançamento.
// usado: quanto da verba já foi gasto, de 0 a 100 ou mais; null sem verba.
export function resumoPorMarca(fornecedores, lancamentos, ano) {
  const porMarca = new Map()
  for (const l of lancamentosDoAno(lancamentos, ano)) porMarca.set(l.fornecedorId, [...(porMarca.get(l.fornecedorId) ?? []), l])
  return (fornecedores ?? [])
    .filter((f) => f.ativo !== false || porMarca.has(f.id))
    .map((f) => {
      const total = totaisDeVerbas(porMarca.get(f.id))
      return { id: f.id, nome: f.nome, ativo: f.ativo !== false, lancamentos: porMarca.get(f.id)?.length ?? 0, ...total, usado: total.verbas ? Math.round((total.gastos / total.verbas) * 100) : null }
    })
    .sort((a, b) => compararTexto(a.nome, b.nome))
}

// Anos do filtro: os que têm lançamento, o atual e o próximo, do mais novo para o mais antigo.
export const anosDeVerbas = (lancamentos, anoAtual) =>
  [...new Set([anoAtual, anoAtual + 1, ...(lancamentos ?? []).map((l) => anoDe(l.data)).filter(Boolean)])].sort((a, b) => b - a)

// Planilhas: valores em reais, como número, para dar para somar no Excel.
const reais = (centavos) => centavos / 100
export const CABECALHO_DO_RESUMO = ['Marca', 'Verbas (R$)', 'Gastos (R$)', 'Saldo (R$)', 'Usado (%)']
export function linhasDoResumo(resumo) {
  const linhas = resumo.map((r) => [r.nome, reais(r.verbas), reais(r.gastos), reais(r.saldo), r.usado ?? ''])
  const total = (campo) => reais(resumo.reduce((soma, r) => soma + r[campo], 0))
  return [...linhas, ['Total', total('verbas'), total('gastos'), total('saldo'), '']]
}

export const CABECALHO_DO_EXTRATO = ['Marca', 'Data', 'Tipo', 'Descrição', 'Verba (R$)', 'Gasto (R$)', 'Saldo (R$)', 'Lançado por']
// Linhas do extrato de uma marca, do mais antigo para o mais novo (como um extrato de banco).
export const linhasDoExtrato = (nomeDaMarca, lancamentos) =>
  extrato(lancamentos)
    .reverse()
    .map((l) => [
      nomeDaMarca,
      formatarData(l.data),
      TIPOS_DE_LANCAMENTO[l.tipo]?.rotulo ?? '',
      l.descricao ?? '',
      l.tipo === 'verba' ? reais(l.valor) : '',
      l.tipo === 'gasto' ? reais(l.valor) : '',
      reais(l.saldo),
      l.criadoPor ?? '',
    ])
