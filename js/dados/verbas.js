// Gravação de verbas/{id}: fornecedorId, tipo ("verba" ou "gasto"), valor (centavos, sempre positivo), data
// ("AAAA-MM-DD"), descricao, criadoPor, criadoEm, atualizadoEm. O saldo não é guardado: sai de js/lib/verbas.js.
// Só o admin lê e grava (firestore.rules).
import { agora, apagar, atualizar, definir, novoId } from './banco.js'

export async function salvarLancamento({ id = null, fornecedorId, dados, quem }) {
  if (id) {
    await atualizar(`verbas/${id}`, { ...dados, atualizadoEm: agora() })
    return id
  }
  const novo = novoId('verbas')
  await definir(`verbas/${novo}`, { ...dados, fornecedorId, criadoPor: quem, criadoEm: agora(), atualizadoEm: agora() })
  return novo
}

export const apagarLancamento = (id) => apagar(`verbas/${id}`)
