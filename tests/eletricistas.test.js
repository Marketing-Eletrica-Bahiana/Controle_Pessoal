import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  CABECALHO_DA_LISTA, CAMPOS_DA_PLANILHA, SEM_VENDEDOR, acharVendedor, filtrarEletricistas, formatarCpf, formatarWhatsapp, linhaDaLista,
  linkDoWhatsapp, mascararCpf, mascararTelefone, normalizarWhatsapp, operacoesDaImportacao, prepararImportacao, validarEletricista,
  vendedoresDosEletricistas, vendedoresPossiveis,
} from '../js/lib/eletricistas.js'
import {
  FUNCOES_DO_FORNECEDOR, filtrarFornecedores, novoIdDePessoa, pessoasComAlteracao, pessoasDoFornecedor, pessoasSem, validarFornecedor,
  validarPessoaDoFornecedor,
} from '../js/lib/fornecedores.js'
import { sugerirMapeamento } from '../js/lib/importacao.js'

const colaboradores = [
  { id: 'v1', nome: 'João Carlos Silva', setor: 'Comercial', ativo: true },
  { id: 'v2', nome: 'Maria Souza', setor: 'Vendas Externas', ativo: true },
  { id: 'm1', nome: 'Ana Marketing', setor: 'Marketing', ativo: true },
  { id: 'x1', nome: 'Pedro Desligado', setor: 'Comercial', ativo: false },
]
const eletricistas = [
  { id: 'e1', nome: 'Carlos Eletricista', whatsapp: '71999998888', vendedorNome: 'João Carlos Silva', consentimentoLgpd: true, ativo: true },
  { id: 'e2', nome: 'Davi Sem Whats', whatsapp: '', vendedorNome: '', consentimentoLgpd: false, ativo: true },
  { id: 'e3', nome: 'Elias Antigo', whatsapp: '', vendedorNome: 'Maria Souza', consentimentoLgpd: false, ativo: false },
]

describe('WhatsApp', () => {
  it('aceita com ou sem máscara e guarda só os números com DDD', () => {
    assert.equal(normalizarWhatsapp('(71) 99999-8888'), '71999998888')
    assert.equal(normalizarWhatsapp('+55 71 99999 8888'), '71999998888')
    assert.equal(normalizarWhatsapp('071999998888'), '71999998888')
    assert.equal(normalizarWhatsapp('7133334444'), '7133334444')
    assert.equal(normalizarWhatsapp('99999-8888'), null)
    assert.equal(normalizarWhatsapp('71 89999 8888'), null)
    assert.equal(normalizarWhatsapp(''), '')
  })

  it('exibe formatado e abre a conversa com 55 na frente', () => {
    assert.equal(formatarWhatsapp('71999998888'), '(71) 99999-8888')
    assert.equal(formatarWhatsapp('7133334444'), '(71) 3333-4444')
    assert.equal(linkDoWhatsapp('71999998888'), 'https://wa.me/5571999998888')
    assert.equal(mascararTelefone('7199999'), '(71) 9999-9')
    assert.equal(mascararTelefone('71999998888'), '(71) 99999-8888')
  })
})

describe('eletricistas: cadastro', () => {
  it('o WhatsApp é salvo sem pedir autorização (a LGPD saiu em 16/12/2026)', () => {
    const r = validarEletricista({ nome: 'Novo', whatsapp: '71988887777' })
    assert.ok(r.valido)
    assert.equal(r.dados.whatsapp, '71988887777')
    assert.ok(!('consentimentoLgpd' in r.dados))
    assert.match(validarEletricista({ nome: 'Novo', whatsapp: '9999' }).erros.whatsapp, /DDD/)
    const semNumero = validarEletricista({ nome: 'Novo', whatsapp: '' })
    assert.ok(semNumero.valido)
    assert.equal(semNumero.dados.whatsapp, '')
  })

  it('guarda os números e o vendedor escolhido', () => {
    const r = validarEletricista({ nome: ' Novo  Nome ', whatsapp: '(71) 98888-7777', vendedor: { id: 'v1', nome: 'João Carlos Silva' } }, { eletricistas })
    assert.ok(r.valido)
    assert.deepEqual(r.dados, { nome: 'Novo Nome', whatsapp: '71988887777', vendedorId: 'v1', vendedorNome: 'João Carlos Silva', cpf: '', cadastradoNoCae: '' })
  })

  it('CPF com 11 números, sem repetir, e "Já é cadastrado no CAE?"', () => {
    const comCpf = [...eletricistas, { id: 'e4', nome: 'Fábio Com CPF', cpf: '12345678909', ativo: true }]
    const r = validarEletricista({ nome: 'Novo', consentimento: false, cpf: '987.654.321-00', cadastradoNoCae: 'Sim' }, { eletricistas: comCpf })
    assert.ok(r.valido)
    assert.deepEqual([r.dados.cpf, r.dados.cadastradoNoCae], ['98765432100', 'Sim'])
    assert.match(validarEletricista({ nome: 'Novo', cpf: '1234' }).erros.cpf, /11 números/)
    assert.match(validarEletricista({ nome: 'Novo', cpf: '123.456.789-09' }, { eletricistas: comCpf }).erros.cpf, /Fábio Com CPF/)
    assert.ok(validarEletricista({ nome: 'Fábio Com CPF', cpf: '12345678909' }, { eletricistas: comCpf, idAtual: 'e4' }).valido)
    assert.equal(validarEletricista({ nome: 'Novo', cadastradoNoCae: 'Talvez' }).dados.cadastradoNoCae, '')
    assert.equal(formatarCpf('12345678909'), '123.456.789-09')
    assert.equal(mascararCpf('1234567'), '123.456.7')
  })

  it('não aceita WhatsApp de outro eletricista e avisa nome igual', () => {
    const r = validarEletricista({ nome: 'carlos eletricista', whatsapp: '71999998888' }, { eletricistas })
    assert.match(r.erros.whatsapp, /Carlos Eletricista/)
    assert.equal(r.homonimo.id, 'e1')
    assert.ok(validarEletricista({ nome: 'Carlos Eletricista', whatsapp: '71999998888' }, { eletricistas, idAtual: 'e1' }).valido)
  })

  it('sugere vendedores do comercial primeiro e acha vendedor pelo nome', () => {
    assert.deepEqual(vendedoresPossiveis(colaboradores).map((c) => c.id), ['v1', 'v2', 'm1'])
    assert.equal(acharVendedor(colaboradores, 'joao silva').id, 'v1')
    assert.equal(acharVendedor(colaboradores, 'Maria Souza').id, 'v2')
    assert.equal(acharVendedor(colaboradores, 'Fulano'), null)
    assert.equal(acharVendedor(colaboradores, 'pedro desligado').id, 'x1')
  })

  it('filtra por vendedor e situação', () => {
    assert.deepEqual(filtrarEletricistas(eletricistas, { vendedor: 'joão carlos silva' }).map((e) => e.id), ['e1'])
    assert.deepEqual(filtrarEletricistas(eletricistas, { vendedor: SEM_VENDEDOR }).map((e) => e.id), ['e2'])
    assert.deepEqual(filtrarEletricistas(eletricistas, { situacao: 'todos' }).length, 3)
    assert.deepEqual(vendedoresDosEletricistas(eletricistas), ['João Carlos Silva', 'Maria Souza'])
  })
})

describe('eletricistas: importação e lista', () => {
  const registros = [
    { linha: 2, valores: { nome: 'Carlos Eletricista', whatsapp: '', vendedor: 'Maria', lgpd: '', dataCadastro: '' } },
    { linha: 3, valores: { nome: 'Novo Um', whatsapp: '71 98888-1111', vendedor: 'joao silva', lgpd: 'Sim', dataCadastro: '10/03/2026' } },
    { linha: 4, valores: { nome: 'Novo Dois', whatsapp: '71988882222', vendedor: 'Desconhecido', lgpd: 'não', dataCadastro: '' } },
    { linha: 5, valores: { nome: 'Novo Três', whatsapp: '(71) 99999-8888', vendedor: '', lgpd: 'x', dataCadastro: '' } },
  ]

  it('monta a prévia respeitando o dono de cada WhatsApp (sem autorização LGPD)', () => {
    const previa = prepararImportacao({ registros, eletricistas, colaboradores })
    assert.deepEqual(previa.contagem, { novos: 3, existentes: 1, repetidos: 0, ignorados: 0 })
    assert.equal(previa.itens[0].dados.vendedorId, 'v2')
    assert.deepEqual(previa.itens[1].dados, { nome: 'Novo Um', whatsapp: '71988881111', vendedorId: 'v1', vendedorNome: 'João Carlos Silva', dataCadastro: '2026-03-10' })
    assert.equal(previa.itens[2].dados.whatsapp, '71988882222')
    assert.equal(previa.itens[2].avisos.length, 1)
    assert.match(previa.itens[3].avisos[0], /Carlos Eletricista/)
  })

  it('grava o WhatsApp e as datas certas', () => {
    const previa = prepararImportacao({ registros, eletricistas, colaboradores })
    let n = 0
    const ops = operacoesDaImportacao(previa, { novoId: () => `n${++n}`, agora: () => 'AGORA' })
    const um = ops.find((o) => o.dados.nome === 'Novo Um')
    assert.equal(um.dados.whatsapp, '71988881111')
    assert.ok(!('dataConsentimento' in um.dados))
    assert.equal(um.dados.dataCadastro.toISOString(), '2026-03-10T15:00:00.000Z')
    const dois = ops.find((o) => o.dados.nome === 'Novo Dois')
    assert.equal(dois.dados.whatsapp, '71988882222')
    const carlos = ops.find((o) => o.caminho === 'eletricistas/e1')
    assert.deepEqual(carlos.dados, { vendedorId: 'v2', vendedorNome: 'Maria Souza' })
  })

  it('a lista baixada volta na importação', () => {
    assert.deepEqual(sugerirMapeamento(CABECALHO_DA_LISTA, CAMPOS_DA_PLANILHA), { nome: 0, whatsapp: 1, cpf: 2, vendedor: 3, cadastradoNoCae: 4, dataCadastro: 5 })
    const linha = linhaDaLista({ ...eletricistas[0], dataCadastro: new Date('2026-03-10T15:00:00Z'), cpf: '12345678909', cadastradoNoCae: 'Sim' })
    assert.deepEqual(linha, ['Carlos Eletricista', '(71) 99999-8888', '123.456.789-09', 'João Carlos Silva', 'Sim', '10/03/2026', 'Ativo'])
    assert.equal(linhaDaLista(eletricistas[1]).length, CABECALHO_DA_LISTA.length)
  })

  it('formulário do Treinamento CAE: CPF e "Já é cadastrado no CAE?" entram no cadastro', () => {
    const cabecalho = ['Carimbo de data/hora', 'Nome Completo', 'CPF, caso deseje o certificado', 'Telefone para contato', 'Você já é cadastrado no CAE?', 'Esteve no último evento?']
    assert.deepEqual(sugerirMapeamento(cabecalho, CAMPOS_DA_PLANILHA), { nome: 1, whatsapp: 3, cpf: 2, vendedor: -1, cadastradoNoCae: 4, dataCadastro: -1 })
    const comCpf = [...eletricistas, { id: 'e4', nome: 'Fábio Com CPF', cpf: '12345678909', ativo: true }]
    const linhas = [
      { linha: 2, valores: { nome: 'Novo Inscrito', whatsapp: '', cpf: '987.654.321-00', cadastradoNoCae: 'Não', vendedor: '', lgpd: '', dataCadastro: '' } },
      { linha: 3, valores: { nome: 'Carlos Eletricista', whatsapp: '', cpf: '111.222.333-44', cadastradoNoCae: 'SIM', vendedor: '', lgpd: '', dataCadastro: '' } },
      { linha: 4, valores: { nome: 'Dono Repetido', whatsapp: '', cpf: '12345678909', cadastradoNoCae: 'talvez', vendedor: '', lgpd: '', dataCadastro: '' } },
      { linha: 5, valores: { nome: 'Numero Curto', whatsapp: '', cpf: '123', cadastradoNoCae: '', vendedor: '', lgpd: '', dataCadastro: '' } },
    ]
    const previa = prepararImportacao({ registros: linhas, eletricistas: comCpf, colaboradores })
    assert.deepEqual([previa.itens[0].dados.cpf, previa.itens[0].dados.cadastradoNoCae], ['98765432100', 'Não'])
    assert.ok(!('cpf' in previa.itens[2].dados))
    assert.equal(previa.itens[2].avisos.length, 2)
    assert.match(previa.itens[3].avisos[0], /11 números/)
    let n = 0
    const ops = operacoesDaImportacao(previa, { novoId: () => `n${++n}`, agora: () => 'AGORA' })
    const novo = ops.find((o) => o.dados.nome === 'Novo Inscrito')
    assert.deepEqual([novo.dados.cpf, novo.dados.cadastradoNoCae], ['98765432100', 'Não'])
    assert.deepEqual(ops.find((o) => o.caminho === 'eletricistas/e1').dados, { cpf: '11122233344', cadastradoNoCae: 'Sim' })
    assert.deepEqual([ops.find((o) => o.dados.nome === 'Numero Curto').dados.cpf, ops.find((o) => o.dados.nome === 'Numero Curto').dados.cadastradoNoCae], ['', ''])
  })
})

describe('fornecedores', () => {
  const fornecedores = [{ id: 'f1', nome: 'Legrand', ativo: true }, { id: 'f2', nome: 'Soprano', ativo: false }]

  it('pede só o nome, sem repetir marca', () => {
    assert.equal(validarFornecedor({ nome: 'legrand' }, { fornecedores }).erros.nome, 'Essa marca já está cadastrada.')
    const r = validarFornecedor({ nome: ' Ledvance ', contatoEmail: ' Contato@Ledvance.com ', contatoTelefone: '71 3333-4444' }, { fornecedores })
    assert.ok(r.valido)
    assert.deepEqual(r.dados, { nome: 'Ledvance', contatoNome: '', contatoEmail: 'contato@ledvance.com', contatoTelefone: '(71) 3333-4444' })
    assert.ok(validarFornecedor({ nome: 'X', contatoEmail: 'sem-arroba' }).erros.contatoEmail)
    assert.ok(validarFornecedor({ nome: 'X', contatoTelefone: '3333' }).erros.contatoTelefone)
  })

  it('filtra por nome e situação', () => {
    assert.deepEqual(filtrarFornecedores(fornecedores).map((f) => f.id), ['f1'])
    assert.deepEqual(filtrarFornecedores(fornecedores, { situacao: 'todos', busca: 'sop' }).map((f) => f.id), ['f2'])
  })
})

describe('fornecedores: pessoas da marca', () => {
  const pessoas = [
    { id: 'p1', nome: 'Rita Representante', funcao: 'Representante', telefone: '', email: '' },
    { id: 'p2', nome: 'Caio Convidado', funcao: 'Convidado', telefone: '', email: '' },
    { id: 'p3', nome: 'Paula Palestrante', funcao: 'Palestrante', telefone: '', email: '' },
    { id: 'p4', nome: 'Ana Palestrante', funcao: 'Palestrante', telefone: '', email: '' },
  ]

  it('mostra palestrantes, representantes e convidados, cada grupo por nome; marca antiga não tem ninguém', () => {
    assert.deepEqual(FUNCOES_DO_FORNECEDOR, ['Palestrante', 'Consultor Técnico', 'Representante', 'Convidado'])
    assert.ok(validarPessoaDoFornecedor({ nome: 'Chrision Carlos', funcao: 'Consultor Técnico' }).valido)
    assert.deepEqual(pessoasDoFornecedor({ pessoas: [{ id: 'c', nome: 'Caio', funcao: 'Convidado' }, { id: 't', nome: 'Téo', funcao: 'Consultor Técnico' }] }).map((p) => p.id), ['t', 'c'])
    assert.deepEqual(pessoasDoFornecedor({ pessoas }).map((p) => p.id), ['p4', 'p3', 'p1', 'p2'])
    assert.deepEqual(pessoasDoFornecedor({ nome: 'Antiga' }), [])
    assert.deepEqual(pessoasDoFornecedor(null), [])
  })

  it('pede nome e função, sem repetir nome na mesma marca, com contato opcional', () => {
    const r = validarPessoaDoFornecedor({ nome: ' Novo  Nome ', funcao: 'Palestrante', telefone: '(71) 99999-8888', email: ' Novo@Marca.com ' }, { pessoas })
    assert.ok(r.valido)
    assert.deepEqual(r.dados, { nome: 'Novo Nome', funcao: 'Palestrante', telefone: '71999998888', email: 'novo@marca.com' })
    const sem = validarPessoaDoFornecedor({ nome: 'X', funcao: 'Convidado' })
    assert.deepEqual(sem.dados, { nome: 'X', funcao: 'Convidado', telefone: '', email: '' })
    const ruim = validarPessoaDoFornecedor({ nome: 'rita representante', funcao: 'Gerente', telefone: '9999', email: 'sem-arroba' }, { pessoas })
    assert.equal(ruim.erros.nome, 'Essa pessoa já está cadastrada nesta marca.')
    assert.equal(ruim.erros.funcao, 'Escolha Palestrante, Consultor Técnico, Representante ou Convidado.')
    assert.match(ruim.erros.telefone, /DDD/)
    assert.match(ruim.erros.email, /não parece válido/)
    assert.ok(validarPessoaDoFornecedor({ nome: 'Rita Representante', funcao: 'Palestrante' }, { pessoas, idAtual: 'p1' }).valido)
  })

  it('inclui, troca e tira pessoas sem mexer nas outras', () => {
    const nova = { id: 'p9', nome: 'Nova', funcao: 'Convidado', telefone: '', email: '' }
    assert.deepEqual(pessoasComAlteracao(pessoas, nova).map((p) => p.id), ['p1', 'p2', 'p3', 'p4', 'p9'])
    assert.deepEqual(pessoasComAlteracao([], nova), [nova])
    const trocada = pessoasComAlteracao(pessoas, { ...pessoas[0], funcao: 'Palestrante' })
    assert.equal(trocada.length, 4)
    assert.equal(trocada[0].funcao, 'Palestrante')
    assert.deepEqual(pessoasSem(pessoas, 'p2').map((p) => p.id), ['p1', 'p3', 'p4'])
    assert.notEqual(novoIdDePessoa(), novoIdDePessoa())
  })
})
