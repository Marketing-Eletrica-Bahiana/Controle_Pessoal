// Aba Fornecedores: marcas parceiras (Soprano, Legrand, Ledvance...). A ficha guarda as pessoas da marca
// (palestrantes, representantes e convidados; ver ./fornecedores/pessoas.js) e as participações nas listas.
// Para o admin, também as verbas (./fornecedores/verbas.js) e os arquivos (./arquivos.js) da marca.
// Endereços: #/fornecedores, #/fornecedores/verbas e #/fornecedores/{id}
import { definirAtivoFornecedor, salvarFornecedor } from '../dados/fornecedores.js'
import { ouvirFontes } from '../dados/fontes.js'
import { arquivosDe } from '../lib/arquivos.js'
import { mensagemDeErro } from '../lib/erros.js'
import { mascararTelefone } from '../lib/eletricistas.js'
import { filtrarFornecedores, validarFornecedor } from '../lib/fornecedores.js'
import { pode } from '../lib/papeis.js'
import { endereco } from '../lib/rotas.js'
import { plural } from '../lib/texto.js'
import { formatarReais, lancamentosDoAno, totaisDeVerbas } from '../lib/verbas.js'
import {
  abas, abrirJanela, aviso, avisar, blocoDeErro, bloco, botao, cabecalhoPagina, campo, campoBusca, carregando, comOcupado, confirmar,
  entradaComMascara, entradaTexto, estadoVazio, etiqueta, ficha, filtroSelecao, mostrarErros,
} from '../ui/componentes.js'
import { el, icone, trocar } from '../ui/dom.js'
import { blocoDeArquivos } from './arquivos.js'
import { blocoDePessoas } from './fornecedores/pessoas.js'
import { abrirLancamento, anoDasVerbas, blocoDeVerbas, visaoDeVerbas } from './fornecedores/verbas.js'
import { participacoesDoFornecedor } from './listas/historico.js'
import { avisoDasRegras } from './outrasPessoas/formulario.js'

const filtros = { busca: '', situacao: 'ativos' }

export function montar(raiz, { pessoa, params }) {
  const [parte] = params
  const admin = pode(pessoa, 'editarCadastros')
  const veVerbas = pode(pessoa, 'verVerbas')
  const visao = parte === 'verbas' && veVerbas
  const id = visao ? null : parte
  let dados = null
  let erro = null
  const area = el('div', { class: 'pagina' })
  raiz.replaceChildren(area)
  const fixos = {}
  let pararParticipacoes = null

  function desenhar() {
    if (erro) return trocar(area, blocoDeErro(erro))
    if (!dados) return trocar(area, carregando())
    if (visao) desenharVerbas()
    else if (id) desenharFicha()
    else desenharLista()
  }

  // Antes de publicar as regras novas no Firebase, verbas e arquivos chegam vazios e o nome vem em "indisponiveis".
  const semRegra = (colecao) => (dados.indisponiveis ?? []).includes(colecao)

  const partes = () =>
    veVerbas &&
    abas([
      { rotulo: 'Marcas', icone: 'handshake', href: '#/fornecedores', ativo: !visao },
      { rotulo: 'Verbas', icone: 'wallet', href: '#/fornecedores/verbas', ativo: visao },
    ])

  function desenharVerbas() {
    const lancar = (tipo) => abrirLancamento({ tipo, dados: () => dados, quem: pessoa.nome, redesenhar: desenhar })
    trocar(
      area,
      cabecalhoPagina({
        titulo: 'Fornecedores',
        icone: 'handshake',
        descricao: 'Verbas das marcas no ano: o que cada uma liberou, o que já foi gasto e o saldo, calculado sozinho.',
        acoes: semRegra('verbas')
          ? []
          : [
              botao({ texto: 'Lançar gasto', icone: 'minus', aoClicar: () => lancar('gasto') }),
              botao({ texto: 'Adicionar verba', icone: 'plus', variante: 'principal', aoClicar: () => lancar('verba') }),
            ],
      }),
      partes(),
      ...(semRegra('verbas') ? [avisoDasRegras()] : visaoDeVerbas({ dados: () => dados, redesenhar: desenhar })),
    )
  }

  function desenharLista() {
    if (!fixos.resultado || !area.contains(fixos.resultado)) {
      fixos.resultado = el('div', { class: 'pagina__resultado' })
      const busca = campoBusca({
        placeholder: 'Buscar pela marca',
        valor: filtros.busca,
        aoDigitar: (v) => {
          filtros.busca = v
          desenharResultado()
        },
      })
      trocar(
        area,
        cabecalhoPagina({
          titulo: 'Fornecedores',
          icone: 'handshake',
          descricao: 'Marcas parceiras que participam dos treinamentos e eventos. Na ficha de cada marca ficam os palestrantes, representantes e convidados dela.',
          acoes: [admin && botao({ texto: 'Nova marca', icone: 'plus', variante: 'principal', aoClicar: () => abrirFormulario() })],
        }),
        partes(),
        el(
          'div',
          { class: 'filtros' },
          busca.no,
          filtroSelecao({
            rotulo: 'Situação',
            opcoes: [
              { valor: 'ativos', rotulo: 'Ativas' },
              { valor: 'inativos', rotulo: 'Desativadas' },
              { valor: 'todos', rotulo: 'Todas' },
            ],
            valor: filtros.situacao,
            aoMudar: (v) => {
              filtros.situacao = v
              desenharResultado()
            },
          }),
        ),
        fixos.resultado,
      )
    }
    desenharResultado()
  }

  const participacoes = (fornecedorId) =>
    dados.listas.filter((l) => (l.fornecedores ?? []).includes(fornecedorId)).length

  function desenharResultado() {
    if (!dados.fornecedores.length) {
      return trocar(
        fixos.resultado,
        estadoVazio({
          titulo: 'Nenhuma marca cadastrada ainda',
          texto: admin ? 'Cadastre as marcas parceiras, como Soprano, Legrand e Ledvance.' : 'Assim que a administração cadastrar as marcas, elas aparecem aqui.',
          acoes: admin ? [botao({ texto: 'Nova marca', icone: 'plus', variante: 'principal', aoClicar: () => abrirFormulario() })] : [],
        }),
      )
    }
    const lista = filtrarFornecedores(dados.fornecedores, filtros)
    trocar(
      fixos.resultado,
      el('p', { class: 'texto-suave' }, plural(lista.length, 'marca', 'marcas')),
      lista.length
        ? el(
            'div',
            { class: 'grade-cartoes' },
            lista.map((f) => {
              const vezes = participacoes(f.id)
              return el(
                'a',
                { class: 'cartao cartao--clicavel cartao-fornecedor', href: endereco('fornecedores', f.id) },
                el('div', { class: 'cartao-setor__topo' }, el('h2', {}, f.nome), f.ativo === false ? etiqueta('Desativada', 'alerta') : etiqueta(plural(vezes, 'participação', 'participações'), vezes ? 'forte' : '')),
                contato(f, { comLinks: false }),
                saldoNoCartao(f),
              )
            }),
          )
        : aviso('Nenhuma marca encontrada com essa busca.'),
    )
  }

  // Só para quem vê as verbas, e só quando a marca tem lançamento no ano escolhido.
  function saldoNoCartao(f) {
    if (!veVerbas) return null
    const ano = anoDasVerbas()
    const doAno = lancamentosDoAno(dados.verbas, ano).filter((l) => l.fornecedorId === f.id)
    if (!doAno.length) return null
    const { saldo } = totaisDeVerbas(doAno)
    return el('p', { class: 'cartao-fornecedor__saldo' }, icone('wallet'), el('span', {}, `Saldo de ${ano}: `, el('strong', { class: saldo < 0 ? 'texto-alerta' : null }, formatarReais(saldo))))
  }

  function contato(f, { comLinks = true } = {}) {
    const linhas = [
      f.contatoNome && el('li', {}, icone('user-round'), f.contatoNome),
      f.contatoEmail && el('li', {}, icone('mail'), comLinks ? el('a', { href: `mailto:${f.contatoEmail}` }, f.contatoEmail) : f.contatoEmail),
      f.contatoTelefone && el('li', {}, icone('phone'), comLinks ? el('a', { href: `tel:+55${f.contatoTelefone.replace(/\D/g, '')}` }, f.contatoTelefone) : f.contatoTelefone),
    ].filter(Boolean)
    return linhas.length ? el('ul', { class: 'contato' }, linhas) : el('p', { class: 'texto-suave texto-pequeno' }, 'Sem contato cadastrado.')
  }

  function abrirFormulario(fornecedor = null) {
    const novo = !fornecedor
    const janela = abrirJanela({ titulo: novo ? 'Nova marca' : 'Editar marca', largura: 560 })
    const campos = {
      nome: campo({ rotulo: 'Nome da marca', entrada: entradaTexto({ value: fornecedor?.nome ?? '', maxlength: 80, placeholder: 'Ex.: Legrand', 'data-foco': true }) }),
      contatoNome: campo({ rotulo: 'Nome do contato', opcional: true, entrada: entradaTexto({ value: fornecedor?.contatoNome ?? '', maxlength: 120 }) }),
      contatoEmail: campo({
        rotulo: 'E-mail do contato',
        opcional: true,
        entrada: entradaTexto({ type: 'email', value: fornecedor?.contatoEmail ?? '', inputmode: 'email', autocapitalize: 'none', spellcheck: 'false' }),
      }),
      contatoTelefone: campo({
        rotulo: 'Telefone do contato',
        opcional: true,
        entrada: entradaComMascara(mascararTelefone, { value: fornecedor?.contatoTelefone ?? '', placeholder: '(71) 3333-4444', inputmode: 'tel', maxlength: 16 }),
      }),
    }
    const caixaDeErro = el('div')
    const salvar = botao({ texto: novo ? 'Cadastrar' : 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
    const formulario = el(
      'form',
      { class: 'formulario', novalidate: true },
      campos.nome.no,
      campos.contatoNome.no,
      el('div', { class: 'formulario__linha' }, campos.contatoEmail.no, campos.contatoTelefone.no),
      el('p', { class: 'campo__ajuda' }, 'Palestrantes, consultores técnicos, representantes e convidados da marca são cadastrados na ficha dela, em "Pessoas da marca".'),
      caixaDeErro,
      el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
    )
    formulario.addEventListener('submit', async (evento) => {
      evento.preventDefault()
      caixaDeErro.replaceChildren()
      const valores = Object.fromEntries(Object.entries(campos).map(([chave, c]) => [chave, c.entrada.value]))
      const { erros, dados: limpos, valido } = validarFornecedor(valores, { fornecedores: dados.fornecedores, idAtual: fornecedor?.id })
      if (!mostrarErros(campos, erros) || !valido) return
      await comOcupado(salvar, async () => {
        try {
          await salvarFornecedor({ id: fornecedor?.id, dados: limpos })
          avisar(novo ? `Marca ${limpos.nome} cadastrada.` : 'Alterações salvas.')
          janela.fechar()
        } catch (e) {
          caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
        }
      })
    })
    janela.corpo.append(formulario)
    janela.focar()
  }

  async function mudarAtivo(f, ativo) {
    if (!ativo) {
      const ok = await confirmar({
        titulo: 'Desativar marca',
        texto: `${f.nome} deixa de aparecer nas novas listas, mas as participações ficam guardadas. Dá para reativar depois.`,
        botaoSim: 'Desativar',
        perigo: true,
      })
      if (!ok) return
    }
    try {
      await definirAtivoFornecedor(f.id, ativo)
      avisar(ativo ? `${f.nome} está ativa de novo.` : `${f.nome} foi desativada.`)
    } catch (e) {
      avisar(mensagemDeErro(e), { erro: true })
    }
  }

  function desenharFicha() {
    const f = dados.fornecedores.find((x) => x.id === id)
    if (!f) return trocar(area, cabecalhoPagina({ titulo: 'Marca não encontrada', icone: 'handshake', voltar: { href: '#/fornecedores', texto: 'Fornecedores' } }))
    if (!fixos.participacoes) fixos.participacoes = el('div')
    if (!fixos.envio) fixos.envio = el('div')
    trocar(
      area,
      cabecalhoPagina({
        titulo: f.nome,
        icone: 'handshake',
        voltar: { href: '#/fornecedores', texto: 'Fornecedores' },
        acoes: admin
          ? [
              botao({ texto: 'Editar', icone: 'pencil', aoClicar: () => abrirFormulario(f) }),
              f.ativo === false
                ? botao({ texto: 'Reativar', icone: 'rotate-cw', aoClicar: () => mudarAtivo(f, true) })
                : botao({ texto: 'Desativar', icone: 'power', variante: 'perigo-claro', aoClicar: () => mudarAtivo(f, false) }),
            ]
          : [],
      }),
      el('div', { class: 'acoes acoes--esquerda' }, f.ativo === false ? etiqueta('Desativada', 'alerta') : etiqueta('Ativa', 'forte')),
      bloco(
        { titulo: 'Contato', icone: 'phone' },
        ficha([
          ['Nome do contato', f.contatoNome],
          ['E-mail', f.contatoEmail ? el('a', { href: `mailto:${f.contatoEmail}` }, f.contatoEmail) : ''],
          ['Telefone', f.contatoTelefone ? el('a', { href: `tel:+55${f.contatoTelefone.replace(/\D/g, '')}` }, f.contatoTelefone) : ''],
        ]),
      ),
      veVerbas &&
        (semRegra('verbas')
          ? bloco({ titulo: 'Verbas', icone: 'wallet' }, avisoDasRegras())
          : blocoDeVerbas(f, { dados: () => dados, quem: pessoa.nome, redesenhar: desenhar })),
      veVerbas &&
        (semRegra('arquivosFornecedores')
          ? bloco({ titulo: 'Arquivos', icone: 'paperclip' }, avisoDasRegras())
          : blocoDeArquivos({
              arquivos: arquivosDe(dados.arquivosFornecedores, { fornecedorId: f.id }),
              descricao: 'Propostas, notas, contratos e materiais da marca.',
              vazio: 'Nenhum arquivo ainda. Use "Enviar arquivos" para guardar os documentos da marca.',
              envioPara: { destino: { fornecedorId: f.id }, para: f.nome, todos: () => dados.arquivosFornecedores, quem: pessoa.nome, envio: fixos.envio },
            })),
      blocoDePessoas(f, { admin, fornecedor: () => dados.fornecedores.find((x) => x.id === id) }),
      fixos.participacoes,
    )
    if (!pararParticipacoes) pararParticipacoes = participacoesDoFornecedor(fixos.participacoes, { fornecedorId: f.id })
  }

  const parar = ouvirFontes(
    ['fornecedores', 'listas'],
    (novos, e) => {
      erro = e
      if (novos) dados = novos
      desenhar()
    },
    { opcionais: veVerbas ? ['verbas', 'arquivosFornecedores'] : [] },
  )
  desenhar()
  return () => {
    parar()
    pararParticipacoes?.()
  }
}
