// Janelas da aba Colaboradores: cadastro e edição, desligamento, responsáveis do setor e importação de planilhas.
import { LOJAS } from '../../config.js'
import { definirResponsaveis, desligarColaborador, importarColaboradores, importarDesligados, salvarColaborador } from '../../dados/colaboradores.js'
import {
  CAMPOS_DA_PLANILHA, CAMPOS_DOS_DESLIGADOS, LIDERANCAS, NIVEIS_DE_LIDERANCA, PAI_OU_MAE, aniversarioDe, avisosDaSubstituicao,
  prepararDesligados, prepararImportacao, validarColaborador, validarDesligamento,
} from '../../lib/colaboradores.js'
import { formatarWhatsapp, mascararTelefone } from '../../lib/contato.js'
import { formatarData, formatarDiaMes, hojeISO, mascararData, mascararDiaMes } from '../../lib/datas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { combinaBusca, compararTexto, normalizar } from '../../lib/texto.js'
import {
  abrirJanela, aviso, avisar, botao, campo, campoBusca, comOcupado, confirmar, entradaComMascara, entradaTexto, etiqueta, mostrarErros,
  selecao,
} from '../../ui/componentes.js'
import { el, trocar } from '../../ui/dom.js'
import { campoEscolherPessoa } from '../../ui/escolherPessoa.js'
import { abrirImportador } from '../../ui/importador.js'

// dados(): { colaboradores, setores } sempre com a versão mais nova.
export function abrirFormularioColaborador({ colaborador = null, dados, aoSalvar }) {
  const novo = !colaborador
  const janela = abrirJanela({ titulo: novo ? 'Novo colaborador' : 'Editar colaborador', largura: 640 })
  const idLista = `setores-${Math.random().toString(36).slice(2)}`
  const listaDeSetores = el('datalist', { id: idLista }, dados().setores.map((s) => el('option', { value: s.nome })))

  const campos = {
    nome: campo({ rotulo: 'Nome completo', entrada: entradaTexto({ value: colaborador?.nome ?? '', maxlength: 120, 'data-foco': true }) }),
    setor: campo({
      rotulo: 'Setor',
      entrada: entradaTexto({ value: colaborador?.setor ?? '', maxlength: 60, list: idLista, placeholder: 'Escolha ou digite um setor novo' }),
      ajuda: 'Setor que ainda não existe é criado ao salvar.',
    }),
    loja: campo({ rotulo: 'Loja', entrada: selecao([{ valor: '', rotulo: 'Escolha a loja' }, ...LOJAS], colaborador?.loja ?? '') }),
    cargo: campo({ rotulo: 'Cargo', opcional: true, entrada: entradaTexto({ value: colaborador?.cargo ?? '', maxlength: 80 }) }),
    lideranca: campo({
      rotulo: 'Liderança',
      entrada: selecao([{ valor: '', rotulo: 'Sem liderança' }, ...LIDERANCAS], colaborador?.lideranca ?? ''),
      ajuda: 'Gerentes, coordenadores e supervisores aparecem em destaque no cartão do setor.',
    }),
    aniversario: campo({
      rotulo: 'Aniversário (dia e mês)',
      opcional: true,
      entrada: entradaComMascara(mascararDiaMes, { value: aniversarioDe(colaborador), placeholder: 'DD/MM', maxlength: 5 }),
      ajuda: 'Só dia e mês. O ano do nascimento não é guardado (LGPD).',
    }),
    admissao: campo({
      rotulo: 'Data de admissão',
      opcional: true,
      entrada: entradaComMascara(mascararData, { value: formatarData(colaborador?.admissao), placeholder: 'DD/MM/AAAA', maxlength: 10 }),
    }),
    telefone: campo({
      rotulo: 'Telefone ou WhatsApp',
      opcional: true,
      entrada: entradaComMascara(mascararTelefone, { value: formatarWhatsapp(colaborador?.telefone), placeholder: '(71) 99999-9999', inputmode: 'tel', maxlength: 16 }),
    }),
    email: campo({
      rotulo: 'E-mail',
      opcional: true,
      entrada: entradaTexto({ type: 'email', value: colaborador?.email ?? '', inputmode: 'email', autocapitalize: 'none', spellcheck: 'false', maxlength: 120 }),
    }),
    // E-mail institucional (21/12/2026): o da empresa, para quem tem. Muita gente não tem: fica em branco.
    emailInstitucional: campo({
      rotulo: 'E-mail institucional',
      opcional: true,
      ajuda: 'O e-mail da empresa. Deixe em branco se a pessoa não tem.',
      entrada: entradaTexto({ type: 'email', value: colaborador?.emailInstitucional ?? '', inputmode: 'email', autocapitalize: 'none', spellcheck: 'false', maxlength: 120 }),
    }),
    paiOuMae: campo({
      rotulo: 'É pai ou mãe?',
      entrada: selecao([{ valor: '', rotulo: 'Não' }, ...PAI_OU_MAE.map((p) => p.valor)], colaborador?.paiOuMae ?? ''),
      ajuda: 'Quem for pai ou mãe aparece em Colaboradores > Pais e mães, com os contatos.',
    }),
  }

  const caixaDeErro = el('div')
  const salvar = botao({ texto: novo ? 'Cadastrar' : 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    campos.nome.no,
    el('div', { class: 'formulario__linha' }, campos.setor.no, campos.loja.no),
    el('div', { class: 'formulario__linha' }, campos.cargo.no, campos.lideranca.no),
    el('div', { class: 'formulario__linha' }, campos.aniversario.no, campos.admissao.no),
    el('div', { class: 'formulario__linha' }, campos.telefone.no, campos.email.no),
    campos.emailInstitucional.no,
    campos.paiOuMae.no,
    listaDeSetores,
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const { colaboradores, setores } = dados()
    const valores = Object.fromEntries(Object.entries(campos).map(([chave, c]) => [chave, c.entrada.value]))
    const { erros, dados: limpos, valido } = validarColaborador(valores, { colaboradores, setores, idAtual: colaborador?.id })
    if (!mostrarErros(campos, erros) || !valido) return
    await comOcupado(salvar, async () => {
      try {
        const id = await salvarColaborador({
          id: colaborador?.id,
          antes: colaborador ? { setor: colaborador.setor, lideranca: colaborador.lideranca ?? '' } : null,
          dados: limpos,
          setores,
        })
        avisar(novo ? `Cadastro de ${limpos.nome} feito!` : 'Alterações salvas.')
        janela.fechar()
        aoSalvar?.(id)
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })

  janela.corpo.append(formulario)
  janela.focar()
}

// Desligar: a pessoa vai para Desligados com a data de desligamento (hoje, de início).
// Sem colaborador, a janela pede para escolher quem saiu entre os ativos (botão da parte Desligados).
// Com alguém que já está em Desligados, só corrige ou informa a data.
export function abrirDesligamento({ colaborador = null, dados, aoDesligar }) {
  const jaDesligado = colaborador?.ativo === false
  const janela = abrirJanela({ titulo: jaDesligado ? 'Data de desligamento' : 'Desligar colaborador', largura: 520 })

  const pessoa = colaborador
    ? null
    : campoEscolherPessoa({
        rotulo: 'Quem foi desligado?',
        opcional: false,
        placeholder: 'Digite o nome',
        buscar: (texto) =>
          dados()
            .colaboradores.filter((c) => c.ativo !== false && combinaBusca(c.nome, texto))
            .sort((a, b) => compararTexto(a.nome, b.nome)),
        detalhe: (c) => [c.setor || 'Sem setor', c.loja].filter(Boolean).join(' · '),
      })
  if (pessoa) pessoa.entrada.setAttribute('data-foco', '')
  const data = campo({
    rotulo: 'Data de desligamento',
    entrada: entradaComMascara(mascararData, {
      value: formatarData(colaborador?.desligamento ?? hojeISO()),
      placeholder: 'DD/MM/AAAA',
      maxlength: 10,
      ...(pessoa ? {} : { 'data-foco': true }),
    }),
  })

  const texto = jaDesligado
    ? `Corrija ou informe o dia em que ${colaborador.nome} saiu da empresa.`
    : `${colaborador ? colaborador.nome : 'A pessoa'} vai para Desligados e deixa de aparecer nos setores, nas novas listas e nos aniversariantes. O histórico de participação fica guardado, e dá para reativar depois.`
  const caixaDeErro = el('div')
  const salvar = botao({ texto: jaDesligado ? 'Salvar' : 'Desligar', icone: jaDesligado ? 'check' : 'user-x', variante: jaDesligado ? 'principal' : 'perigo', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    el('p', {}, texto),
    pessoa?.no,
    data.no,
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const escolhido = colaborador ?? dados().colaboradores.find((c) => c.id === pessoa.valor()?.id)
    if (!escolhido) {
      pessoa.mostrarErro(pessoa.textoSolto() ? 'Escolha a pessoa na lista que aparece ao digitar.' : 'Escolha quem foi desligado.')
      pessoa.entrada.focus()
      return
    }
    const { erro, data: desligamento } = validarDesligamento(data.entrada.value, { admissao: escolhido.admissao })
    if (erro) {
      data.mostrarErro(erro)
      data.entrada.focus()
      return
    }
    await comOcupado(salvar, async () => {
      try {
        await desligarColaborador(escolhido.id, desligamento)
        avisar(jaDesligado ? 'Data de desligamento salva.' : `${escolhido.nome} foi para Desligados.`)
        janela.fechar()
        aoDesligar?.(escolhido.id)
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })

  janela.corpo.append(formulario)
  janela.focar()
}

// Gerentes, coordenadores e supervisores do setor, escolhidos entre os colaboradores ativos (de qualquer setor).
export function abrirResponsaveis({ setor, dados }) {
  const janela = abrirJanela({ titulo: `Responsáveis: ${setor.nome}`, largura: 720 })
  // Um conjunto por nível. Setor antigo sem "coordenadores" começa com a lista vazia.
  const escolhidos = Object.fromEntries(NIVEIS_DE_LIDERANCA.map(({ campo }) => [campo, new Set(setor[campo] ?? [])]))
  let busca = ''

  const resumo = el('div', { class: 'responsaveis__resumo' })
  const lista = el('div', { class: 'responsaveis__lista' })
  const caixaDeErro = el('div')
  const buscaCampo = campoBusca({
    placeholder: 'Buscar colaborador de qualquer setor',
    aoDigitar: (v) => {
      busca = v
      desenhar()
    },
  })
  buscaCampo.entrada.setAttribute('data-foco', '')

  const papelDe = (id) => NIVEIS_DE_LIDERANCA.find(({ campo }) => escolhidos[campo].has(id))?.campo ?? ''
  function definirPapel(id, campo) {
    for (const conjunto of Object.values(escolhidos)) conjunto.delete(id)
    if (campo) escolhidos[campo].add(id)
    desenhar()
  }

  function desenhar() {
    const { colaboradores } = dados()
    const ativos = colaboradores.filter((c) => c.ativo !== false)
    const porId = new Map(colaboradores.map((c) => [c.id, c]))
    const chip = (id, papel) =>
      el(
        'span',
        { class: 'chip' },
        porId.get(id)?.nome ?? 'Colaborador removido',
        el('button', { type: 'button', class: 'chip__tirar', 'aria-label': `Tirar ${porId.get(id)?.nome ?? ''} de ${papel}`, onClick: () => definirPapel(id, '') }, '×'),
      )
    trocar(
      resumo,
      NIVEIS_DE_LIDERANCA.map(({ valor, plural, campo }) =>
        el(
          'div',
          {},
          el('strong', {}, `${plural}: `),
          escolhidos[campo].size ? [...escolhidos[campo]].map((id) => chip(id, valor.toLowerCase())) : el('span', { class: 'texto-suave' }, 'nenhum'),
        ),
      ),
    )

    const doSetor = (c) => normalizar(c.setor) === normalizar(setor.nome)
    const candidatos = busca.trim()
      ? ativos.filter((c) => combinaBusca(c.nome, busca)).slice(0, 60)
      : ativos.filter((c) => doSetor(c) || papelDe(c.id))
    candidatos.sort((a, b) => Number(doSetor(b)) - Number(doSetor(a)) || compararTexto(a.nome, b.nome))

    trocar(
      lista,
      candidatos.length
        ? candidatos.map((c) =>
            el(
              'div',
              { class: 'responsaveis__linha' },
              el('div', {}, el('strong', {}, c.nome), el('span', { class: 'tabela__detalhe' }, [c.setor || 'Sem setor', c.cargo].filter(Boolean).join(' · '))),
              selecao(
                [{ valor: '', rotulo: 'Não responde' }, ...NIVEIS_DE_LIDERANCA.map((n) => ({ valor: n.campo, rotulo: n.valor }))],
                papelDe(c.id),
                { 'aria-label': `Papel de ${c.nome} no setor`, class: 'responsaveis__papel', onChange: (e) => definirPapel(c.id, e.target.value) },
              ),
            ),
          )
        : el('p', { class: 'texto-suave' }, busca.trim() ? 'Ninguém encontrado com essa busca.' : 'O setor ainda não tem colaboradores. Busque alguém de outro setor.'),
    )
  }

  const salvar = botao({
    texto: 'Salvar responsáveis',
    icone: 'check',
    variante: 'principal',
    aoClicar: () =>
      comOcupado(salvar, async () => {
        caixaDeErro.replaceChildren()
        try {
          const { colaboradores, setores } = dados()
          const responsaveis = Object.fromEntries(Object.entries(escolhidos).map(([campo, conjunto]) => [campo, [...conjunto]]))
          await definirResponsaveis({ setorId: setor.id, responsaveis, setores, colaboradores })
          avisar('Responsáveis do setor salvos.')
          janela.fechar()
        } catch (e) {
          caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
        }
      }),
  })

  janela.corpo.append(
    el(
      'div',
      { class: 'formulario' },
      el('p', { class: 'texto-suave' }, 'A liderança no cadastro de cada pessoa acompanha o que for escolhido aqui.'),
      resumo,
      buscaCampo.no,
      lista,
      caixaDeErro,
      el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
    ),
  )
  desenhar()
  janela.focar()
}

export function abrirImportacaoColaboradores({ dados }) {
  abrirImportador({
    titulo: 'Importar colaboradores',
    ajuda: 'Precisa ter pelo menos a coluna com o nome. Da data de nascimento, só o dia e o mês são guardados. Setores que ainda não existem são criados. Com as colunas "Tem Filhos" e "Gênero", quem tem filhos entra em Pais e mães; o gênero não fica guardado.',
    campos: CAMPOS_DA_PLANILHA,
    opcoes: [
      {
        chave: 'atualizar',
        rotulo: 'Atualizar quem já existe com os dados da planilha',
        ajuda: 'Só mudam os campos preenchidos na planilha; células vazias não apagam nada.',
        padrao: true,
      },
      {
        chave: 'substituir',
        rotulo: 'Substituir a lista atual pela planilha',
        ajuda: 'Para corrigir a lista sem duplicar ninguém. Quem está ativo no sistema e não está na planilha vai para Desligados: o histórico fica guardado e dá para reativar. Quem está na planilha é atualizado e volta a ficar ativo. Use só com a lista completa da empresa.',
        padrao: false,
      },
    ],
    preparar: (registros, opcoes) => {
      const { colaboradores, setores } = dados()
      const previa = prepararImportacao({ registros, colaboradores, setores })
      previa.extras = previa.setoresNovos.length ? [`Setores que serão criados: ${previa.setoresNovos.join(', ')}.`] : []
      if (opcoes.substituir) previa.extras.push(...avisosDaSubstituicao(previa, colaboradores.filter((c) => c.ativo !== false).length))
      return previa
    },
    confirmar: (previa, opcoes) => {
      const n = previa.ausentes.length
      if (!opcoes.substituir || !n) return true
      return confirmar({
        titulo: 'Substituir a lista atual',
        texto: `${n === 1 ? '1 colaborador ativo não está na planilha e vai para Desligados' : `${n} colaboradores ativos não estão na planilha e vão para Desligados`}. O histórico fica guardado, e dá para reativar depois.`,
        botaoSim: 'Substituir a lista',
        perigo: true,
      })
    },
    colunas: [
      { rotulo: 'Pai ou mãe', celula: (i) => i.dados?.paiOuMae ?? '' },
      { rotulo: 'Setor', celula: (i) => i.dados?.setor ?? '' },
      { rotulo: 'Loja', celula: (i) => i.dados?.loja ?? '' },
      { rotulo: 'Cargo', celula: (i) => i.dados?.cargo ?? '' },
      { rotulo: 'Liderança', celula: (i) => (i.dados?.lideranca ? etiqueta(i.dados.lideranca) : '') },
      { rotulo: 'Aniversário', celula: (i) => formatarDiaMes(i.dados?.nascimentoDia, i.dados?.nascimentoMes) },
      { rotulo: 'Admissão', celula: (i) => formatarData(i.dados?.admissao) },
      { rotulo: 'Telefone', celula: (i) => formatarWhatsapp(i.dados?.telefone) },
      { rotulo: 'E-mail', celula: (i) => i.dados?.email ?? '' },
      { rotulo: 'E-mail institucional', celula: (i) => i.dados?.emailInstitucional ?? '' },
    ],
    contarGravacoes: (previa, opcoes) =>
      previa.contagem.novos + (opcoes.atualizar || opcoes.substituir ? previa.contagem.existentes : 0) + (opcoes.substituir ? previa.ausentes.length : 0),
    gravar: (previa, opcoes, aoAvancar) =>
      importarColaboradores(previa, { setores: dados().setores, atualizarExistentes: opcoes.atualizar || opcoes.substituir, substituir: opcoes.substituir }, aoAvancar),
  })
}

// Aba "Desligados" da lista oficial (Nome e Data de Desligamento).
export function abrirImportacaoDesligados({ dados }) {
  abrirImportador({
    titulo: 'Importar desligados',
    ajuda: 'Use a aba "Desligados" da lista oficial, com o nome e a data de desligamento. Quem já está no cadastro vai para Desligados e recebe a data. Quem não está entra só com o nome e a data.',
    aba: 'desligados',
    campos: CAMPOS_DOS_DESLIGADOS,
    preparar: (registros) => {
      const previa = prepararDesligados({ registros, colaboradores: dados().colaboradores })
      previa.extras = previa.contagem.novos
        ? [`${previa.contagem.novos === 1 ? '1 pessoa não está no cadastro e entra' : `${previa.contagem.novos} pessoas não estão no cadastro e entram`} só com o nome e a data, já como desligada${previa.contagem.novos === 1 ? '' : 's'}.`]
        : []
      return previa
    },
    colunas: [{ rotulo: 'Data de desligamento', celula: (i) => formatarData(i.dados?.desligamento) }],
    contarGravacoes: (previa) => previa.contagem.novos + previa.contagem.existentes,
    gravar: (previa, _opcoes, aoAvancar) => importarDesligados(previa, aoAvancar),
  })
}
