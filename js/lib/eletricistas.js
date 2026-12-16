// Regras dos eletricistas do CAE: WhatsApp, CPF, vendedor, validação e importação.
// Até 16/12/2026 o WhatsApp só era salvo com a autorização LGPD (consentimentoLgpd e dataConsentimento). A pedido ("tire
// a questão da LGPD; isso vai precisar passar por mudanças no futuro"), a autorização saiu: o WhatsApp é salvo sempre e
// os dois campos não são mais gravados nem mostrados (os cadastros antigos guardam o que tinham).
import { formatarData, dataISO, lerDataDaPlanilha, montarISO } from './datas.js'
import { ehSetorComercial } from './colaboradores.js'
import { formatarCpf, formatarWhatsapp, normalizarCpf, normalizarWhatsapp } from './contato.js'
import { compararTexto, combinaBusca, lerSimOuNao, limparEspacos, normalizar, padronizarNome } from './texto.js'

export { formatarCpf, formatarWhatsapp, linkDoWhatsapp, mascararCpf, mascararTelefone, normalizarWhatsapp } from './contato.js'

// CPF (para o certificado) e "Já é cadastrado no CAE?" (pedido de 16/12/2026), como no formulário de inscrição dos
// treinamentos. cadastradoNoCae: "Sim", "Não" ou "" (não informado).
export const RESPOSTAS_DO_CADASTRO_NO_CAE = ['Sim', 'Não']

// Vendedor

// Colaboradores ativos para escolher como vendedor: os do setor comercial primeiro.
export function vendedoresPossiveis(colaboradores, busca = '') {
  return colaboradores
    .filter((c) => c.ativo !== false && combinaBusca(c.nome, busca))
    .sort((a, b) => Number(ehSetorComercial(b.setor)) - Number(ehSetorComercial(a.setor)) || compararTexto(a.nome, b.nome))
}

// Acha o vendedor pelo nome escrito na planilha: nome igual ou, se só um colaborador tiver
// todas as palavras, esse.
export function acharVendedor(colaboradores, nome) {
  const alvo = normalizar(nome)
  if (!alvo) return null
  const ativos = colaboradores.filter((c) => c.ativo !== false)
  const igual = ativos.find((c) => normalizar(c.nome) === alvo) ?? colaboradores.find((c) => normalizar(c.nome) === alvo)
  if (igual) return igual
  const parecidos = ativos.filter((c) => combinaBusca(c.nome, nome))
  return parecidos.length === 1 ? parecidos[0] : null
}

// Cadastro

// entrada: { nome, whatsapp, vendedor: { id, nome } | null, cpf, cadastradoNoCae }
export function validarEletricista(entrada, { eletricistas = [], idAtual = null } = {}) {
  const erros = {}
  const nome = padronizarNome(entrada.nome)
  let whatsapp = ''
  let cpf = ''

  if (limparEspacos(entrada.cpf)) {
    const numeros = normalizarCpf(entrada.cpf)
    if (!numeros) erros.cpf = 'Use os 11 números do CPF.'
    else {
      const dono = eletricistas.find((e) => e.id !== idAtual && e.cpf === numeros)
      if (dono) erros.cpf = `Esse CPF já está no cadastro de ${dono.nome}.`
      else cpf = numeros
    }
  }
  const cadastradoNoCae = RESPOSTAS_DO_CADASTRO_NO_CAE.includes(entrada.cadastradoNoCae) ? entrada.cadastradoNoCae : ''

  if (!nome) erros.nome = 'Informe o nome.'
  else if (nome.length > 120) erros.nome = 'Use até 120 letras.'

  if (limparEspacos(entrada.whatsapp)) {
    const numeros = normalizarWhatsapp(entrada.whatsapp)
    if (!numeros) erros.whatsapp = 'Use o número com DDD, por exemplo (71) 99999-9999.'
    else {
      const dono = eletricistas.find((e) => e.id !== idAtual && e.whatsapp === numeros)
      if (dono) erros.whatsapp = `Esse WhatsApp já está no cadastro de ${dono.nome}.`
      else whatsapp = numeros
    }
  }

  const homonimo = nome ? eletricistas.find((e) => e.id !== idAtual && normalizar(e.nome) === normalizar(nome)) ?? null : null
  return {
    erros,
    valido: Object.keys(erros).length === 0,
    homonimo,
    dados: {
      nome,
      whatsapp,
      vendedorId: entrada.vendedor?.id ?? '',
      vendedorNome: entrada.vendedor?.nome ?? '',
      cpf,
      cadastradoNoCae,
    },
  }
}

// Filtros da lista. vendedor: '' (todos), '__sem' (sem vendedor) ou o nome do vendedor.
export const SEM_VENDEDOR = '__sem'

export function filtrarEletricistas(lista, { busca = '', vendedor = '', situacao = 'ativos' } = {}) {
  return lista
    .filter((e) => (situacao === 'ativos' ? e.ativo !== false : situacao === 'inativos' ? e.ativo === false : true))
    .filter((e) => !vendedor || (vendedor === SEM_VENDEDOR ? !e.vendedorNome : normalizar(e.vendedorNome) === normalizar(vendedor)))
    .filter((e) => combinaBusca(e.nome, busca))
    .sort((a, b) => compararTexto(a.nome, b.nome))
}

export function vendedoresDosEletricistas(eletricistas) {
  const nomes = new Map()
  for (const e of eletricistas) if (e.vendedorNome) nomes.set(normalizar(e.vendedorNome), e.vendedorNome)
  return [...nomes.values()].sort(compararTexto)
}

// Importação

// "Já é cadastrado no CAE?" vem antes de "Data de cadastro": na busca por títulos parecidos, cada coluna serve a um
// campo só, e o primeiro campo da lista escolhe primeiro.
export const CAMPOS_DA_PLANILHA = [
  { chave: 'nome', rotulo: 'Nome', obrigatorio: true, sinonimos: ['nome', 'nome completo', 'eletricista', 'nome do eletricista'] },
  { chave: 'whatsapp', rotulo: 'WhatsApp', sinonimos: ['whatsapp', 'whats', 'zap', 'celular', 'telefone', 'fone', 'contato'] },
  { chave: 'cpf', rotulo: 'CPF', sinonimos: ['cpf', 'cpf caso deseje o certificado', 'documento'] },
  { chave: 'vendedor', rotulo: 'Vendedor', sinonimos: ['vendedor', 'vendedora', 'consultor', 'nome do vendedor'] },
  {
    chave: 'cadastradoNoCae',
    rotulo: 'Já é cadastrado no CAE? (Sim ou Não)',
    sinonimos: ['ja e cadastrado no cae', 'voce ja e cadastrado no cae', 'cadastrado no cae', 'ja e cadastrado', 'cadastro no cae'],
  },
  { chave: 'dataCadastro', rotulo: 'Data de cadastro', tipo: 'data', sinonimos: ['data de cadastro', 'data cadastro', 'cadastro', 'data de inscricao', 'inscricao'] },
]

export function prepararImportacao({ registros, eletricistas, colaboradores }) {
  const existentes = new Map(eletricistas.map((e) => [normalizar(e.nome), e]))
  const donosDoWhatsapp = new Map(eletricistas.filter((e) => e.whatsapp).map((e) => [e.whatsapp, e]))
  const donosDoCpf = new Map(eletricistas.filter((e) => e.cpf).map((e) => [e.cpf, e]))
  const vistos = new Set()
  const whatsappsDaPlanilha = new Set()
  const cpfsDaPlanilha = new Set()
  const itens = registros.map(({ linha, valores }) => {
    const nome = padronizarNome(valores.nome).slice(0, 120)
    const avisos = []
    if (!nome) return { linha, nome: '', situacao: 'ignorado', dados: null, avisos: ['Linha sem nome.'] }
    const chave = normalizar(nome)
    if (vistos.has(chave)) return { linha, nome, situacao: 'repetido', dados: null, avisos: ['Nome repetido na planilha; vale a primeira linha.'] }
    vistos.add(chave)
    const atual = existentes.get(chave)
    const dados = { nome }

    const textoWhats = limparEspacos(valores.whatsapp)
    if (textoWhats) {
      const numeros = normalizarWhatsapp(textoWhats)
      const dono = numeros ? donosDoWhatsapp.get(numeros) : null
      if (!numeros) avisos.push(`WhatsApp "${textoWhats}" não entendido; fica em branco.`)
      else if (dono && dono.id !== atual?.id) avisos.push(`WhatsApp já é de ${dono.nome}; fica em branco.`)
      else if (whatsappsDaPlanilha.has(numeros)) avisos.push('WhatsApp repetido na planilha; fica em branco.')
      else {
        dados.whatsapp = numeros
        whatsappsDaPlanilha.add(numeros)
      }
    }

    // CPF: só com 11 números e sem ser de outro eletricista; senão fica em branco, com aviso.
    const textoCpf = limparEspacos(valores.cpf)
    if (textoCpf) {
      const numeros = normalizarCpf(textoCpf)
      const dono = numeros ? donosDoCpf.get(numeros) : null
      if (!numeros) avisos.push(`CPF "${textoCpf}" não tem 11 números; fica em branco.`)
      else if (dono && dono.id !== atual?.id) avisos.push(`CPF já é de ${dono.nome}; fica em branco.`)
      else if (cpfsDaPlanilha.has(numeros)) avisos.push('CPF repetido na planilha; fica em branco.')
      else {
        dados.cpf = numeros
        cpfsDaPlanilha.add(numeros)
      }
    }

    // "Já é cadastrado no CAE?": só Sim ou Não.
    const resposta = lerSimOuNao(valores.cadastradoNoCae)
    if (RESPOSTAS_DO_CADASTRO_NO_CAE.includes(resposta)) dados.cadastradoNoCae = resposta
    else if (resposta) avisos.push(`"Já é cadastrado no CAE?" não entendido ("${resposta}"); use Sim ou Não.`)

    const textoVendedor = limparEspacos(valores.vendedor)
    if (textoVendedor) {
      const vendedor = acharVendedor(colaboradores, textoVendedor)
      if (vendedor) {
        dados.vendedorId = vendedor.id
        dados.vendedorNome = vendedor.nome
      } else {
        dados.vendedorId = ''
        dados.vendedorNome = textoVendedor
        avisos.push(`Vendedor "${textoVendedor}" não encontrado nos colaboradores; o nome fica só como texto.`)
      }
    }

    if (String(valores.dataCadastro ?? '').trim() !== '') {
      const data = lerDataDaPlanilha(valores.dataCadastro)
      const iso = data?.ano ? montarISO(data.ano, data.mes, data.dia) : null
      if (iso) dados.dataCadastro = iso
      else avisos.push('Data de cadastro não entendida; fica a data de hoje.')
    }

    return { linha, nome, situacao: atual ? 'existente' : 'novo', id: atual?.id ?? null, dados, avisos }
  })
  const conta = (s) => itens.filter((i) => i.situacao === s).length
  return {
    itens,
    contagem: { novos: conta('novo'), existentes: conta('existente'), repetidos: conta('repetido'), ignorados: conta('ignorado') },
  }
}

// Meio-dia na Bahia do dia informado (para não virar o dia anterior em nenhum fuso do Brasil).
export const dataDoDia = (iso) => new Date(`${iso}T12:00:00-03:00`)

export function operacoesDaImportacao(previa, { atualizarExistentes = true, novoId, agora }) {
  const operacoes = []
  for (const item of previa.itens) {
    if (item.situacao === 'novo') {
      const { nome, whatsapp = '', vendedorId = '', vendedorNome = '', dataCadastro, cpf = '', cadastradoNoCae = '' } = item.dados
      operacoes.push({
        tipo: 'definir',
        caminho: `eletricistas/${novoId('eletricistas')}`,
        dados: {
          nome,
          whatsapp,
          vendedorId,
          vendedorNome,
          cpf,
          cadastradoNoCae,
          dataCadastro: dataCadastro ? dataDoDia(dataCadastro) : agora(),
          ativo: true,
        },
      })
    } else if (item.situacao === 'existente' && atualizarExistentes) {
      const { nome: _nome, dataCadastro, ...campos } = item.dados
      const dados = { ...campos }
      if (dataCadastro) dados.dataCadastro = dataDoDia(dataCadastro)
      if (Object.keys(dados).length) operacoes.push({ tipo: 'atualizar', caminho: `eletricistas/${item.id}`, dados })
    }
  }
  return operacoes
}

// Planilha "Baixar lista" (as colunas voltam na importação).
export const CABECALHO_DA_LISTA = ['Nome', 'WhatsApp', 'CPF', 'Vendedor', 'Já é cadastrado no CAE?', 'Data de cadastro', 'Situação']

const dataDe = (d) => (d instanceof Date && !Number.isNaN(d.getTime()) ? formatarData(dataISO(d)) : '')

export const linhaDaLista = (e) => [
  e.nome ?? '',
  formatarWhatsapp(e.whatsapp),
  formatarCpf(e.cpf),
  e.vendedorNome ?? '',
  e.cadastradoNoCae ?? '',
  dataDe(e.dataCadastro),
  e.ativo === false ? 'Desativado' : 'Ativo',
]

export const dataDoCadastro = dataDe
