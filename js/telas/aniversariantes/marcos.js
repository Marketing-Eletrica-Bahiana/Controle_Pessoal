// Parte "Tempo de casa" da aba Aniversariantes (#/aniversariantes/tempo-de-casa): quem completa 5, 10, 15 ou 20 anos
// de empresa no ano escolhido (o mesmo ano da parte "Do mês"), um bloco por marco, com filtros e planilha.
import { LOJAS } from '../../config.js'
import { ouvirFontes } from '../../dados/fontes.js'
import {
  CABECALHO_DOS_MARCOS, MARCOS_DE_CASA, contarMarcos, filtrarMarcos, linhaDoMarco, marcosDeCasa, nomeDoArquivoDosMarcos,
} from '../../lib/aniversariantes.js'
import { formatarDiaMes, partesDeHoje } from '../../lib/datas.js'
import { endereco } from '../../lib/rotas.js'
import { formatarNumero, plural } from '../../lib/texto.js'
import {
  avisarErro, blocoDeErro, bloco, botao, botaoIcone, campoBusca, carregando, comOcupado, etiqueta, filtroSelecao, indicadores, selecao, tabela,
} from '../../ui/componentes.js'
import { el, trocar } from '../../ui/dom.js'
import { baixarPlanilha } from '../../ui/planilha.js'
import { cabecalhoDaAba, periodo } from './comum.js'

// Filtros ficam guardados enquanto a pessoa navega (ex.: abre uma ficha e volta).
const filtros = { marco: '', loja: '', busca: '' }

const dataNoAno = (a) => formatarDiaMes(a.dia, a.mes)
const admissao = (a) => `${dataNoAno(a)}/${a.colaborador.admissao.slice(0, 4)}`

export function montarMarcos(raiz) {
  let dados = null
  let erro = null
  const seletor = el('div', { class: 'seletor-mes' })
  const filtrosCaixa = el('div', { class: 'filtros' })
  const conteudo = el('div', { class: 'pagina' })
  const busca = campoBusca({
    valor: filtros.busca,
    aoDigitar: (v) => {
      filtros.busca = v
      desenhar()
    },
  })
  raiz.replaceChildren(
    el(
      'div',
      { class: 'pagina' },
      ...cabecalhoDaAba('marcos'),
      el('p', { class: 'texto-suave' }, `Quem completa ${MARCOS_DE_CASA.join(', ').replace(/, (\d+)$/, ' e $1')} anos de empresa no ano escolhido. Só colaboradores ativos com data de admissão.`),
      seletor,
      filtrosCaixa,
      conteudo,
    ),
  )

  const doAno = () => marcosDeCasa(dados?.colaboradores ?? [], periodo.ano)
  const filtrados = () => filtrarMarcos(doAno(), filtros)

  function mudarAno(ano) {
    periodo.ano = ano
    desenharSeletor()
    desenhar()
  }

  function desenharSeletor() {
    const anoAtual = partesDeHoje().ano
    const anos = Array.from({ length: 7 }, (_, i) => anoAtual - 2 + i)
    trocar(
      seletor,
      botaoIcone({ icone: 'chevron-left', rotulo: 'Ano anterior', aoClicar: () => mudarAno(periodo.ano - 1) }),
      selecao([...new Set([...anos, periodo.ano])].sort().map((a) => ({ valor: String(a), rotulo: String(a) })), String(periodo.ano), {
        'aria-label': 'Ano',
        onChange: (e) => mudarAno(Number(e.target.value)),
      }),
      botaoIcone({ icone: 'chevron-right', rotulo: 'Próximo ano', aoClicar: () => mudarAno(periodo.ano + 1) }),
      periodo.ano !== anoAtual && botao({ texto: 'Ano atual', classe: 'botao--pequeno', aoClicar: () => mudarAno(anoAtual) }),
      el('span', { class: 'seletor-mes__espaco' }),
      botaoBaixar(),
    )
  }

  function botaoBaixar() {
    const b = botao({
      texto: 'Baixar lista',
      icone: 'download',
      aoClicar: () =>
        comOcupado(b, async () => {
          try {
            const itens = filtrados()
            await baixarPlanilha(nomeDoArquivoDosMarcos(periodo.ano, filtros.marco), [
              { nome: `Tempo de casa ${periodo.ano}`, cabecalho: CABECALHO_DOS_MARCOS, linhas: itens.map(linhaDoMarco) },
            ])
          } catch (e) {
            avisarErro(e)
          }
        }),
    })
    return b
  }

  function desenharFiltros() {
    const mudar = (campo) => (v) => {
      filtros[campo] = v
      desenhar()
    }
    trocar(
      filtrosCaixa,
      busca.no,
      filtroSelecao({
        rotulo: 'Tempo de casa',
        opcoes: [{ valor: '', rotulo: 'Todos os marcos' }, ...MARCOS_DE_CASA.map((m) => ({ valor: String(m), rotulo: `${m} anos` }))],
        valor: filtros.marco,
        aoMudar: mudar('marco'),
      }),
      filtroSelecao({ rotulo: 'Loja', opcoes: [{ valor: '', rotulo: 'Todas as lojas' }, ...LOJAS], valor: filtros.loja, aoMudar: mudar('loja') }),
    )
  }

  function desenhar() {
    if (erro) return trocar(conteudo, blocoDeErro(erro))
    if (!dados) return trocar(conteudo, carregando())
    const { ano } = periodo
    const itens = filtrados()
    // Os cartões contam o ano inteiro com a loja e a busca escolhidas, para comparar os marcos entre si.
    const conta = contarMarcos(filtrarMarcos(doAno(), { ...filtros, marco: '' }))
    const marcos = filtros.marco ? [Number(filtros.marco)] : MARCOS_DE_CASA
    trocar(
      conteudo,
      indicadores(
        MARCOS_DE_CASA.map((m) => ({
          rotulo: `${m} anos de casa`,
          valor: formatarNumero(conta[m]),
          detalhe: conta[m] === 1 ? `pessoa em ${ano}` : `pessoas em ${ano}`,
        })),
      ),
      marcos.map((m) => blocoDoMarco(m, itens.filter((a) => a.anos === m), ano)),
    )
  }

  function blocoDoMarco(marco, itens, ano) {
    const hoje = partesDeHoje()
    return bloco(
      {
        titulo: `${marco} anos de casa em ${ano}`,
        icone: marco >= 10 ? 'trophy' : 'star',
        descricao: plural(itens.length, `pessoa completa ${marco} anos de empresa`, `pessoas completam ${marco} anos de empresa`),
      },
      itens.length
        ? tabela({
            itens,
            chave: (a) => a.colaborador.id,
            classeDaLinha: (a) => (ano === hoje.ano && a.dia === hoje.dia && a.mes === hoje.mes ? 'linha--hoje' : null),
            colunas: [
              { rotulo: 'Data', classe: 'numero', ordem: (a) => a.mes * 100 + a.dia, celula: dataNoAno },
              {
                rotulo: 'Nome',
                principal: true,
                celula: (a) => [
                  el('a', { class: 'tabela__nome', href: endereco('colaboradores', 'ficha', a.colaborador.id) }, a.colaborador.nome),
                  ano === hoje.ano && a.dia === hoje.dia && a.mes === hoje.mes && etiqueta('Hoje!', 'vermelha'),
                ],
              },
              { rotulo: 'Setor', celula: (a) => a.colaborador.setor || 'Sem setor' },
              { rotulo: 'Loja', celula: (a) => a.colaborador.loja || '' },
              { rotulo: 'Admissão', celula: admissao },
            ],
          })
        : el('p', { class: 'texto-suave' }, `Ninguém completa ${marco} anos de empresa em ${ano}${filtros.loja || filtros.busca ? ' com esses filtros' : ''}.`),
    )
  }

  const parar = ouvirFontes(['colaboradores'], (novos, e) => {
    erro = e
    if (novos) dados = novos
    desenhar()
  })
  desenharSeletor()
  desenharFiltros()
  desenhar()
  return parar
}
