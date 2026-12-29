// Janelas dos ramais (só admin), abertas em Colaboradores: ramal de um colaborador, ramal de um setor e "Tirar ramal" (com
// "Desfazer"). A gravação fica em js/dados/ramais.js; as regras em js/lib/ramais.js.
import { LOJAS } from '../../config.js'
import { salvarRamalDoColaborador, salvarRamalDoSetor, tirarRamalDoColaborador, tirarRamalDoSetor } from '../../dados/ramais.js'
import { mascararTelefone } from '../../lib/contato.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { LIMITE_DO_NOME_DO_RAMAL, formatarTelefoneFixo, temRamal, validarRamalDoColaborador, validarRamalDoSetor } from '../../lib/ramais.js'
import { compararTexto } from '../../lib/texto.js'
import {
  abrirJanela, aviso, avisar, botao, campo, comOcupado, confirmar, entradaComMascara, entradaTexto, mostrarErros, selecao,
} from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'

const AJUDA = 'Se o ramal ficar em branco, ele sai do final do telefone fixo.'

function camposDosNumeros(atual = {}) {
  return {
    ramal: campo({
      rotulo: 'Ramal',
      opcional: true,
      entrada: entradaTexto({ value: atual.ramal ?? '', inputmode: 'numeric', maxlength: 6, placeholder: '3159' }),
    }),
    telefoneFixo: campo({
      rotulo: 'Telefone fixo',
      opcional: true,
      entrada: entradaComMascara(mascararTelefone, {
        value: formatarTelefoneFixo(atual.telefoneFixo ?? ''),
        placeholder: '(71) 3496-3159',
        inputmode: 'tel',
        maxlength: 15,
      }),
    }),
  }
}

const valoresDe = (campos) => Object.fromEntries(Object.entries(campos).map(([chave, c]) => [chave, c.entrada.value]))

export function abrirRamalDoColaborador(colaborador) {
  const janela = abrirJanela({ titulo: `Ramal: ${colaborador.nome}`, largura: 560 })
  const numeros = camposDosNumeros(colaborador)
  numeros.ramal.entrada.setAttribute('data-foco', '')
  const tirar =
    temRamal(colaborador) &&
    botao({
      texto: 'Tirar ramal',
      icone: 'trash-2',
      variante: 'perigo-claro',
      aoClicar: () => {
        janela.fechar()
        tirarRamal(colaborador)
      },
    })

  const caixaDeErro = el('div')
  const salvar = botao({ texto: 'Salvar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    el('div', { class: 'formulario__linha' }, numeros.ramal.no, numeros.telefoneFixo.no),
    el('p', { class: 'campo__ajuda' }, `${AJUDA} O telefone de contato do cadastro não muda.`),
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, tirar, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const { erros, dados: novos, valido } = validarRamalDoColaborador(valoresDe(numeros))
    if (!mostrarErros(numeros, erros) || !valido) return
    await comOcupado(salvar, async () => {
      try {
        await salvarRamalDoColaborador(colaborador.id, novos)
        avisar(`Ramal de ${colaborador.nome} salvo.`)
        janela.fechar()
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })
  janela.corpo.append(formulario)
  janela.focar()
}

// linha: o ramal de setor que está sendo editado (de ramaisDosSetores), ou nada para um novo. setorId: setor já
// escolhido num ramal novo (página do setor).
export function abrirRamalDoSetor({ linha = null, setorId = '', dados }) {
  const atual = linha ? dados().setores.find((s) => s.id === linha.setorId)?.ramais?.find((r) => r.id === linha.id) ?? linha : null
  const janela = abrirJanela({ titulo: linha ? 'Editar ramal de setor' : 'Ramal de setor', largura: 560 })
  const setores = [...dados().setores].sort((a, b) => compararTexto(a.nome, b.nome))
  const campos = {
    setorId: campo({
      rotulo: 'Setor',
      entrada: selecao([{ valor: '', rotulo: 'Escolha o setor' }, ...setores.map((s) => ({ valor: s.id, rotulo: s.nome }))], linha?.setorId ?? setorId),
    }),
    nome: campo({
      rotulo: 'Nome',
      ajuda: 'Como o número é conhecido, por exemplo Recebimento ou Depósito.',
      entrada: entradaTexto({ value: atual?.nome ?? '', maxlength: LIMITE_DO_NOME_DO_RAMAL, 'data-foco': true }),
    }),
    loja: campo({ rotulo: 'Loja', entrada: selecao([{ valor: '', rotulo: 'Escolha a loja' }, ...LOJAS], atual?.loja ?? '') }),
    ...camposDosNumeros(atual ?? {}),
  }
  const caixaDeErro = el('div')
  const salvar = botao({ texto: linha ? 'Salvar' : 'Cadastrar', icone: 'check', variante: 'principal', tipo: 'submit' })
  const formulario = el(
    'form',
    { class: 'formulario', novalidate: true },
    el('div', { class: 'formulario__linha' }, campos.setorId.no, campos.loja.no),
    campos.nome.no,
    el('div', { class: 'formulario__linha' }, campos.ramal.no, campos.telefoneFixo.no),
    el('p', { class: 'campo__ajuda' }, `Para números que são do setor e não de uma pessoa. ${AJUDA}`),
    caixaDeErro,
    el('div', { class: 'janela-modal__acoes' }, botao({ texto: 'Cancelar', aoClicar: () => janela.fechar() }), salvar),
  )
  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    caixaDeErro.replaceChildren()
    const valores = valoresDe(campos)
    const setor = dados().setores.find((s) => s.id === valores.setorId)
    const { erros, dados: novos, valido } = validarRamalDoSetor(valores, { ramais: setor?.ramais ?? [], idAtual: linha?.id })
    if (!mostrarErros(campos, erros) || !valido) return
    await comOcupado(salvar, async () => {
      try {
        await salvarRamalDoSetor({ setorId: setor.id, setorAntigoId: linha?.setorId ?? null, ramal: { id: linha?.id ?? null, ...novos } })
        avisar(linha ? 'Alterações salvas.' : `Ramal ${novos.nome} cadastrado em ${setor.nome}.`)
        janela.fechar()
      } catch (e) {
        caixaDeErro.replaceChildren(aviso(mensagemDeErro(e), { erro: true }))
      }
    })
  })
  janela.corpo.append(formulario)
  janela.focar()
}

// Com confirmação e "Desfazer". linha: um colaborador ou um ramal de setor (de ramaisDosSetores). No colaborador, só os
// campos do ramal mudam.
export async function tirarRamal(linha) {
  const doSetor = Boolean(linha.setorId)
  const ok = await confirmar({
    titulo: 'Tirar ramal',
    texto: doSetor
      ? `O ramal ${linha.nome} (${linha.setor}) sai da lista.`
      : `O ramal e o telefone fixo de ${linha.nome} saem do cadastro. O resto continua igual.`,
    botaoSim: 'Tirar ramal',
    perigo: true,
  })
  if (!ok) return
  const numeros = { ramal: linha.ramal ?? '', telefoneFixo: linha.telefoneFixo ?? '' }
  try {
    if (doSetor) await tirarRamalDoSetor(linha.setorId, linha.id)
    else await tirarRamalDoColaborador(linha.id)
  } catch (e) {
    avisar(mensagemDeErro(e), { erro: true })
    return
  }
  avisar(doSetor ? `O ramal ${linha.nome} saiu da lista.` : `${linha.nome} ficou sem ramal.`, {
    acao: {
      texto: 'Desfazer',
      aoClicar: async () => {
        try {
          if (doSetor) await salvarRamalDoSetor({ setorId: linha.setorId, ramal: { id: linha.id, nome: linha.nome, loja: linha.loja, ...numeros } })
          else await salvarRamalDoColaborador(linha.id, numeros)
          avisar('O ramal voltou.')
        } catch (e) {
          avisar(mensagemDeErro(e), { erro: true })
        }
      },
    },
  })
}
