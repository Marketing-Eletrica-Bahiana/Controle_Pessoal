// Gravação dos ramais (tabela e fichas de Colaboradores). Colaborador: campos `ramal` e `telefoneFixo` no próprio cadastro. Setor: lista
// `ramais` ([{ id, nome, loja, ramal, telefoneFixo }]) no documento do setor. As regras de `colaboradores` e `setores`
// (admin grava) já cobrem os dois, sem mudança no firestore.rules.
import { erroDoApp } from '../lib/erros.js'
import { novoIdDeRamal, ramaisComAlteracao, ramaisSem } from '../lib/ramais.js'
import { agora, atualizar, transacao } from './banco.js'

export const salvarRamalDoColaborador = (id, { ramal, telefoneFixo }) =>
  atualizar(`colaboradores/${id}`, { ramal, telefoneFixo, atualizadoEm: agora() })

export const tirarRamalDoColaborador = (id) => salvarRamalDoColaborador(id, { ramal: '', telefoneFixo: '' })

// Ramal novo (sem id) ou editado. Trocar o setor leva o ramal do setor antigo para o novo. Em transação: duas pessoas
// mexendo no mesmo setor não apagam o que a outra fez.
export function salvarRamalDoSetor({ setorId, setorAntigoId = null, ramal: { id = null, ...dados } }) {
  const ramal = { id: id ?? novoIdDeRamal(), ...dados }
  return transacao(async ({ ler, atualizar: mudar }) => {
    const setor = await ler(`setores/${setorId}`)
    if (!setor) throw erroDoApp('Esse setor não existe mais.')
    const antigo = setorAntigoId && setorAntigoId !== setorId ? await ler(`setores/${setorAntigoId}`) : null
    mudar(`setores/${setorId}`, { ramais: ramaisComAlteracao(setor.ramais ?? [], ramal) })
    if (antigo) mudar(`setores/${setorAntigoId}`, { ramais: ramaisSem(antigo.ramais ?? [], ramal.id) })
    return ramal
  })
}

export function tirarRamalDoSetor(setorId, ramalId) {
  return transacao(async ({ ler, atualizar: mudar }) => {
    const setor = await ler(`setores/${setorId}`)
    if (!setor) throw erroDoApp('Esse setor não existe mais.')
    mudar(`setores/${setorId}`, { ramais: ramaisSem(setor.ramais ?? [], ramalId) })
  })
}
