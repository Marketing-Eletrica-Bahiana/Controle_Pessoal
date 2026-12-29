// Tabela dos ramais que são de um setor e não de uma pessoa, usada na lista de Colaboradores e na página do setor.
// itens: linhas de ramaisDosSetores (js/lib/ramais.js).
import { botaoIcone, tabela } from '../../ui/componentes.js'
import { el } from '../../ui/dom.js'
import { telefoneFixoComLigacao } from '../colaboradores/contatos.js'
import { abrirRamalDoSetor, tirarRamal } from './formulario.js'

// dados(): { setores } na versão mais nova (só para as janelas do admin).
export const tabelaDeRamais = (itens, { admin = false, dados, comSetor = true } = {}) =>
  tabela({
    itens,
    chave: (l) => l.chave,
    colunas: [
      { rotulo: 'Nome', principal: true, celula: (l) => el('span', { class: 'tabela__nome' }, l.nome) },
      { rotulo: 'Ramal', classe: 'numero', celula: (l) => (l.ramal ? el('strong', {}, l.ramal) : el('span', { class: 'texto-suave' }, 'Sem ramal')) },
      { rotulo: 'Telefone fixo', celula: (l) => telefoneFixoComLigacao(l.telefoneFixo) },
      comSetor && { rotulo: 'Setor', celula: (l) => l.setor },
      { rotulo: 'Loja', celula: (l) => l.loja },
      admin && {
        rotulo: 'Ações',
        classe: 'tabela__acoes',
        celula: (l) =>
          el(
            'div',
            { class: 'acoes acoes--juntas' },
            botaoIcone({ icone: 'pencil', rotulo: `Editar o ramal ${l.nome}`, aoClicar: () => abrirRamalDoSetor({ linha: l, dados }) }),
            botaoIcone({ icone: 'trash-2', rotulo: `Tirar o ramal ${l.nome}`, perigo: true, aoClicar: () => tirarRamal(l) }),
          ),
      },
    ].filter(Boolean),
  })
