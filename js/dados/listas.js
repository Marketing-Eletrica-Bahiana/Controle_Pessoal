// Gravação de listas/{id} e da subcoleção presencas/{id}.
// listas: nome, tipo, data ("AAAA-MM-DD"), loja (uma das lojas, "Todas as lojas" ou "Outro local"), local, fornecedores
//   (IDs das marcas), status ("aberta" | "encerrada"), criadoPor (nome), criadoEm. (temSorteio, gravado por pouco tempo
//   em 27/11/2026, não é mais usado: o sorteio vale em toda lista.)
// presencas: tipoPessoa, pessoaId, nome, detalhe, grupo (outra pessoa), fornecedorId, convocado, presente, horaCheckin,
//   checkinPor (nome de quem fez o check-in), status ("participou", "nao_participou", "outros" ou "", marcado no
//   check-in), observacao e sorteio (true/false; sem o campo vale participaDoSorteio). Colaborador, eletricista e outra
//   pessoa usam o ID "tipo_pessoaId".
import { dadosParaDevolver, idDaPresenca, limparObservacao, mudancaDeSituacao, participaDoSorteio, podeEntrarNoSorteio } from '../lib/listas.js'
import { operacoesDaPlanilhaDaLista } from '../lib/planilhaDaLista.js'
import {
  agora, apagar, atualizar, definir, gravarLote, incluirNaLista, lerColecao, lerDocumento, lerGrupo, novoId, ouvirColecao,
} from './banco.js'

const caminhoDaPresenca = (listaId, presencaId) => `listas/${listaId}/presencas/${presencaId}`

export async function criarLista(dados, pessoa) {
  const id = novoId('listas')
  await definir(`listas/${id}`, { ...dados, status: 'aberta', criadoPor: pessoa.nome, criadoEm: agora() })
  return id
}

export const editarLista = (id, dados) => atualizar(`listas/${id}`, dados)

export const definirStatusDaLista = (id, status) => atualizar(`listas/${id}`, { status })

export async function excluirLista(id, presencas) {
  await gravarLote([...presencas.map((p) => ({ tipo: 'apagar', caminho: caminhoDaPresenca(id, p.id) })), { tipo: 'apagar', caminho: `listas/${id}` }])
}

// aoMudar(presencas, { pendente }): pendente = há check-ins deste aparelho esperando a internet.
export const ouvirPresencas = (listaId, aoMudar, aoErrar) =>
  ouvirColecao(`listas/${listaId}/presencas`, aoMudar, aoErrar, [], { comPendencias: true })

// Convocados escolhidos pelo admin. Pessoas de fornecedor também entram na lista de marcas da lista.
export async function adicionarConvocados(listaId, novas) {
  const operacoes = novas.map((p) => ({
    tipo: 'definir',
    caminho: caminhoDaPresenca(listaId, idDaPresenca(p.tipoPessoa, p.pessoaId) ?? novoId(`listas/${listaId}/presencas`)),
    dados: p,
  }))
  const marcas = [...new Set(novas.map((p) => p.fornecedorId).filter(Boolean))]
  if (marcas.length) operacoes.push({ tipo: 'atualizar', caminho: `listas/${listaId}`, dados: { fornecedores: incluirNaLista(...marcas) } })
  await gravarLote(operacoes)
}

export const removerPresenca = (listaId, presencaId) => apagar(caminhoDaPresenca(listaId, presencaId))

// "Desfazer" depois de tirar alguém da lista: grava de novo a mesma presença (mesmo ID, check-in, situação, observação
// e sorteio). As regras do Firestore deixam só o admin criar convocados e apagar presenças, como na tela.
export const devolverPresenca = (listaId, presenca) => definir(caminhoDaPresenca(listaId, presenca.id), dadosParaDevolver(presenca))

// "Importar planilha" em Convocados e no Check-in (regras em js/lib/planilhaDaLista.js). Só o admin chega aqui. Quem
// não estava em nenhum cadastro e ficou marcado também é gravado em outrasPessoas.
export const importarPlanilhaNaLista = (listaId, previa, pessoa, aoAvancar) =>
  gravarLote(operacoesDaPlanilhaDaLista(previa, { listaId, quem: pessoa.nome, novoId, agora }), aoAvancar)

// Check-in e desfazer. Não espera o servidor: com internet fraca, fica no aparelho e sobe depois. O status acompanha
// (check-in = "participou"; desfazer volta a ficar sem marcação).
export function marcarPresenca(listaId, presencaId, presente, pessoa) {
  return atualizar(caminhoDaPresenca(listaId, presencaId), {
    presente,
    horaCheckin: presente ? agora() : null,
    checkinPor: presente ? pessoa.nome : null,
    status: presente ? 'participou' : '',
  })
}

// Situação escolhida ao abrir o nome no check-in (Participou, Não participou, Outros ou sem marcação) e a observação.
export const marcarSituacao = (listaId, presenca, situacao, observacao, pessoa) =>
  atualizar(caminhoDaPresenca(listaId, presenca.id), { ...mudancaDeSituacao(situacao, presenca, pessoa.nome, agora()), observacao: limparObservacao(observacao) })

// Dentro ou fora do sorteio (botão "Sorteio" do check-in). Não espera o servidor, como o check-in.
export const marcarSorteio = (listaId, presencaId, participa) => atualizar(caminhoDaPresenca(listaId, presencaId), { sorteio: participa })

// Todo mundo da lista dentro ou fora do sorteio de uma vez ("Tirar todos do sorteio" / "Pôr todos no sorteio"). Só grava
// quem muda. Devolve quantas pessoas mudaram.
export async function marcarSorteioDeTodos(listaId, presencas, participa, aoAvancar) {
  // Só colaborador e eletricista entram no sorteio; os outros ficam sempre fora.
  const mudam = presencas.filter((p) => podeEntrarNoSorteio(p) && participaDoSorteio(p) !== participa)
  await gravarLote(mudam.map((p) => ({ tipo: 'atualizar', caminho: caminhoDaPresenca(listaId, p.id), dados: { sorteio: participa } })), aoAvancar)
  return mudam.length
}

// Participante não convocado que chegou: entra já presente.
export function adicionarNaoConvocado(listaId, presenca, pessoa) {
  const id = idDaPresenca(presenca.tipoPessoa, presenca.pessoaId) ?? novoId(`listas/${listaId}/presencas`)
  const enviado = definir(caminhoDaPresenca(listaId, id), {
    ...presenca,
    convocado: false,
    presente: true,
    horaCheckin: agora(),
    checkinPor: pessoa.nome,
  })
  return { id, enviado }
}

export const lerPresencas = (listaId, filtros = []) => lerColecao(`listas/${listaId}/presencas`, filtros)

// Histórico de uma pessoa em todas as listas. Usa a consulta em grupo (precisa do índice de
// "pessoaId" para grupos de coleção); se o banco ainda não tiver o índice, lê lista por lista
// pelo ID previsível da presença.
export async function historicoDaPessoa(tipoPessoa, pessoaId, listas) {
  try {
    const encontradas = await lerGrupo('presencas', [['pessoaId', '==', pessoaId]])
    return encontradas.filter((p) => p.tipoPessoa === tipoPessoa)
  } catch (erro) {
    if (!['failed-precondition', 'permission-denied', 'invalid-argument'].includes(erro?.code)) throw erro
    console.warn('Histórico lido lista por lista (falta o índice de pessoaId para grupos de coleção).', erro)
    const id = idDaPresenca(tipoPessoa, pessoaId)
    const lidas = await Promise.all(listas.map((l) => lerDocumento(caminhoDaPresenca(l.id, id)).then((p) => (p ? { ...p, paiId: l.id } : null))))
    return lidas.filter(Boolean)
  }
}

// Pessoas que uma marca enviou em cada lista. Devolve { listaId: [presenças] }.
export async function pessoasDaMarca(fornecedorId, listas) {
  const resultado = await Promise.all(listas.map((l) => lerPresencas(l.id, [['fornecedorId', '==', fornecedorId]]).then((p) => [l.id, p])))
  return Object.fromEntries(resultado)
}
