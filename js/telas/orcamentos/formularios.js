// Janelas dos orçamentos: dados do orçamento e proposta de uma empresa (que já pode levar os arquivos dela).
import { salvarOrcamento, salvarProposta } from '../../dados/orcamentos.js'
import { formatarData, hojeISO, mascararData, partesDeHoje } from '../../lib/datas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { CATEGORIAS_DE_ORCAMENTO, empresasConhecidas, validarOrcamento, validarProposta } from '../../lib/orcamentos.js'
import { endereco } from '../../lib/rotas.js'
import { formatarReais, formatarValor, lerValor } from '../../lib/verbas.js'
import { abrirJanela, aviso, avisar, botao, campo, comOcupado, entradaComMascara, entradaTexto, mostrarErros, novoIdDeElemento, selecao } from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'
import { entradaDeArquivos, enviarArquivos } from '../arquivos.js'

const lerCampos = (campos) => Object.fromEntries(Object.entries(campos).map(([chave, c]) => [chave, c.entrada.value]))

// Monta o formulário com Cancelar e Salvar. aoSalvar roda com o botão ocupado; se falhar, o erro aparece na janela.
function montarFormulario(janela, linhas, { validar, aoSalvar, campos }) {
  const caixaDeErro = el('div')
  const salvar = botao({ texto: 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    linhas,
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const { erros, dados, valido } = validar(lerCampos(campos))
    if (!mostrarErros(campos, erros) || !valido) return
    await comOcupado(salvar, async () => {
      try {
        await aoSalvar(dados)
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })
  janela.corpo.append(formulario)
  janela.focar()
}

// Novo orçamento abre a ficha, para incluir as propostas.
export function abrirFormularioOrcamento({ orcamento = null, quem }) {
  const janela = abrirJanela({ titulo: orcamento ? 'Editar orçamento' : 'Novo orçamento', largura: 560 })
  const campos = {
    nome: campo({
      rotulo: 'O que está sendo orçado',
      entrada: entradaTexto({ value: orcamento?.nome ?? '', maxlength: 120, placeholder: 'Ex.: Camisas do Dia das Mães', 'data-foco': true }),
    }),
    categoria: campo({
      rotulo: 'Categoria',
      ajuda: 'O BI soma os valores por categoria.',
      entrada: selecao([{ valor: '', rotulo: 'Escolha a categoria' }, ...CATEGORIAS_DE_ORCAMENTO], orcamento?.categoria ?? ''),
    }),
    data: campo({
      rotulo: 'Data do pedido',
      entrada: entradaComMascara(mascararData, { value: formatarData(orcamento?.data ?? hojeISO()), placeholder: 'DD/MM/AAAA', maxlength: 10 }),
    }),
    observacao: campo({
      rotulo: 'Observação',
      opcional: true,
      entrada: el('textarea', { rows: 3, maxlength: 500, placeholder: 'Ex.: 150 unidades, malha PV, entrega na Matriz', value: orcamento?.observacao ?? '' }),
    }),
  }
  montarFormulario(janela, [campos.nome.no, el('div', { class: 'formulario__linha' }, campos.categoria.no, campos.data.no), campos.observacao.no], {
    campos,
    validar: (entrada) => validarOrcamento(entrada, { anoAtual: partesDeHoje().ano }),
    async aoSalvar(dados) {
      const id = await salvarOrcamento({ id: orcamento?.id, dados, quem })
      avisar(orcamento ? 'Alterações salvas.' : `${dados.nome} criado. Agora inclua as propostas.`)
      janela.fechar()
      if (!orcamento) window.location.hash = endereco('orcamentos', id)
    },
  })
}

// dados(): { orcamentos, fornecedores } na versão mais nova. envioPara(propostaId, empresa): destino dos arquivos (null quando
// a coleção de arquivos não está disponível). Os arquivos sobem depois de fechar a janela, com o andamento na ficha.
export function abrirFormularioProposta({ orcamentoId, proposta = null, dados, envioPara }) {
  const janela = abrirJanela({ titulo: proposta ? 'Editar proposta' : 'Adicionar proposta', largura: 560 })
  const sugestoes = el('datalist', { id: novoIdDeElemento('empresas') }, empresasConhecidas(dados().orcamentos, dados().fornecedores).map((nome) => el('option', { value: nome })))
  const campos = {
    empresa: campo({
      rotulo: 'Empresa',
      ajuda: 'Use sempre o mesmo nome, para o BI somar as propostas dela.',
      entrada: entradaTexto({ value: proposta?.empresa ?? '', maxlength: 80, list: sugestoes.id, 'data-foco': true }),
    }),
    valor: campo({
      rotulo: 'Valor total (R$)',
      entrada: entradaTexto({ value: proposta ? formatarValor(proposta.valor) : '', placeholder: '1.500,00', inputmode: 'decimal', maxlength: 18 }),
    }),
    prazo: campo({ rotulo: 'Prazo de entrega', opcional: true, entrada: entradaTexto({ value: proposta?.prazo ?? '', maxlength: 80, placeholder: 'Ex.: 10 dias úteis' }) }),
    pagamento: campo({ rotulo: 'Pagamento', opcional: true, entrada: entradaTexto({ value: proposta?.pagamento ?? '', maxlength: 80, placeholder: 'Ex.: boleto em 30 dias' }) }),
    observacao: campo({
      rotulo: 'Observação',
      opcional: true,
      entrada: el('textarea', { rows: 2, maxlength: 300, placeholder: 'Ex.: frete incluso', value: proposta?.observacao ?? '' }),
    }),
  }
  campos.valor.entrada.addEventListener('blur', () => {
    const valor = lerValor(campos.valor.entrada.value)
    if (valor !== null) campos.valor.entrada.value = formatarValor(valor)
  })
  // Fora de `campos`: a validação não olha os arquivos, cada um é conferido no envio.
  const arquivos = envioPara && campo({ rotulo: 'Arquivos da proposta', opcional: true, ajuda: 'PDF, imagem, Word, Excel, PowerPoint, XML ou ZIP.', entrada: entradaDeArquivos() })

  montarFormulario(
    janela,
    [
      sugestoes,
      campos.empresa.no,
      el('div', { class: 'formulario__linha' }, campos.valor.no, campos.prazo.no),
      campos.pagamento.no,
      campos.observacao.no,
      arquivos && arquivos.no,
    ],
    {
      campos,
      validar: validarProposta,
      async aoSalvar(novos) {
        const id = await salvarProposta(orcamentoId, { id: proposta?.id, ...novos })
        const escolhidos = [...(arquivos?.entrada.files ?? [])]
        avisar(proposta ? 'Proposta salva.' : `Proposta de ${novos.empresa}: ${formatarReais(novos.valor)}.`)
        janela.fechar()
        if (escolhidos.length) enviarArquivos(escolhidos, envioPara(id, novos.empresa))
      },
    },
  )
}
