// Tirar uma pessoa da lista (pedido de 10/12/2026: "caso eu insira a pessoa sem querer, preciso excluir ela dessa lista
// sem prejuízos"). Usado em Convocados e no Check-in (janela aberta pelo nome). Só a administração: as regras do
// Firestore só deixam o admin apagar presenças. Apaga só a presença desta lista e o aviso oferece "Desfazer".
import { devolverPresenca, removerPresenca } from '../../dados/listas.js'
import { mensagemDeErro } from '../../lib/erros.js'
import { textoDeTirarDaLista } from '../../lib/listas.js'
import { avisar, avisarErro, confirmar } from '../../ui/componentes.js'

// ctx: { lista() }. p: a presença como está agora (com id).
export async function tirarDaLista(ctx, p) {
  const ok = await confirmar({ titulo: 'Tirar da lista', texto: textoDeTirarDaLista(p), botaoSim: 'Tirar da lista', perigo: true })
  if (!ok) return
  const listaId = ctx.lista().id
  try {
    await removerPresenca(listaId, p.id)
  } catch (e) {
    return avisarErro(mensagemDeErro(e))
  }
  avisar(`${p.nome} saiu da lista.`, {
    acao: {
      texto: 'Desfazer',
      aoClicar: () =>
        devolverPresenca(listaId, p)
          .then(() => avisar(`${p.nome} voltou para a lista.`))
          .catch((e) => avisarErro(mensagemDeErro(e))),
    },
  })
}
