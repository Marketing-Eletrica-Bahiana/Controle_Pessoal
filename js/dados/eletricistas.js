// Gravação de eletricistas/{id}: nome, whatsapp (só números com DDD), cpf, cadastradoNoCae, vendedorId, vendedorNome,
// dataCadastro, ativo. A autorização LGPD saiu em 16/12/2026 (a pedido): consentimentoLgpd e dataConsentimento não são
// mais gravados; cadastros antigos guardam o que tinham.
import { operacoesDaImportacao } from '../lib/eletricistas.js'
import { agora, atualizar, definir, gravarLote, novoId } from './banco.js'

// Admin e organizador cadastram. Devolve o ID na hora e a promessa do envio: no treinamento,
// com internet fraca, o cadastro fica no aparelho e sobe quando a conexão voltar.
export function cadastrarEletricista(dados) {
  const id = novoId('eletricistas')
  const enviado = definir(`eletricistas/${id}`, {
    ...dados,
    dataCadastro: agora(),
    ativo: true,
  })
  return { id, enviado }
}

// Só admin edita.
export const editarEletricista = (id, dados) => atualizar(`eletricistas/${id}`, dados)

export const definirAtivoEletricista = (id, ativo) => atualizar(`eletricistas/${id}`, { ativo })

export function importarEletricistas(previa, { atualizarExistentes }, aoAvancar) {
  return gravarLote(operacoesDaImportacao(previa, { atualizarExistentes, novoId, agora }), aoAvancar)
}
