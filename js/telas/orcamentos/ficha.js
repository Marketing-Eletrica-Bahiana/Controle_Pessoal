// Ficha de um orçamento: as propostas lado a lado, a escolhida, a economia e os arquivos.
import { escolherProposta, excluirOrcamento, tirarProposta } from '../../dados/orcamentos.js'
import { arquivosDe } from '../../lib/arquivos.js'
import { formatarData } from '../../lib/datas.js'
import { analisar } from '../../lib/orcamentos.js'
import { plural } from '../../lib/texto.js'
import { formatarReais } from '../../lib/verbas.js'
import { avisar, avisarErro, bloco, botao, botaoIcone, cabecalhoPagina, comOcupado, confirmar, etiqueta, ficha, indicadores, tabela } from '../../ui/componentes.js'
import { el, icone } from '../../ui/dom.js'
import { CORES, grafico } from '../../ui/grafico.js'
import { baixarArquivo, blocoDeArquivos, entradaDeArquivos, enviarArquivos } from '../arquivos.js'
import { avisoDasRegras } from '../outrasPessoas/formulario.js'
import { abrirFormularioOrcamento, abrirFormularioProposta } from './formularios.js'

const voltar = { href: '#/orcamentos', texto: 'Orçamentos' }

// dados(): { orcamentos, fornecedores, arquivosFornecedores } na versão mais nova. envio: caixa do andamento dos envios, que
// sobrevive aos desenhos. graficos: lista onde entra o que precisa ser destruído no próximo desenho.
export function desenharFicha({ id, dados, quem, envio, graficos }) {
  const { orcamentos, arquivosFornecedores, indisponiveis } = dados()
  const o = orcamentos.find((x) => x.id === id)
  if (!o) return cabecalhoPagina({ titulo: 'Orçamento não encontrado', icone: 'calculator', voltar })
  const analise = analisar(o)
  const semArquivos = indisponiveis.includes('arquivosFornecedores')
  const arquivos = arquivosDe(arquivosFornecedores, { orcamentoId: id })
  const envioPara = (propostaId = '', para = o.nome) => ({ destino: { orcamentoId: id, propostaId }, para, todos: () => dados().arquivosFornecedores, quem, envio })
  const abrirProposta = (proposta) => abrirFormularioProposta({ orcamentoId: id, proposta, dados, envioPara: semArquivos ? null : envioPara })
  const empresaDe = (a) => analise.propostas.find((p) => p.id === a.propostaId)?.empresa

  return [
    cabecalhoPagina({
      titulo: o.nome,
      icone: 'calculator',
      voltar,
      acoes: [
        botao({ texto: 'Editar', icone: 'pencil', aoClicar: () => abrirFormularioOrcamento({ orcamento: o, quem }) }),
        botao({ texto: 'Excluir', icone: 'trash-2', variante: 'perigo-claro', aoClicar: () => excluir(o, arquivos) }),
      ],
    }),
    el('div', { class: 'acoes acoes--esquerda' }, analise.escolhida ? etiqueta('Decidido', 'forte') : etiqueta('Em aberto', 'marinho')),
    bloco(
      { titulo: 'Dados', icone: 'info' },
      ficha([['Categoria', o.categoria], ['Data', formatarData(o.data)], ['Observação', o.observacao && el('span', { class: 'texto-com-linhas' }, o.observacao)], ['Criado por', o.criadoPor]]),
    ),
    bloco(
      {
        titulo: 'Propostas das empresas',
        icone: 'building-2',
        descricao: 'Da mais barata para a mais cara. As contas são feitas sozinhas.',
        acoes: [botao({ texto: 'Adicionar proposta', icone: 'plus', variante: 'principal', aoClicar: () => abrirProposta() })],
      },
      analise.propostas.length > 0 && numeros(analise),
      analise.propostas.length
        ? tabelaDePropostas({ o, analise, arquivos, abrirProposta, envioPara: semArquivos ? null : envioPara })
        : el('p', { class: 'texto-suave' }, 'Nenhuma proposta ainda. Inclua uma para cada empresa que respondeu.'),
      analise.comparado && comparacao(analise, graficos),
    ),
    semArquivos
      ? bloco({ titulo: 'Arquivos', icone: 'paperclip' }, avisoDasRegras())
      : blocoDeArquivos({
          arquivos,
          descricao: 'Pedido, propostas, artes e notas deste orçamento.',
          vazio: 'Nenhum arquivo ainda. Use "Enviar arquivos" para o que é do orçamento inteiro, ou o clipe na linha da empresa para o arquivo da proposta.',
          colunas: [{ rotulo: 'De quem', celula: (a) => empresaDe(a) ?? 'Orçamento inteiro' }],
          envioPara: envioPara(),
        }),
  ]
}

function numeros({ maisBarata, comparado, diferenca, diferencaPorCento, escolhida, economia }) {
  return indicadores(
    [
      { rotulo: 'Mais barata', valor: formatarReais(maisBarata.valor), detalhe: maisBarata.empresa },
      { rotulo: 'Diferença', valor: comparado ? formatarReais(diferenca) : 'Sem comparação', detalhe: comparado ? `a mais cara custa ${diferencaPorCento}% a mais` : 'inclua outra proposta' },
      {
        rotulo: 'Escolhida',
        valor: escolhida ? formatarReais(escolhida.valor) : 'Em aberto',
        detalhe: escolhida ? `${escolhida.empresa}${economia ? `, economia de ${formatarReais(economia)}` : ''}` : 'use "Escolher" na tabela',
      },
    ],
    { classe: 'indicadores--compactos indicadores--tres indicadores--dinheiro' },
  )
}

function tabelaDePropostas({ o, analise, arquivos, abrirProposta, envioPara }) {
  return tabela({
    itens: analise.propostas,
    colunas: [
      {
        rotulo: 'Empresa',
        principal: true,
        ordem: (p) => p.empresa,
        celula: (p) => [
          el('span', { class: 'tabela__nome' }, p.empresa),
          p.escolhida && etiqueta('Escolhida', 'forte'),
          p.maisBarata && etiqueta('Mais barata', 'marinho'),
          p.observacao && el('p', { class: 'texto-suave texto-pequeno texto-com-linhas' }, p.observacao),
          arquivosDaProposta(arquivos.filter((a) => a.propostaId === p.id && a.pronto)),
        ],
      },
      { rotulo: 'Valor', classe: 'numero', ordem: (p) => p.valor, celula: (p) => el('strong', {}, formatarReais(p.valor)) },
      analise.comparado && {
        rotulo: 'Diferença',
        classe: 'numero',
        ordem: (p) => p.acima,
        celula: (p) => (p.acima ? `+ ${formatarReais(p.acima)} (${p.acimaPorCento}%)` : el('span', { class: 'texto-suave' }, 'Menor valor')),
      },
      { rotulo: 'Prazo e pagamento', celula: (p) => [p.prazo && el('div', {}, p.prazo), p.pagamento && el('div', { class: 'texto-suave' }, p.pagamento)] },
      { rotulo: 'Ações', classe: 'tabela__acoes', celula: (p) => acoes({ o, p, arquivos, abrirProposta, envioPara }) },
    ].filter(Boolean),
  })
}

const arquivosDaProposta = (lista) =>
  lista.length > 0 &&
  el(
    'div',
    { class: 'arquivos-da-proposta' },
    lista.map((a) => {
      const b = el('button', { type: 'button', class: 'arquivo-para-baixar', title: 'Baixar', onClick: () => baixarArquivo(a, b) }, icone('download'), el('span', {}, a.nome))
      return b
    }),
  )

function acoes({ o, p, arquivos, abrirProposta, envioPara }) {
  const escolher = botao({
    texto: p.escolhida ? 'Desfazer' : 'Escolher',
    icone: p.escolhida ? 'undo-2' : 'check',
    classe: 'botao--pequeno',
    'aria-label': p.escolhida ? `Desfazer a escolha de ${p.empresa}` : `Escolher ${p.empresa}`,
    aoClicar: () =>
      comOcupado(escolher, async () => {
        try {
          await escolherProposta(o.id, p.escolhida ? '' : p.id)
          avisar(p.escolhida ? 'O orçamento voltou para Em aberto.' : `${p.empresa} foi a escolhida.`)
        } catch (e) {
          avisarErro(e)
        }
      }),
  })
  const entrada = envioPara && entradaDeArquivos({ hidden: true, 'aria-label': `Arquivos de ${p.empresa}` })
  entrada?.addEventListener('change', () => {
    if (entrada.files.length) enviarArquivos([...entrada.files], envioPara(p.id, p.empresa))
  })
  return el(
    'div',
    { class: 'acoes acoes--juntas' },
    escolher,
    entrada && [entrada, botaoIcone({ icone: 'paperclip', rotulo: `Enviar arquivo de ${p.empresa}`, aoClicar: () => entrada.click() })],
    botaoIcone({ icone: 'pencil', rotulo: `Editar a proposta de ${p.empresa}`, aoClicar: () => abrirProposta(p) }),
    botaoIcone({ icone: 'trash-2', rotulo: `Excluir a proposta de ${p.empresa}`, perigo: true, aoClicar: () => excluirProposta(o, p, arquivos.filter((a) => a.propostaId === p.id)) }),
  )
}

// Barras da mais barata para a mais cara, com a escolhida em destaque.
function comparacao({ propostas, escolhida }, graficos) {
  const g = grafico({
    titulo: escolhida ? 'Valor de cada empresa (a escolhida em marinho)' : 'Valor de cada empresa',
    altura: Math.max(140, propostas.length * 44 + 40),
    configuracao: {
      tipo: 'barrasDeitadas',
      dinheiro: true,
      rotulos: propostas.map((p) => p.empresa),
      series: [{ nome: 'Valor', valores: propostas.map((p) => p.valor), cor: propostas.map((p) => (p.escolhida ? CORES.marinho : CORES.medio)) }],
    },
  })
  graficos.push(g)
  return g.no
}

const comArquivos = (n) => (n ? ` com ${plural(n, 'arquivo', 'arquivos')}` : '')

async function excluirProposta(o, p, arquivos) {
  const ok = await confirmar({
    titulo: 'Excluir proposta',
    texto: `A proposta de ${p.empresa} (${formatarReais(p.valor)}) sai deste orçamento${comArquivos(arquivos.length)}. Não dá para desfazer.`,
    botaoSim: 'Excluir',
    perigo: true,
  })
  if (!ok) return
  try {
    await tirarProposta(o.id, p.id, arquivos)
    avisar(`A proposta de ${p.empresa} foi excluída.`)
  } catch (e) {
    avisarErro(e)
  }
}

async function excluir(o, arquivos) {
  const ok = await confirmar({
    titulo: 'Excluir orçamento',
    texto: `${o.nome} é apagado com ${plural((o.propostas ?? []).length, 'proposta', 'propostas')} e ${plural(arquivos.length, 'arquivo', 'arquivos')}. Não dá para desfazer.`,
    botaoSim: 'Excluir',
    perigo: true,
  })
  if (!ok) return
  try {
    await excluirOrcamento(o.id, arquivos)
    avisar(`${o.nome} foi excluído.`)
    window.location.hash = '#/orcamentos'
  } catch (e) {
    avisarErro(e)
  }
}
