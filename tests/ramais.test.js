import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CABECALHO_DOS_RAMAIS, filtrarRamais, formatarTelefoneFixo, linhaDoRamal, normalizarRamal, normalizarTelefoneFixo, ramaisComAlteracao,
  ramaisDosSetores, ramaisSem, ramalDoTelefone, temRamal, validarRamalDoColaborador, validarRamalDoSetor,
} from '../js/lib/ramais.js'

const setores = [
  { id: 'logistica', nome: 'Logistica', ramais: [{ id: 'r1', nome: 'Recebimento Salvador', loja: 'Salvador (Matriz)', ramal: '3149', telefoneFixo: '7134963149' }] },
  { id: 'comercial', nome: 'Comercial' },
]
const comMais = [
  { ...setores[0], ramais: [{ id: 'r2', nome: 'Recebimento Lauro', loja: 'Lauro de Freitas', ramal: '9921', telefoneFixo: '' }, ...setores[0].ramais] },
  {
    id: 'financeiro', nome: 'Financeiro',
    ramais: [{ id: 'r1', nome: 'Sem Número', loja: 'Salvador (Matriz)', ramal: '', telefoneFixo: '7134963000' }, { id: 'r3', nome: 'Análise de Crédito', loja: 'Salvador (Matriz)', ramal: '3150' }],
  },
  setores[1],
]

describe('ramais', () => {
  it('lê o ramal e o telefone fixo', () => {
    assert.equal(normalizarRamal(' 3159 '), '3159')
    assert.equal(normalizarRamal(''), '')
    assert.equal(normalizarRamal('1'), null)
    assert.equal(normalizarTelefoneFixo('(71) 3496-3159'), '7134963159')
    assert.equal(normalizarTelefoneFixo('+55 71 3496-3159'), '7134963159')
    assert.equal(normalizarTelefoneFixo('071 3496-3159'), '7134963159')
    assert.equal(normalizarTelefoneFixo(''), '')
    assert.equal(normalizarTelefoneFixo('71 99302-8041'), null, 'celular não é fixo')
    assert.equal(normalizarTelefoneFixo('71 3496-201'), null, 'incompleto')
    assert.equal(ramalDoTelefone('7134963159'), '3159')
    assert.equal(formatarTelefoneFixo('7930268110'), '(79) 3026-8110')
    assert.equal(temRamal({ ramal: '', telefoneFixo: '' }), false)
    assert.equal(temRamal({ telefoneFixo: '7134963159' }), true)
  })

  it('valida o ramal do colaborador e tira o ramal do final do telefone', () => {
    assert.deepEqual(validarRamalDoColaborador({ ramal: '', telefoneFixo: '(71) 3496-3159' }).dados, { ramal: '3159', telefoneFixo: '7134963159' })
    assert.deepEqual(validarRamalDoColaborador({ ramal: '3134', telefoneFixo: '' }).dados, { ramal: '3134', telefoneFixo: '' })
    assert.deepEqual(Object.keys(validarRamalDoColaborador({ ramal: '', telefoneFixo: '' }).erros), ['ramal'])
    assert.deepEqual(Object.keys(validarRamalDoColaborador({ ramal: '1', telefoneFixo: '71 99999-8888' }).erros).sort(), ['ramal', 'telefoneFixo'])
  })

  it('valida o ramal do setor, sem nome repetido na mesma loja', () => {
    const ramais = setores[0].ramais
    const ok = validarRamalDoSetor({ setorId: 'logistica', nome: '  Transporte ', loja: 'Salvador (Matriz)', ramal: '', telefoneFixo: '7134963102' }, { ramais })
    assert.equal(ok.valido, true)
    assert.deepEqual(ok.dados, { nome: 'Transporte', loja: 'Salvador (Matriz)', ramal: '3102', telefoneFixo: '7134963102' })
    const repetido = validarRamalDoSetor({ setorId: 'logistica', nome: 'recebimento salvador', loja: 'Salvador (Matriz)', ramal: '3149' }, { ramais })
    assert.ok(repetido.erros.nome)
    assert.equal(validarRamalDoSetor({ setorId: 'logistica', nome: 'Recebimento Salvador', loja: 'Salvador (Matriz)', ramal: '3149' }, { ramais, idAtual: 'r1' }).valido, true)
    assert.equal(validarRamalDoSetor({ setorId: 'logistica', nome: 'Recebimento Salvador', loja: 'Lauro de Freitas', ramal: '9921' }, { ramais }).valido, true)
    assert.deepEqual(Object.keys(validarRamalDoSetor({ nome: '', loja: 'Outra', ramal: '' }).erros).sort(), ['loja', 'nome', 'ramal', 'setorId'])
  })

  it('inclui, troca e tira ramais do setor', () => {
    const lista = [{ id: 'r1', nome: 'A' }]
    assert.deepEqual(ramaisComAlteracao(lista, { id: 'r2', nome: 'B' }).map((r) => r.id), ['r1', 'r2'])
    assert.equal(ramaisComAlteracao(lista, { id: 'r1', nome: 'C' })[0].nome, 'C')
    assert.deepEqual(ramaisSem(lista, 'r1'), [])
  })

  it('junta os ramais dos setores, por loja e ramal', () => {
    const linhas = ramaisDosSetores(comMais)
    assert.deepEqual(linhas.map((l) => l.nome), ['Recebimento Salvador', 'Análise de Crédito', 'Sem Número', 'Recebimento Lauro'])
    assert.equal(new Set(linhas.map((l) => l.chave)).size, 4)
    assert.deepEqual([linhas[0].setorId, linhas[0].id], ['logistica', 'r1'])
    assert.deepEqual(linhaDoRamal(linhas[0]), ['Salvador (Matriz)', '3149', '(71) 3496-3149', 'Recebimento Salvador', 'Logistica'])
    assert.equal(CABECALHO_DOS_RAMAIS.length, linhaDoRamal(linhas[0]).length)
    assert.deepEqual(ramaisDosSetores([{ id: 'x', nome: 'Sem ramais' }]), [])
  })

  it('filtra por busca (nome, setor, ramal ou telefone), loja e setor', () => {
    const nomes = (f) => filtrarRamais(ramaisDosSetores(comMais), f).map((l) => l.nome)
    assert.deepEqual(nomes({ busca: 'recebimento' }), ['Recebimento Salvador', 'Recebimento Lauro'])
    assert.deepEqual(nomes({ busca: '(71) 3496-3149' }), ['Recebimento Salvador'])
    assert.deepEqual(nomes({ busca: '9921' }), ['Recebimento Lauro'])
    assert.deepEqual(nomes({ loja: 'Lauro de Freitas' }), ['Recebimento Lauro'])
    assert.deepEqual(nomes({ setor: 'FINANCEIRO' }), ['Análise de Crédito', 'Sem Número'])
  })
})
