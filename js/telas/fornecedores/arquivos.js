// Bloco "Arquivos" da ficha da marca: enviar, baixar e excluir. O arquivo sempre é baixado, nunca aberto dentro do site.
// Só o admin chega aqui (permissão verVerbas).
import { apagarArquivo, enviarArquivo, lerArquivo } from '../../dados/arquivosFornecedores.js'
import { ACEITOS, LIMITE_POR_ARQUIVO, arquivosDaMarca, formatarTamanho, problemaDoArquivo, totalGuardado } from '../../lib/arquivos.js'
import { formatarDataHora } from '../../lib/datas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { plural } from '../../lib/texto.js'
import { avisar, avisarErro, aviso, bloco, botaoIcone, carregando, comOcupado, confirmar, etiqueta, tabela } from '../../ui/componentes.js'
import { el, icone, trocar } from '../../ui/dom.js'

// Envios que ainda não terminaram neste aparelho: avisa antes de fechar a página.
let enviando = 0
const segurarPagina = (evento) => evento.preventDefault()
const VINTE_MINUTOS = 20 * 60 * 1000

// dados(): { arquivosFornecedores } na versão mais nova. envio: caixa que a ficha guarda entre um desenho e outro, com o
// andamento do envio e os problemas.
export function blocoDeArquivos(f, { dados, quem, envio }) {
  const arquivos = arquivosDaMarca(dados().arquivosFornecedores, f.id)
  const entrada = el('input', { type: 'file', multiple: true, accept: ACEITOS, 'aria-label': 'Escolher arquivos' })
  entrada.addEventListener('change', () => {
    const escolhidos = [...(entrada.files ?? [])]
    entrada.value = ''
    if (escolhidos.length) enviar(f, escolhidos, { dados, quem, envio })
  })
  return bloco(
    {
      titulo: 'Arquivos',
      icone: 'paperclip',
      descricao: `Propostas, notas, contratos e materiais da marca. PDF, imagem, Word, Excel, PowerPoint, XML ou ZIP, até ${formatarTamanho(LIMITE_POR_ARQUIVO)} cada.`,
      acoes: [el('label', { class: 'botao botao--principal botao-arquivo' }, icone('upload'), 'Enviar arquivos', entrada)],
    },
    envio,
    arquivos.length
      ? [
          tabela({
            itens: arquivos,
            limite: 50,
            colunas: [
              { rotulo: 'Arquivo', principal: true, celula: (a) => [el('span', { class: 'tabela__nome nome-do-arquivo' }, a.nome), !a.pronto && etiqueta(situacaoDoEnvio(a), 'alerta')] },
              { rotulo: 'Tamanho', classe: 'numero', ordem: (a) => a.tamanho, celula: (a) => formatarTamanho(a.tamanho) },
              { rotulo: 'Enviado em', classe: 'numero', ordem: (a) => a.criadoEm?.getTime?.() ?? 0, celula: (a) => formatarDataHora(a.criadoEm) },
              { rotulo: 'Enviado por', celula: (a) => a.enviadoPor ?? '' },
              { rotulo: 'Ações', classe: 'tabela__acoes', celula: acoes },
            ],
          }),
          el('p', { class: 'texto-suave texto-pequeno' }, `${plural(arquivos.length, 'arquivo', 'arquivos')} (${formatarTamanho(totalGuardado(arquivos))})`),
        ]
      : el('p', { class: 'texto-suave' }, 'Nenhum arquivo ainda. Use "Enviar arquivos" para guardar os documentos da marca.'),
  )
}

const situacaoDoEnvio = (a) => (Date.now() - (a.criadoEm?.getTime?.() ?? Date.now()) > VINTE_MINUTOS ? 'Envio incompleto' : 'Enviando')

function acoes(a) {
  const baixar = botaoIcone({
    icone: 'download',
    rotulo: `Baixar ${a.nome}`,
    aoClicar: () =>
      comOcupado(baixar, async () => {
        try {
          const endereco = URL.createObjectURL(await lerArquivo(a))
          el('a', { href: endereco, download: a.nome }).click()
          setTimeout(() => URL.revokeObjectURL(endereco), 60_000)
        } catch (e) {
          avisarErro(e)
        }
      }),
  })
  return el('div', { class: 'acoes acoes--juntas' }, a.pronto && baixar, botaoIcone({ icone: 'trash-2', rotulo: `Excluir ${a.nome}`, perigo: true, aoClicar: () => excluir(a) }))
}

async function excluir(a) {
  const ok = await confirmar({ titulo: 'Excluir arquivo', texto: `${a.nome} é apagado do sistema. Não dá para desfazer.`, botaoSim: 'Excluir', perigo: true })
  if (!ok) return
  try {
    await apagarArquivo(a)
    avisar(`${a.nome} foi excluído.`)
  } catch (e) {
    avisarErro(e)
  }
}

// Um arquivo de cada vez. Os que têm problema são pulados e explicados; os outros seguem.
async function enviar(f, escolhidos, { dados, quem, envio }) {
  const problemas = []
  let enviados = 0
  // Soma o que acabou de subir, porque o ouvinte pode demorar um instante para trazer.
  let guardado = totalGuardado(dados().arquivosFornecedores)
  if (!enviando++) window.addEventListener('beforeunload', segurarPagina)
  try {
    for (const [i, arquivo] of escolhidos.entries()) {
      const problema = problemaDoArquivo(arquivo, { guardado })
      if (problema) {
        problemas.push(problema)
        continue
      }
      const andamento = (parte, total) =>
        trocar(envio, carregando(`Enviando ${arquivo.name}${escolhidos.length > 1 ? ` (${i + 1} de ${escolhidos.length})` : ''}: ${Math.round((parte / total) * 100)}%`))
      andamento(0, 1)
      try {
        await enviarArquivo({ fornecedorId: f.id, arquivo, quem }, andamento)
        guardado += arquivo.size
        enviados++
      } catch (e) {
        problemas.push(`${arquivo.name} não foi enviado. ${mensagemDeErro(e)}`)
      }
    }
  } finally {
    if (!--enviando) window.removeEventListener('beforeunload', segurarPagina)
  }
  trocar(envio, problemas.map((p) => aviso(p, { erro: true })))
  if (enviados) avisar(`${plural(enviados, 'arquivo enviado', 'arquivos enviados')} para ${f.nome}.`)
}
