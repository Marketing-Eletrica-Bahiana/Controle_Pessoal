import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  TIPO_EMPRESA, TIPO_MES, abasDoMes, aniversariantesDoMes, aniversariosDeEmpresa, categoriaDoAniversario, contarCategorias, contarStatus,
  ehHoje, faltandoNoControle,
  historicoDosAniversarios, idDoControle, listaDoControle, mesDoControle, mudancaDeStatus, nomeDoArquivoDoMes, nomeDoControle,
  observacoesDaPessoa, presencaDoAniversariante,
  CABECALHO_DOS_MARCOS, MARCOS_DE_CASA, contarMarcos, ehMarcoDeCasa, filtrarMarcos, linhaDoMarco, marcosDeCasa, nomeDoArquivoDosMarcos,
} from '../js/lib/aniversariantes.js'

const colaboradores = [
  { id: 'a', nome: 'Ana', setor: 'Comercial', loja: 'Aracaju', nascimentoDia: 20, nascimentoMes: 11, admissao: '2020-11-05', telefone: '71999998888', email: 'ana@exemplo.com', ativo: true },
  { id: 'b', nome: 'Bia', setor: 'RH', loja: 'Salvador (Matriz)', nascimentoDia: 3, nascimentoMes: 11, admissao: '2026-11-10', ativo: true },
  { id: 'c', nome: 'Caio', setor: 'Logística', loja: 'Aracaju', nascimentoDia: 3, nascimentoMes: 11, admissao: '2015-11-30', ativo: false },
  { id: 'd', nome: 'Davi', setor: 'Compras', loja: 'Aracaju', nascimentoDia: null, nascimentoMes: null, admissao: null, ativo: true },
]

describe('aniversariantes', () => {
  it('do mês: ativos com o mês do nascimento, por dia', () => {
    assert.deepEqual(aniversariantesDoMes(colaboradores, 11).map((a) => [a.colaborador.id, a.dia]), [['b', 3], ['a', 20]])
    assert.deepEqual(aniversariantesDoMes(colaboradores, 5), [])
  })

  it('de empresa: só quem completa pelo menos um ano de casa', () => {
    assert.deepEqual(aniversariosDeEmpresa(colaboradores, 11, 2026).map((a) => [a.colaborador.id, a.dia, a.anos]), [['a', 5, 6]])
    assert.deepEqual(aniversariosDeEmpresa(colaboradores, 11, 2027).map((a) => [a.colaborador.id, a.anos]), [['a', 7], ['b', 1]])
    assert.ok(ehHoje(3, 11, { dia: 3, mes: 11, ano: 2026 }))
    assert.ok(!ehHoje(3, 10, { dia: 3, mes: 11, ano: 2026 }))
  })

  it('controle do mês tem ID e nome previsíveis', () => {
    assert.equal(idDoControle(TIPO_MES, 11, 2026), 'aniversariantes-2026-11')
    assert.equal(idDoControle(TIPO_EMPRESA, 3, 2027), 'aniversario-empresa-2027-03')
    assert.equal(nomeDoControle(TIPO_MES, 11, 2026), 'Aniversariantes de Novembro/2026')
    assert.equal(nomeDoControle(TIPO_EMPRESA, 11, 2026), 'Aniversário de empresa de Novembro/2026')
    assert.deepEqual(listaDoControle(TIPO_MES, 11, 2026), { nome: 'Aniversariantes de Novembro/2026', tipo: TIPO_MES, data: '2026-11-01', loja: '', local: '', fornecedores: [], status: 'aberta' })
    assert.deepEqual(mesDoControle({ data: '2026-11-01' }), { ano: 2026, mes: 11 })
    const p = presencaDoAniversariante(colaboradores[0])
    assert.deepEqual([p.status, p.presente, p.convocado, p.detalhe], ['pendente', false, true, 'Comercial · Aracaju'])
  })

  it('status: conta, grava "presente" junto e acha quem falta no controle', () => {
    assert.deepEqual(contarStatus([{ status: 'participou' }, { status: 'nao_participou' }, {}]), { pendente: 1, participou: 1, nao_participou: 1 })
    // Cartões: "Outros" é quem não participou (ou ficou pendente) com observação; quem participou fica em Participou.
    assert.equal(categoriaDoAniversario({ status: 'participou', observacao: 'Postou foto' }), 'participou')
    assert.equal(categoriaDoAniversario({ status: 'nao_participou', observacao: 'Férias' }), 'outros')
    assert.equal(categoriaDoAniversario({ status: 'pendente', observacao: 'Atestado' }), 'outros')
    assert.equal(categoriaDoAniversario({ status: 'nao_participou', observacao: '   ' }), 'nao_participou')
    assert.equal(categoriaDoAniversario({}), 'pendente')
    assert.deepEqual(
      contarCategorias([
        { status: 'participou' }, { status: 'participou', observacao: 'Ok' }, { status: 'nao_participou' },
        { status: 'nao_participou', observacao: 'Férias' }, { status: 'pendente' },
      ]),
      { participou: 2, nao_participou: 1, outros: 1, pendente: 1 },
    )
    assert.deepEqual(mudancaDeStatus('participou', 'Ana', 'AGORA'), { status: 'participou', presente: true, horaCheckin: 'AGORA', checkinPor: 'Ana' })
    assert.deepEqual(mudancaDeStatus('nao_participou', 'Ana', 'AGORA'), { status: 'nao_participou', presente: false, horaCheckin: 'AGORA', checkinPor: 'Ana' })
    assert.deepEqual(mudancaDeStatus('pendente', 'Ana', 'AGORA'), { status: 'pendente', presente: false, horaCheckin: null, checkinPor: null })
    const doMes = aniversariantesDoMes(colaboradores, 11)
    assert.deepEqual(faltandoNoControle(doMes, [{ pessoaId: 'a' }]).map((a) => a.colaborador.id), ['b'])
  })

  it('histórico por pessoa e ranking de quem mais deixou de participar', () => {
    const { pessoas, ranking } = historicoDosAniversarios([
      { lista: { id: 'm10', tipo: TIPO_MES, data: '2026-10-01' }, presencas: [{ pessoaId: 'a', nome: 'Ana', status: 'nao_participou' }, { pessoaId: 'b', nome: 'Bia', status: 'participou' }] },
      { lista: { id: 'e11', tipo: TIPO_EMPRESA, data: '2026-11-01' }, presencas: [{ pessoaId: 'a', nome: 'Ana', status: 'nao_participou' }, { pessoaId: 'b', nome: 'Bia', status: 'nao_participou' }] },
      { lista: { id: 'm11', tipo: TIPO_MES, data: '2026-11-01' }, presencas: [{ pessoaId: 'c', nome: 'Caio' }] },
    ])
    assert.deepEqual(pessoas.map((p) => p.nome), ['Ana', 'Bia', 'Caio'])
    assert.deepEqual(pessoas[0].registros.map((r) => `${r.mes}/${r.ano} ${r.status}`), ['11/2026 nao_participou', '10/2026 nao_participou'])
    assert.deepEqual(ranking.map((p) => [p.nome, p.conta.nao_participou]), [['Ana', 2], ['Bia', 1]])
    assert.equal(pessoas[2].conta.pendente, 1)
  })

  it('ranking de quem mais participou e as observações, as mais recentes primeiro', () => {
    const { participaram, pessoas } = historicoDosAniversarios([
      { lista: { id: 'm10', tipo: TIPO_MES, data: '2026-10-01' }, presencas: [{ pessoaId: 'a', nome: 'Ana', status: 'participou', observacao: ' Postou foto ' }, { pessoaId: 'b', nome: 'Bia', status: 'participou' }] },
      { lista: { id: 'e11', tipo: TIPO_EMPRESA, data: '2026-11-01' }, presencas: [{ pessoaId: 'a', nome: 'Ana', status: 'participou', observacao: 'Mandou vídeo' }, { pessoaId: 'b', nome: 'Bia', status: 'nao_participou', observacao: '' }] },
      { lista: { id: 'm11', tipo: TIPO_MES, data: '2026-11-01' }, presencas: [{ pessoaId: 'c', nome: 'Caio', status: 'participou' }, { pessoaId: 'd', nome: 'Davi', status: 'nao_participou', observacao: 'De férias' }] },
    ])
    // Ana 2; Bia e Caio 1 cada, mas Caio não deixou de participar nenhuma vez; Davi nunca participou.
    assert.deepEqual(participaram.map((p) => [p.nome, p.conta.participou]), [['Ana', 2], ['Caio', 1], ['Bia', 1]])
    assert.deepEqual(observacoesDaPessoa(participaram[0]), [{ rotulo: 'Nov/2026 (empresa)', texto: 'Mandou vídeo' }, { rotulo: 'Out/2026', texto: 'Postou foto' }])
    assert.deepEqual(observacoesDaPessoa(pessoas.find((p) => p.nome === 'Bia')), [])
    assert.deepEqual(observacoesDaPessoa(pessoas.find((p) => p.nome === 'Davi')), [{ rotulo: 'Nov/2026', texto: 'De férias' }])
  })

  it('planilha do mês com o status do controle', () => {
    const doMes = aniversariantesDoMes(colaboradores, 11)
    const deEmpresa = aniversariosDeEmpresa(colaboradores, 11, 2026)
    const abas = abasDoMes({ mes: 11, ano: 2026, doMes, deEmpresa, statusMes: new Map([['a', { status: 'participou', observacao: 'Postou foto' }]]), statusEmpresa: null })
    assert.deepEqual(abas[0].linhas, [
      ['03/11', 'Bia', 'RH', 'Salvador (Matriz)', '', '', 'Fora do controle', ''],
      ['20/11', 'Ana', 'Comercial', 'Aracaju', '(71) 99999-8888', 'ana@exemplo.com', 'Participou', 'Postou foto'],
    ])
    assert.deepEqual(abas[1].linhas, [['05/11', 'Ana', 'Comercial', 'Aracaju', '(71) 99999-8888', 'ana@exemplo.com', 6, 'Controle não gerado', '']])
    assert.equal(nomeDoArquivoDoMes(11, 2026), 'Aniversariantes Novembro-2026')
  })
})

describe('aniversariantes: marcos de tempo de casa', () => {
  const equipe = [
    { id: 'm1', nome: 'Marta', setor: 'RH', loja: 'Aracaju', admissao: '2016-03-10', ativo: true },
    { id: 'm2', nome: 'Beto', setor: 'TI', loja: 'Salvador (Matriz)', admissao: '2021-01-05', ativo: true },
    { id: 'm3', nome: 'Ana', setor: 'TI', loja: 'Salvador (Matriz)', admissao: '2021-01-05', ativo: true },
    { id: 'm4', nome: 'Caio', setor: 'Comercial', loja: 'Lauro de Freitas', admissao: '2006-12-01', ativo: true },
    { id: 'm5', nome: 'Duda', setor: 'Comercial', loja: 'Aracaju', admissao: '2011-07-20', ativo: false },
    { id: 'm6', nome: 'Eva', setor: 'Compras', loja: 'Aracaju', admissao: '2018-07-20', ativo: true },
    { id: 'm7', nome: 'Fábio', setor: 'Compras', loja: 'Aracaju', admissao: '2001-02-28', ativo: true },
    { id: 'm8', nome: 'Gil', setor: 'Compras', loja: 'Aracaju', admissao: null, ativo: true },
  ]

  it('só ativos que completam 5, 10, 15 ou 20 anos no ano, na ordem das datas', () => {
    const itens = marcosDeCasa(equipe, 2026)
    // Fábio (25 anos), Duda (desligada), Eva (8 anos) e Gil (sem admissão) ficam de fora.
    assert.deepEqual(itens.map((a) => [a.colaborador.id, a.anos, a.dia, a.mes]), [
      ['m3', 5, 5, 1], ['m2', 5, 5, 1], ['m1', 10, 10, 3], ['m4', 20, 1, 12],
    ])
    assert.deepEqual(MARCOS_DE_CASA, [5, 10, 15, 20])
    assert.deepEqual(contarMarcos(itens), { 5: 2, 10: 1, 15: 0, 20: 1 })
    assert.equal(ehMarcoDeCasa(25), false)
  })

  it('o ano escolhido muda quem completa cada marco', () => {
    assert.deepEqual(marcosDeCasa(equipe, 2031).map((a) => [a.colaborador.id, a.anos]), [['m3', 10], ['m2', 10], ['m1', 15]])
  })

  it('filtra por marco, loja e nome', () => {
    const itens = marcosDeCasa(equipe, 2026)
    assert.deepEqual(filtrarMarcos(itens, { marco: '5' }).map((a) => a.colaborador.id), ['m3', 'm2'])
    assert.deepEqual(filtrarMarcos(itens, { loja: 'Aracaju' }).map((a) => a.colaborador.id), ['m1'])
    assert.deepEqual(filtrarMarcos(itens, { busca: 'cai' }).map((a) => a.colaborador.id), ['m4'])
    assert.equal(filtrarMarcos(itens).length, 4)
  })

  it('planilha com a data no ano e a admissão completa', () => {
    assert.deepEqual(CABECALHO_DOS_MARCOS, ['Data', 'Nome', 'Tempo de casa', 'Setor', 'Loja', 'Admissão'])
    assert.deepEqual(linhaDoMarco(marcosDeCasa(equipe, 2026).at(-1)), ['01/12', 'Caio', '20 anos', 'Comercial', 'Lauro de Freitas', '01/12/2006'])
    assert.equal(nomeDoArquivoDosMarcos(2026), 'Tempo de casa 5 10 15 20 anos em 2026')
    assert.equal(nomeDoArquivoDosMarcos(2026, '10'), 'Tempo de casa 10 anos em 2026')
  })
})
