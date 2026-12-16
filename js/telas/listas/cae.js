// Informações da inscrição no Treinamento CAE (pedido de 16/12/2026), mostradas em Convocados e ao tocar no nome no
// check-in: uma por linha ("CPF: 000.000.000-00", "Cadastrado no CAE: Sim"), só as preenchidas.
import { CAMPOS_DO_CAE, valorDoCae } from '../../lib/listas.js'
import { el } from '../../ui/dom.js'

export function dadosDoCae(p) {
  const linhas = CAMPOS_DO_CAE.map((c) => [c.curto, valorDoCae(p, c.chave)]).filter(([, valor]) => valor)
  return linhas.length ? el('ul', { class: 'dados-do-cae' }, linhas.map(([rotulo, valor]) => el('li', {}, el('strong', {}, `${rotulo}: `), valor))) : ''
}
