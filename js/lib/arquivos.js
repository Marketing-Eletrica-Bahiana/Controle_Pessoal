// Regras dos arquivos dos fornecedores (23/12/2026) e dos orçamentos (29/12/2026). O Firebase Storage exige plano pago, então o arquivo vai em
// pedaços para o próprio Firestore, que aceita no máximo 1 MB por documento e guarda 1 GB no plano gratuito. O limite
// total fica bem abaixo disso: se o banco enchesse, o check-in também pararia de gravar.
import { compararTexto, limparEspacos } from './texto.js'

const KB = 1024
const MB = 1024 * KB
export const LIMITE_POR_ARQUIVO = 10 * MB
export const LIMITE_DE_TODOS = 700 * MB
export const TAMANHO_DA_PARTE = 900 * KB

const TIPOS = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  xml: 'application/xml',
  zip: 'application/zip',
}
export const ACEITOS = Object.keys(TIPOS).map((ext) => `.${ext}`).join(',')

export const extensaoDe = (nome) => (/\.([a-z0-9]+)$/i.exec(String(nome ?? ''))?.[1] ?? '').toLowerCase()
export const tipoDoArquivo = (nome) => TIPOS[extensaoDe(nome)] ?? 'application/octet-stream'

export function formatarTamanho(bytes) {
  const n = bytes ?? 0
  if (n < MB) return `${Math.max(n ? 1 : 0, Math.round(n / KB))} KB`
  return `${(n / MB).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`
}

export const totalGuardado = (arquivos) => (arquivos ?? []).reduce((soma, a) => soma + (a.tamanho ?? 0), 0)

// Mensagem do problema, ou '' quando o arquivo pode ser enviado. arquivo: { name, size }; guardado: bytes já usados.
export function problemaDoArquivo(arquivo, { guardado = 0 } = {}) {
  const nome = limparEspacos(arquivo?.name)
  if (!TIPOS[extensaoDe(nome)]) return `${nome || 'Esse arquivo'}: esse tipo não é aceito. Use PDF, imagem, Word, Excel, PowerPoint, XML ou ZIP.`
  if (!arquivo.size) return `${nome}: o arquivo está vazio.`
  if (arquivo.size > LIMITE_POR_ARQUIVO) return `${nome} tem ${formatarTamanho(arquivo.size)}. O limite é ${formatarTamanho(LIMITE_POR_ARQUIVO)} por arquivo.`
  if (guardado + arquivo.size > LIMITE_DE_TODOS) return `Não cabe mais: os arquivos guardados já ocupam ${formatarTamanho(guardado)} de ${formatarTamanho(LIMITE_DE_TODOS)}. Exclua os que não usa mais.`
  return ''
}

export const idDaParte = (indice) => String(indice).padStart(4, '0')

export function separarEmPartes(conteudo, tamanho = TAMANHO_DA_PARTE) {
  const partes = []
  for (let inicio = 0; inicio < conteudo.length; inicio += tamanho) partes.push(conteudo.slice(inicio, inicio + tamanho))
  return partes
}

// Junta as partes na ordem. null quando o total não bate com o tamanho original (envio incompleto).
export function juntarPartes(partes, tamanho) {
  if (partes.reduce((soma, p) => soma + p.length, 0) !== tamanho) return null
  const conteudo = new Uint8Array(tamanho)
  let inicio = 0
  for (const parte of partes) {
    conteudo.set(parte, inicio)
    inicio += parte.length
  }
  return conteudo
}

// Os de um destino ({ fornecedorId }, { orcamentoId } ou { orcamentoId, propostaId }), do mais novo para o mais antigo.
export const arquivosDe = (arquivos, destino) =>
  (arquivos ?? [])
    .filter((a) => Object.entries(destino).every(([campo, valor]) => a[campo] === valor))
    .sort((a, b) => (b.criadoEm?.getTime?.() ?? 0) - (a.criadoEm?.getTime?.() ?? 0) || compararTexto(a.nome, b.nome))
