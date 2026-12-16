import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mudancasDeNomes } from '../js/lib/padronizarNomes.js'

describe('padronizar nomes já gravados', () => {
  it('muda só quem está fora do padrão, em cada cadastro e nas listas', () => {
    const r = mudancasDeNomes({
      colaboradores: [{ id: 'c1', nome: 'Ubirajara Martins Costa' }, { id: 'c2', nome: 'PATRICIA MÔNICA HONORATO DE SOUZA' }],
      eletricistas: [{ id: 'e1', nome: 'ELI ELETRICISTA', vendedorNome: 'PATRICIA MÔNICA HONORATO DE SOUZA' }, { id: 'e2', nome: 'Ana Souza', vendedorNome: '' }],
      outrasPessoas: [{ id: 'o1', nome: 'diretor exemplo' }],
      fornecedores: [{ id: 'f1', contatoNome: 'CONTATO DA MARCA', pessoas: [{ id: 'p1', nome: 'PAULA PALESTRANTE', funcao: 'Palestrante' }, { id: 'p2', nome: 'Rui Rep', funcao: 'Representante' }] }],
      presencas: [
        { id: 'colaborador_c2', paiId: 'l1', nome: 'PATRICIA MÔNICA HONORATO DE SOUZA' },
        { id: 'x', paiId: 'l1', nome: 'Ubirajara Martins Costa' },
        { id: 'sem-lista', paiId: null, nome: 'SEM LISTA' },
      ],
    })
    assert.deepEqual(r.conta, { colaboradores: 1, eletricistas: 1, outrasPessoas: 1, pessoasDasMarcas: 2, presencas: 1 })
    assert.equal(r.pessoas, 5)
    assert.equal(r.naListas, 1)
    assert.deepEqual(r.operacoes.map((o) => o.caminho), ['colaboradores/c2', 'eletricistas/e1', 'outrasPessoas/o1', 'fornecedores/f1', 'listas/l1/presencas/colaborador_c2'])
    assert.deepEqual(r.operacoes[1].dados, { nome: 'Eli Eletricista', vendedorNome: 'Patricia Mônica Honorato de Souza' })
    assert.deepEqual(r.operacoes[3].dados.pessoas.map((p) => p.nome), ['Paula Palestrante', 'Rui Rep'])
    assert.equal(r.operacoes[3].dados.contatoNome, 'Contato da Marca')
    assert.deepEqual(r.exemplos[0], ['PATRICIA MÔNICA HONORATO DE SOUZA', 'Patricia Mônica Honorato de Souza'])
    assert.ok(r.exemplos.length <= 5)
  })

  it('nada para mudar quando tudo já está no padrão', () => {
    const r = mudancasDeNomes({ colaboradores: [{ id: 'c1', nome: 'Ubirajara Martins Costa' }] })
    assert.equal(r.operacoes.length, 0)
  })
})
