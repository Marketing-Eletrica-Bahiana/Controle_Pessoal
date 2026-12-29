// Gravação de orcamentos/{id}: nome, categoria, data ("AAAA-MM-DD"), observacao, propostas (lista de { id, empresa,
// valor em centavos, prazo, pagamento, observacao }), escolhida (id da proposta ou ""), criadoPor, criadoEm, atualizadoEm.
// Os arquivos ficam em arquivosFornecedores, com orcamentoId e propostaId (js/dados/arquivos.js). Só o admin lê e grava.
import { erroDoApp } from '../lib/erros.js'
import { novoIdDeProposta, propostasComAlteracao, propostasSem } from '../lib/orcamentos.js'
import { operacoesDeApagar } from './arquivos.js'
import { agora, atualizar, definir, gravarLote, novoId, transacao } from './banco.js'

export async function salvarOrcamento({ id = null, dados, quem }) {
  if (id) {
    await atualizar(`orcamentos/${id}`, { ...dados, atualizadoEm: agora() })
    return id
  }
  const novo = novoId('orcamentos')
  await definir(`orcamentos/${novo}`, { ...dados, propostas: [], escolhida: '', criadoPor: quem, criadoEm: agora(), atualizadoEm: agora() })
  return novo
}

// Em transação: duas pessoas mexendo no mesmo orçamento não apagam a proposta que a outra incluiu.
const mudarPropostas = (orcamentoId, mudanca) =>
  transacao(async ({ ler, atualizar: mudar }) => {
    const o = await ler(`orcamentos/${orcamentoId}`)
    if (!o) throw erroDoApp('Esse orçamento não existe mais.')
    mudar(`orcamentos/${orcamentoId}`, { ...mudanca(o), atualizadoEm: agora() })
  })

// Proposta nova (sem id) ou editada. Devolve o id, para os arquivos dela.
export async function salvarProposta(orcamentoId, { id = null, ...dados }) {
  const proposta = { id: id ?? novoIdDeProposta(), ...dados }
  await mudarPropostas(orcamentoId, (o) => ({ propostas: propostasComAlteracao(o.propostas, proposta) }))
  return proposta.id
}

// arquivos: os da proposta, que saem junto.
export async function tirarProposta(orcamentoId, propostaId, arquivos) {
  await mudarPropostas(orcamentoId, (o) => ({
    propostas: propostasSem(o.propostas, propostaId),
    ...(o.escolhida === propostaId && { escolhida: '' }),
  }))
  await gravarLote(arquivos.flatMap(operacoesDeApagar))
}

// propostaId "" desfaz a escolha.
export const escolherProposta = (orcamentoId, propostaId) => atualizar(`orcamentos/${orcamentoId}`, { escolhida: propostaId, atualizadoEm: agora() })

export const excluirOrcamento = (id, arquivos) => gravarLote([...arquivos.flatMap(operacoesDeApagar), { tipo: 'apagar', caminho: `orcamentos/${id}` }])
