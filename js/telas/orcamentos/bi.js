// BI dos orçamentos (#/orcamentos/bi): compara as propostas, mostra quanto se contratou e economizou, e como cada empresa se sai.
// As contas ficam em js/lib/orcamentos.js.
import { formatarData, hojeISO, NOMES_MESES, partesDeHoje } from '../../lib/datas.js'
import {
  CABECALHO_DAS_EMPRESAS, CABECALHO_DAS_PROPOSTAS, CABECALHO_DOS_ORCAMENTOS, CATEGORIAS_DE_ORCAMENTO, analisar, anosDosOrcamentos,
  contratadoPorAno, contratadoPorCategoria, contratadoPorMes, filtrarOrcamentos, linhasDasEmpresas, linhasDasPropostas, linhasDosOrcamentos,
  resumoDosOrcamentos, resumoPorEmpresa,
} from '../../lib/orcamentos.js'
import { endereco } from '../../lib/rotas.js'
import { nomeDeArquivo, plural } from '../../lib/texto.js'
import { formatarReais } from '../../lib/verbas.js'
import { avisarErro, bloco, botao, comOcupado, estadoVazio, filtroSelecao, indicadores, tabela } from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'
import { CORES, grafico } from '../../ui/grafico.js'
import { baixarPlanilha } from '../../ui/planilha.js'

const TODOS = 'todos'
const NO_GRAFICO = 8

// Guardados ao navegar. O ano começa no atual.
const filtros = { ano: null, categoria: '' }

// graficos: lista onde entra o que precisa ser destruído no próximo desenho.
export function desenharBI({ orcamentos, graficos, redesenhar }) {
  if (!orcamentos.length) {
    return estadoVazio({ titulo: 'Nada para comparar ainda', texto: 'Os números e gráficos aparecem aqui depois do primeiro orçamento.', semMascote: true })
  }
  const anoEscolhido = filtros.ano ?? String(partesDeHoje().ano)
  const ano = anoEscolhido === TODOS ? '' : anoEscolhido
  const lista = filtrarOrcamentos(orcamentos, { ano, categoria: filtros.categoria })
  const periodo = ano ? `em ${ano}` : 'em todos os anos'
  const desenhar = (g) => {
    graficos.push(g)
    return g.no
  }

  return [
    el(
      'div',
      { class: 'filtros' },
      filtroSelecao({
        rotulo: 'Ano',
        opcoes: [...anosDosOrcamentos(orcamentos, partesDeHoje().ano).map((a) => ({ valor: String(a), rotulo: String(a) })), { valor: TODOS, rotulo: 'Todos os anos' }],
        valor: anoEscolhido,
        aoMudar: (v) => {
          filtros.ano = v
          redesenhar()
        },
      }),
      filtroSelecao({
        rotulo: 'Categoria',
        opcoes: [{ valor: '', rotulo: 'Todas' }, ...CATEGORIAS_DE_ORCAMENTO],
        valor: filtros.categoria,
        aoMudar: (v) => {
          filtros.categoria = v
          redesenhar()
        },
      }),
    ),
    ...(lista.length
      ? [
          numeros(resumoDosOrcamentos(lista)),
          el('div', { class: 'pagina__barra' }, el('p', { class: 'texto-suave' }, `${plural(lista.length, 'orçamento', 'orçamentos')} ${periodo}`), botaoBaixar(lista, ano)),
          blocoDaComparacao(lista, desenhar),
          blocoDoContratado(lista, ano, desenhar),
          blocoDasEmpresas(lista),
        ]
      : [el('p', { class: 'texto-suave' }, `Nenhum orçamento ${periodo} com esse filtro.`)]),
  ]
}

const numeros = (r) =>
  indicadores(
    [
      { rotulo: 'Contratado', valor: formatarReais(r.contratado), detalhe: 'soma das propostas escolhidas' },
      { rotulo: 'Economia', valor: formatarReais(r.economia), detalhe: 'em relação à proposta mais cara' },
      { rotulo: 'Pago acima da menor', valor: formatarReais(r.acimaDaMaisBarata), detalhe: r.acimaDaMaisBarata ? 'por não escolher a mais barata' : r.decididos ? 'sempre a mais barata' : 'nada decidido ainda' },
      { rotulo: 'Decididos', valor: `${r.decididos} de ${r.orcamentos}`, detalhe: plural(r.propostas, 'proposta recebida', 'propostas recebidas') },
    ],
    { classe: 'indicadores--compactos indicadores--dinheiro' },
  )

function blocoDaComparacao(lista, desenhar) {
  const comparados = lista.map((o) => ({ ...o, analise: analisar(o) })).filter((o) => o.analise.comparado)
  const noGrafico = comparados.slice(0, NO_GRAFICO)
  return bloco(
    {
      titulo: 'Comparação das propostas',
      icone: 'chart-column',
      descricao: 'A mais barata, a escolhida e a mais cara de cada orçamento com duas propostas ou mais.',
    },
    comparados.length
      ? [
          desenhar(
            grafico({
              titulo: comparados.length > NO_GRAFICO ? `Os ${NO_GRAFICO} orçamentos mais recentes` : 'Valor das propostas',
              altura: noGrafico.length * 72 + 80,
              configuracao: {
                tipo: 'barrasDeitadas',
                dinheiro: true,
                rotulos: noGrafico.map((o) => o.nome),
                series: [
                  { nome: 'Mais barata', valores: noGrafico.map((o) => o.analise.maisBarata.valor), cor: CORES.medio },
                  { nome: 'Escolhida', valores: noGrafico.map((o) => o.analise.escolhida?.valor ?? null), cor: CORES.marinho },
                  { nome: 'Mais cara', valores: noGrafico.map((o) => o.analise.maisCara.valor), cor: CORES.vermelho },
                ],
              },
            }),
          ),
          tabela({
            itens: comparados,
            limite: 50,
            colunas: [
              { rotulo: 'Orçamento', principal: true, ordem: (o) => o.nome, celula: (o) => el('a', { class: 'tabela__nome', href: endereco('orcamentos', o.id) }, o.nome) },
              { rotulo: 'Data', classe: 'numero', celula: (o) => formatarData(o.data) },
              { rotulo: 'Mais barata', classe: 'numero', ordem: (o) => o.analise.maisBarata.valor, celula: (o) => formatarReais(o.analise.maisBarata.valor) },
              { rotulo: 'Mais cara', classe: 'numero', ordem: (o) => o.analise.maisCara.valor, celula: (o) => formatarReais(o.analise.maisCara.valor) },
              { rotulo: 'Diferença', classe: 'numero', ordem: (o) => o.analise.diferenca, celula: (o) => `${formatarReais(o.analise.diferenca)} (${o.analise.diferencaPorCento}%)` },
              {
                rotulo: 'Escolhida',
                classe: 'numero',
                ordem: (o) => o.analise.escolhida?.valor,
                celula: ({ analise: { escolhida } }) =>
                  escolhida ? el('span', { class: 'valor-e-empresa' }, el('strong', {}, formatarReais(escolhida.valor)), el('span', {}, escolhida.empresa)) : el('span', { class: 'texto-suave' }, 'Em aberto'),
              },
              { rotulo: 'Economia', classe: 'numero', ordem: (o) => o.analise.economia, celula: (o) => (o.analise.economia === null ? '' : el('span', { class: 'destaque' }, formatarReais(o.analise.economia))) },
            ],
          }),
        ]
      : el('p', { class: 'texto-suave' }, 'Nenhum orçamento com duas propostas ou mais.'),
  )
}

// Por categoria e por mês (ou por ano, em "Todos os anos"). Gráfico de uma barra só não diz nada: fica de fora.
function blocoDoContratado(lista, ano, desenhar) {
  const categorias = contratadoPorCategoria(lista)
  if (!categorias.length) return null
  const anos = contratadoPorAno(lista)
  const noTempo = ano
    ? { titulo: `Contratado por mês em ${ano}`, rotulos: NOMES_MESES.map((m) => m.slice(0, 3)), valores: contratadoPorMes(lista, ano) }
    : anos.length > 1 && { titulo: 'Contratado por ano', rotulos: anos.map((a) => String(a.ano)), valores: anos.map((a) => a.valor) }
  const caixas = [
    categorias.length > 1 &&
      desenhar(
        grafico({
          titulo: 'Contratado por categoria',
          altura: Math.max(280, categorias.length * 40 + 40),
          configuracao: { tipo: 'barrasDeitadas', dinheiro: true, rotulos: categorias.map((c) => c.categoria), series: [{ nome: 'Contratado', valores: categorias.map((c) => c.valor), cor: CORES.brilhante }] },
        }),
      ),
    noTempo &&
      desenhar(grafico({ titulo: noTempo.titulo, configuracao: { tipo: 'barras', dinheiro: true, rotulos: noTempo.rotulos, series: [{ nome: 'Contratado', valores: noTempo.valores, cor: CORES.brilhante }] } })),
  ].filter(Boolean)
  if (!caixas.length) return null
  return bloco(
    { titulo: 'Contratado', icone: 'wallet', descricao: 'Só as propostas escolhidas, pela data do pedido.' },
    el('div', { class: caixas.length > 1 ? 'graficos-lado-a-lado' : null }, caixas),
  )
}

const blocoDasEmpresas = (lista) => {
  const empresas = resumoPorEmpresa(lista)
  if (!empresas.length) return null
  return bloco(
    { titulo: 'Empresas', icone: 'building-2', descricao: 'Quem mais participou, quem costuma ter o menor preço e quanto foi contratado com cada uma.' },
    tabela({
      itens: empresas,
      limite: 50,
      colunas: [
        { rotulo: 'Empresa', principal: true, celula: (e) => el('span', { class: 'tabela__nome' }, e.empresa) },
        { rotulo: 'Propostas', classe: 'numero', ordem: (e) => e.propostas, celula: (e) => e.propostas },
        { rotulo: 'Mais barata', classe: 'numero', ordem: (e) => e.maisBarata, celula: (e) => (e.comparadas ? `${e.maisBarata} de ${e.comparadas}` : '') },
        { rotulo: 'Escolhida', classe: 'numero', ordem: (e) => e.escolhida, celula: (e) => plural(e.escolhida, 'vez', 'vezes') },
        { rotulo: 'Contratado', classe: 'numero', ordem: (e) => e.contratado, celula: (e) => formatarReais(e.contratado) },
        {
          rotulo: 'Média acima da menor',
          classe: 'numero',
          ordem: (e) => e.mediaAcima,
          celula: (e) => (e.mediaAcima === null ? el('span', { class: 'texto-suave' }, 'Sem comparação') : `${e.mediaAcima}%`),
        },
      ],
      chave: (e) => e.id,
    }),
  )
}

function botaoBaixar(lista, ano) {
  const b = botao({
    texto: 'Baixar planilha',
    icone: 'download',
    aoClicar: () =>
      comOcupado(b, async () => {
        try {
          const titulo = ['Orçamentos', filtros.categoria, ano, formatarData(hojeISO()).replaceAll('/', '-')].filter(Boolean).join(' ')
          await baixarPlanilha(nomeDeArquivo(titulo), [
            { nome: 'Orçamentos', cabecalho: CABECALHO_DOS_ORCAMENTOS, linhas: linhasDosOrcamentos(lista) },
            { nome: 'Propostas', cabecalho: CABECALHO_DAS_PROPOSTAS, linhas: linhasDasPropostas(lista) },
            { nome: 'Empresas', cabecalho: CABECALHO_DAS_EMPRESAS, linhas: linhasDasEmpresas(resumoPorEmpresa(lista)) },
          ])
        } catch (e) {
          avisarErro(e)
        }
      }),
  })
  return b
}
