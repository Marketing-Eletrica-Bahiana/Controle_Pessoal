import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CABECALHO_DAS_EMPRESAS, CABECALHO_DAS_PROPOSTAS, CABECALHO_DOS_ORCAMENTOS, analisar, anosDosOrcamentos, contratadoPorAno, contratadoPorCategoria,
  contratadoPorMes, empresasConhecidas, filtrarOrcamentos, linhasDasEmpresas, linhasDasPropostas, linhasDosOrcamentos, propostasComAlteracao,
  propostasSem, resumoDosOrcamentos, resumoPorEmpresa, validarOrcamento, validarProposta,
} from '../js/lib/orcamentos.js'

const p = (id, empresa, valor, extra = {}) => ({ id, empresa, valor, ...extra })
const camisas = {
  id: 'o1', nome: 'Camisas', categoria: 'Uniformes', data: '2026-03-10', observacao: '150 unidades', escolhida: 'b',
  propostas: [p('a', 'Malharia Cara', 200000), p('b', 'Gráfica Exemplo', 120000, { prazo: '10 dias' }), p('c', 'Estampa Boa', 100000)],
}
const brindes = { id: 'o2', nome: 'Brindes do CAE', categoria: 'Brindes', data: '2026-03-25', escolhida: 'a', propostas: [p('a', 'grafica exemplo', 50000)] }
const buffet = { id: 'o3', nome: 'Buffet', categoria: 'Buffet e alimentação', data: '2027-01-05', escolhida: '', propostas: [p('a', 'Buffet A', 30000), p('b', 'Buffet B', 30000)] }
const vazio = { id: 'o4', nome: 'Aguardando', categoria: 'Outro', data: '2026-05-01', escolhida: '', propostas: [] }
const todos = [camisas, brindes, buffet, vazio]

describe('orçamentos', () => {
  it('valida o orçamento', () => {
    const ok = validarOrcamento({ nome: '  Camisas  do dia ', categoria: 'Uniformes', data: '10/03/2026', observacao: ' 150 \n un ' }, { anoAtual: 2026 })
    assert.equal(ok.valido, true)
    assert.deepEqual(ok.dados, { nome: 'Camisas do dia', categoria: 'Uniformes', data: '2026-03-10', observacao: '150 \n un' })
    assert.deepEqual(Object.keys(validarOrcamento({ nome: '', categoria: 'Nada', data: '31/02/2026' }, { anoAtual: 2026 }).erros).sort(), ['categoria', 'data', 'nome'])
    assert.ok(validarOrcamento({ nome: 'A', categoria: 'Outro', data: '10/03/2206' }, { anoAtual: 2026 }).erros.data)
  })

  it('valida a proposta', () => {
    const ok = validarProposta({ empresa: ' Gráfica  Exemplo ', valor: 'R$ 1.200,00', prazo: ' 10 dias ', pagamento: '', observacao: '' })
    assert.deepEqual(ok.dados, { empresa: 'Gráfica Exemplo', valor: 120000, prazo: '10 dias', pagamento: '', observacao: '' })
    assert.equal(ok.valido, true)
    assert.deepEqual(Object.keys(validarProposta({ empresa: '', valor: '1,500' }).erros), ['empresa', 'valor'])
    assert.ok(validarProposta({ empresa: 'A', valor: '0' }).erros.valor)
  })

  it('inclui, troca e tira propostas', () => {
    assert.deepEqual(propostasComAlteracao(undefined, p('x', 'A', 1)).map((x) => x.id), ['x'])
    assert.equal(propostasComAlteracao(camisas.propostas, p('b', 'Nova', 1))[1].empresa, 'Nova')
    assert.deepEqual(propostasSem(camisas.propostas, 'b').map((x) => x.id), ['a', 'c'])
  })

  it('compara as propostas: mais barata, diferença, escolhida e economia', () => {
    const a = analisar(camisas)
    assert.deepEqual(a.propostas.map((x) => [x.id, x.acima, x.acimaPorCento, x.maisBarata, x.escolhida]), [['c', 0, 0, true, false], ['b', 20000, 20, false, true], ['a', 100000, 100, false, false]])
    assert.deepEqual([a.maisBarata.empresa, a.maisCara.empresa, a.diferenca, a.diferencaPorCento, a.escolhida.id, a.economia], ['Estampa Boa', 'Malharia Cara', 100000, 100, 'b', 80000])
    // Uma proposta só: não há com o que comparar.
    const so = analisar(brindes)
    assert.deepEqual([so.comparado, so.diferenca, so.economia, so.propostas[0].maisBarata], [false, 0, null, false])
    // Empate: as duas são a mais barata; sem escolha não há economia.
    const empate = analisar(buffet)
    assert.deepEqual(empate.propostas.map((x) => x.maisBarata), [true, true])
    assert.equal(empate.economia, null)
    assert.deepEqual([analisar(vazio).maisBarata, analisar({}).propostas.length], [null, 0])
    // Escolhida que não existe mais conta como em aberto.
    assert.equal(analisar({ ...camisas, escolhida: 'sumiu' }).escolhida, null)
  })

  it('filtra por busca, ano, categoria e situação, os mais novos primeiro', () => {
    const ids = (f) => filtrarOrcamentos(todos, f).map((o) => o.id)
    assert.deepEqual(ids(), ['o3', 'o4', 'o2', 'o1'])
    assert.deepEqual(ids({ busca: 'GRAFICA' }), ['o2', 'o1'])
    assert.deepEqual(ids({ ano: '2027' }), ['o3'])
    assert.deepEqual(ids({ categoria: 'Brindes' }), ['o2'])
    assert.deepEqual(ids({ situacao: 'decidido' }), ['o2', 'o1'])
    assert.deepEqual(ids({ situacao: 'aberto' }), ['o3', 'o4'])
    assert.deepEqual(anosDosOrcamentos(todos, 2028), [2028, 2027, 2026])
  })

  it('soma o BI por período, categoria, mês e ano', () => {
    assert.deepEqual(resumoDosOrcamentos(todos), { orcamentos: 4, propostas: 6, decididos: 2, contratado: 170000, economia: 80000, acimaDaMaisBarata: 20000 })
    assert.deepEqual(resumoDosOrcamentos([]), { orcamentos: 0, propostas: 0, decididos: 0, contratado: 0, economia: 0, acimaDaMaisBarata: 0 })
    assert.deepEqual(contratadoPorCategoria(todos), [{ categoria: 'Uniformes', valor: 120000 }, { categoria: 'Brindes', valor: 50000 }])
    assert.equal(contratadoPorMes(todos, 2026)[2], 170000)
    assert.equal(contratadoPorMes(todos, 2027).reduce((s, v) => s + v, 0), 0)
    assert.deepEqual(contratadoPorAno([...todos, { ...brindes, data: '2025-02-02' }]), [{ ano: 2025, valor: 50000 }, { ano: 2026, valor: 170000 }])
  })

  it('junta a mesma empresa escrita de jeitos diferentes', () => {
    const [grafica, ...outras] = resumoPorEmpresa(todos)
    assert.deepEqual(grafica, { id: 'grafica exemplo', empresa: 'Gráfica Exemplo', propostas: 2, comparadas: 1, maisBarata: 0, escolhida: 2, contratado: 170000, mediaAcima: 20 })
    assert.equal(outras.length, 4)
    assert.equal(resumoPorEmpresa([brindes])[0].mediaAcima, null)
    assert.deepEqual(empresasConhecidas([camisas, brindes], [{ nome: 'Marca A' }, { nome: 'Estampa Boa' }]), ['Estampa Boa', 'Gráfica Exemplo', 'Malharia Cara', 'Marca A'])
  })

  it('monta as planilhas com os valores em reais', () => {
    const [linha] = linhasDosOrcamentos([camisas])
    assert.deepEqual(linha, ['Camisas', 'Uniformes', '10/03/2026', 3, 1000, 'Estampa Boa', 2000, 1000, 100, 'Gráfica Exemplo', 1200, 800, '150 unidades'])
    assert.equal(linha.length, CABECALHO_DOS_ORCAMENTOS.length)
    assert.deepEqual(linhasDosOrcamentos([vazio])[0], ['Aguardando', 'Outro', '01/05/2026', 0, '', '', '', '', '', '', '', '', ''])
    const propostas = linhasDasPropostas(todos)
    assert.equal(propostas.length, 6)
    assert.deepEqual(propostas[1], ['Camisas', '10/03/2026', 'Gráfica Exemplo', 1200, 200, 20, '10 dias', '', 'Sim', ''])
    assert.equal(propostas[0].length, CABECALHO_DAS_PROPOSTAS.length)
    assert.deepEqual(linhasDasEmpresas(resumoPorEmpresa([brindes])), [['grafica exemplo', 1, 0, 1, 500, '']])
    assert.equal(CABECALHO_DAS_EMPRESAS.length, 6)
  })
})
