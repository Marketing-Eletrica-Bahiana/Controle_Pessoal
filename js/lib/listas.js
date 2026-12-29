// Regras das listas de presença: tipos, presenças, contagens, resumo, planilhas e histórico.
import { LOJAS } from '../config.js'
import { formatarData, formatarHora, hojeISO, lerData, diasEntre } from './datas.js'
import { ehSetorComercial } from './colaboradores.js'
import { formatarCpf, formatarWhatsapp } from './contato.js'
import { compararTexto, combinaBusca, limparEspacos, normalizar, padronizarNome, plural } from './texto.js'

export const TIPOS_DE_LISTA = ['Treinamento CAE', 'Treinamento Comercial', 'Evento', 'Ação de Endomarketing', 'Outro']
export const TIPOS_DE_ANIVERSARIO = ['Aniversariantes do mês', 'Aniversário de empresa']
export const TODOS_OS_TIPOS = [...TIPOS_DE_LISTA, ...TIPOS_DE_ANIVERSARIO]
export const TODAS_AS_LOJAS = 'Todas as lojas'
export const OUTRO_LOCAL = 'Outro local'
export const LOCAIS = [...LOJAS, TODAS_AS_LOJAS, OUTRO_LOCAL]

// Colaborador da loja escolhida em "Adicionar loja inteira"; "Todas as lojas" traz todo mundo (até quem está sem loja).
export const ehDaLoja = (colaborador, loja) => loja === TODAS_AS_LOJAS || colaborador.loja === loja

// "Adicionar colaboradores" por grupo. tipo: 'setor' (nome do setor), 'loja' (uma loja ou "Todas as lojas") ou 'pais'
// ("Pais e mães" para os dois, "Pai" ou "Mãe", como no cadastro). ativos: só os colaboradores ativos.
export const PAIS_E_MAES = 'Pais e mães'
export function colaboradoresDoGrupo(ativos, tipo, valor) {
  if (!valor) return []
  if (tipo === 'setor') return ativos.filter((c) => normalizar(c.setor) === normalizar(valor))
  if (tipo === 'pais') return ativos.filter((c) => (valor === PAIS_E_MAES ? Boolean(c.paiOuMae) : c.paiOuMae === valor))
  return ativos.filter((c) => ehDaLoja(c, valor))
}

export const ehListaDeAniversario = (lista) => TIPOS_DE_ANIVERSARIO.includes(lista?.tipo)

// Os controles de aniversariantes (do mês e de empresa) também são ações de endomarketing (pedido de 27/11/2026).
// O tipo gravado continua o de aniversário; só as contas e os filtros os tratam como ação.
export const TIPO_ACAO = 'Ação de Endomarketing'
export const ehAcaoDeEndomarketing = (lista) => lista?.tipo === TIPO_ACAO || ehListaDeAniversario(lista)

// Filtro por tipo: vazio = todos; "Ação de Endomarketing" também traz os controles de aniversariantes.
export const ehDoTipo = (lista, tipo) => !tipo || (tipo === TIPO_ACAO ? ehAcaoDeEndomarketing(lista) : lista?.tipo === tipo)

export const TIPOS_DE_PESSOA = {
  colaborador: 'Colaborador',
  eletricista: 'Eletricista',
  fornecedor: 'Fornecedor',
  outro: 'Outra pessoa',
  convidado: 'Convidado',
}

// Tipo mostrado nas telas e nas planilhas: para quem vem de Outras pessoas, o grupo (Diretoria, Prestador de serviço).
export const tipoDaPresenca = (p) => (p?.tipoPessoa === 'outro' ? p.grupo || TIPOS_DE_PESSOA.outro : TIPOS_DE_PESSOA[p?.tipoPessoa] ?? 'Pessoa')

// Lista

export function validarLista(entrada) {
  const erros = {}
  const nome = limparEspacos(entrada.nome)
  const local = limparEspacos(entrada.local)
  if (!nome) erros.nome = 'Informe o nome da lista.'
  else if (nome.length > 120) erros.nome = 'Use até 120 letras.'
  if (!TIPOS_DE_LISTA.includes(entrada.tipo)) erros.tipo = 'Escolha o tipo.'
  const data = lerData(entrada.data)
  if (!data) erros.data = 'Use DD/MM/AAAA, por exemplo 05/11/2026.'
  if (!LOCAIS.includes(entrada.loja)) erros.loja = 'Escolha a loja, "Todas as lojas" ou "Outro local".'
  if (entrada.loja === OUTRO_LOCAL && !local) erros.local = 'Diga onde vai ser.'
  if (local.length > 120) erros.local = 'Use até 120 letras.'
  return {
    erros,
    valido: Object.keys(erros).length === 0,
    dados: { nome, tipo: entrada.tipo, data, loja: entrada.loja, local, fornecedores: [...new Set(entrada.fornecedores ?? [])] },
  }
}

// Sorteio (pedido de 27/11/2026, festa de final de ano): em toda lista, o botão "Sorteio" ao lado do Check-in marca se a
// pessoa participa, e as planilhas dizem quem participa. Desde 10/12/2026 ("essa opção só vai servir para colaboradores
// ou eletricistas"), só colaborador e eletricista podem entrar: começam no sorteio e o botão troca. Fornecedor, Outras
// pessoas e convidado ficam sempre fora, sem botão.
const TIPOS_DO_SORTEIO = ['colaborador', 'eletricista']
export const podeEntrarNoSorteio = (p) => TIPOS_DO_SORTEIO.includes(p?.tipoPessoa)
export const participaDoSorteio = (p) => podeEntrarNoSorteio(p) && p.sorteio !== false
export const rotuloDoSorteio = (p) => (participaDoSorteio(p) ? 'No sorteio' : 'Fora do sorteio')

// Informações do formulário de inscrição dos treinamentos do CAE (pedido de 16/12/2026): CPF (para o certificado),
// telefone para contato, se já é cadastrado no CAE e se esteve no último evento. Vêm da importação da planilha (colunas
// C a F do formulário) e ficam na presença, com estes nomes de campo. Só nas listas do tipo "Treinamento CAE".
export const TIPO_CAE = 'Treinamento CAE'
export const ehTreinamentoCae = (lista) => lista?.tipo === TIPO_CAE
// rotulo: título nas planilhas baixadas; curto: o que aparece nas telas.
export const CAMPOS_DO_CAE = [
  { chave: 'cpf', rotulo: 'CPF', curto: 'CPF' },
  { chave: 'telefone', rotulo: 'Telefone', curto: 'Telefone' },
  { chave: 'cadastradoNoCae', rotulo: 'Já é cadastrado no CAE?', curto: 'Cadastrado no CAE' },
  { chave: 'ultimoEvento', rotulo: 'Esteve no último evento?', curto: 'Último evento' },
]
export { formatarCpf }
// Valor mostrado de um campo do CAE (CPF e telefone com máscara).
export const valorDoCae = (p, chave) => (chave === 'cpf' ? formatarCpf(p?.cpf) : chave === 'telefone' ? formatarWhatsapp(p?.telefone) : String(p?.[chave] ?? ''))
export const temDadosDoCae = (p) => CAMPOS_DO_CAE.some((c) => String(p?.[c.chave] ?? '').trim())

// Convocado: quem o admin chamou para a lista. Pessoa de fornecedor e de Outras pessoas está sempre convocada, mesmo
// quando entrou pelo check-in em "Adicionar participante não convocado" (pedido de 10/12/2026: "se eu coloco uma pessoa
// em uma lista, seja ela de Outras pessoas ou Fornecedores, ela é convocada"). O campo gravado não muda: a regra vale na
// leitura, então serve também para quem já está nas listas.
const SEMPRE_CONVOCADOS = ['fornecedor', 'outro']
export const ehConvocado = (p) => Boolean(p?.convocado) || SEMPRE_CONVOCADOS.includes(p?.tipoPessoa)

export function filtrarListas(listas, { busca = '', tipo = '', situacao = '', ano = '' } = {}) {
  return listas
    .filter((l) => ehDoTipo(l, tipo))
    .filter((l) => !situacao || l.status === situacao)
    .filter((l) => !ano || String(l.data ?? '').startsWith(String(ano)))
    .filter((l) => combinaBusca(`${l.nome} ${l.local ?? ''}`, busca))
    .sort((a, b) => String(b.data ?? '').localeCompare(String(a.data ?? '')) || compararTexto(a.nome, b.nome))
}

export const anosDasListas = (listas) => [...new Set(listas.map((l) => String(l.data ?? '').slice(0, 4)).filter(Boolean))].sort().reverse()

// Listas separadas por ano (pedido de 17/12/2026: "senão vai ficar as listas de 2027 juntas da de 2026"): [{ ano,
// listas }], o ano mais novo primeiro, cada grupo na ordem que veio. Lista sem data vai para "Sem data", no fim.
export function listasPorAno(listas) {
  const grupos = new Map()
  for (const l of listas) {
    const ano = /^\d{4}/.test(String(l.data ?? '')) ? String(l.data).slice(0, 4) : 'Sem data'
    if (!grupos.has(ano)) grupos.set(ano, [])
    grupos.get(ano).push(l)
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => (a === 'Sem data' ? 1 : b === 'Sem data' ? -1 : b.localeCompare(a)))
    .map(([ano, doAno]) => ({ ano, listas: doAno }))
}

// Cada ano abre e fecha na visão geral (29/12/2026). Começa fechado, menos quando tem lista aberta: o check-in não pode
// ficar escondido.
export const anoComecaAberto = (listas) => listas.some((l) => l.status === 'aberta')

export const ondeE = (lista) =>
  lista.loja === OUTRO_LOCAL ? lista.local || OUTRO_LOCAL : [lista.loja, lista.local].filter(Boolean).join(' · ')

// "Hoje", "Amanhã", "Em 3 dias", "Foi há 2 dias".
export function quandoE(data, hoje = hojeISO()) {
  if (!data) return ''
  const dias = diasEntre(hoje, data)
  if (dias === 0) return 'Hoje'
  if (dias === 1) return 'Amanhã'
  if (dias === -1) return 'Ontem'
  return dias > 0 ? `Em ${dias} dias` : `Há ${-dias} dias`
}

// Presenças

// Colaborador, eletricista e outra pessoa têm ID previsível: a mesma pessoa nunca entra duas vezes na lista.
const COM_CADASTRO = ['colaborador', 'eletricista', 'outro']
export const idDaPresenca = (tipoPessoa, pessoaId) => (pessoaId && COM_CADASTRO.includes(tipoPessoa) ? `${tipoPessoa}_${pessoaId}` : null)

const base = { fornecedorId: '', presente: false, horaCheckin: null, checkinPor: null }

// Situação da pessoa numa lista comum, marcada ao abrir o nome no check-in (pedido de 27/11/2026). "Participou" é o
// próprio check-in (presente); quem não fez check-in pode ficar com "Não participou", "Outros" ou sem marcação. A
// observação (até 300 letras) vale para qualquer situação. Gravado em "status" e "observacao", os mesmos campos do
// controle de aniversariantes (as regras do Firestore já deixam o organizador mexer neles na lista aberta).
export const SITUACOES_DO_CHECKIN = [
  { valor: 'participou', rotulo: 'Participou', icone: 'circle-check' },
  { valor: 'nao_participou', rotulo: 'Não participou', icone: 'circle-x' },
  { valor: 'outros', rotulo: 'Outros', icone: 'info' },
  { valor: '', rotulo: 'Sem marcação', icone: 'circle-dashed' },
]
export const LIMITE_DA_OBSERVACAO = 300

// Situação no check-in: o check-in vale mais que o status; sem nada marcado, ''.
export const situacaoNoCheckin = (p) => (p.presente ? 'participou' : p.status === 'nao_participou' || p.status === 'outros' ? p.status : '')
export const rotuloDaSituacao = (situacao) => SITUACOES_DO_CHECKIN.find((s) => s.valor === situacao)?.rotulo ?? ''

// Tirar alguém da lista (pedido de 10/12/2026: "caso eu insira a pessoa sem querer, preciso excluir ela dessa lista sem
// prejuízos"). Só a presença desta lista sai; cadastros e outras listas não mudam. O texto da confirmação diz o que sai
// junto, e dadosParaDevolver é o que o "Desfazer" grava de novo (a mesma presença; o id é o nome do documento).
export function textoDeTirarDaLista(p) {
  const situacao = situacaoNoCheckin(p)
  const hora = p.presente ? formatarHora(p.horaCheckin) : ''
  const junto = [
    p.presente ? `o check-in${hora ? ` das ${hora}` : ''}` : situacao && `a situação "${rotuloDaSituacao(situacao)}"`,
    p.observacao && 'a observação',
  ].filter(Boolean)
  return [
    `${p.nome} sai só desta lista. Os cadastros e as outras listas não mudam.`,
    junto.length > 0 && `${junto.length > 1 ? 'Também saem' : 'Também sai'} ${junto.join(' e ')}.`,
    'Logo depois, dá para desfazer.',
  ]
    .filter(Boolean)
    .join(' ')
}

export const dadosParaDevolver = ({ id, ...dados }) => dados

// Vários participantes de uma vez no check-in (pedido de 10/12/2026: "adicionar mais de um participante por vez,
// buscando e selecionando"). escolhidas: presenças montadas com presencaDe... (convocado false). Quem ainda não está
// na lista entra como não convocado com check-in (novos); quem já está sem check-in só recebe o check-in (checkins, a
// presença que já existe); quem já está presente fica de fora (outra pessoa pode ter feito o check-in nesse meio-tempo).
export function separarParticipantes(escolhidas, presencas) {
  const naLista = new Map(presencas.filter((p) => p.pessoaId).map((p) => [`${p.tipoPessoa}_${p.pessoaId}`, p]))
  const novos = []
  const checkins = []
  for (const presenca of escolhidas) {
    const atual = naLista.get(`${presenca.tipoPessoa}_${presenca.pessoaId}`)
    if (!atual) novos.push(presenca)
    else if (!atual.presente) checkins.push(atual)
  }
  return { novos, checkins }
}

export function avisoDosParticipantes({ novos, checkins }) {
  if (novos.length + checkins.length === 0) return 'Quem foi escolhido já estava presente.'
  if (novos.length === 1 && !checkins.length) return `${novos[0].nome} entrou na lista com check-in.`
  if (checkins.length === 1 && !novos.length) return `Check-in de ${checkins[0].nome} feito.`
  const partes = [
    novos.length > 0 && `${plural(novos.length, 'pessoa entrou', 'pessoas entraram')} na lista com check-in`,
    checkins.length > 0 && plural(checkins.length, 'check-in feito', 'check-ins feitos'),
  ].filter(Boolean)
  return `${partes.join(' e ')}.`
}

// Dados gravados ao escolher a situação. Quem já tinha check-in e continua "Participou" mantém a hora e quem fez.
export function mudancaDeSituacao(situacao, atual, quem, agora) {
  if (situacao === 'participou') {
    const ja = Boolean(atual?.presente)
    return { presente: true, status: 'participou', horaCheckin: ja ? atual.horaCheckin ?? agora : agora, checkinPor: ja ? atual.checkinPor ?? quem : quem }
  }
  return { presente: false, status: situacao === 'nao_participou' || situacao === 'outros' ? situacao : '', horaCheckin: null, checkinPor: null }
}

export const limparObservacao = (texto) => limparEspacos(texto).slice(0, LIMITE_DA_OBSERVACAO)

export const detalheDoColaborador = (c) => [c.setor || 'Sem setor', c.loja].filter(Boolean).join(' · ')
export const detalheDoEletricista = (e) => (e.vendedorNome ? `Vendedor: ${e.vendedorNome}` : 'Sem vendedor')

export const presencaDeColaborador = (c, convocado = true) => ({
  ...base,
  tipoPessoa: 'colaborador',
  pessoaId: c.id,
  nome: c.nome,
  detalhe: detalheDoColaborador(c),
  convocado,
})

export const presencaDeEletricista = (e, convocado = true) => ({
  ...base,
  tipoPessoa: 'eletricista',
  pessoaId: e.id,
  nome: e.nome,
  detalhe: detalheDoEletricista(e),
  convocado,
})

// Pessoa da aba Outras pessoas (Diretoria, prestador de serviço...): o grupo fica em "grupo" e aparece como o tipo; o
// detalhe é a empresa ou função.
export const presencaDeOutraPessoa = (o, convocado = true) => ({
  ...base,
  tipoPessoa: 'outro',
  pessoaId: o.id,
  nome: o.nome,
  grupo: o.grupo || 'Outro',
  detalhe: o.empresa ?? '',
  convocado,
})

// Pessoa de fornecedor: detalhe "Marca · Função" (FUNCOES_DO_FORNECEDOR em js/lib/fornecedores.js). Presenças antigas só
// têm a marca no detalhe.
export const presencaDeFornecedor = (nome, fornecedor, funcao = '') => ({
  ...base,
  tipoPessoa: 'fornecedor',
  pessoaId: '',
  nome: padronizarNome(nome),
  detalhe: [fornecedor.nome, funcao].filter(Boolean).join(' · '),
  fornecedorId: fornecedor.id,
  convocado: true,
})

const partesDoDetalhe = (p) => String(p?.detalhe ?? '').split(' · ')
export const marcaDaPresenca = (p) => partesDoDetalhe(p)[0]
export const funcaoDaPresenca = (p) => (p?.tipoPessoa === 'fornecedor' ? partesDoDetalhe(p)[1] ?? '' : '')
// "Nome (Palestrante)" para pessoa de fornecedor com função; só o nome nos outros casos.
export const nomeComFuncao = (p) => (funcaoDaPresenca(p) ? `${p.nome} (${funcaoDaPresenca(p)})` : p.nome)

// A mesma pessoa da mesma marca já está na lista (pelo nome, sem diferenciar maiúsculas e acentos)?
export const fornecedorJaNaLista = (presencas, fornecedorId, nome) =>
  presencas.some((p) => p.tipoPessoa === 'fornecedor' && p.fornecedorId === fornecedorId && normalizar(p.nome) === normalizar(nome))

export const presencaDeConvidado = (nome) => ({
  ...base,
  tipoPessoa: 'convidado',
  pessoaId: '',
  nome: padronizarNome(nome),
  detalhe: 'Convidado',
  convocado: false,
})

export function contarPresencas(presencas) {
  let convocados = 0
  let presentesConvocados = 0
  let naoConvocadosPresentes = 0
  for (const p of presencas) {
    if (ehConvocado(p)) {
      convocados++
      if (p.presente) presentesConvocados++
    } else if (p.presente) naoConvocadosPresentes++
  }
  return {
    convocados,
    presentesConvocados,
    naoConvocadosPresentes,
    presentes: presentesConvocados + naoConvocadosPresentes,
    ausentes: convocados - presentesConvocados,
    taxa: convocados ? Math.round((presentesConvocados / convocados) * 100) : null,
  }
}

// filtro: 'todos' | 'faltam' | 'presentes'
export function presencasParaCheckin(presencas, { busca = '', filtro = 'todos' } = {}) {
  return presencas
    .filter((p) => (filtro === 'faltam' ? !p.presente : filtro === 'presentes' ? p.presente : true))
    .filter((p) => combinaBusca(`${p.nome} ${p.detalhe ?? ''}`, busca))
    .sort((a, b) => compararTexto(a.nome, b.nome))
}

// Setor atual do colaborador (pelo cadastro) ou, se não achar, o que ficou gravado no detalhe.
function setorDaPresenca(p, colaboradoresPorId) {
  const c = colaboradoresPorId.get(p.pessoaId)
  return c ? c.setor : String(p.detalhe ?? '').split(' · ')[0]
}

export function resumoDaLista(lista, presencas, colaboradores = []) {
  const porNome = (a, b) => compararTexto(a.nome, b.nome)
  const presentes = presencas.filter((p) => p.presente).sort(porNome)
  const ausentes = presencas.filter((p) => ehConvocado(p) && !p.presente).sort(porNome)
  const naoConvocados = presencas.filter((p) => !ehConvocado(p) && p.presente).sort(porNome)
  let comercialFaltou = []
  if (lista?.tipo === 'Treinamento Comercial') {
    const porId = new Map(colaboradores.map((c) => [c.id, c]))
    // "Outros" (marcado no check-in, por exemplo atestado) não conta como falta.
    comercialFaltou = ausentes.filter((p) => p.tipoPessoa === 'colaborador' && situacaoNoCheckin(p) !== 'outros' && ehSetorComercial(setorDaPresenca(p, porId)))
  }
  const porMarca = new Map()
  for (const p of presencas.filter((x) => x.tipoPessoa === 'fornecedor')) {
    const marca = marcaDaPresenca(p)
    if (!porMarca.has(marca)) porMarca.set(marca, [])
    porMarca.get(marca).push(p)
  }
  return { conta: contarPresencas(presencas), presentes, ausentes, naoConvocados, comercialFaltou, porMarca }
}

// Quem do setor faltou num Treinamento Comercial (para o Dashboard).
export const comercialQueFaltou = (lista, presencas, colaboradores) => resumoDaLista(lista, presencas, colaboradores).comercialFaltou

// Planilhas

const horaDe = (p) => (p.horaCheckin instanceof Date ? formatarHora(p.horaCheckin) : '')
const tipoDe = tipoDaPresenca

const simOuNao = (valor) => (valor ? 'Sim' : 'Não')

// Colunas a mais das planilhas: { cae: true } (Treinamento CAE) põe CPF, telefone, cadastro no CAE e último evento;
// { sorteio: true } (a tela da lista sempre pede) põe "Participa do sorteio" no fim.
const cabecalhoExtra = ({ sorteio = false, cae = false }) => [...(cae ? CAMPOS_DO_CAE.map((c) => c.rotulo) : []), ...(sorteio ? [COLUNA_DO_SORTEIO] : [])]
const colunasExtras = (p, { sorteio = false, cae = false }) => [
  ...(cae ? CAMPOS_DO_CAE.map((c) => valorDoCae(p, c.chave)) : []),
  ...(sorteio ? [simOuNao(participaDoSorteio(p))] : []),
]

// "Baixar presentes": a primeira coluna é "Nome" (o sorteador procura essa coluna).
export const CABECALHO_PRESENTES = ['Nome', 'Tipo', 'Detalhe', 'Hora do check-in']
export const COLUNA_DO_SORTEIO = 'Participa do sorteio'
export const cabecalhoPresentes = (extras = {}) => [...CABECALHO_PRESENTES, ...cabecalhoExtra(extras)]
export const linhasPresentes = (presencas, extras = {}) =>
  presencas
    .filter((p) => p.presente)
    .sort((a, b) => compararTexto(a.nome, b.nome))
    .map((p) => [p.nome, tipoDe(p), p.detalhe ?? '', horaDe(p), ...colunasExtras(p, extras)])

export const CABECALHO_COMPLETA = ['Nome', 'Tipo', 'Detalhe', 'Convocado', 'Presente', 'Hora do check-in', 'Check-in feito por', 'Situação', 'Observação']
export const cabecalhoCompleta = (extras = {}) => [...CABECALHO_COMPLETA, ...cabecalhoExtra(extras)]
export const linhasCompleta = (presencas, extras = {}) =>
  [...presencas]
    .sort((a, b) => compararTexto(a.nome, b.nome))
    .map((p) => [
      p.nome,
      tipoDe(p),
      p.detalhe ?? '',
      simOuNao(ehConvocado(p)),
      simOuNao(p.presente),
      horaDe(p),
      p.presente ? p.checkinPor ?? '' : '',
      rotuloDaSituacao(situacaoNoCheckin(p)) || 'Sem marcação',
      p.observacao ?? '',
      ...colunasExtras(p, extras),
    ])

// "Baixar lista do sorteio": só quem está presente e participa, com "Nome" na primeira coluna (para o sorteador).
export const CABECALHO_SORTEIO = ['Nome', 'Tipo', 'Detalhe']
export const linhasDoSorteio = (presencas) =>
  presencas
    .filter((p) => p.presente && participaDoSorteio(p))
    .sort((a, b) => compararTexto(a.nome, b.nome))
    .map((p) => [p.nome, tipoDe(p), p.detalhe ?? ''])

// Nome do arquivo: nome da lista + data.
export const nomeDoArquivoDaLista = (lista, complemento = '') =>
  [lista.nome, formatarData(lista.data).replaceAll('/', '-'), complemento].filter(Boolean).join(' ')

// Histórico

// presencas: presenças de uma pessoa em várias listas, cada uma com paiId (ID da lista).
export function historicoDaPessoa(presencas, listas) {
  const porId = new Map(listas.map((l) => [l.id, l]))
  return presencas
    .map((p) => ({ presenca: p, lista: porId.get(p.paiId) }))
    .filter((h) => h.lista)
    .sort((a, b) => String(b.lista.data).localeCompare(String(a.lista.data)))
}

export const STATUS_ANIVERSARIO = {
  pendente: 'Pendente',
  participou: 'Participou',
  nao_participou: 'Não participou',
}

// Resultado da pessoa numa lista: "Compareceu", "Veio sem convite", o que foi marcado no check-in ("Não participou" ou
// "Outros"), "Ainda não chegou", "Faltou" ou, no controle de aniversariantes, o status marcado.
export function resultadoNaLista(lista, presenca) {
  if (ehListaDeAniversario(lista)) return STATUS_ANIVERSARIO[presenca.status] ?? 'Pendente'
  if (presenca.presente) return ehConvocado(presenca) ? 'Compareceu' : 'Veio sem convite'
  const marcada = situacaoNoCheckin(presenca)
  if (marcada) return rotuloDaSituacao(marcada)
  return lista.status === 'aberta' && lista.data >= hojeISO() ? 'Ainda não chegou' : 'Faltou'
}

// Situação para as contas (ranking da Participação): 'participou', 'nao_participou', 'outros' ou 'pendente'. No controle
// de aniversariantes vale o status; nas outras listas, o check-in e o que foi marcado ao abrir o nome.
export function situacaoDaPresenca(lista, presenca) {
  if (ehListaDeAniversario(lista)) return Object.hasOwn(STATUS_ANIVERSARIO, presenca.status) ? presenca.status : 'pendente'
  return situacaoNoCheckin(presenca) || 'pendente'
}

// Conta como falta: "Não participou" marcado e, fora do controle de aniversariantes, o convocado sem check-in e sem
// marcação. "Outros" e "Pendente" do controle não são falta.
export function contaComoFalta(lista, presenca) {
  const situacao = situacaoDaPresenca(lista, presenca)
  return ehConvocado(presenca) && (situacao === 'nao_participou' || (situacao === 'pendente' && !ehListaDeAniversario(lista)))
}

export const listasDaMarca = (fornecedorId, listas) =>
  listas
    .filter((l) => (l.fornecedores ?? []).includes(fornecedorId))
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))

// Quem já está na lista, para não convocar de novo.
export const pessoasNaLista = (presencas) => new Set(presencas.filter((p) => p.pessoaId).map((p) => `${p.tipoPessoa}_${p.pessoaId}`))

export const mesmaPessoa = (a, b) => normalizar(a) === normalizar(b)
