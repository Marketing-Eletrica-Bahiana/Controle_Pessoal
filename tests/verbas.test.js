import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  LIMITE_DE_TODOS, LIMITE_POR_ARQUIVO, TAMANHO_DA_PARTE, arquivosDe, formatarTamanho, idDaParte, juntarPartes, problemaDoArquivo,
  separarEmPartes, tipoDoArquivo, totalGuardado,
} from '../js/lib/arquivos.js'
import { pode } from '../js/lib/papeis.js'
import {
  CABECALHO_DO_EXTRATO, CABECALHO_DO_RESUMO, anosDeVerbas, extrato, formatarReais, formatarValor, lancamentosDoAno, lerValor, linhasDoExtrato,
  linhasDoResumo, resumoPorMarca, totaisDeVerbas, validarLancamento,
} from '../js/lib/verbas.js'

// O Intl separa "R$" do número com um espaço que não quebra.
const reais = (centavos) => formatarReais(centavos).replace(/\s/g, ' ')
const verba = (id, valor, data, resto = {}) => ({ id, tipo: 'verba', valor, data, descricao: `Verba ${id}`, fornecedorId: 'f1', ...resto })
const gasto = (id, valor, data, resto = {}) => ({ ...verba(id, valor, data, resto), tipo: 'gasto', descricao: `Gasto ${id}`, ...resto })

describe('valores em reais', () => {
  it('lê o que a pessoa digita e guarda em centavos', () => {
    const casos = { 1500: 150000, '1.500': 150000, '1.500,00': 150000, '1500,5': 150050, '1500.50': 150050, 'R$ 1.500,00': 150000, '0,99': 99, '1.234.567,89': 123456789, ' 20 ': 2000 }
    for (const [texto, centavos] of Object.entries(casos)) assert.equal(lerValor(texto), centavos, texto)
  })

  it('na dúvida não adivinha', () => {
    for (const texto of ['', 'abc', '1,500', '-10', '1.50.0', '12,345', '1.500,', null]) assert.equal(lerValor(texto), null, String(texto))
  })

  it('mostra em reais, com o negativo na frente', () => {
    assert.equal(reais(150000), 'R$ 1.500,00')
    assert.equal(reais(-20000), '-R$ 200,00')
    assert.equal(reais(0), 'R$ 0,00')
    assert.equal(formatarValor(123456), '1.234,56')
  })
})

describe('validarLancamento', () => {
  const certo = { tipo: 'verba', valor: '1.500,00', data: '15/01/2027', descricao: '  Verba do   1º semestre ' }
  const validar = (mudanca) => validarLancamento({ ...certo, ...mudanca }, { anoAtual: 2026 })

  it('aceita o lançamento certo', () => {
    const { valido, dados } = validar({})
    assert.ok(valido)
    assert.deepEqual(dados, { tipo: 'verba', valor: 150000, data: '2027-01-15', descricao: 'Verba do 1º semestre' })
  })

  it('explica o que está errado', () => {
    assert.match(validar({ tipo: 'outro' }).erros.tipo, /Verba ou Gasto/)
    assert.match(validar({ valor: '' }).erros.valor, /Informe/)
    assert.match(validar({ valor: '1,500' }).erros.valor, /1\.500,00/)
    assert.match(validar({ valor: '0' }).erros.valor, /maior que zero/)
    assert.match(validar({ valor: '999999999999' }).erros.valor, /alto demais/)
    assert.match(validar({ data: '' }).erros.data, /Informe/)
    assert.match(validar({ data: '31/02/2027' }).erros.data, /DD\/MM\/AAAA/)
    assert.match(validar({ data: '15/01/2072' }).erros.data, /ano/)
    assert.match(validar({ descricao: ' ' }).erros.descricao, /do que se trata/)
  })
})

describe('saldo das verbas', () => {
  const lancamentos = [
    verba('v1', 500000, '2027-01-10'),
    gasto('g1', 120050, '2027-02-05'),
    gasto('g2', 30, '2027-02-20'),
    verba('v2', 100000, '2027-07-01'),
    verba('v0', 700000, '2026-12-01'),
    verba('x1', 200000, '2027-03-01', { fornecedorId: 'f2' }),
    gasto('x2', 250000, '2027-03-02', { fornecedorId: 'f2' }),
  ]
  const daMarca = (id) => lancamentos.filter((l) => l.fornecedorId === id)

  it('soma as verbas e subtrai os gastos, só do ano pedido', () => {
    assert.deepEqual(totaisDeVerbas(lancamentosDoAno(daMarca('f1'), 2027)), { verbas: 600000, gastos: 120080, saldo: 479920 })
    assert.deepEqual(totaisDeVerbas(lancamentosDoAno(daMarca('f1'), 2026)), { verbas: 700000, gastos: 0, saldo: 700000 })
    assert.deepEqual(totaisDeVerbas([]), { verbas: 0, gastos: 0, saldo: 0 })
  })

  it('não erra nos centavos', () => {
    const dez = Array.from({ length: 10 }, (_, i) => gasto(`c${i}`, lerValor('0,10'), '2027-01-02'))
    assert.equal(totaisDeVerbas([verba('v', 100, '2027-01-01'), ...dez]).saldo, 0)
  })

  it('o extrato traz o saldo depois de cada lançamento, do mais novo para o mais antigo', () => {
    const linhas = extrato(lancamentosDoAno(daMarca('f1'), 2027))
    assert.deepEqual(linhas.map((l) => [l.id, l.saldo]), [['v2', 479920], ['g2', 379920], ['g1', 379950], ['v1', 500000]])
  })

  it('no mesmo dia a verba entra antes do gasto', () => {
    const linhas = extrato([gasto('g', 1000, '2027-01-01'), verba('v', 5000, '2027-01-01')])
    assert.deepEqual(linhas.map((l) => [l.id, l.saldo]), [['g', 4000], ['v', 5000]])
  })

  it('resume por marca: ativas sempre, desativadas só com lançamento', () => {
    const fornecedores = [
      { id: 'f2', nome: 'Beta', ativo: false },
      { id: 'f1', nome: 'Alfa', ativo: true },
      { id: 'f3', nome: 'Gama' },
      { id: 'f4', nome: 'Delta', ativo: false },
    ]
    const resumo = resumoPorMarca(fornecedores, lancamentos, 2027)
    assert.deepEqual(resumo.map((r) => [r.nome, r.verbas, r.gastos, r.saldo, r.usado, r.lancamentos]), [
      ['Alfa', 600000, 120080, 479920, 20, 4],
      ['Beta', 200000, 250000, -50000, 125, 2],
      ['Gama', 0, 0, 0, null, 0],
    ])
    const linhas = linhasDoResumo(resumo)
    assert.ok(linhas.every((l) => l.length === CABECALHO_DO_RESUMO.length))
    assert.deepEqual(linhas.at(-1), ['Total', 8000, 3700.8, 4299.2, ''])
  })

  it('a planilha do extrato vai do mais antigo para o mais novo, com números', () => {
    const linhas = linhasDoExtrato('Alfa', lancamentosDoAno(daMarca('f1'), 2027))
    assert.ok(linhas.every((l) => l.length === CABECALHO_DO_EXTRATO.length))
    assert.deepEqual(linhas[0], ['Alfa', '10/01/2027', 'Verba', 'Verba v1', 5000, '', 5000, ''])
    assert.deepEqual(linhas[1], ['Alfa', '05/02/2027', 'Gasto', 'Gasto g1', '', 1200.5, 3799.5, ''])
  })

  it('oferece o ano atual, o próximo e os que têm lançamento', () => {
    assert.deepEqual(anosDeVerbas([verba('a', 1, '2025-01-01')], 2026), [2027, 2026, 2025])
    assert.deepEqual(anosDeVerbas([], 2027), [2028, 2027])
  })

  it('só a administração vê verbas e arquivos', () => {
    assert.ok(pode({ papel: 'admin' }, 'verVerbas'))
    assert.ok(!pode({ papel: 'organizador' }, 'verVerbas'))
  })
})

describe('arquivos dos fornecedores', () => {
  it('separa em partes que cabem no banco e junta igual ao original', () => {
    const original = Uint8Array.from({ length: TAMANHO_DA_PARTE * 2 + 10 }, (_, i) => i % 251)
    const partes = separarEmPartes(original)
    assert.deepEqual(partes.map((p) => p.length), [TAMANHO_DA_PARTE, TAMANHO_DA_PARTE, 10])
    assert.ok(TAMANHO_DA_PARTE < 1024 * 1024)
    assert.deepEqual(juntarPartes(partes, original.length), original)
    assert.equal(juntarPartes(partes.slice(0, 2), original.length), null)
    assert.equal(idDaParte(11), '0011')
  })

  it('recusa o que não serve e diz por quê', () => {
    const arquivo = (name, size = 1000) => ({ name, size })
    assert.equal(problemaDoArquivo(arquivo('Proposta.PDF')), '')
    assert.equal(problemaDoArquivo(arquivo('nota.xml', LIMITE_POR_ARQUIVO)), '')
    assert.match(problemaDoArquivo(arquivo('pagina.html')), /não é aceito/)
    assert.match(problemaDoArquivo(arquivo('semextensao')), /não é aceito/)
    assert.match(problemaDoArquivo(arquivo('vazio.pdf', 0)), /vazio/)
    assert.match(problemaDoArquivo(arquivo('grande.pdf', LIMITE_POR_ARQUIVO + 1)), /limite é 10 MB/)
    assert.match(problemaDoArquivo(arquivo('a.pdf'), { guardado: LIMITE_DE_TODOS }), /Não cabe mais/)
  })

  it('tamanho, tipo e ordem', () => {
    assert.equal(formatarTamanho(0), '0 KB')
    assert.equal(formatarTamanho(200), '1 KB')
    assert.equal(formatarTamanho(2.5 * 1024 * 1024), '2,5 MB')
    assert.equal(tipoDoArquivo('Foto.JPG'), 'image/jpeg')
    const arquivos = [
      { id: 'a', fornecedorId: 'f1', nome: 'a', tamanho: 10, criadoEm: new Date('2027-01-01') },
      { id: 'b', fornecedorId: 'f1', nome: 'b', tamanho: 5, criadoEm: new Date('2027-02-01') },
      { id: 'c', fornecedorId: 'f2', nome: 'c', tamanho: 1, criadoEm: new Date('2027-03-01') },
    ]
    assert.deepEqual(arquivosDe(arquivos, { fornecedorId: 'f1' }).map((a) => a.id), ['b', 'a'])
    assert.equal(totalGuardado(arquivos), 16)
    const doOrcamento = [{ id: 'd', orcamentoId: 'o1', propostaId: 'p1' }, { id: 'e', orcamentoId: 'o1', propostaId: '' }, { id: 'f', orcamentoId: 'o2', propostaId: 'p1' }]
    assert.deepEqual(arquivosDe([...arquivos, ...doOrcamento], { orcamentoId: 'o1' }).map((a) => a.id).sort(), ['d', 'e'])
    assert.deepEqual(arquivosDe(doOrcamento, { orcamentoId: 'o1', propostaId: 'p1' }).map((a) => a.id), ['d'])
  })
})
