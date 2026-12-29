// Arquivos dos fornecedores e dos orçamentos. arquivosFornecedores/{id}: fornecedorId (da marca) ou orcamentoId e
// propostaId ("" = do orçamento inteiro), nome, tamanho (bytes), partes (quantas), pronto, enviadoPor, criadoEm. Os dois
// ficam na mesma coleção para o limite total contar tudo junto. O conteúdo fica em arquivosFornecedores/{id}/partes/{0000...}, campo "dados" (ver
// js/lib/arquivos.js). "pronto" só vira true depois da última parte. Só o admin lê e grava (firestore.rules).
import { idDaParte, juntarPartes, separarEmPartes, tipoDoArquivo } from '../lib/arquivos.js'
import { erroDoApp } from '../lib/erros.js'
import { limparEspacos } from '../lib/texto.js'
import { agora, atualizar, deBytes, definir, gravarLote, lerDocumento, novoId, paraBytes } from './banco.js'

const COLECAO = 'arquivosFornecedores'

// destino: { fornecedorId } ou { orcamentoId, propostaId }. aoAvancar(enviadas, total). Se algo falhar no meio, apaga o que já tinha subido.
export async function enviarArquivo({ destino, arquivo, quem }, aoAvancar) {
  // Sem internet o Firestore ficaria esperando sem avisar.
  if (navigator.onLine === false) throw erroDoApp('Sem internet. Conecte-se e envie o arquivo de novo.')
  const partes = separarEmPartes(new Uint8Array(await arquivo.arrayBuffer()))
  const id = novoId(COLECAO)
  const caminho = `${COLECAO}/${id}`
  await definir(caminho, {
    ...destino, nome: limparEspacos(arquivo.name), tamanho: arquivo.size, partes: partes.length, pronto: false, enviadoPor: quem, criadoEm: agora(),
  })
  try {
    for (const [i, parte] of partes.entries()) {
      await definir(`${caminho}/partes/${idDaParte(i)}`, { dados: paraBytes(parte) })
      aoAvancar?.(i + 1, partes.length)
    }
    await atualizar(caminho, { pronto: true })
  } catch (e) {
    await apagarArquivo({ id, partes: partes.length }).catch(() => {})
    throw e
  }
  return id
}

// Devolve o arquivo original (Blob), pronto para baixar.
export async function lerArquivo({ id, nome, tamanho, partes }, aoAvancar) {
  const pedacos = []
  for (let i = 0; i < partes; i++) {
    const parte = await lerDocumento(`${COLECAO}/${id}/partes/${idDaParte(i)}`)
    if (parte) pedacos.push(deBytes(parte.dados))
    aoAvancar?.(i + 1, partes)
  }
  const conteudo = juntarPartes(pedacos, tamanho)
  if (!conteudo) throw erroDoApp(`${nome} não está completo. Exclua e envie de novo.`)
  return new Blob([conteudo], { type: tipoDoArquivo(nome) })
}

export const operacoesDeApagar = ({ id, partes }) => [
  ...Array.from({ length: partes }, (_, i) => ({ tipo: 'apagar', caminho: `${COLECAO}/${id}/partes/${idDaParte(i)}` })),
  { tipo: 'apagar', caminho: `${COLECAO}/${id}` },
]

export const apagarArquivo = (arquivo) => gravarLote(operacoesDeApagar(arquivo))
