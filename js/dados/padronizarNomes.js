// Leitura e gravação do "Padronizar nomes" (só admin, na tela de Usuários). Lê tudo de uma vez, inclusive as presenças
// de todas as listas (leitura em grupo), e grava em lote.
import { gravarLote, lerColecao, lerGrupo } from './banco.js'

export async function lerNomesParaPadronizar() {
  const [colaboradores, eletricistas, outrasPessoas, fornecedores, presencas] = await Promise.all([
    lerColecao('colaboradores'),
    lerColecao('eletricistas'),
    lerColecao('outrasPessoas'),
    lerColecao('fornecedores'),
    lerGrupo('presencas'),
  ])
  return { colaboradores, eletricistas, outrasPessoas, fornecedores, presencas }
}

export const gravarNomesPadronizados = (operacoes, aoAvancar) => gravarLote(operacoes, aoAvancar)
