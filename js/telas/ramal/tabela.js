// Tabela dos ramais, usada na aba Ramal e na página do setor. itens: linhas de linhasDosRamais (js/lib/ramais.js).
import { formatarTelefoneFixo } from '../../lib/ramais.js'
import { endereco } from '../../lib/rotas.js'
import { botaoIcone, etiqueta, tabela } from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'
import { abrirRamalDoColaborador, abrirRamalDoSetor, tirarRamal } from './formulario.js'

export const telefoneFixoComLigacao = (telefoneFixo) =>
  telefoneFixo ? el('a', { class: 'telefone-fixo', href: `tel:+55${telefoneFixo}` }, formatarTelefoneFixo(telefoneFixo)) : ''

// dados(): { colaboradores, setores } na versão mais nova (só para as janelas do admin).
export function tabelaDeRamais(itens, { admin = false, dados, comSetor = true } = {}) {
  const editar = (l) =>
    l.tipo === 'setor'
      ? abrirRamalDoSetor({ linha: l, dados })
      : abrirRamalDoColaborador({ colaborador: dados().colaboradores.find((c) => c.id === l.id) ?? null, dados })
  return tabela({
    itens,
    chave: (l) => l.chave,
    colunas: [
      {
        rotulo: 'Ramal',
        classe: 'numero',
        celula: (l) => (l.ramal ? el('strong', { class: 'ramal' }, l.ramal) : el('span', { class: 'texto-suave' }, 'Sem ramal')),
      },
      { rotulo: 'Telefone fixo', celula: (l) => telefoneFixoComLigacao(l.telefoneFixo) },
      {
        rotulo: 'Nome',
        principal: true,
        celula: (l) =>
          l.tipo === 'setor'
            ? [el('span', { class: 'tabela__nome' }, l.nome), etiqueta('Setor', 'marinho')]
            : el('a', { class: 'tabela__nome', href: endereco('colaboradores', 'ficha', l.id) }, l.nome),
      },
      comSetor && { rotulo: 'Setor', celula: (l) => l.setor || 'Sem setor' },
      { rotulo: 'Loja', celula: (l) => l.loja },
      { rotulo: 'Cargo', celula: (l) => l.cargo },
      admin && {
        rotulo: 'Ações',
        classe: 'tabela__acoes',
        celula: (l) =>
          el(
            'div',
            { class: 'acoes acoes--juntas' },
            botaoIcone({ icone: 'pencil', rotulo: `Editar o ramal de ${l.nome}`, aoClicar: () => editar(l) }),
            botaoIcone({ icone: 'trash-2', rotulo: `Tirar ${l.nome} da lista de ramais`, perigo: true, aoClicar: () => tirarRamal(l) }),
          ),
      },
    ].filter(Boolean),
  })
}
