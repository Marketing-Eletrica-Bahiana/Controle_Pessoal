// "Importar planilha" em Convocados (pedido de 27/11/2026): cada linha é uma pessoa, com o nome e, se a planilha
// tiver, se participou e a observação. O nome é procurado nos colaboradores (ativos primeiro, depois desligados, para
// listas antigas), nos eletricistas e em Outras pessoas. Regras puras; a tela fica em js/telas/listas/planilha.js.
import { normalizarWhatsapp } from './contato.js'
import {
  CAMPOS_DO_CAE, ehTreinamentoCae, idDaPresenca, limparObservacao, presencaDeColaborador, presencaDeConvidado, presencaDeEletricista,
  presencaDeOutraPessoa, rotuloDaSituacao, situacaoNoCheckin,
} from './listas.js'
import { GRUPOS_DE_OUTRAS_PESSOAS } from './outrasPessoas.js'
import { combinaBusca, limparEspacos, normalizar } from './texto.js'

export const CAMPOS_DA_PLANILHA_DA_LISTA = [
  {
    chave: 'nome',
    rotulo: 'Nome',
    obrigatorio: true,
    sinonimos: ['nome', 'nome completo', 'participante', 'colaborador', 'colaboradora', 'funcionario', 'funcionaria', 'eletricista', 'convidado'],
  },
  { chave: 'participou', rotulo: 'Participou?', sinonimos: ['participou', 'presente', 'presenca', 'compareceu', 'situacao', 'status', 'check in', 'checkin'] },
  { chave: 'observacao', rotulo: 'Observação', sinonimos: ['observacao', 'observacoes', 'obs', 'motivo', 'comentario', 'comentarios'] },
]

// Treinamento CAE (pedido de 16/12/2026): as colunas C a F do formulário de inscrição. Os títulos do formulário
// ("CPF, caso deseje o certificado", "Telefone para contato", "Você já é cadastrado no CAE?", "Esteve no último
// evento?") são reconhecidos sozinhos.
export const CAMPOS_DA_PLANILHA_DO_CAE = [
  { chave: 'cpf', rotulo: 'CPF', sinonimos: ['cpf', 'cpf caso deseje o certificado', 'documento'] },
  { chave: 'telefone', rotulo: 'Telefone', sinonimos: ['telefone', 'telefone para contato', 'celular', 'whatsapp', 'whats', 'fone'] },
  { chave: 'cadastradoNoCae', rotulo: 'Já é cadastrado no CAE?', sinonimos: ['voce ja e cadastrado no cae', 'cadastrado no cae', 'ja e cadastrado', 'cadastro no cae'] },
  { chave: 'ultimoEvento', rotulo: 'Esteve no último evento?', sinonimos: ['esteve no ultimo evento', 'ultimo evento', 'evento anterior'] },
]

export const camposDaPlanilhaDaLista = (lista) => (ehTreinamentoCae(lista) ? [...CAMPOS_DA_PLANILHA_DA_LISTA, ...CAMPOS_DA_PLANILHA_DO_CAE] : CAMPOS_DA_PLANILHA_DA_LISTA)

const SIM = ['sim', 's', 'yes', 'x', '1', 'true']
const NAO = ['nao', 'n', 'no', '0', 'false']
// "Sim" ou "Não" quando a resposta é clara; senão, o texto da planilha (até 60 letras).
const lerSimOuNao = (valor) => {
  const t = normalizar(valor)
  if (!t) return ''
  if (SIM.includes(t)) return 'Sim'
  if (NAO.includes(t)) return 'Não'
  return limparEspacos(valor).slice(0, 60)
}

// Os campos do CAE de uma linha (só os preenchidos) e os avisos. CPF e telefone ficam só com os números quando estão
// completos; incompletos, ficam como vieram, com aviso.
export function lerDadosDoCae(valores) {
  const dados = {}
  const avisos = []
  const cpfLido = limparEspacos(valores.cpf)
  if (cpfLido) {
    const numeros = cpfLido.replace(/\D/g, '')
    if (numeros.length === 11) dados.cpf = numeros
    else {
      dados.cpf = cpfLido.slice(0, 20)
      avisos.push(`CPF "${cpfLido}" não tem 11 números; fica como está.`)
    }
  }
  const telefoneLido = limparEspacos(valores.telefone)
  if (telefoneLido) {
    const numeros = normalizarWhatsapp(telefoneLido)
    if (numeros) dados.telefone = numeros
    else {
      dados.telefone = telefoneLido.slice(0, 20)
      avisos.push(`Telefone "${telefoneLido}" sem DDD ou incompleto; fica como está.`)
    }
  }
  for (const chave of ['cadastradoNoCae', 'ultimoEvento']) {
    const resposta = lerSimOuNao(valores[chave])
    if (resposta) dados[chave] = resposta
  }
  return { dados, avisos }
}

const PARTICIPOU = ['sim', 's', 'x', '1', 'true', 'ok', 'presente', 'participou', 'compareceu', 'veio', 'check in', 'checkin', 'feito']
const NAO_PARTICIPOU = ['nao', 'n', '0', 'false', 'ausente', 'faltou', 'nao participou', 'nao veio', 'nao compareceu']

// Valor da coluna "Participou?": 'participou', 'nao_participou', 'outros', '' (vazio) ou null (não entendido).
export function lerParticipou(valor) {
  const t = normalizar(valor)
  if (!t) return ''
  if (PARTICIPOU.includes(t)) return 'participou'
  if (NAO_PARTICIPOU.includes(t)) return 'nao_participou'
  if (t.startsWith('outro')) return 'outros'
  return null
}

// Acha a pessoa pelo nome: igual (sem diferenciar maiúsculas e acentos) num colaborador ativo, num desligado, num
// eletricista (ativo ou desativado) ou em Outras pessoas (ativa ou desativada); senão, um só colaborador ativo (ou
// eletricista ativo, ou outra pessoa ativa) com todas as palavras.
export function acharPessoaDaPlanilha(nome, { colaboradores = [], eletricistas = [], outrasPessoas = [] }) {
  const alvo = normalizar(nome)
  if (!alvo) return null
  const igual = (lista) => lista.find((p) => normalizar(p.nome) === alvo)
  const ativos = (lista) => lista.filter((p) => p.ativo !== false)
  const cadastros = [['colaborador', colaboradores], ['eletricista', eletricistas], ['outro', outrasPessoas]]
  for (const [tipo, lista] of cadastros) {
    const achada = igual(ativos(lista)) ?? igual(lista)
    if (achada) return { tipo, pessoa: achada, parecido: false }
  }
  for (const [tipo, lista] of cadastros) {
    const parecidos = ativos(lista).filter((p) => combinaBusca(p.nome, nome))
    if (parecidos.length === 1) return { tipo, pessoa: parecidos[0], parecido: true }
  }
  return null
}

// Prévia. opcoes: { participaram } (linha sem "Participou?" preenchido conta como participou), { cadastrarNaoAchados }
// (quem não está em nenhum cadastro pode ser cadastrado em Outras pessoas e entrar na lista; pedido de 27/11/2026) e
// { escolhas } (Map linha → { adicionar, grupo }, o que a pessoa marcou em cada linha; sem escolha, vem marcado com o
// grupo "Outro"). presencas: as que já estão na lista.
// Situações: novo (entra na lista), existente (já está; recebe a situação e a observação), naoEncontrado (com
// "adicionar" e "grupo"), repetido, ignorado (linha sem nome).
export function prepararPlanilhaDaLista({ registros, colaboradores = [], eletricistas = [], outrasPessoas = [], presencas = [] }, opcoes = {}) {
  const naLista = new Map(presencas.filter((p) => p.pessoaId).map((p) => [`${p.tipoPessoa}_${p.pessoaId}`, p]))
  const convidadosNaLista = new Map(presencas.filter((p) => p.tipoPessoa === 'convidado').map((p) => [normalizar(p.nome), p]))
  const vistos = new Set()
  const itens = registros.map(({ linha, valores }) => {
    const nome = limparEspacos(valores.nome).slice(0, 120)
    if (!nome) return { linha, nome: '', situacao: 'ignorado', avisos: ['Linha sem nome.'] }
    const avisos = []
    const lida = lerParticipou(valores.participou)
    if (lida === null) avisos.push(`"Participou?" não entendido ("${limparEspacos(valores.participou)}"); use Sim, Não ou Outros.`)
    const situacao = lida || (opcoes.participaram ? 'participou' : '')
    const observacao = limparObservacao(valores.observacao)
    // Treinamento CAE: CPF, telefone, cadastro no CAE e último evento (vazio quando a planilha não tem as colunas).
    const { dados: cae, avisos: avisosDoCae } = lerDadosDoCae(valores)
    avisos.push(...avisosDoCae)
    const achada = acharPessoaDaPlanilha(nome, { colaboradores, eletricistas, outrasPessoas })
    if (achada) {
      const chave = idDaPresenca(achada.tipo, achada.pessoa.id)
      if (vistos.has(chave)) return { linha, nome, situacao: 'repetido', avisos: ['A mesma pessoa aparece mais de uma vez; vale a primeira linha.'] }
      vistos.add(chave)
      if (achada.parecido) avisos.push(`Nome parecido: entra como ${achada.pessoa.nome}.`)
      if (achada.tipo === 'colaborador' && achada.pessoa.ativo === false) avisos.push('Está em Desligados.')
      if (achada.tipo === 'outro' && achada.pessoa.ativo === false) avisos.push('Está desativada em Outras pessoas.')
      const atual = naLista.get(chave)
      return { linha, nome, situacao: atual ? 'existente' : 'novo', tipo: achada.tipo, pessoa: achada.pessoa, presenca: atual ?? null, marcar: situacao, observacao, cae, avisos }
    }
    const chave = `convidado_${normalizar(nome)}`
    if (vistos.has(chave)) return { linha, nome, situacao: 'repetido', avisos: ['Nome repetido na planilha; vale a primeira linha.'] }
    vistos.add(chave)
    const convidado = convidadosNaLista.get(normalizar(nome))
    if (convidado) return { linha, nome, situacao: 'existente', tipo: 'convidado', pessoa: null, presenca: convidado, marcar: situacao, observacao, cae, avisos }
    const escolha = opcoes.escolhas?.get(linha)
    const podeCadastrar = opcoes.cadastrarNaoAchados === true
    return {
      linha,
      nome,
      situacao: 'naoEncontrado',
      tipo: 'outro',
      pessoa: null,
      presenca: null,
      marcar: situacao,
      observacao,
      cae,
      adicionar: podeCadastrar && (escolha?.adicionar ?? true),
      grupo: GRUPOS_DE_OUTRAS_PESSOAS.includes(escolha?.grupo) ? escolha.grupo : 'Outro',
      avisos: [
        ...avisos,
        podeCadastrar
          ? 'Não está em nenhum cadastro.'
          : 'Não está no cadastro de colaboradores, eletricistas nem Outras pessoas. Confira o nome.',
      ],
    }
  })
  const conta = (s) => itens.filter((i) => i.situacao === s).length
  return {
    itens,
    contagem: { novos: conta('novo'), existentes: conta('existente'), naoEncontrados: conta('naoEncontrado'), repetidos: conta('repetido'), ignorados: conta('ignorado') },
  }
}

// O que muda numa presença que já está na lista: a situação (se a planilha disser e for diferente) e a observação (se
// a planilha tiver). Planilha vazia nunca apaga o que já foi marcado. Quem já tem check-in não perde a hora.
export function mudancaNaPresenca(item, quem) {
  const atual = item.presenca
  const dados = {}
  if (item.marcar && item.marcar !== situacaoNoCheckin(atual)) {
    if (item.marcar === 'participou') Object.assign(dados, { presente: true, status: 'participou', horaCheckin: null, checkinPor: quem })
    else Object.assign(dados, { presente: false, status: item.marcar, horaCheckin: null, checkinPor: null })
  }
  if (item.observacao && item.observacao !== (atual.observacao ?? '')) dados.observacao = item.observacao
  // Campos do CAE: entram os que a planilha tem e que mudaram.
  for (const { chave } of CAMPOS_DO_CAE) {
    const valor = item.cae?.[chave]
    if (valor && valor !== (atual[chave] ?? '')) dados[chave] = valor
  }
  return dados
}

// Situação da pessoa nova (sem hora de check-in: a planilha não diz a hora).
const situacaoNova = (marcar, quem) =>
  marcar === 'participou'
    ? { presente: true, status: 'participou', horaCheckin: null, checkinPor: quem }
    : { presente: false, status: marcar || '', horaCheckin: null, checkinPor: null }

// Não achado marcado para cadastrar: entra em outras pessoas e na lista.
const vaiCadastrar = (item) => item.situacao === 'naoEncontrado' && item.adicionar === true

// Operações de gravação (gravarLote). Todo mundo da planilha entra como convocado. Quem não foi achado e ficou marcado
// é cadastrado em outrasPessoas (nome e grupo) e entra na lista como essa outra pessoa.
export function operacoesDaPlanilhaDaLista(previa, { listaId, quem, novoId, agora }) {
  const caminho = (id) => `listas/${listaId}/presencas/${id}`
  const operacoes = []
  for (const item of previa.itens) {
    if (vaiCadastrar(item)) {
      const id = novoId('outrasPessoas')
      const outra = { nome: item.nome, grupo: GRUPOS_DE_OUTRAS_PESSOAS.includes(item.grupo) ? item.grupo : 'Outro', empresa: '' }
      operacoes.push({ tipo: 'definir', caminho: `outrasPessoas/${id}`, dados: { ...outra, ativo: true, criadoEm: agora() } })
      operacoes.push({
        tipo: 'definir',
        caminho: caminho(idDaPresenca('outro', id)),
        dados: { ...presencaDeOutraPessoa({ id, ...outra }, true), ...situacaoNova(item.marcar, quem), observacao: item.observacao, ...item.cae },
      })
    } else if (item.situacao === 'novo') {
      const base =
        item.tipo === 'colaborador' ? presencaDeColaborador(item.pessoa, true)
        : item.tipo === 'eletricista' ? presencaDeEletricista(item.pessoa, true)
        : item.tipo === 'outro' ? presencaDeOutraPessoa(item.pessoa, true)
        : { ...presencaDeConvidado(item.nome), convocado: true }
      const id = idDaPresenca(item.tipo, item.pessoa?.id) ?? novoId(`listas/${listaId}/presencas`)
      operacoes.push({ tipo: 'definir', caminho: caminho(id), dados: { ...base, ...situacaoNova(item.marcar, quem), observacao: item.observacao, ...item.cae } })
    } else if (item.situacao === 'existente') {
      const dados = mudancaNaPresenca(item, quem)
      if (Object.keys(dados).length) operacoes.push({ tipo: 'atualizar', caminho: caminho(item.presenca.id), dados })
    }
  }
  return operacoes
}

// Quantas pessoas a importação grava: quem entra (inclusive quem vai ser cadastrado em Outras pessoas) e quem já está e
// muda alguma coisa.
export const contarGravacoesDaPlanilha = (previa, quem = '') =>
  previa.itens.filter((i) => i.situacao === 'novo' || vaiCadastrar(i) || (i.situacao === 'existente' && Object.keys(mudancaNaPresenca(i, quem)).length)).length

// Quantos não achados ficaram marcados para cadastrar em Outras pessoas e quantos ficaram desmarcados.
export const contarNaoAchados = (previa) => {
  const naoAchados = previa.itens.filter((i) => i.situacao === 'naoEncontrado')
  const cadastrar = naoAchados.filter(vaiCadastrar).length
  return { cadastrar, deFora: naoAchados.length - cadastrar }
}

// Texto da coluna da prévia: com quem a linha combinou e o que vai ser marcado.
export const noCadastro = (item) =>
  item.pessoa
    ? `${item.pessoa.nome}${item.tipo === 'eletricista' ? ' (eletricista)' : item.tipo === 'outro' ? ` (${item.pessoa.grupo || 'Outro'})` : ''}`
    : item.situacao === 'novo' || item.situacao === 'existente' ? 'Convidado' : ''
const vaiPraLista = (item) => item.situacao === 'novo' || item.situacao === 'existente' || item.situacao === 'naoEncontrado'
export const marcacaoDoItem = (item) => (vaiPraLista(item) && item.marcar ? rotuloDaSituacao(item.marcar) : '')
export const observacaoDoItem = (item) => (vaiPraLista(item) ? item.observacao ?? '' : '')
