// Contatos de um colaborador, usados na parte "Pais e mães" e na ficha.
import { formatarWhatsapp, linkDoWhatsapp } from '../../lib/contato.js'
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

// Ramal e telefone fixo da empresa (aba Ramal). O telefone fixo abre a ligação.
export function ramalDoColaborador(c) {
  if (!c.ramal && !c.telefoneFixo) return el('span', { class: 'texto-suave' }, 'Não tem')
  return el(
    'span',
    {},
    c.ramal && el('strong', {}, c.ramal),
    c.ramal && c.telefoneFixo && ' · ',
    c.telefoneFixo && el('a', { href: `tel:+55${c.telefoneFixo}` }, formatarWhatsapp(c.telefoneFixo)),
  )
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
