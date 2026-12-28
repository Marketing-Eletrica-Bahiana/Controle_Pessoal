import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  contarRamais, filtrarRamais, formatarTelefoneFixo, linhaDoRamal, linhasDosRamais, normalizarRamal, normalizarTelefoneFixo, ramaisComAlteracao,
  ramaisSem, ramalDoTelefone, setoresDosRamais, temRamal, validarRamalDoColaborador, validarRamalDoSetor,
} from '../js/lib/ramais.js'

const colaboradores = [
  { id: 'c1', nome: 'Bruna Vendas', setor: 'Comercial', loja: 'Salvador (Matriz)', cargo: 'Vendedora', ramal: '3159', telefoneFixo: '7134963159' },
  { id: 'c2', nome: 'Ana Lauro', setor: 'Comercial', loja: 'Lauro de Freitas', cargo: 'Vendedora', ramal: '9904', telefoneFixo: '7130269904' },
  { id: 'c3', nome: 'Sem Ramal', setor: 'Logistica', loja: 'Salvador (Matriz)', ramal: '', telefoneFixo: '' },
  { id: 'c4', nome: 'Desligado Exemplo', setor: 'Comercial', loja: 'Aracaju', ramal: '8100', telefoneFixo: '7930268100', ativo: false },
  { id: 'c5', nome: 'Carlos Aracaju', setor: 'TI', loja: 'Aracaju', ramal: '8100', telefoneFixo: '7930268100' },
]
const setores = [
  { id: 'logistica', nome: 'Logistica', ramais: [{ id: 'r1', nome: 'Recebimento Salvador', loja: 'Salvador (Matriz)', ramal: '3149', telefoneFixo: '7134963149' }] },
  { id: 'comercial', nome: 'Comercial' },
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

  it('junta colaboradores ativos e setores, por loja e ramal', () => {
    const linhas = linhasDosRamais({ colaboradores, setores })
    assert.deepEqual(linhas.map((l) => l.chave), ['setor_logistica_r1', 'colaborador_c1', 'colaborador_c2', 'colaborador_c5'])
    assert.equal(linhas[0].setor, 'Logistica')
    assert.deepEqual(linhaDoRamal(linhas[0]), ['Salvador (Matriz)', '3149', '(71) 3496-3149', 'Recebimento Salvador', 'Setor', 'Logistica', ''])
    assert.deepEqual(setoresDosRamais(linhas), ['Comercial', 'Logistica', 'TI'])
  })

  it('filtra por busca (nome, ramal ou telefone), loja, setor e tipo, e conta por loja', () => {
    const linhas = linhasDosRamais({ colaboradores, setores })
    assert.deepEqual(filtrarRamais(linhas, { busca: 'bruna' }).map((l) => l.id), ['c1'])
    assert.deepEqual(filtrarRamais(linhas, { busca: '9904' }).map((l) => l.id), ['c2'])
    assert.deepEqual(filtrarRamais(linhas, { busca: '(71) 3496-3149' }).map((l) => l.id), ['r1'])
    assert.deepEqual(filtrarRamais(linhas, { loja: 'Aracaju' }).map((l) => l.id), ['c5'])
    assert.deepEqual(filtrarRamais(linhas, { setor: 'comercial' }).map((l) => l.id), ['c1', 'c2'])
    assert.deepEqual(filtrarRamais(linhas, { tipo: 'setor' }).map((l) => l.id), ['r1'])
    assert.deepEqual(contarRamais(linhas), { total: 4, setores: 1, porLoja: { 'Salvador (Matriz)': 2, 'Lauro de Freitas': 1, Aracaju: 1 } })
  })
})
