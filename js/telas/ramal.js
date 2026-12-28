// Aba Ramal (#/ramal): os ramais e telefones fixos da Elétrica Bahiana nas três lojas. Cada ramal é de um colaborador
// (campos `ramal` e `telefoneFixo` no cadastro) ou de um setor (lista `ramais` no documento do setor). Todos veem e
// baixam a lista; só o admin inclui, edita e tira. Regras em js/lib/ramais.js; gravação em js/dados/ramais.js.
import { LOJAS } from '../config.js'
import { ouvirFontes } from '../dados/fontes.js'
import { formatarData, hojeISO } from '../lib/datas.js'
import { pode } from '../lib/papeis.js'
import {
  CABECALHO_DOS_RAMAIS, TIPOS_DE_RAMAL, contarRamais, filtrarRamais, linhaDoRamal, linhasDosRamais, setoresDosRamais,
} from '../lib/ramais.js'
import { formatarNumero, nomeDeArquivo, plural } from '../lib/texto.js'
import {
  aviso, avisar, avisarErro, blocoDeErro, botao, cabecalhoPagina, campoBusca, carregando, comOcupado, estadoVazio, filtroSelecao, indicadores,
} from '../ui/componentes.js'
import { el, trocar } from '../ui/dom.js'
import { baixarPlanilha } from '../ui/planilha.js'
import { abrirRamalDoColaborador, abrirRamalDoSetor } from './ramal/formulario.js'
import { tabelaDeRamais } from './ramal/tabela.js'

// Filtros ficam guardados enquanto a pessoa navega (ex.: abre uma ficha e volta).
const filtros = { busca: '', loja: '', setor: '', tipo: '' }

export function montar(raiz, { pessoa }) {
  const admin = pode(pessoa, 'editarCadastros')
  let dados = null
  let erro = null
  let setoresNoFiltro = null
  const atuais = () => dados ?? { colaboradores: [], setores: [] }
  const todas = () => linhasDosRamais(atuais())
  const filtrosCaixa = el('div', { class: 'filtros' })
  const conteudo = el('div', { class: 'pagina' })
  const busca = campoBusca({
    placeholder: 'Nome, ramal, telefone ou setor',
    valor: filtros.busca,
    aoDigitar: (v) => {
      filtros.busca = v
      desenhar()
    },
  })

  const baixar = botao({
    texto: 'Baixar lista',
    icone: 'download',
    aoClicar: () =>
      comOcupado(baixar, async () => {
        const itens = filtrarRamais(todas(), filtros)
        if (!itens.length) return avisar('Nenhum ramal para baixar com esses filtros.')
        try {
          const data = formatarData(hojeISO()).replaceAll('/', '-')
          const titulo = ['Ramais', filtros.setor, filtros.loja].filter(Boolean).join(' ')
          await baixarPlanilha(nomeDeArquivo(`${titulo} ${data}`), [{ nome: 'Ramais', cabecalho: CABECALHO_DOS_RAMAIS, linhas: itens.map(linhaDoRamal) }])
        } catch (e) {
          avisarErro(e)
        }
      }),
  })

  raiz.replaceChildren(
    el(
      'div',
      { class: 'pagina' },
      cabecalhoPagina({
        titulo: 'Ramal',
        icone: 'phone',
        descricao: 'Os ramais e telefones fixos da Elétrica Bahiana, nas três lojas. Toque no telefone para ligar.',
        acoes: [
          admin && botao({ texto: 'Ramal de colaborador', icone: 'user-plus', aoClicar: () => abrirRamalDoColaborador({ dados: atuais }) }),
          admin && botao({ texto: 'Ramal de setor', icone: 'building-2', aoClicar: () => abrirRamalDoSetor({ dados: atuais }) }),
          baixar,
        ],
      }),
      filtrosCaixa,
      conteudo,
    ),
  )

  // Os setores do filtro saem dos ramais; o filtro só é refeito quando eles mudam (a busca não perde o foco).
  function desenharFiltros() {
    const setores = setoresDosRamais(todas())
    if (filtros.setor && !setores.includes(filtros.setor)) setores.push(filtros.setor)
    const chave = setores.join('|')
    if (chave === setoresNoFiltro) return
    setoresNoFiltro = chave
    const mudar = (campo) => (v) => {
      filtros[campo] = v
      desenhar()
    }
    trocar(
      filtrosCaixa,
      busca.no,
      filtroSelecao({ rotulo: 'Loja', opcoes: [{ valor: '', rotulo: 'Todas as lojas' }, ...LOJAS], valor: filtros.loja, aoMudar: mudar('loja') }),
      filtroSelecao({ rotulo: 'Setor', opcoes: [{ valor: '', rotulo: 'Todos os setores' }, ...setores], valor: filtros.setor, aoMudar: mudar('setor') }),
      filtroSelecao({ rotulo: 'Ramal de', opcoes: [{ valor: '', rotulo: 'Colaboradores e setores' }, ...TIPOS_DE_RAMAL], valor: filtros.tipo, aoMudar: mudar('tipo') }),
    )
  }

  function desenhar() {
    if (erro) return trocar(conteudo, blocoDeErro(erro))
    if (!dados) return trocar(conteudo, carregando())
    const linhas = todas()
    if (!linhas.length) {
      return trocar(
        conteudo,
        estadoVazio({
          titulo: 'Nenhum ramal cadastrado ainda',
          texto: admin ? 'Use "Ramal de colaborador" ou "Ramal de setor" para começar a lista.' : 'Assim que os ramais forem cadastrados, eles aparecem aqui.',
          qual: 'ebinho',
        }),
      )
    }
    const itens = filtrarRamais(linhas, filtros)
    // Os cartões contam com a busca, o setor e o tipo escolhidos, sem a loja, para comparar as lojas.
    const conta = contarRamais(filtrarRamais(linhas, { ...filtros, loja: '' }))
    trocar(
      conteudo,
      indicadores([
        {
          rotulo: 'Ramais',
          valor: formatarNumero(conta.total),
          detalhe: `${plural(conta.total - conta.setores, 'colaborador', 'colaboradores')} e ${plural(conta.setores, 'setor', 'setores')}`,
        },
        ...LOJAS.map((loja) => ({ rotulo: loja, valor: formatarNumero(conta.porLoja[loja]) })),
      ]),
      itens.length
        ? [
            tabelaDeRamais(itens, { admin, dados: atuais }),
            el('p', { class: 'texto-suave texto-pequeno' }, plural(itens.length, 'ramal na lista', 'ramais na lista')),
          ]
        : aviso('Nenhum ramal com esses filtros.'),
    )
  }

  const parar = ouvirFontes(['colaboradores', 'setores'], (novos, e) => {
    erro = e
    if (novos) dados = { colaboradores: novos.colaboradores, setores: novos.setores }
    if (dados) desenharFiltros()
    desenhar()
  })
  desenhar()
  return parar
}
