// Janelas dos eletricistas: cadastro (também usado no check-in) e importação de planilha.
import { cadastrarEletricista, editarEletricista, importarEletricistas } from '../../dados/eletricistas.js'
import { ehSetorComercial } from '../../lib/colaboradores.js'
import {
  CAMPOS_DA_PLANILHA, RESPOSTAS_DO_CADASTRO_NO_CAE, formatarCpf, formatarWhatsapp, mascararCpf, mascararTelefone, prepararImportacao,
  validarEletricista, vendedoresPossiveis,
} from '../../lib/eletricistas.js'
import { formatarData } from '../../lib/datas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import {
  abrirJanela, aviso, avisar, avisarErro, botao, campo, comOcupado, confirmar, entradaComMascara, entradaTexto, mostrarErros, selecao,
} from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'
import { campoEscolherPessoa } from '../../ui/escolherPessoa.js'
import { abrirImportador } from '../../ui/importador.js'

// Espera a confirmação do servidor por alguns segundos; sem internet, o cadastro segue no aparelho.
async function aguardarEnvio(enviado) {
  let terminou = false
  const resultado = await Promise.race([
    enviado.then(() => {
      terminou = true
      return 'enviado'
    }),
    new Promise((resolver) => setTimeout(() => resolver('pendente'), 3500)),
  ])
  if (!terminou) enviado.catch((e) => avisarErro(e))
  return resultado
}

// dados(): { eletricistas, colaboradores }. aoSalvar(id, dadosSalvos) é chamado depois de salvar.
export function abrirFormularioEletricista({ eletricista = null, dados, aoSalvar, titulo }) {
  const novo = !eletricista
  const janela = abrirJanela({ titulo: titulo ?? (novo ? 'Novo eletricista' : 'Editar eletricista'), largura: 600 })

  const campos = {
    nome: campo({ rotulo: 'Nome completo', entrada: entradaTexto({ value: eletricista?.nome ?? '', maxlength: 120, 'data-foco': true }) }),
    whatsapp: campo({
      rotulo: 'WhatsApp com DDD',
      opcional: true,
      ajuda: 'Aceita com ou sem máscara.',
      entrada: entradaComMascara(mascararTelefone, { value: formatarWhatsapp(eletricista?.whatsapp), placeholder: '(71) 99999-9999', inputmode: 'tel', maxlength: 16 }),
    }),
  }
  // CPF (para o certificado) e "Já é cadastrado no CAE?" (16/12/2026), como no formulário de inscrição do treinamento.
  campos.cpf = campo({
    rotulo: 'CPF',
    opcional: true,
    entrada: entradaComMascara(mascararCpf, { value: formatarCpf(eletricista?.cpf), placeholder: '000.000.000-00', maxlength: 14 }),
  })
  campos.cadastradoNoCae = campo({
    rotulo: 'Já é cadastrado no CAE?',
    opcional: true,
    entrada: selecao([{ valor: '', rotulo: 'Não informado' }, ...RESPOSTAS_DO_CADASTRO_NO_CAE], eletricista?.cadastradoNoCae ?? ''),
  })
  const vendedor = campoEscolherPessoa({
    rotulo: 'Vendedor',
    ajuda: 'Os vendedores do setor comercial aparecem primeiro, mas dá para escolher qualquer colaborador.',
    inicial: eletricista?.vendedorId ? { id: eletricista.vendedorId, nome: eletricista.vendedorNome } : null,
    placeholder: 'Digite o nome do vendedor',
    buscar: (texto) => vendedoresPossiveis(dados().colaboradores, texto),
    detalhe: (c) => [c.setor, c.loja].filter(Boolean).join(' · '),
    etiqueta: (c) => (ehSetorComercial(c.setor) ? 'Comercial' : ''),
  })
  if (eletricista?.vendedorNome && !eletricista.vendedorId) vendedor.entrada.value = eletricista.vendedorNome

  const caixaDeErro = el('div')
  const salvar = botao({ texto: novo ? 'Cadastrar' : 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    campos.nome.no,
    campos.whatsapp.no,
    el('div', { class: 'formulario__linha' }, campos.cpf.no, campos.cadastradoNoCae.no),
    vendedor.no,
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const { erros, dados: limpos, valido, homonimo } = validarEletricista(
      {
        nome: campos.nome.entrada.value,
        whatsapp: campos.whatsapp.entrada.value,
        vendedor: vendedor.valor(),
        cpf: campos.cpf.entrada.value,
        cadastradoNoCae: campos.cadastradoNoCae.entrada.value,
      },
      { eletricistas: dados().eletricistas, idAtual: eletricista?.id },
    )
    if (vendedor.textoSolto()) {
      if (!novo && vendedor.textoSolto() === eletricista.vendedorNome) {
        limpos.vendedorNome = eletricista.vendedorNome
      } else erros.vendedor = 'Escolha o vendedor na lista ou deixe em branco.'
    }
    vendedor.mostrarErro(erros.vendedor ?? '')
    if (!mostrarErros(campos, erros) || !valido || erros.vendedor) return
    if (homonimo) {
      const seguir = await confirmar({
        titulo: 'Nome igual a outro cadastro',
        texto: `Já existe ${homonimo.nome}${homonimo.vendedorNome ? ` (vendedor ${homonimo.vendedorNome})` : ''}. Se for outra pessoa com o mesmo nome, pode cadastrar.`,
        botaoSim: novo ? 'Cadastrar mesmo assim' : 'Salvar mesmo assim',
      })
      if (!seguir) return
    }
    await comOcupado(salvar, async () => {
      try {
        if (novo) {
          const { id, enviado } = cadastrarEletricista(limpos)
          const situacao = await aguardarEnvio(enviado)
          avisar(situacao === 'enviado' ? `Cadastro de ${limpos.nome} feito!` : 'Cadastro salvo no aparelho. Ele sobe sozinho quando a internet voltar.')
          janela.fechar()
          aoSalvar?.(id, limpos)
        } else {
          await editarEletricista(eletricista.id, limpos)
          avisar('Alterações salvas.')
          janela.fechar()
          aoSalvar?.(eletricista.id, limpos)
        }
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })

  janela.corpo.append(formulario)
  janela.focar()
}

export function abrirImportacaoEletricistas({ dados }) {
  abrirImportador({
    titulo: 'Importar eletricistas',
    ajuda: 'Precisa ter pelo menos a coluna com o nome. O vendedor é procurado pelo nome entre os colaboradores. A planilha de inscrição do Treinamento CAE também serve: o telefone, o CPF e o "Já é cadastrado no CAE?" entram no cadastro.',
    campos: CAMPOS_DA_PLANILHA,
    opcoes: [{ chave: 'atualizar', rotulo: 'Atualizar quem já existe com os dados da planilha', ajuda: 'Só mudam os campos preenchidos na planilha.', padrao: true }],
    preparar: (registros) => {
      const { eletricistas, colaboradores } = dados()
      return prepararImportacao({ registros, eletricistas, colaboradores })
    },
    colunas: [
      { rotulo: 'WhatsApp', celula: (i) => formatarWhatsapp(i.dados?.whatsapp) },
      { rotulo: 'CPF', celula: (i) => formatarCpf(i.dados?.cpf) },
      { rotulo: 'Cadastrado no CAE', celula: (i) => i.dados?.cadastradoNoCae ?? '' },
      { rotulo: 'Vendedor', celula: (i) => i.dados?.vendedorNome ?? '' },
      { rotulo: 'Cadastro', celula: (i) => formatarData(i.dados?.dataCadastro) },
    ],
    contarGravacoes: (previa, opcoes) => previa.contagem.novos + (opcoes.atualizar ? previa.contagem.existentes : 0),
    gravar: (previa, opcoes, aoAvancar) => importarEletricistas(previa, { atualizarExistentes: opcoes.atualizar }, aoAvancar),
  })
}
