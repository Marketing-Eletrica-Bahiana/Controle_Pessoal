// Verbas dos fornecedores: bloco da ficha da marca, visão de todas as marcas (#/fornecedores/verbas) e janela de
// lançamento. As contas ficam em js/lib/verbas.js. Só o admin chega aqui (permissão verVerbas).
import { apagarLancamento, salvarLancamento } from '../../dados/verbas.js'
import { formatarData, hojeISO, mascararData, partesDeHoje } from '../../lib/datas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { endereco } from '../../lib/rotas.js'
import { compararTexto, nomeDeArquivo, plural } from '../../lib/texto.js'
import {
  CABECALHO_DO_EXTRATO, CABECALHO_DO_RESUMO, TIPOS_DE_LANCAMENTO, anoDe, anosDeVerbas, extrato, formatarReais, formatarValor, lancamentosDoAno,
  lerValor, linhasDoExtrato, linhasDoResumo, resumoPorMarca, totaisDeVerbas, validarLancamento,
} from '../../lib/verbas.js'
import {
  abrirJanela, aviso, avisar, avisarErro, bloco, botao, botaoIcone, campo, comOcupado, confirmar, entradaComMascara, entradaTexto, etiqueta,
  filtroSelecao, indicadores, mostrarErros, selecao, tabela,
} from '../../ui/componentes.js'
import { el, trocar } from '../../ui/dom.js'
import { baixarPlanilha } from '../../ui/planilha.js'

// Ano escolhido, guardado ao navegar e o mesmo na ficha e na visão geral.
const escolha = { ano: null }
export const anoDasVerbas = () => escolha.ano ?? partesDeHoje().ano

const saldoEmTexto = (centavos) => el('span', { class: centavos < 0 ? 'texto-alerta' : 'destaque' }, formatarReais(centavos))

const filtroDeAno = (lancamentos, aoMudar) =>
  filtroSelecao({
    rotulo: 'Ano',
    opcoes: anosDeVerbas(lancamentos, partesDeHoje().ano).map((a) => ({ valor: String(a), rotulo: String(a) })),
    valor: String(anoDasVerbas()),
    aoMudar: (v) => {
      escolha.ano = Number(v)
      aoMudar()
    },
  })

const numeros = ({ verbas, gastos, saldo }, ano) =>
  indicadores(
    [
      { rotulo: 'Verbas', valor: formatarReais(verbas), detalhe: `soma de ${ano}` },
      { rotulo: 'Gastos', valor: formatarReais(gastos), detalhe: verbas ? `${Math.round((gastos / verbas) * 100)}% da verba` : 'sem verba no ano' },
      { rotulo: 'Saldo', valor: formatarReais(saldo), detalhe: saldo < 0 ? 'gastou mais do que a verba' : 'verbas menos gastos' },
    ],
    { classe: 'indicadores--compactos indicadores--tres indicadores--dinheiro' },
  )

function botaoBaixar(titulo, abas, vazio) {
  const b = botao({
    texto: 'Baixar planilha',
    icone: 'download',
    disabled: vazio,
    aoClicar: () =>
      comOcupado(b, async () => {
        try {
          await baixarPlanilha(nomeDeArquivo(`${titulo} ${formatarData(hojeISO()).replaceAll('/', '-')}`), abas())
        } catch (e) {
          avisarErro(e)
        }
      }),
  })
  return b
}

// Bloco da ficha. dados(): { fornecedores, verbas } na versão mais nova; redesenhar(): chamado ao trocar o ano.
export function blocoDeVerbas(f, { dados, quem, redesenhar }) {
  const ano = anoDasVerbas()
  const todos = dados().verbas.filter((l) => l.fornecedorId === f.id)
  const doAno = lancamentosDoAno(todos, ano)
  const lancar = (tipo) => abrirLancamento({ fornecedor: f, tipo, dados, quem, redesenhar })
  return bloco(
    {
      titulo: 'Verbas',
      icone: 'wallet',
      descricao: 'O que a marca liberou de verba e o que já foi gasto. O saldo é calculado sozinho.',
      acoes: [
        botao({ texto: 'Adicionar verba', icone: 'plus', variante: 'principal', aoClicar: () => lancar('verba') }),
        botao({ texto: 'Lançar gasto', icone: 'minus', aoClicar: () => lancar('gasto') }),
      ],
    },
    el('div', { class: 'filtros' }, filtroDeAno(todos, redesenhar)),
    numeros(totaisDeVerbas(doAno), ano),
    doAno.length
      ? [
          tabela({
            itens: extrato(doAno),
            limite: 50,
            colunas: [
              { rotulo: 'Descrição', principal: true, celula: (l) => el('span', { class: 'tabela__nome' }, l.descricao) },
              { rotulo: 'Data', classe: 'numero', celula: (l) => formatarData(l.data) },
              { rotulo: 'Tipo', celula: (l) => etiqueta(TIPOS_DE_LANCAMENTO[l.tipo]?.rotulo ?? '', l.tipo === 'verba' ? 'forte' : '') },
              {
                rotulo: 'Valor',
                classe: 'numero',
                ordem: (l) => (l.tipo === 'gasto' ? -l.valor : l.valor),
                celula: (l) => `${l.tipo === 'gasto' ? '-' : '+'} ${formatarReais(l.valor)}`,
              },
              { rotulo: 'Saldo depois', classe: 'numero', ordem: (l) => l.saldo, celula: (l) => saldoEmTexto(l.saldo) },
              {
                rotulo: 'Ações',
                classe: 'tabela__acoes',
                celula: (l) =>
                  el(
                    'div',
                    { class: 'acoes acoes--juntas' },
                    botaoIcone({ icone: 'pencil', rotulo: `Editar ${l.descricao}`, aoClicar: () => abrirLancamento({ fornecedor: f, lancamento: l, dados, quem, redesenhar }) }),
                    botaoIcone({ icone: 'trash-2', rotulo: `Excluir ${l.descricao}`, perigo: true, aoClicar: () => excluir(l) }),
                  ),
              },
            ],
          }),
          el(
            'div',
            { class: 'pagina__barra' },
            el('p', { class: 'texto-suave texto-pequeno' }, plural(doAno.length, 'lançamento', 'lançamentos')),
            botaoBaixar(`Verbas ${f.nome} ${ano}`, () => [{ nome: `Verbas ${ano}`, cabecalho: CABECALHO_DO_EXTRATO, linhas: linhasDoExtrato(f.nome, doAno) }]),
          ),
        ]
      : el('p', { class: 'texto-suave' }, `Nenhum lançamento em ${ano}. Comece por "Adicionar verba".`),
  )
}

// Visão de todas as marcas, no ano escolhido.
export function visaoDeVerbas({ dados, redesenhar }) {
  const ano = anoDasVerbas()
  const { fornecedores, verbas } = dados()
  const resumo = resumoPorMarca(fornecedores, verbas, ano)
  const doAno = lancamentosDoAno(verbas, ano)
  return [
    el('div', { class: 'filtros' }, filtroDeAno(verbas, redesenhar)),
    numeros(totaisDeVerbas(doAno), ano),
    el(
      'div',
      { class: 'pagina__barra' },
      el('p', { class: 'texto-suave' }, `${plural(resumo.filter((r) => r.lancamentos).length, 'marca', 'marcas')} com lançamento em ${ano}`),
      botaoBaixar(
        `Verbas dos fornecedores ${ano}`,
        () => [
          { nome: `Resumo ${ano}`, cabecalho: CABECALHO_DO_RESUMO, linhas: linhasDoResumo(resumo) },
          {
            nome: 'Lançamentos',
            cabecalho: CABECALHO_DO_EXTRATO,
            linhas: resumo.flatMap((r) => linhasDoExtrato(r.nome, doAno.filter((l) => l.fornecedorId === r.id))),
          },
        ],
        !doAno.length,
      ),
    ),
    resumo.length
      ? tabela({
          itens: resumo,
          classeDaLinha: (r) => (r.ativo ? null : 'linha--inativa'),
          colunas: [
            {
              rotulo: 'Marca',
              principal: true,
              celula: (r) => [el('a', { class: 'tabela__nome', href: endereco('fornecedores', r.id) }, r.nome), !r.ativo && etiqueta('Desativada', 'alerta')],
            },
            { rotulo: 'Verbas', classe: 'numero', ordem: (r) => r.verbas, celula: (r) => formatarReais(r.verbas) },
            { rotulo: 'Gastos', classe: 'numero', ordem: (r) => r.gastos, celula: (r) => formatarReais(r.gastos) },
            { rotulo: 'Saldo', classe: 'numero', ordem: (r) => r.saldo, celula: (r) => saldoEmTexto(r.saldo) },
            {
              rotulo: 'Usado',
              classe: 'numero',
              ordem: (r) => r.usado,
              celula: (r) => (r.usado === null ? el('span', { class: 'texto-suave' }, 'Sem verba') : el('span', { class: r.usado > 100 ? 'texto-alerta' : null }, `${r.usado}%`)),
            },
          ],
        })
      : aviso('Nenhuma marca cadastrada ainda.'),
  ]
}

// Lançamento novo ou editado. fornecedor: a marca já escolhida; sem ela, a janela pede a marca.
export function abrirLancamento({ fornecedor = null, tipo = 'verba', lancamento = null, dados, quem, redesenhar }) {
  const novo = !lancamento
  const janela = abrirJanela({ titulo: novo ? (tipo === 'gasto' ? 'Lançar gasto' : 'Adicionar verba') : 'Editar lançamento', largura: 560 })
  const marcas = dados().fornecedores.filter((f) => f.ativo !== false).sort((a, b) => compararTexto(a.nome, b.nome))
  const campos = {
    marca: campo({
      rotulo: 'Marca',
      entrada: selecao([{ valor: '', rotulo: 'Escolha a marca' }, ...marcas.map((f) => ({ valor: f.id, rotulo: f.nome }))], '', { 'data-foco': !fornecedor }),
    }),
    tipo: campo({
      rotulo: 'Tipo',
      entrada: selecao([{ valor: 'verba', rotulo: 'Verba (soma)' }, { valor: 'gasto', rotulo: 'Gasto (subtrai)' }], lancamento?.tipo ?? tipo),
    }),
    valor: campo({
      rotulo: 'Valor (R$)',
      entrada: entradaTexto({ value: lancamento ? formatarValor(lancamento.valor) : '', placeholder: '1.500,00', inputmode: 'decimal', maxlength: 18, 'data-foco': Boolean(fornecedor) }),
    }),
    data: campo({
      rotulo: 'Data',
      ajuda: 'O ano da data diz em que ano o valor entra na conta.',
      entrada: entradaComMascara(mascararData, { value: formatarData(lancamento?.data ?? hojeISO()), placeholder: 'DD/MM/AAAA', maxlength: 10 }),
    }),
    descricao: campo({
      rotulo: 'Do que se trata',
      entrada: entradaTexto({ value: lancamento?.descricao ?? '', maxlength: 160, placeholder: 'Ex.: Verba do 1º semestre ou Coquetel do treinamento' }),
    }),
  }
  const previsao = el('p', { class: 'previsao-do-saldo', 'aria-live': 'polite' })
  const marcaId = () => fornecedor?.id ?? campos.marca.entrada.value
  const lerCampos = () => Object.fromEntries(Object.entries(campos).map(([chave, c]) => [chave, c.entrada.value]))
  const validar = () => validarLancamento(lerCampos(), { anoAtual: partesDeHoje().ano })

  // Mostra o saldo como vai ficar, antes de salvar.
  function prever() {
    const { erros, dados: limpos } = validar()
    if (!marcaId() || erros.valor || erros.data) return trocar(previsao, 'Preencha o valor e a data para ver como fica o saldo.')
    const ano = anoDe(limpos.data)
    const outros = dados().verbas.filter((l) => l.fornecedorId === marcaId() && l.id !== lancamento?.id)
    const { saldo } = totaisDeVerbas([...lancamentosDoAno(outros, ano), limpos])
    trocar(previsao, `Saldo de ${ano} depois disto: `, saldoEmTexto(saldo))
  }
  for (const c of [campos.marca, campos.tipo, campos.valor, campos.data]) {
    c.entrada.addEventListener('input', prever)
    c.entrada.addEventListener('change', prever)
  }
  campos.valor.entrada.addEventListener('blur', () => {
    const valor = lerValor(campos.valor.entrada.value)
    if (valor !== null) campos.valor.entrada.value = formatarValor(valor)
  })

  const caixaDeErro = el('div')
  const salvar = botao({ texto: 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    fornecedor ? el('p', { class: 'texto-suave' }, 'Marca: ', el('strong', {}, fornecedor.nome)) : campos.marca.no,
    el('div', { class: 'formulario__linha' }, campos.tipo.no, campos.valor.no),
    campos.data.no,
    campos.descricao.no,
    previsao,
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const { erros, dados: limpos, valido } = validar()
    if (!marcaId()) erros.marca = 'Escolha a marca.'
    if (!mostrarErros(campos, erros) || !valido) return
    await comOcupado(salvar, async () => {
      try {
        await salvarLancamento({ id: lancamento?.id, fornecedorId: marcaId(), dados: limpos, quem })
        avisar(novo ? `${TIPOS_DE_LANCAMENTO[limpos.tipo].rotulo} de ${formatarReais(limpos.valor)} em ${anoDe(limpos.data)}.` : 'Lançamento salvo.')
        // Vai para o ano do lançamento, senão ele sumiria da tela.
        escolha.ano = anoDe(limpos.data)
        janela.fechar()
        redesenhar()
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })
  janela.corpo.append(formulario)
  prever()
  janela.focar()
}

async function excluir(l) {
  const ok = await confirmar({
    titulo: 'Excluir lançamento',
    texto: `${TIPOS_DE_LANCAMENTO[l.tipo]?.rotulo ?? 'Lançamento'} de ${formatarReais(l.valor)} ("${l.descricao}") sai da conta e o saldo é refeito. Não dá para desfazer.`,
    botaoSim: 'Excluir',
    perigo: true,
  })
  if (!ok) return
  try {
    await apagarLancamento(l.id)
    avisar('Lançamento excluído. O saldo foi refeito.')
  } catch (e) {
    avisarErro(e)
  }
}
