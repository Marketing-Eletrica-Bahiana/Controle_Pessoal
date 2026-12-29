// Regras dos colaboradores e setores: validação, filtros, lideranças e importação de planilha.
import { LOJAS } from '../config.js'
import { FORMATO_EMAIL, formatarWhatsapp, normalizarEmail, normalizarWhatsapp } from './contato.js'
import { formatarData, formatarDiaMes, hojeISO, lerData, lerDataDaPlanilha, lerDiaMes, montarISO } from './datas.js'
import { compararTexto, combinaBusca, limparEspacos, normalizar, padronizarNome, paraId } from './texto.js'

// Níveis de liderança em ordem hierárquica. Cada um é opcional: há setores sem gerente ou sem coordenador.
export const NIVEIS_DE_LIDERANCA = [
  { valor: 'Gerente', plural: 'Gerentes', campo: 'gerentes', icone: 'crown' },
  { valor: 'Coordenador', plural: 'Coordenadores', campo: 'coordenadores', icone: 'badge-check' },
  { valor: 'Supervisor', plural: 'Supervisores', campo: 'supervisores', icone: 'star' },
]
export const LIDERANCAS = NIVEIS_DE_LIDERANCA.map((n) => n.valor)
export const SEM_SETOR = '__sem-setor'

// Pais e mães da empresa: marcação no cadastro de cada pessoa ("" = não marcada).
export const PAI_OU_MAE = [
  { valor: 'Pai', plural: 'Pais' },
  { valor: 'Mãe', plural: 'Mães' },
]

// Campos da planilha de importação (a ordem é a da tela).
export const CAMPOS_DA_PLANILHA = [
  { chave: 'nome', rotulo: 'Nome', obrigatorio: true, sinonimos: ['nome', 'nome completo', 'colaborador', 'colaboradora', 'funcionario', 'funcionaria'] },
  { chave: 'setor', rotulo: 'Setor', sinonimos: ['setor', 'departamento', 'area'] },
  { chave: 'loja', rotulo: 'Loja', sinonimos: ['loja', 'unidade', 'filial'] },
  { chave: 'cargo', rotulo: 'Cargo', sinonimos: ['cargo', 'funcao'] },
  { chave: 'lideranca', rotulo: 'Liderança', sinonimos: ['lideranca', 'lider', 'gestao'] },
  { chave: 'nascimento', rotulo: 'Data de nascimento', tipo: 'data', sinonimos: ['data de nascimento', 'nascimento', 'aniversario', 'data nascimento', 'dt nascimento'] },
  { chave: 'admissao', rotulo: 'Data de admissão', tipo: 'data', sinonimos: ['data de admissao', 'admissao', 'data admissao', 'dt admissao', 'contratacao'] },
  // Lista oficial: "Tem Filhos" (Sim ou Não) com "Gênero" dizem se é pai ou mãe. Sem "filhos" solto: "Nome dos filhos" não serve.
  { chave: 'temFilhos', rotulo: 'Tem filhos (Sim ou Não)', sinonimos: ['tem filhos', 'tem filho', 'possui filhos', 'possui filho'] },
  { chave: 'genero', rotulo: 'Gênero (só para saber se é pai ou mãe)', sinonimos: ['genero', 'sexo'] },
  { chave: 'telefone', rotulo: 'Telefone', sinonimos: ['telefone', 'celular', 'whatsapp', 'whats', 'fone'] },
  // Antes do "E-mail": na busca por títulos parecidos o primeiro campo escolhe primeiro, e "E-mail institucional" também
  // tem "email" no título.
  {
    chave: 'emailInstitucional',
    rotulo: 'E-mail institucional',
    sinonimos: ['email institucional', 'e mail institucional', 'email corporativo', 'e mail corporativo', 'email da empresa', 'e mail da empresa'],
  },
  { chave: 'email', rotulo: 'E-mail', sinonimos: ['email', 'e mail'] },
]

// Loja escrita de qualquer jeito vira uma das três lojas fixas (ou null).
export function normalizarLoja(texto) {
  const t = normalizar(texto)
  if (!t) return ''
  if (t.includes('lauro')) return 'Lauro de Freitas'
  if (t.includes('aracaju')) return 'Aracaju'
  if (t.includes('salvador') || t.includes('matriz') || t === 'ssa') return 'Salvador (Matriz)'
  return null
}

export function normalizarLideranca(texto) {
  const t = normalizar(texto)
  if (!t || ['nao', 'nenhuma', 'sem', 'n'].includes(t)) return ''
  if (t.includes('gerent')) return 'Gerente'
  if (t.includes('coorden')) return 'Coordenador'
  if (t.includes('supervis')) return 'Supervisor'
  return null
}

// "Tem Filhos" da planilha: true, false ou null quando não dá para entender.
export function normalizarTemFilhos(texto) {
  const t = normalizar(texto)
  if (['sim', 's', 'x', 'true', 'verdadeiro'].includes(t)) return true
  if (['nao', 'n', 'false', 'falso'].includes(t)) return false
  return null
}

// Pai ou Mãe a partir do gênero da planilha, ou null se ele não disser. O gênero em si não é guardado.
export function paiOuMaeDoGenero(texto) {
  const t = normalizar(texto)
  if (['masculino', 'masc', 'm', 'homem'].includes(t)) return 'Pai'
  if (['feminino', 'fem', 'f', 'mulher'].includes(t)) return 'Mãe'
  return null
}

export const acharSetor = (setores, nome) => {
  const alvo = normalizar(nome)
  return alvo ? (setores ?? []).find((s) => normalizar(s.nome) === alvo) ?? null : null
}

// Setor comercial: o nome tem "comercial" ou "vendas".
export const ehSetorComercial = (nome) => {
  const t = normalizar(nome)
  return t.includes('comercial') || t.includes('venda')
}

export const idParaSetor = (nome) => paraId(nome).slice(0, 80)

export const aniversarioDe = (c) => formatarDiaMes(c?.nascimentoDia, c?.nascimentoMes)

// Validação do formulário. "aniversario" vem como "DD/MM" e "admissao" como "DD/MM/AAAA".
export function validarColaborador(entrada, { colaboradores = [], setores = [], idAtual = null } = {}) {
  const erros = {}
  const nome = padronizarNome(entrada.nome)
  const setorDigitado = limparEspacos(entrada.setor)
  const setor = acharSetor(setores, setorDigitado)?.nome ?? setorDigitado
  const cargo = limparEspacos(entrada.cargo)
  const lideranca = entrada.lideranca ?? ''
  const paiOuMae = entrada.paiOuMae ?? ''
  const telefone = normalizarWhatsapp(entrada.telefone)
  const email = normalizarEmail(entrada.email)
  // E-mail institucional (21/12/2026): opcional, muita gente não tem; não pode ser o mesmo de outro colaborador.
  const emailInstitucional = normalizarEmail(entrada.emailInstitucional)

  if (!nome) erros.nome = 'Informe o nome.'
  else if (nome.length > 120) erros.nome = 'Use até 120 letras.'
  else if (colaboradores.some((c) => c.id !== idAtual && normalizar(c.nome) === normalizar(nome))) {
    erros.nome = 'Já existe um colaborador com esse nome. Use o nome completo para diferenciar.'
  }
  if (!setor) erros.setor = 'Informe o setor.'
  else if (setor.length > 60) erros.setor = 'Use até 60 letras.'
  if (!LOJAS.includes(entrada.loja)) erros.loja = 'Escolha a loja.'
  if (cargo.length > 80) erros.cargo = 'Use até 80 letras.'
  if (!['', ...LIDERANCAS].includes(lideranca)) erros.lideranca = 'Escolha a liderança.'
  if (paiOuMae && !PAI_OU_MAE.some((p) => p.valor === paiOuMae)) erros.paiOuMae = 'Escolha Pai, Mãe ou Não.'
  if (telefone === null) erros.telefone = 'Use o número com DDD, por exemplo (71) 99999-9999.'
  if (email && !FORMATO_EMAIL.test(email)) erros.email = 'Esse e-mail não parece válido.'
  if (emailInstitucional) {
    const dono = colaboradores.find((c) => c.id !== idAtual && normalizarEmail(c.emailInstitucional) === emailInstitucional)
    if (!FORMATO_EMAIL.test(emailInstitucional)) erros.emailInstitucional = 'Esse e-mail não parece válido.'
    else if (dono) erros.emailInstitucional = `Esse e-mail institucional já está no cadastro de ${dono.nome}.`
  }

  let nascimento = null
  if (limparEspacos(entrada.aniversario)) {
    nascimento = lerDiaMes(entrada.aniversario)
    if (!nascimento) erros.aniversario = 'Use dia e mês, por exemplo 25/12.'
  }
  let admissao = null
  if (limparEspacos(entrada.admissao)) {
    admissao = lerData(entrada.admissao)
    if (!admissao) erros.admissao = 'Use DD/MM/AAAA, por exemplo 01/03/2020.'
    else if (admissao > hojeISO()) erros.admissao = 'A data de admissão não pode ser no futuro.'
  }

  return {
    erros,
    valido: Object.keys(erros).length === 0,
    dados: {
      nome,
      setor,
      loja: entrada.loja,
      cargo,
      lideranca,
      nascimentoDia: nascimento?.dia ?? null,
      nascimentoMes: nascimento?.mes ?? null,
      admissao,
      paiOuMae,
      telefone: telefone ?? '',
      email,
      emailInstitucional,
    },
  }
}

// Data de desligamento digitada ("DD/MM/AAAA"): obrigatória, sem data no futuro e nunca antes da admissão.
// Devolve { erro, data } com a data em "AAAA-MM-DD".
export function validarDesligamento(texto, { admissao = null, hoje = hojeISO() } = {}) {
  if (!limparEspacos(texto)) return { erro: 'Informe a data de desligamento.', data: null }
  const data = lerData(texto)
  if (!data) return { erro: 'Use DD/MM/AAAA, por exemplo 05/11/2026.', data: null }
  if (data > hoje) return { erro: 'A data de desligamento não pode ser no futuro.', data: null }
  if (admissao && data < admissao) return { erro: `A data de desligamento não pode ser antes da admissão (${formatarData(admissao)}).`, data: null }
  return { erro: '', data }
}

// Informações Pessoais (Etapa 12): o que a pessoa conta para as ações internas. Ficam no campo "informacoesPessoais"
// do colaborador ({ pet, familia, sonhos, time, hobby }), todas opcionais. Esta lista é a ordem da tela.
export const INFORMACOES_PESSOAIS = [
  { campo: 'pet', rotulo: 'Pet', exemplo: 'Ex.: Thor, um vira-lata de 3 anos' },
  { campo: 'familia', rotulo: 'Família', exemplo: 'Ex.: dois filhos, Ana e Pedro' },
  { campo: 'sonhos', rotulo: 'Sonhos', exemplo: 'Ex.: conhecer a Europa, terminar a faculdade' },
  { campo: 'time', rotulo: 'Time', exemplo: 'Ex.: o time de futebol do coração' },
  { campo: 'hobby', rotulo: 'Hobby', exemplo: 'Ex.: pedalar, cozinhar, ler' },
]
export const LIMITE_DA_INFORMACAO_PESSOAL = 300

// Cadastro antigo não tem o campo: tudo vazio.
export const informacoesPessoaisDe = (c) =>
  Object.fromEntries(INFORMACOES_PESSOAIS.map(({ campo }) => [campo, typeof c?.informacoesPessoais?.[campo] === 'string' ? c.informacoesPessoais[campo] : '']))

export const temInformacoesPessoais = (c) => Object.values(informacoesPessoaisDe(c)).some(Boolean)

// Texto de cada resposta: espaços repetidos saem, as quebras de linha ficam (no máximo uma linha em branco seguida).
const limparResposta = (texto) =>
  String(texto ?? '')
    .split(/\r?\n/)
    .map(limparEspacos)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

// Devolve { erros, valido, dados } com dados = { pet, familia, sonhos, time, hobby }.
export function validarInformacoesPessoais(entrada = {}) {
  const erros = {}
  const dados = {}
  for (const { campo } of INFORMACOES_PESSOAIS) {
    dados[campo] = limparResposta(entrada[campo])
    if (dados[campo].length > LIMITE_DA_INFORMACAO_PESSOAL) erros[campo] = `Use até ${LIMITE_DA_INFORMACAO_PESSOAL} letras.`
  }
  return { erros, valido: Object.keys(erros).length === 0, dados }
}

export const temEmailInstitucional = (c) => Boolean(limparEspacos(c?.emailInstitucional))

// Filtros da lista geral. filtros: { busca, setor, loja, lideranca, situacao, emailInstitucional }, com
// emailInstitucional = '' (todos), 'tem' ou 'nao'.
export function filtrarColaboradores(lista, { busca = '', setor = '', loja = '', lideranca = '', situacao = 'ativos', emailInstitucional = '' } = {}) {
  return lista
    .filter((c) => (situacao === 'ativos' ? c.ativo !== false : situacao === 'inativos' ? c.ativo === false : true))
    .filter((c) => !emailInstitucional || (emailInstitucional === 'tem') === temEmailInstitucional(c))
    .filter((c) => !setor || (setor === SEM_SETOR ? !limparEspacos(c.setor) : normalizar(c.setor) === normalizar(setor)))
    .filter((c) => !loja || c.loja === loja)
    .filter((c) => !lideranca || (lideranca === 'sem' ? !c.lideranca : c.lideranca === lideranca))
    .filter((c) => combinaBusca(`${c.nome} ${c.ramal ?? ''} ${c.telefoneFixo ?? ''}`, busca))
    .sort((a, b) => compararTexto(a.nome, b.nome))
}

// Parte "Pais e mães": só quem está ativo e marcado. filtros: { busca, tipo, setor, loja }, tipo = "Pai" ou "Mãe".
export function filtrarPaisEMaes(lista, { tipo = '', ...filtros } = {}) {
  return filtrarColaboradores(lista, { ...filtros, situacao: 'ativos' }).filter((c) => (tipo ? c.paiOuMae === tipo : Boolean(c.paiOuMae)))
}

export function contarPorLoja(lista) {
  const contagem = Object.fromEntries(LOJAS.map((l) => [l, 0]))
  let semLoja = 0
  for (const c of lista) {
    if (c.loja in contagem) contagem[c.loja]++
    else semLoja++
  }
  return { porLoja: contagem, semLoja, total: lista.length }
}

// Colaboradores ativos de um setor (pelo nome, sem diferenciar maiúsculas e acentos).
export const colaboradoresDoSetor = (colaboradores, setor) =>
  colaboradores.filter((c) => c.ativo !== false && normalizar(c.setor) === normalizar(setor.nome))

// Cartões da visão por setor, com os responsáveis já resolvidos (só ativos).
export function resumoDosSetores(setores, colaboradores) {
  const porId = new Map(colaboradores.map((c) => [c.id, c]))
  const ativoPorId = (id) => {
    const c = porId.get(id)
    return c && c.ativo !== false ? c : null
  }
  const resumo = setores.map((setor) => {
    const pessoas = colaboradoresDoSetor(colaboradores, setor)
    return {
      setor,
      pessoas,
      // Na ordem hierárquica e só os níveis com alguém. Setor antigo sem "coordenadores" conta como lista vazia.
      lideranca: NIVEIS_DE_LIDERANCA.map((n) => ({ ...n, pessoas: (setor[n.campo] ?? []).map(ativoPorId).filter(Boolean) })).filter((n) => n.pessoas.length),
      ...contarPorLoja(pessoas),
    }
  })
  const conhecidos = new Set(setores.map((s) => normalizar(s.nome)))
  const semSetor = colaboradores.filter((c) => c.ativo !== false && !conhecidos.has(normalizar(c.setor)))
  return { setores: resumo.sort((a, b) => compararTexto(a.setor.nome, b.setor.nome)), semSetor }
}

// Mudanças nas listas de liderança dos setores para o colaborador ficar só no nível certo.
// No próprio setor entra na lista do nível; no setor antigo sai de todas; nos outros setores continua
// só se já estava nesse mesmo nível.
function ajustesNosSetores({ setores, id, setorAntigo, setorAtual, lideranca }) {
  const nivel = NIVEIS_DE_LIDERANCA.find((n) => n.valor === lideranca)
  const atual = acharSetor(setores, setorAtual)
  const antigo = acharSetor(setores, setorAntigo)
  const ajustes = []
  for (const setor of setores) {
    const proprio = atual?.id === setor.id
    const saiu = antigo?.id === setor.id && !proprio
    for (const { campo } of NIVEIS_DE_LIDERANCA) {
      const esta = (setor[campo] ?? []).includes(id)
      const quer = nivel?.campo === campo && (proprio || (esta && !saiu))
      if (quer !== esta) ajustes.push({ setorId: setor.id, campo, acao: quer ? 'incluir' : 'tirar' })
    }
  }
  return ajustes
}

// Quando o cadastro de um colaborador muda de setor ou de liderança.
// Devolve [{ setorId, campo: 'gerentes' | 'coordenadores' | 'supervisores', acao: 'incluir' | 'tirar' }].
export function ajustesDeLideranca({ setores, id, antes, depois }) {
  if (antes && normalizar(antes.setor) === normalizar(depois.setor) && (antes.lideranca ?? '') === (depois.lideranca ?? '')) return []
  return ajustesNosSetores({ setores, id, setorAntigo: antes?.setor, setorAtual: depois.setor, lideranca: depois.lideranca })
}

// Quando o admin define os responsáveis de um setor, a liderança de cada pessoa envolvida acompanha
// o nível mais alto que ela ocupa em todos os setores; quem não responde por nenhum fica sem liderança.
// responsaveis: { gerentes, coordenadores, supervisores }. Devolve [{ id, lideranca }] só de quem muda.
export function liderancasAoDefinirResponsaveis({ setores, colaboradores, setorId, responsaveis }) {
  const depois = setores.map((s) => (s.id === setorId ? { ...s, ...responsaveis } : s))
  const atual = setores.find((s) => s.id === setorId) ?? {}
  const envolvidos = new Set(NIVEIS_DE_LIDERANCA.flatMap(({ campo }) => [...(responsaveis[campo] ?? []), ...(atual[campo] ?? [])]))
  const mudancas = []
  for (const id of envolvidos) {
    const colaborador = colaboradores.find((c) => c.id === id)
    if (!colaborador) continue
    const nova = NIVEIS_DE_LIDERANCA.find(({ campo }) => depois.some((s) => (s[campo] ?? []).includes(id)))?.valor ?? ''
    if (nova !== (colaborador.lideranca ?? '')) mudancas.push({ id, lideranca: nova })
  }
  return mudancas
}

// Importação

// Compara a planilha com o que já existe e monta a prévia, linha a linha.
// Devolve { itens, setoresNovos, contagem }. Cada item: { linha, nome, situacao, dados, avisos, id? }
// situacao: 'novo' | 'existente' | 'repetido' | 'ignorado'.
export function prepararImportacao({ registros, colaboradores, setores }) {
  const existentes = new Map(colaboradores.map((c) => [normalizar(c.nome), c]))
  const donosDoInstitucional = new Map(colaboradores.filter(temEmailInstitucional).map((c) => [normalizarEmail(c.emailInstitucional), c]))
  const institucionaisDaPlanilha = new Set()
  const vistos = new Set()
  const setoresNovos = new Map()
  const itens = registros.map(({ linha, valores }) => {
    const nome = padronizarNome(valores.nome)
    const avisos = []
    if (!nome) return { linha, nome: '', situacao: 'ignorado', dados: null, avisos: ['Linha sem nome.'] }
    const chave = normalizar(nome)
    if (vistos.has(chave)) return { linha, nome, situacao: 'repetido', dados: null, avisos: ['Nome repetido na planilha; vale a primeira linha.'] }
    vistos.add(chave)

    const dados = {}
    if (nome.length <= 120) dados.nome = nome
    else {
      dados.nome = nome.slice(0, 120)
      avisos.push('Nome cortado em 120 letras.')
    }

    const setorTexto = limparEspacos(valores.setor)
    if (setorTexto) {
      const existente = acharSetor(setores, setorTexto)
      if (existente) dados.setor = existente.nome
      else {
        const chaveSetor = normalizar(setorTexto)
        if (!setoresNovos.has(chaveSetor)) setoresNovos.set(chaveSetor, setorTexto.slice(0, 60))
        dados.setor = setoresNovos.get(chaveSetor)
      }
    }

    const lojaTexto = limparEspacos(valores.loja)
    if (lojaTexto) {
      const loja = normalizarLoja(lojaTexto)
      if (loja) dados.loja = loja
      else avisos.push(`Loja "${lojaTexto}" não reconhecida; fica em branco.`)
    }

    const cargo = limparEspacos(valores.cargo)
    if (cargo) dados.cargo = cargo.slice(0, 80)

    const liderancaTexto = limparEspacos(valores.lideranca)
    if (liderancaTexto) {
      const lideranca = normalizarLideranca(liderancaTexto)
      if (lideranca === null) avisos.push(`Liderança "${liderancaTexto}" não reconhecida; fica sem liderança.`)
      else dados.lideranca = lideranca
    }

    if (String(valores.nascimento ?? '').trim() !== '') {
      const data = lerDataDaPlanilha(valores.nascimento)
      if (data) {
        // Só dia e mês: o ano do nascimento nunca é guardado (LGPD).
        dados.nascimentoDia = data.dia
        dados.nascimentoMes = data.mes
      } else avisos.push('Data de nascimento não entendida; fica em branco.')
    }

    if (String(valores.admissao ?? '').trim() !== '') {
      const data = lerDataDaPlanilha(valores.admissao)
      const iso = data?.ano ? montarISO(data.ano, data.mes, data.dia) : null
      if (iso) dados.admissao = iso
      else avisos.push('Data de admissão não entendida (precisa ter dia, mês e ano); fica em branco.')
    }

    // Pai ou mãe só pela planilha oficial: "Tem Filhos" com "Gênero". No cadastro, a pessoa escolhe à mão.
    if (limparEspacos(valores.temFilhos)) {
      const temFilhos = normalizarTemFilhos(valores.temFilhos)
      if (temFilhos === null) avisos.push(`Tem filhos "${limparEspacos(valores.temFilhos)}" não reconhecido; use Sim ou Não.`)
      else if (!temFilhos) dados.paiOuMae = ''
      else {
        const paiOuMae = paiOuMaeDoGenero(valores.genero)
        if (paiOuMae) dados.paiOuMae = paiOuMae
        else avisos.push('Tem filhos, mas o gênero não diz se é pai ou mãe; marque no cadastro da pessoa.')
      }
    }

    const telefoneTexto = limparEspacos(valores.telefone)
    if (telefoneTexto) {
      const telefone = normalizarWhatsapp(telefoneTexto)
      if (telefone) dados.telefone = telefone
      else avisos.push(`Telefone "${telefoneTexto}" não entendido; fica em branco.`)
    }

    const email = normalizarEmail(valores.email)
    if (email) {
      if (FORMATO_EMAIL.test(email)) dados.email = email
      else avisos.push(`E-mail "${email}" não parece válido; fica em branco.`)
    }

    const atual = existentes.get(chave)

    // E-mail institucional: válido, sem ser de outro colaborador nem repetido na planilha; senão fica em branco.
    const institucional = normalizarEmail(valores.emailInstitucional)
    if (institucional) {
      const dono = donosDoInstitucional.get(institucional)
      if (!FORMATO_EMAIL.test(institucional)) avisos.push(`E-mail institucional "${institucional}" não parece válido; fica em branco.`)
      else if (dono && dono.id !== atual?.id) avisos.push(`E-mail institucional já é de ${dono.nome}; fica em branco.`)
      else if (institucionaisDaPlanilha.has(institucional)) avisos.push('E-mail institucional repetido na planilha; fica em branco.')
      else {
        dados.emailInstitucional = institucional
        institucionaisDaPlanilha.add(institucional)
      }
    }

    return {
      linha,
      nome,
      situacao: atual ? 'existente' : 'novo',
      id: atual?.id ?? null,
      inativo: atual?.ativo === false,
      antes: atual ? { setor: atual.setor ?? '', lideranca: atual.lideranca ?? '' } : null,
      dados,
      avisos,
    }
  })

  // Para "Substituir a lista atual": quem está ativo e não aparece na planilha. Planilha sem nenhum nome não
  // substitui nada (senão desativaria todo mundo).
  const ausentes = vistos.size
    ? colaboradores
        .filter((c) => c.ativo !== false && !vistos.has(normalizar(c.nome)))
        .sort((a, b) => compararTexto(a.nome, b.nome))
        .map(({ id, nome }) => ({ id, nome }))
    : []

  const conta = (s) => itens.filter((i) => i.situacao === s).length
  return {
    itens,
    setoresNovos: [...setoresNovos.values()],
    ausentes,
    contagem: { novos: conta('novo'), existentes: conta('existente'), repetidos: conta('repetido'), ignorados: conta('ignorado') },
  }
}

// Avisos da prévia quando a pessoa escolhe substituir a lista atual. ativos: quantos estão ativos hoje.
export function avisosDaSubstituicao(previa, ativos) {
  const n = previa.ausentes.length
  const reativados = previa.itens.filter((i) => i.situacao === 'existente' && i.inativo).length
  const avisos = []
  if (!n) avisos.push({ texto: 'Todos os colaboradores ativos estão na planilha: ninguém vai para Desligados.' })
  else {
    const nomes = previa.ausentes.slice(0, 30).map((c) => c.nome).join(', ')
    const resto = n > 30 ? ` e mais ${n - 30}` : ''
    avisos.push({ texto: `${n === 1 ? '1 colaborador ativo não está na planilha e vai para Desligados' : `${n} colaboradores ativos não estão na planilha e vão para Desligados`}: ${nomes}${resto}.` })
    if (n * 2 > ativos) avisos.push({ texto: 'Mais da metade da equipe ativa iria para Desligados. Confira se escolheu a lista completa e a aba certa.', erro: true })
  }
  if (reativados) avisos.push({ texto: reativados === 1 ? '1 colaborador desligado está na planilha e volta a ficar ativo.' : `${reativados} colaboradores desligados estão na planilha e voltam a ficar ativos.` })
  return avisos
}

// Gravações da importação. Quem já existe só recebe os campos preenchidos na planilha.
// Setores que faltam são criados; quem tem liderança entra na lista do nível, e quem trocou ou perdeu
// a liderança (ou mudou de setor) sai da lista antiga.
// substituir: quem está na planilha é atualizado e volta a ficar ativo; quem não está (previa.ausentes) é
// desativado, nunca apagado, para não perder o histórico das listas.
export function operacoesDaImportacao(previa, { setores, atualizarExistentes = true, substituir = false, novoId, agora, incluirNaLista, tirarDaLista }) {
  const operacoes = []
  const novosSetores = new Map(previa.setoresNovos.map((nome) => [normalizar(nome), { id: idParaSetor(nome) || novoId('setores'), nome, gerentes: [], coordenadores: [], supervisores: [] }]))
  const conhecidos = [...setores, ...novosSetores.values()]
  const incluirEmSetor = new Map()
  const tirarDeSetor = new Map()
  const juntar = (mapa, chave, id) => {
    if (!mapa.has(chave)) mapa.set(chave, [])
    mapa.get(chave).push(id)
  }

  for (const item of previa.itens) {
    if (item.situacao === 'novo') {
      const id = novoId('colaboradores')
      operacoes.push({
        tipo: 'definir',
        caminho: `colaboradores/${id}`,
        dados: {
          nome: item.dados.nome,
          setor: item.dados.setor ?? '',
          loja: item.dados.loja ?? '',
          cargo: item.dados.cargo ?? '',
          lideranca: item.dados.lideranca ?? '',
          nascimentoDia: item.dados.nascimentoDia ?? null,
          nascimentoMes: item.dados.nascimentoMes ?? null,
          admissao: item.dados.admissao ?? null,
          paiOuMae: item.dados.paiOuMae ?? '',
          telefone: item.dados.telefone ?? '',
          email: item.dados.email ?? '',
          emailInstitucional: item.dados.emailInstitucional ?? '',
          desligamento: null,
          ativo: true,
          criadoEm: agora(),
          atualizadoEm: agora(),
        },
      })
      marcarLideranca(id, item.dados)
    } else if (item.situacao === 'existente' && (atualizarExistentes || substituir)) {
      const { nome: _nome, ...campos } = item.dados
      if (substituir && item.inativo) Object.assign(campos, { ativo: true, desligamento: null })
      if (Object.keys(campos).length === 0) continue
      operacoes.push({ tipo: 'atualizar', caminho: `colaboradores/${item.id}`, dados: { ...campos, atualizadoEm: agora() } })
      ajustarExistente(item)
    }
  }
  if (substituir) {
    for (const { id } of previa.ausentes ?? []) operacoes.push({ tipo: 'atualizar', caminho: `colaboradores/${id}`, dados: { ativo: false, atualizadoEm: agora() } })
  }

  function marcarLideranca(id, dados) {
    if (!dados.setor || !dados.lideranca) return
    const { campo } = NIVEIS_DE_LIDERANCA.find((n) => n.valor === dados.lideranca)
    const novo = novosSetores.get(normalizar(dados.setor))
    if (novo) novo[campo].push(id)
    else {
      const setor = acharSetor(setores, dados.setor)
      if (setor) juntar(incluirEmSetor, `${setor.id}|${campo}`, id)
    }
  }

  // Só mexe nas listas se a planilha informou a liderança ou mudou o setor; célula vazia não muda nada.
  function ajustarExistente({ id, antes, dados }) {
    const setorAtual = dados.setor ?? antes.setor
    if (dados.lideranca === undefined && normalizar(setorAtual) === normalizar(antes.setor)) return
    const lideranca = dados.lideranca ?? antes.lideranca
    for (const { setorId, campo, acao } of ajustesNosSetores({ setores: conhecidos, id, setorAntigo: antes.setor, setorAtual, lideranca })) {
      juntar(acao === 'incluir' ? incluirEmSetor : tirarDeSetor, `${setorId}|${campo}`, id)
    }
  }

  const operacoesDeSetor = [...novosSetores.values()].map(({ id, ...dados }) => ({ tipo: 'definir', caminho: `setores/${id}`, dados, mesclar: true }))
  for (const [chave, ids] of incluirEmSetor) {
    const [setorId, campo] = chave.split('|')
    operacoesDeSetor.push({ tipo: 'atualizar', caminho: `setores/${setorId}`, dados: { [campo]: incluirNaLista(...ids) } })
  }
  for (const [chave, ids] of tirarDeSetor) {
    const [setorId, campo] = chave.split('|')
    operacoesDeSetor.push({ tipo: 'atualizar', caminho: `setores/${setorId}`, dados: { [campo]: tirarDaLista(...ids) } })
  }
  return [...operacoesDeSetor, ...operacoes]
}

// Planilha "Baixar lista" (as colunas voltam certinho na importação).
export const CABECALHO_DA_LISTA = [
  'Nome', 'Setor', 'Loja', 'Cargo', 'Liderança', 'Aniversário', 'Data de admissão', 'Pai ou mãe', 'Telefone', 'E-mail', 'E-mail institucional', 'Ramal',
  'Telefone fixo', 'Situação',
]

export const linhaDaLista = (c) => [
  c.nome ?? '',
  c.setor ?? '',
  c.loja ?? '',
  c.cargo ?? '',
  c.lideranca ?? '',
  aniversarioDe(c),
  formatarData(c.admissao),
  c.paiOuMae ?? '',
  formatarWhatsapp(c.telefone),
  c.email ?? '',
  c.emailInstitucional ?? '',
  c.ramal ?? '',
  formatarWhatsapp(c.telefoneFixo),
  c.ativo === false ? 'Desligado' : 'Ativo',
]

// Desligados: colaboradores desativados (ativo: false), com a data de desligamento quando se sabe ("AAAA-MM-DD" ou null).
// Os mais recentes primeiro; sem data, no fim.
export function filtrarDesligados(lista, { busca = '' } = {}) {
  return lista
    .filter((c) => c.ativo === false && combinaBusca(c.nome, busca))
    .sort((a, b) => compararTexto(b.desligamento ?? '', a.desligamento ?? '') || compararTexto(a.nome, b.nome))
}

// Aba "Desligados" da lista oficial: Nome e Data de Desligamento.
export const CAMPOS_DOS_DESLIGADOS = [
  CAMPOS_DA_PLANILHA[0],
  {
    chave: 'desligamento',
    rotulo: 'Data de desligamento',
    tipo: 'data',
    sinonimos: ['data de desligamento', 'desligamento', 'data desligamento', 'data de saida', 'saida', 'data de demissao', 'demissao'],
  },
]

// Quem já está no cadastro é desativado e recebe a data; quem não está entra só com o nome e a data, já
// desativado, para a lista de desligados ficar completa.
export function prepararDesligados({ registros, colaboradores }) {
  const existentes = new Map(colaboradores.map((c) => [normalizar(c.nome), c]))
  const vistos = new Set()
  const itens = registros.map(({ linha, valores }) => {
    const nome = padronizarNome(valores.nome).slice(0, 120)
    if (!nome) return { linha, nome: '', situacao: 'ignorado', dados: null, avisos: ['Linha sem nome.'] }
    const chave = normalizar(nome)
    if (vistos.has(chave)) return { linha, nome, situacao: 'repetido', dados: null, avisos: ['Nome repetido na planilha; vale a primeira linha.'] }
    vistos.add(chave)
    const dados = {}
    const avisos = []
    if (String(valores.desligamento ?? '').trim() !== '') {
      const data = lerDataDaPlanilha(valores.desligamento)
      const iso = data?.ano ? montarISO(data.ano, data.mes, data.dia) : null
      if (iso) dados.desligamento = iso
      else avisos.push('Data de desligamento não entendida (precisa ter dia, mês e ano); fica em branco.')
    }
    const atual = existentes.get(chave)
    if (atual && atual.ativo !== false) avisos.push('Está ativo no cadastro e vai para Desligados.')
    return { linha, nome, situacao: atual ? 'existente' : 'novo', id: atual?.id ?? null, dados, avisos }
  })
  const conta = (s) => itens.filter((i) => i.situacao === s).length
  return { itens, contagem: { novos: conta('novo'), existentes: conta('existente'), repetidos: conta('repetido'), ignorados: conta('ignorado') } }
}

export function operacoesDosDesligados(previa, { novoId, agora }) {
  const operacoes = []
  for (const item of previa.itens) {
    const desligamento = item.dados?.desligamento
    if (item.situacao === 'novo') {
      operacoes.push({
        tipo: 'definir',
        caminho: `colaboradores/${novoId('colaboradores')}`,
        dados: {
          nome: item.nome,
          setor: '',
          loja: '',
          cargo: '',
          lideranca: '',
          nascimentoDia: null,
          nascimentoMes: null,
          admissao: null,
          paiOuMae: '',
          telefone: '',
          email: '',
          emailInstitucional: '',
          desligamento: desligamento ?? null,
          ativo: false,
          criadoEm: agora(),
          atualizadoEm: agora(),
        },
      })
    } else if (item.situacao === 'existente') {
      // Data vazia na planilha não apaga a que já existe.
      operacoes.push({ tipo: 'atualizar', caminho: `colaboradores/${item.id}`, dados: { ativo: false, ...(desligamento ? { desligamento } : {}), atualizadoEm: agora() } })
    }
  }
  return operacoes
}

export const CABECALHO_DOS_DESLIGADOS = ['Nome', 'Data de desligamento', 'Setor', 'Loja', 'Cargo']
export const linhaDosDesligados = (c) => [c.nome ?? '', formatarData(c.desligamento), c.setor ?? '', c.loja ?? '', c.cargo ?? '']

// Excluir de vez: apaga o cadastro e tira a pessoa das lideranças dos setores e do vendedor dos eletricistas
// (o nome do vendedor fica como texto). Listas de presença e controles de aniversário guardam o nome e não mudam.
export function operacoesDaExclusao({ id, setores, eletricistas = [], tirarDaLista }) {
  const operacoes = [{ tipo: 'apagar', caminho: `colaboradores/${id}` }]
  for (const setor of setores) {
    const niveis = NIVEIS_DE_LIDERANCA.filter(({ campo }) => (setor[campo] ?? []).includes(id))
    if (niveis.length) operacoes.push({ tipo: 'atualizar', caminho: `setores/${setor.id}`, dados: Object.fromEntries(niveis.map(({ campo }) => [campo, tirarDaLista(id)])) })
  }
  for (const e of eletricistas) if (e.vendedorId === id) operacoes.push({ tipo: 'atualizar', caminho: `eletricistas/${e.id}`, dados: { vendedorId: '' } })
  return operacoes
}
