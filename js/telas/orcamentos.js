// Aba Orçamentos (29/12/2026, no lugar da aba Ramal): o que se pede para gráficas, buffets, brindes... Cada orçamento junta
// as propostas de várias empresas, com valor e arquivos. Só o admin chega aqui (permissão verOrcamentos).
// Endereços: #/orcamentos, #/orcamentos/bi (./orcamentos/bi.js) e #/orcamentos/{id} (./orcamentos/ficha.js)
import { ouvirFontes } from '../dados/fontes.js'
import { formatarData, partesDeHoje } from '../lib/datas.js'
import { CATEGORIAS_DE_ORCAMENTO, SITUACOES_DO_ORCAMENTO, analisar, anosDosOrcamentos, filtrarOrcamentos } from '../lib/orcamentos.js'
import { endereco } from '../lib/rotas.js'
import { plural } from '../lib/texto.js'
import { formatarReais } from '../lib/verbas.js'
import { abas, blocoDeErro, botao, cabecalhoPagina, campoBusca, carregando, estadoVazio, etiqueta, filtroSelecao, tabela } from '../ui/componentes.js'
import { el, trocar } from '../ui/dom.js'
import { desenharBI } from './orcamentos/bi.js'
import { desenharFicha } from './orcamentos/ficha.js'
import { abrirFormularioOrcamento } from './orcamentos/formularios.js'
import { avisoDasRegras } from './outrasPessoas/formulario.js'

const filtros = { busca: '', ano: '', categoria: '', situacao: '' }

export function montar(raiz, { pessoa, params }) {
  const [parte] = params
  const noBI = parte === 'bi'
  const id = noBI ? null : parte
  let dados = null
  let erro = null
  const area = el('div', { class: 'pagina' })
  raiz.replaceChildren(area)
  const fixos = {}
  const graficos = []
  const soltarGraficos = () => graficos.splice(0).forEach((g) => g.destruir())

  function desenhar() {
    soltarGraficos()
    if (erro) return trocar(area, blocoDeErro(erro))
    if (!dados) return trocar(area, carregando())
    // Antes de publicar as regras novas no Firebase, a coleção nega a leitura e o nome vem em "indisponiveis".
    if (dados.indisponiveis.includes('orcamentos')) return trocar(area, cabecalho(), avisoDasRegras())
    if (noBI) trocar(area, cabecalho(), partes(), desenharBI({ orcamentos: dados.orcamentos, graficos, redesenhar: desenhar }))
    else if (id) trocar(area, desenharFicha({ id, dados: () => dados, quem: pessoa.nome, envio: (fixos.envio ??= el('div')), graficos }))
    else desenharLista()
  }

  const cabecalho = (acoes = []) =>
    cabecalhoPagina({
      titulo: 'Orçamentos',
      icone: 'calculator',
      descricao: noBI
        ? 'Compara as propostas recebidas: a mais barata, a escolhida, a diferença entre elas e quanto se economizou.'
        : 'O que foi pedido para as empresas. Cada orçamento junta as propostas recebidas, com valor e arquivos.',
      acoes,
    })

  const partes = () =>
    abas([
      { rotulo: 'Orçamentos', icone: 'calculator', href: '#/orcamentos', ativo: !noBI },
      { rotulo: 'BI', icone: 'chart-column', href: '#/orcamentos/bi', ativo: noBI },
    ])

  const novo = () =>
    botao({ texto: 'Novo orçamento', icone: 'plus', variante: 'principal', aoClicar: () => abrirFormularioOrcamento({ quem: pessoa.nome }) })

  function filtro(rotulo, chave, opcoes) {
    return filtroSelecao({
      rotulo,
      opcoes,
      valor: filtros[chave],
      aoMudar: (v) => {
        filtros[chave] = v
        desenharResultado()
      },
    })
  }

  // A busca e os filtros são montados uma vez, para o campo não perder o foco quando os dados mudam. Os anos só são
  // refeitos quando aparece um ano novo.
  function desenharLista() {
    const anos = anosDosOrcamentos(dados.orcamentos, partesDeHoje().ano)
    if (!fixos.resultado || fixos.anos !== anos.join()) {
      fixos.anos = anos.join()
      fixos.resultado = el('div', { class: 'pagina__resultado' })
      const busca = campoBusca({
        placeholder: 'Buscar pelo orçamento ou empresa',
        valor: filtros.busca,
        aoDigitar: (v) => {
          filtros.busca = v
          desenharResultado()
        },
      })
      trocar(
        area,
        cabecalho([novo()]),
        partes(),
        el(
          'div',
          { class: 'filtros' },
          busca.no,
          filtro('Ano', 'ano', [{ valor: '', rotulo: 'Todos' }, ...anos.map((a) => ({ valor: String(a), rotulo: String(a) }))]),
          filtro('Categoria', 'categoria', [{ valor: '', rotulo: 'Todas' }, ...CATEGORIAS_DE_ORCAMENTO]),
          filtro('Situação', 'situacao', [{ valor: '', rotulo: 'Todas' }, ...SITUACOES_DO_ORCAMENTO]),
        ),
        fixos.resultado,
      )
    }
    desenharResultado()
  }

  function desenharResultado() {
    if (!dados.orcamentos.length) {
      return trocar(
        fixos.resultado,
        estadoVazio({
          titulo: 'Nenhum orçamento ainda',
          texto: 'Crie o orçamento, inclua a proposta de cada empresa e compare os valores.',
          acoes: [novo()],
        }),
      )
    }
    const lista = filtrarOrcamentos(dados.orcamentos, filtros).map((o) => ({ ...o, analise: analisar(o) }))
    trocar(
      fixos.resultado,
      el('p', { class: 'texto-suave' }, plural(lista.length, 'orçamento', 'orçamentos')),
      lista.length
        ? tabela({
            itens: lista,
            limite: 100,
            colunas: [
              { rotulo: 'Orçamento', principal: true, ordem: (o) => o.nome, celula: (o) => el('a', { class: 'tabela__nome', href: endereco('orcamentos', o.id) }, o.nome) },
              { rotulo: 'Situação', celula: ({ analise }) => (analise.escolhida ? etiqueta('Decidido', 'forte') : etiqueta('Em aberto', 'marinho')) },
              { rotulo: 'Categoria', celula: (o) => o.categoria },
              { rotulo: 'Data', classe: 'numero', celula: (o) => formatarData(o.data) },
              { rotulo: 'Propostas', classe: 'numero', ordem: ({ analise }) => analise.propostas.length, celula: ({ analise }) => analise.propostas.length },
              { rotulo: 'Mais barata', classe: 'numero', ordem: ({ analise }) => analise.maisBarata?.valor, celula: ({ analise }) => valorEEmpresa(analise.maisBarata) },
              { rotulo: 'Escolhida', classe: 'numero', ordem: ({ analise }) => analise.escolhida?.valor, celula: ({ analise }) => valorEEmpresa(analise.escolhida) },
            ],
          })
        : el('p', { class: 'texto-suave' }, 'Nenhum orçamento com esses filtros.'),
    )
  }

  const parar = ouvirFontes(
    ['fornecedores'],
    (novos, e) => {
      erro = e
      if (novos) dados = novos
      desenhar()
    },
    { opcionais: ['orcamentos', 'arquivosFornecedores'] },
  )
  desenhar()
  return () => {
    parar()
    soltarGraficos()
  }
}

const valorEEmpresa = (p) => (p ? el('span', { class: 'valor-e-empresa' }, el('strong', {}, formatarReais(p.valor)), el('span', {}, p.empresa)) : '')
