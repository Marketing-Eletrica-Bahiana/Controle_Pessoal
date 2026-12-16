// Funções de texto usadas em buscas, comparações e exibição.

export const limparEspacos = (texto) => String(texto ?? '').replace(/\s+/g, ' ').trim()

export const primeiroNome = (nome) => limparEspacos(nome).split(' ')[0] ?? ''

// Sem diferenciar maiúsculas, acentos e pontuação.
export const normalizar = (texto) =>
  String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

// Pedaço de texto seguro para usar como ID de documento.
export const paraId = (texto) => normalizar(texto).replace(/\s+/g, '-')

const colador = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })
export const compararTexto = (a, b) => colador.compare(String(a ?? ''), String(b ?? ''))

export const ordenarPor = (lista, campo = 'nome') => [...lista].sort((a, b) => compararTexto(a[campo], b[campo]))

// Cada palavra da busca precisa aparecer no texto, em qualquer ordem.
export function combinaBusca(texto, busca) {
  const palavras = normalizar(busca).split(' ').filter(Boolean)
  if (!palavras.length) return true
  const alvo = normalizar(texto)
  return palavras.every((p) => alvo.includes(p))
}

const numero = new Intl.NumberFormat('pt-BR')
export const formatarNumero = (n) => numero.format(n ?? 0)

export const plural = (n, um, varios) => `${formatarNumero(n)} ${n === 1 ? um : varios}`

export function porcentagem(parte, total) {
  if (!total) return null
  return Math.round((parte / total) * 100)
}

export const textoPorcentagem = (parte, total) => {
  const p = porcentagem(parte, total)
  return p === null ? 'Sem convocados' : `${p}%`
}

// Nome de pessoa no padrão "Ubirajara Martins Costa" (pedido de 16/12/2026): cada palavra com a primeira letra
// maiúscula e o resto minúsculo; de, da, do, das, dos e "e" em minúsculas (menos no começo); II, III e IV em
// maiúsculas; depois de hífen ou apóstrofo também maiúscula ("Ana-Clara", "D'Ávila"). Acentos ficam como estão.
const LIGACOES_DO_NOME = new Set(['de', 'da', 'do', 'das', 'dos', 'e'])
const ROMANOS_DO_NOME = new Set(['ii', 'iii', 'iv'])
export function padronizarNome(nome) {
  return limparEspacos(nome)
    .toLocaleLowerCase('pt-BR')
    .split(' ')
    .filter(Boolean)
    .map((palavra, i) => {
      if (i > 0 && LIGACOES_DO_NOME.has(palavra)) return palavra
      if (i > 0 && ROMANOS_DO_NOME.has(palavra)) return palavra.toLocaleUpperCase('pt-BR')
      return palavra.replace(/(^|[-'’])(\p{L})/gu, (_, antes, letra) => antes + letra.toLocaleUpperCase('pt-BR'))
    })
    .join(' ')
}

// Resposta de Sim ou Não vinda de planilha: "Sim" ou "Não" quando é clara; senão, o texto como veio (até 60 letras);
// vazio, ''.
const RESPOSTAS_SIM = ['sim', 's', 'yes', 'x', '1', 'true']
const RESPOSTAS_NAO = ['nao', 'n', 'no', '0', 'false']
export function lerSimOuNao(valor) {
  const t = normalizar(valor)
  if (!t) return ''
  if (RESPOSTAS_SIM.includes(t)) return 'Sim'
  if (RESPOSTAS_NAO.includes(t)) return 'Não'
  return limparEspacos(valor).slice(0, 60)
}

// Nome de arquivo sem os caracteres que o Windows não aceita.
export const nomeDeArquivo = (texto) =>
  limparEspacos(String(texto ?? '').replace(/[\\/:*?"<>|]+/g, ' ')).replace(/[. ]+$/, '') || 'arquivo'
