// Bloco "Padronizar nomes" da tela de Usuários (só admin): confere quantos nomes gravados estão fora do padrão
// "Ubirajara Martins Costa" e corrige todos de uma vez. Regras em js/lib/padronizarNomes.js.
import { gravarNomesPadronizados, lerNomesParaPadronizar } from '../dados/padronizarNomes.js'
import { mensagemDeErro } from '../lib/erros.js'
import { mudancasDeNomes } from '../lib/padronizarNomes.js'
import { formatarNumero, plural } from '../lib/texto.js'
import { aviso, bloco, botao, comOcupado, confirmar } from '../ui/componentes.js'
import { el, icone, trocar } from '../ui/dom.js'

const PARTES = [
  ['colaboradores', 'colaborador', 'colaboradores'],
  ['eletricistas', 'eletricista', 'eletricistas'],
  ['outrasPessoas', 'em Outras pessoas', 'em Outras pessoas'],
  ['pessoasDasMarcas', 'pessoa das marcas', 'pessoas das marcas'],
]

export function blocoDePadronizarNomes() {
  const resultado = el('div', { class: 'formulario' })
  const conferir = botao({ texto: 'Conferir nomes', icone: 'search', aoClicar: () => comOcupado(conferir, verificar) })

  async function verificar() {
    try {
      const mudancas = mudancasDeNomes(await lerNomesParaPadronizar())
      mostrar(mudancas)
    } catch (e) {
      trocar(resultado, aviso(mensagemDeErro(e), { erro: true }))
    }
  }

  function mostrar(mudancas) {
    const { operacoes, conta, exemplos, pessoas, naListas } = mudancas
    if (!operacoes.length) return trocar(resultado, aviso('Todos os nomes já estão no padrão.', { icone: 'circle-check' }))
    const partes = PARTES.filter(([chave]) => conta[chave]).map(([chave, um, varios]) => plural(conta[chave], um, varios))
    const padronizar = botao({
      texto: `Padronizar ${plural(pessoas + naListas, 'nome', 'nomes')}`,
      icone: 'check',
      variante: 'principal',
      aoClicar: async () => {
        const ok = await confirmar({
          titulo: 'Padronizar nomes',
          texto: `${plural(pessoas + naListas, 'nome muda', 'nomes mudam')} para o padrão "Ubirajara Martins Costa". Só muda o jeito de escrever (maiúsculas e minúsculas); letras e acentos ficam como estão.`,
          botaoSim: 'Padronizar',
        })
        if (!ok) return
        const progresso = el('p', { class: 'carregando-bloco', role: 'status' }, icone('loader-circle', 'girando'), 'Gravando...')
        trocar(resultado, progresso)
        try {
          await gravarNomesPadronizados(operacoes, (feitos, de) => trocar(progresso, icone('loader-circle', 'girando'), `Gravando ${formatarNumero(feitos)} de ${formatarNumero(de)}...`))
          trocar(resultado, aviso(`Pronto: ${plural(pessoas + naListas, 'nome padronizado', 'nomes padronizados')}.`, { icone: 'circle-check' }))
        } catch (e) {
          trocar(resultado, aviso(mensagemDeErro(e), { erro: true }))
        }
      },
    })
    trocar(
      resultado,
      aviso(
        `${plural(pessoas + naListas, 'nome está fora', 'nomes estão fora')} do padrão: ${[...partes, naListas && plural(naListas, 'nas listas', 'nas listas')].filter(Boolean).join(', ')}.`,
        { icone: 'triangle-alert' },
      ),
      el('ul', { class: 'lista-simples' }, exemplos.map(([antes, depois]) => el('li', {}, `${antes} → `, el('strong', {}, depois)))),
      el('div', { class: 'acoes acoes--esquerda' }, padronizar),
    )
  }

  return bloco(
    {
      titulo: 'Padronizar nomes',
      icone: 'list-checks',
      descricao: 'Deixa os nomes já gravados no padrão "Ubirajara Martins Costa" (cadastros, pessoas das marcas e nomes nas listas). Os nomes novos já entram assim.',
    },
    el('div', { class: 'acoes acoes--esquerda' }, conferir),
    resultado,
  )
}
