// Contatos de um colaborador, usados na lista geral, na parte "Pais e mães" e na ficha.
import { formatarWhatsapp, linkDoWhatsapp } from '../../lib/contato.js'
import { temRamal } from '../../lib/ramais.js'
import { el, icone } from '../../ui/dom.js'

// Celular (11 números) abre a conversa no WhatsApp; telefone fixo abre a ligação.
export function telefoneDoColaborador(c) {
  if (!c.telefone) return ''
  const numero = formatarWhatsapp(c.telefone)
  if (c.telefone.length !== 11) return el('a', { href: `tel:+55${c.telefone}` }, numero)
  return el(
    'a',
    { class: 'botao botao--pequeno botao--whatsapp', href: linkDoWhatsapp(c.telefone), target: '_blank', rel: 'noopener', title: `Abrir conversa com ${c.nome} no WhatsApp` },
    icone('message-circle'),
    el('span', {}, numero),
  )
}

export const emailDoColaborador = (c) => (c.email ? el('a', { href: `mailto:${c.email}` }, c.email) : '')

// E-mail institucional (21/12/2026): o da empresa, que muita gente não tem.
export const emailInstitucionalDoColaborador = (c) =>
  c.emailInstitucional ? el('a', { href: `mailto:${c.emailInstitucional}` }, c.emailInstitucional) : el('span', { class: 'texto-suave' }, 'Não tem')

// Ramal e telefone fixo da empresa: na tabela, um embaixo do outro; na ficha, na mesma linha. O telefone abre a ligação.
export const telefoneFixoComLigacao = (telefoneFixo) =>
  telefoneFixo ? el('a', { class: 'telefone-fixo', href: `tel:+55${telefoneFixo}` }, formatarWhatsapp(telefoneFixo)) : ''

export function ramalDoColaborador(c, { classe } = {}) {
  if (!temRamal(c)) return el('span', { class: 'texto-suave' }, 'Sem ramal')
  return el('span', { class: ['ramal', classe] }, c.ramal && el('strong', {}, c.ramal), telefoneFixoComLigacao(c.telefoneFixo))
}

export function contatosDoColaborador(c) {
  if (!c.telefone && !c.email) return el('span', { class: 'texto-suave' }, 'Sem contato cadastrado')
  return el(
    'ul',
    { class: 'contato' },
    c.telefone && el('li', {}, telefoneDoColaborador(c)),
    c.email && el('li', {}, icone('mail'), emailDoColaborador(c)),
  )
}
