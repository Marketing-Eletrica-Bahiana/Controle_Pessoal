# Controle Pessoal | Elétrica Bahiana (EB)

App interno com colaboradores (inclusive pais e mães, com contatos), setores, aniversariantes,
fornecedores, eletricistas do CAE, listas de presença com check-in pelo celular, ramais e orçamentos. Explicação para quem usa no `README.md`.

- Repositório (público): https://github.com/Marketing-Eletrica-Bahiana/Controle_Pessoal
- Endereço publicado: https://marketing-eletrica-bahiana.github.io/Controle_Pessoal/
- Referência só para login com Google, organização do Firebase e identidade visual:
  Controle_Atividades (https://github.com/Marketing-Eletrica-Bahiana/Controle_Atividades).
  Não copiar funcionalidades dele nem usar outro projeto como referência.

## Como trabalhar neste projeto

- **Dois computadores (desde 26/11/2026).** A pessoa edita o projeto em dois PCs, e cada um tem a sua Claude, sem
  a memória do outro. O GitHub é o que junta os dois. Em todo pedido de alteração:
  1. Antes de mexer em qualquer arquivo: `git status` e `git pull` nesta pasta. Se houver mudança local sem commit
     ou o pull der conflito, parar e avisar a pessoa antes de continuar.
  2. Ler o "Histórico de alterações" no fim do `README.md` e as etapas abaixo, para saber o que foi feito no outro
     computador.
  3. Ao terminar: escrever a alteração no "Histórico de alterações" (data DD/MM/AAAA, o que mudou em linguagem
     simples, a mais recente primeiro), atualizar este arquivo, testar, fazer o commit e o `git push` para a
     `main`. Nada fica só no computador.
- Trabalhar em etapas. Ao fim de cada uma: testar, fazer o commit e enviar para a `main`.
- Toda a interface em português do Brasil. Nunca usar travessão nos textos da interface.
- Datas exibidas como DD/MM/AAAA e horas como HH:MM, no fuso `America/Bahia` (`js/lib/datas.js`).
- Nenhum e-mail da equipe em arquivo que vai para o repositório (código, documentação, testes).
  O repositório é público. Os cadastros ficam só no Firestore.
- Layout responsivo: o check-in é feito no celular durante os eventos.
- Manter este arquivo atualizado a cada etapa.

## Etapas

1. (Feita) Base: login com Google, conferência de `usuarios/{email}`, menu das abas, cabeçalho
   com nome, cargo e papel, aba Usuários completa, `firestore.rules`, README e publicação.
2. (Feita) Colaboradores e setores, importação de planilha e "Baixar lista" (ver "Colaboradores").
3. (Feita) Fornecedores e Eletricistas do CAE (ver "Fornecedores e eletricistas").
4. (Feita) Listas de presença e check-in (ver "Listas").
5. (Feita) Aniversariantes (ver "Aniversariantes").
6. (Feita) Dashboard e revisão geral (ver "Dashboard" e "Revisão").
7. (Feita) Pais e mães, contatos dos colaboradores e aba Ramal (ver "Pais e mães e Ramal").
8. (Feita) Desligados, excluir de vez, setinhas de ordem nas tabelas e contato nos aniversariantes (ver
   "Desligados, exclusão e ordem das tabelas").
9. (Feita em 24/11/2026, a pedido) "Desativar" colaborador virou "Desligar", com a data (ver "Desligar").
10. (Feita em 24/11/2026, a pedido) Pessoas da marca na ficha do fornecedor (ver "Pessoas da marca").
11. (Feita em 26/11/2026, a pedido) Edição em dois computadores: "Histórico de alterações" e "Editar em mais de um
    computador" no README, e a regra no topo deste arquivo.
12. (Feita em 26/11/2026, a pedido) Quadro "Informações Pessoais" na ficha do colaborador (ver "Informações
    Pessoais").
13. (Feita em 27/11/2026, a pedido) Parte "Participação" em Colaboradores e observações nos rankings dos
    aniversariantes (ver "Participação").
14. (Feita em 27/11/2026, a pedido) Bloco "Endomarketing e eventos" no Dashboard (ver "Dashboard").
15. (Feita em 27/11/2026, a pedido) Opção "Todas as lojas" na loja da lista e em "Loja inteira" (ver "Listas").
16. (Feita em 27/11/2026, a pedido) "Pais e mães" em Adicionar colaboradores dos convocados (ver "Listas").
17. (Feita em 27/11/2026, a pedido: "todas as listas de aniversariantes são Ações de Endomarketing") Os controles de
    aniversariantes contam como ações de endomarketing no filtro de tipo da aba Listas, na Participação e no bloco
    Endomarketing e eventos do Dashboard. O `tipo` gravado não muda (o controle depende dele): a regra é
    `ehAcaoDeEndomarketing` / `ehDoTipo` em `js/lib/listas.js` (com testes).
18. (Feita em 27/11/2026, a pedido: "abrir o nome da pessoa e colocar que não participou, em vez de não veio, e também
    um botão de outros e um campo de observação") Situação e observação no check-in (ver "Listas").
19. (Feita em 27/11/2026, a pedido: "me dê a opção de subir o excel em listas") "Importar planilha" em Convocados
    (ver "Listas").
20. (Feita em 27/11/2026, a pedido: "eu quero o botão de importar uma lista nesta parte aqui também", no Check-in)
    "Importar planilha" também no Check-in (ver "Listas").
21. (Feita em 27/11/2026, a pedido: cartões como os do Dashboard "na quantidade de pessoas que não participaram dos
    aniversários, tendo 'Não participou' 'Participou' e uma 'Outros' que são os nomes que tem Observação") Cartões e
    "Outros" nos aniversariantes (ver "Aniversariantes").
22. (Feita em 27/11/2026, a pedido: "adicionar alguma parte da lista que seja outras pessoas, como diretoria
    e prestadores de serviço, porque festa de final de ano contam com eles na lista de Check-In, e também a opção deles
    não participarem do sorteio"; depois: "na hora do Check-in eu coloque se vai fazer parte do sorteio ou não, porque
    quando eu baixar a lista, aí vai dizer se deve ou não participar") Em três partes: (a) aba "Outras pessoas" e
    regras novas; (b) essas pessoas nas listas; (c) sorteio marcado no check-in e na planilha. Escolhas dela: cadastro
    próprio (não só dentro da lista), sorteio só marcado e baixado (o sorteio é feito fora do site) e Diretoria e
    prestadores começando fora do sorteio. Ver "Outras pessoas".
23. (Feita em 27/11/2026, a pedido) Na importação de planilha da lista, quem não foi achado vem marcado para ser
    cadastrado em Outras pessoas (com o grupo escolhido na linha) e entrar na lista; desmarcado, fica de fora (ver
    "Listas").
24. (Feita em 10/12/2026, a pedido: "uma forma de encontrarmos facilmente todos os funcionários que completam 5, 10, 15
    e 20 anos de empresa no ano selecionado") Parte "Tempo de casa" em Aniversariantes (ver "Tempo de casa").
25. (Feita em 10/12/2026, a pedido: "Preciso da possibilidade de excluir uma pessoa de uma lista. Por exemplo, caso eu
    insira a pessoa sem querer, preciso excluir ela dessa lista sem prejuízos") Tirar da lista com "Desfazer" (ver
    "Listas").
26. (Feita em 10/12/2026, a pedido: "também preciso que seja possível adicionar mais de um participante por vez,
    buscando e selecionando") Vários de uma vez no "Adicionar participante não convocado" (ver "Listas").
27. (Feita em 23/12/2026, a pedido: "eu quero a opção de subir arquivos de fornecedores. A partir de janeiro vamos
    adicionar mais informações para ter controle de verbas dos fornecedores durante o ano. [...] adicionar para cada
    fornecedor as verbas linkada a marca, e eu quero que cálculos de soma e subtração sejam feitos automaticamente")
    Verbas e arquivos dos fornecedores (ver "Verbas e arquivos dos fornecedores").
28. (Feita em 28/12/2026, a pedido: "preciso de uma lista com o ramal de todas os colaboradores e setores que tem um
    numero de telefone fixo na elétrica bahiana (salvador, lauro e aracaju) [...] faça o link com a lista atual de
    colaboradores da elétrica bahiana e não traga os ramais de quem por ventura não esteja nesta lista. pode vincular
    esses numeros aos respectivos colaboradores e setores no site") Aba Ramal preenchida (ver "Ramais").
29. (Feita em 29/12/2026, a pedido: "essa parte de Ramal, eu quero que você remova e mude para 'Orçamentos'. E também me
    dê a opção de subir arquivos, e também a parte de BI para comparar orçamentos feitos"; perguntado, respondeu "levar
    para Lista de colaboradores e coloque na tabela principal aparecendo cada Ramal" e "Propostas de empresas") A aba
    Ramal saiu, os ramais foram para a tabela de Colaboradores (ver "Ramais") e entrou a aba Orçamentos (ver
    "Orçamentos").
30. (Feita em 29/12/2026, a pedido: "corrija a margem de todo site, porque a parte Orçamentos corta") Largura do site e
    menu (ver "Largura e menu" em "Identidade visual").
31. (Feita em 29/12/2026, a pedido, com um print do bloco "2026": "eu quero que essa seja uma lista suspensa") Cada ano da
    aba Listas abre e fecha (ver "Listas").

A pessoa autorizou fazer as etapas 2 a 6 em sequência, sem pedir aprovação entre elas, depois de
conferida a integração da Etapa 1.

## Tecnologia

- Site estático, sem etapa de build: HTML, CSS e ES modules. Nada de React, Vite ou npm no site.
- Bibliotecas por CDN, declaradas no import map de `index.html`:
  - Firebase 13.1.0 (gstatic): `firebase/app`, `firebase/auth`, `firebase/firestore`.
  - SheetJS 0.20.3 (`https://cdn.sheetjs.com/`), como `xlsx`, carregado só quando precisa.
  - Chart.js 4.6.1 (jsDelivr), como `chart.js`, carregado só no Dashboard e nos Orçamentos.
- Ícones Lucide gerados em `js/ui/icones.js` (só os usados; ver o comentário do arquivo).
- Testes com o executor do próprio Node 24 (`npm test`), sem pacotes, para `js/lib/`.
- Publicação por GitHub Actions (`.github/workflows/publicar.yml`): roda os testes, copia
  `index.html`, `404.html`, `.nojekyll`, `css/`, `js/`, `fontes/` e `marca/` para o site.
  `404.html` leva endereços sem `#` para a rota certa.
- Versão nos endereços (27/11/2026): o GitHub Pages guarda cada arquivo 10 minutos no navegador, e uma página aberta
  durante uma publicação juntou `js/lib/listas.js` antigo com a tela nova de Listas ("Algo deu errado"). Agora o
  `publicar.yml` roda `.github/versionar.mjs`, que no `_site/index.html` (só na cópia publicada; o repositório não
  muda) põe `?v=<commit>` no `app.js`, nos dois `.css` e, pelo import map, em todos os módulos de `js/`. Se o trecho
  esperado não estiver no `index.html`, a publicação para. Mesmo assim, uma página aberta antes da publicação ainda pode
  misturar versões ao abrir outra aba: `app.js` reconhece o erro (`ehErroDeVersao` em `js/lib/erros.js`, SyntaxError de
  export/import) e recarrega a página uma vez (`recarregarPorVersao`: não repete em menos de 1 minuto e não recarrega
  sem internet, por causa do check-in); senão mostra "O Controle Pessoal foi atualizado. Recarregue a página...".
- Endereços com `#/` (`js/lib/rotas.js`). Cada aba carrega o próprio arquivo de `js/telas/` só
  quando é aberta (`TELAS` em `js/app.js`). Cada tela exporta `montar(raiz, { pessoa, params })`
  e devolve uma função que para os ouvintes ao sair da tela.
- Caminhos de arquivos sempre relativos (`marca/...`, `css/...`), para funcionar em
  `/Controle_Pessoal/` e em `localhost`.

## Organização do código

- `js/dados/banco.js`: único módulo que importa o Firebase. Funções por caminho em texto
  (`ouvirColecao`, `ouvirDocumento`, `lerColecao`, `lerGrupo`, `contar`, `definir`, `atualizar`,
  `apagar`, `gravarLote`, `transacao`, `agora`, `incluirNaLista`, `tirarDaLista`, `paraBytes`, `deBytes`). Devolve objetos
  `{ id, ...campos }` com Timestamps já como `Date`.
- Firestore com cache no aparelho (`persistentLocalCache`): o check-in funciona com internet fraca.
  Ao sair, espera as gravações pendentes (até 4 s; se não der, avisa e não sai) e apaga o cache.
- `js/dados/fontes.js`: um ouvinte por coleção compartilhado entre as telas (`fonte`,
  `ouvirFontes`), parado ao sair.
- `js/lib/`: regras puras com testes. `js/ui/`: `dom.js` (`el`, `icone`; nunca innerHTML com
  dados), `componentes.js` (botões, janelas, avisos, campos, tabela que vira cartões no celular,
  indicadores), `marca.js` (logos, mascotes, fundo de impacto).
- Permissões em `js/lib/papeis.js` (`pode(pessoa, acao)`), iguais às regras.

## Firebase

Projeto `controle-pessoal-eb`: login com Google ativo; domínios autorizados incluem `localhost`
e `marketing-eletrica-bahiana.github.io`; Firestore com regras publicadas. A configuração web
fica em `js/config.js` (não é segredo; quem protege os dados são as regras).

## Dados no Firestore

Nomes exatos (as regras dependem deles):

- `usuarios/{email em minúsculas}`: `nome`, `cargo`, `papel` (`"admin"` | `"organizador"`),
  `ativo`. O app grava só esses quatro campos. Cadastro novo em transação ("Essa pessoa já está
  cadastrada.").
- `colaboradores/{id}`: `nome`, `setor` (nome do setor), `loja` (`"Salvador (Matriz)"`,
  `"Lauro de Freitas"` ou `"Aracaju"`; `LOJAS` em `js/config.js`), `cargo`, `lideranca`
  (`"Gerente"`, `"Coordenador"`, `"Supervisor"` ou `""`), `nascimentoDia` e `nascimentoMes` (números ou null; o
  ano nunca é guardado, LGPD), `admissao` (`"AAAA-MM-DD"` ou null), `paiOuMae` (`"Pai"`, `"Mãe"` ou `""`),
  `telefone` (só números com DDD, 10 ou 11), `email` (o de contato, minúsculas), `emailInstitucional` (o da empresa,
  minúsculas, `""` quando a pessoa não tem; desde 21/12/2026), `desligamento` (`"AAAA-MM-DD"` ou null),
  `informacoesPessoais` (`{ pet, familia, sonhos, time, hobby }`, textos de até 300 letras), `ramal` (só números, ex.
  `"3159"`) e `telefoneFixo` (fixo da empresa, só números com DDD, 10; desde 28/12/2026, ver "Ramais"), `ativo`,
  `criadoEm`, `atualizadoEm`. IDs automáticos. Cadastro antigo pode não ter `paiOuMae`, `telefone`, `email`,
  `emailInstitucional` e `informacoesPessoais`: o código trata como vazio e os campos aparecem quando a pessoa é salva.
- `setores/{id}`: `nome`, `gerentes`, `coordenadores` e `supervisores` (listas de IDs de
  colaboradores), `ramais` (lista de `{ id, nome, loja, ramal, telefoneFixo }`, os números que são do setor e não de
  uma pessoa; desde 28/12/2026). Setor sem `ramais` é tratado como lista vazia. Setor antigo pode não ter `coordenadores`: o código trata como lista vazia e o
  campo aparece quando alguém entra nele. ID tirado do nome sem acentos (`"recursos-humanos"`),
  para a importação nunca duplicar setor.
- `fornecedores/{id}`: `nome` (marca), `contatoNome`, `contatoEmail`, `contatoTelefone`
  (`"(71) 3333-4444"`), `ativo`, `criadoEm`, `pessoas` (lista de `{ id, nome, funcao, telefone, email }`; `funcao`
  é `"Palestrante"`, `"Consultor Técnico"` (desde 16/12/2026, a pedido: "na questão dos que vem para dar o treinamento,
  preciso que adicione Consultor Técnico"), `"Representante"` ou `"Convidado"`, na ordem de `FUNCOES_DO_FORNECEDOR`;
  a mensagem de erro sai de `ESCOLHA_A_FUNCAO`; telefone só com números). Só o nome é obrigatório. Marca
  antiga não tem `pessoas`: o código trata como lista vazia.
- `verbas/{id}` (Etapa 27, só admin lê e grava): `fornecedorId`, `tipo` (`"verba"` ou `"gasto"`), `valor` (centavos,
  número inteiro, sempre positivo), `data` (`"AAAA-MM-DD"`), `descricao`, `criadoPor` (nome), `criadoEm`, `atualizadoEm`.
- `orcamentos/{id}` (Etapa 29, só admin lê e grava): `nome`, `categoria` (de `CATEGORIAS_DE_ORCAMENTO`), `data`
  (`"AAAA-MM-DD"`), `observacao`, `propostas` (lista de `{ id, empresa, valor em centavos, prazo, pagamento, observacao }`),
  `escolhida` (id da proposta ou `""`), `criadoPor` (nome), `criadoEm`, `atualizadoEm`.
- `arquivosFornecedores/{id}` (Etapa 27, só admin lê e grava; desde a Etapa 29 guarda também os dos orçamentos):
  `fornecedorId` ou `orcamentoId` com `propostaId` (`""` = do orçamento inteiro), `nome`, `tamanho` (bytes), `partes`
  (quantas), `pronto` (só `true` depois da última parte), `enviadoPor` (nome), `criadoEm`. O conteúdo fica em
  `arquivosFornecedores/{id}/partes/{0000, 0001...}`, campo `dados` (Bytes, até 900 KB).
- `eletricistas/{id}`: `nome`, `whatsapp` (só números com DDD, 10 ou 11), `vendedorId`,
  `vendedorNome`, `dataCadastro` (Timestamp), `ativo`, `cpf` (11 números ou vazio) e `cadastradoNoCae` (`"Sim"`,
  `"Não"` ou vazio), desde 16/12/2026. Cadastro antigo não tem os dois últimos (o código trata como vazio) e pode ter
  `consentimentoLgpd` e `dataConsentimento`, da autorização LGPD que saiu em 16/12/2026: não são mais lidos nem gravados.
- `outrasPessoas/{id}`: `nome`, `grupo` (`"Diretoria"`, `"Prestador de serviço"` ou `"Outro"`), `empresa` (empresa ou
  função, pode ser vazio), `ativo`, `criadoEm`. Etapa 22; regra `read: ativo()`, `write: admin()`.
- `listas/{id}`: `nome`, `tipo`, `data` (`"AAAA-MM-DD"`), `loja` (uma das lojas, `"Todas as lojas"` ou
  `"Outro local"`), `local`, `fornecedores` (IDs das marcas), `status` (`"aberta"` |
  `"encerrada"`), `criadoPor` (nome de quem criou), `criadoEm`.
- `listas/{id}/presencas/{id}`: `tipoPessoa` (`"colaborador"` | `"eletricista"` | `"fornecedor"` | `"outro"` |
  `"convidado"`), `pessoaId` (vazio para fornecedor e convidado), `nome`, `detalhe` (setor e loja;
  "Vendedor: Nome"; nome da marca; "Convidado"; empresa ou função), `grupo` (só em `"outro"`), `sorteio` (só depois
  que alguém toca no botão Sorteio), `cpf`, `telefone`, `cadastradoNoCae`, `ultimoEvento` (só no Treinamento CAE,
  vindos da planilha de inscrição), `fornecedorId`,
  `convocado`, `presente`, `horaCheckin`, `checkinPor` (nome de quem fez o check-in). Colaborador, eletricista e outra
  pessoa usam o ID `colaborador_{id}`, `eletricista_{id}` e `outro_{id}`: a mesma pessoa nunca entra duas vezes.
  Convocado na tela e nas contas é `ehConvocado(p)` (`js/lib/listas.js`): o campo `convocado` ou `tipoPessoa`
  `"fornecedor"` / `"outro"`, que contam sempre como convocados (10/12/2026, a pedido: "se eu coloco uma pessoa em uma
  lista, seja ela de Outras pessoas ou Fornecedores, ela é convocada"). O gravado continua `false` quando a pessoa
  entra pelo check-in (a regra do organizador exige `convocado == false` ao criar), por isso nunca ler `p.convocado`
  direto.
- O app só grava os campos acima (as regras publicadas podem conferir os nomes).

## Colaboradores (Etapa 2)

Tela em `js/telas/colaboradores.js` (janelas em `js/telas/colaboradores/formularios.js`), regras em
`js/lib/colaboradores.js` e `js/lib/importacao.js` (com testes), gravação em
`js/dados/colaboradores.js`.

- Endereços: `#/colaboradores` (lista geral), `#/colaboradores/setores` (cartões),
  `#/colaboradores/setores/{id}` (setor aberto; `__sem-setor` para quem não tem setor) e
  `#/colaboradores/pais-e-maes`, `#/colaboradores/participacao`, `#/colaboradores/desligados` e
  `#/colaboradores/ficha/{id}`. Os filtros ficam
  guardados enquanto a pessoa navega.
- Lista: busca por nome; filtros setor, loja, liderança e situação (ativos por padrão).
- Setor do colaborador é texto; casa com `setores` pelo nome sem diferenciar maiúsculas e
  acentos. Setor novo é criado ao salvar ou importar.
- Hierarquia: Gerente > Coordenador > Supervisor, cada nível opcional. `NIVEIS_DE_LIDERANCA` em
  `js/lib/colaboradores.js` é a única lista dos níveis (valor, plural, campo no setor e ícone), na
  ordem hierárquica; formulário, filtro, janela de responsáveis, importação e exibição saem dela.
- Liderança e setores andam juntos: mudar liderança ou setor no cadastro inclui ou tira o ID das
  listas do setor (`ajustesDeLideranca`, só quando muda). Definir responsáveis no setor (qualquer
  colaborador ativo, de qualquer setor) acerta a liderança das pessoas envolvidas para o nível mais
  alto que ocupam (`liderancasAoDefinirResponsaveis`). Responsáveis desativados não aparecem.
- Exibição da liderança (`js/telas/colaboradores/lideranca.js`): cartões do setor, setor aberto e
  Dashboard, sempre na ordem hierárquica e sem o título de nível vazio. Setor sem ninguém não mostra
  o quadro nos cartões; o setor aberto avisa "Ninguém definido como responsável".
- Desligar em vez de apagar (janela com a data; ver "Desligar"). Só quem já está em Desligados pode ser excluído de
  vez (ver "Desligados, exclusão e ordem das tabelas"). Nome repetido não é aceito no cadastro.
- Importação (`js/ui/importador.js`, a mesma janela serve para eletricistas): arquivo, aba e
  linha dos títulos achados sozinhos; a pessoa confere a coluna de cada campo (com exemplos);
  prévia com novos, já existentes (mesmo nome sem acentos), repetidos, sem nome e avisos por linha.
  Quem já existe só recebe os campos preenchidos ("Atualizar quem já existe" pode ser desmarcado).
  Liderança reconhece Gerente, Coordenador/Coordenadora e Supervisor/Supervisora; "não" tira a
  liderança e a pessoa sai da lista do setor; célula vazia não muda nada. Mudar de nível ou de setor
  pela planilha também tira a pessoa da lista antiga.
  Datas do Excel chegam como número de série. Grava em lotes de 450.
  CSV: `lerTextoDoCsv` (`js/lib/importacao.js`) acerta os acentos do UTF-8, com ou sem BOM (Google Planilhas
  e "CSV UTF-8" do Excel), do ANSI do Windows (CSV comum do Excel) e do UTF-16 com BOM.
- "Substituir a lista atual pela planilha" (opção da prévia, só em colaboradores, desmarcada por padrão):
  quem está ativo e não está na planilha (`ausentes` de `prepararImportacao`) é desativado, nunca apagado,
  porque presenças, controles de aniversário, vendedores dos eletricistas e líderes dos setores guardam o ID.
  Quem está na planilha é atualizado (mesmo com "Atualizar quem já existe" desmarcado) e volta a ficar ativo.
  A prévia lista quem sai (até 30 nomes) e quem volta (`avisosDaSubstituicao`), avisa em vermelho se mais da
  metade dos ativos sairia, e há confirmação antes de gravar (`confirmar` na config do importador). Planilha sem
  nenhum nome não desativa ninguém. Não há "excluir todos": um nome corrigido vira cadastro novo e o antigo fica
  desativado com o histórico dele.
- "Baixar lista" exporta o que está filtrado na tela (`Colaboradores [setor] [loja] DD-MM-AAAA.xlsx`),
  com colunas que voltam certinho na importação (menos "Pai ou mãe", que só vem da lista oficial).
- SheetJS só grava a planilha (sem cor no cabeçalho: a versão gratuita não pinta células).

## Fornecedores e eletricistas (Etapa 3)

- Fornecedores (`js/telas/fornecedores.js`, regras em `js/lib/fornecedores.js`): cartões com busca e
  situação; ficha `#/fornecedores/{id}` com contato, "Pessoas da marca" (ver "Pessoas da marca") e o bloco
  "Participações". Marca repetida (sem diferenciar acentos) não é aceita.
- Eletricistas (`js/telas/eletricistas.js`, janelas em `js/telas/eletricistas/formulario.js`,
  regras em `js/lib/eletricistas.js`): busca por nome, filtro por vendedor (pelo nome gravado) e
  situação; ficha `#/eletricistas/{id}`; "Baixar lista" com colunas que voltam na importação.
- CPF e "Já é cadastrado no CAE?" (16/12/2026, a pedido, na importação de eletricistas: "preciso que tenha lá a parte
  de CPF, e se já é cadastrado no CAE"): campos no formulário (CPF com `mascararCpf`, opcional; seleção "Não
  informado"/Sim/Não), na ficha, na coluna "Cadastrado no CAE" da tabela, na importação (`CAMPOS_DA_PLANILHA` com os
  títulos do formulário de inscrição nos sinônimos; "Já é cadastrado no CAE?" vem antes de "Data de cadastro" para a
  busca por títulos parecidos não errar) e em `CABECALHO_DA_LISTA`/`linhaDaLista` (CPF depois do WhatsApp, cadastro no
  CAE depois do Vendedor). `validarEletricista`: CPF precisa de 11 números (`normalizarCpf`, em `js/lib/contato.js`
  com `formatarCpf` e `mascararCpf`) e não pode ser de outro eletricista. Importação: CPF incompleto, de outro
  eletricista ou repetido na planilha fica em branco com aviso; a resposta do CAE só vale Sim ou Não (`lerSimOuNao`,
  em `js/lib/texto.js`, também usado na planilha da lista).
- WhatsApp aceito com ou sem máscara, +55 ou 0 na frente; guardado só com números; exibido como
  `(71) 99999-9999`; botão abre `https://wa.me/55...`. WhatsApp repetido em outro cadastro não
  é aceito.
- LGPD: até 16/12/2026 havia a caixa "O eletricista autorizou o uso dos dados para contato da Elétrica Bahiana
  (LGPD)", sem a qual o WhatsApp não era salvo (`consentimentoLgpd`, `dataConsentimento`, coluna "Autorizou LGPD" na
  importação e na planilha, opção "Todos autorizaram"). A pedido ("tire a questão da LGPD. Infelizmente isso vai
  precisar passar por mudanças no futuro"), tudo isso saiu: o WhatsApp é salvo sempre (formulário e importação, com a
  conferência de DDD e de dono), e os dois campos não são mais gravados nem mostrados; cadastros antigos guardam o que
  tinham. O assunto pode voltar no futuro com outra forma: perguntar antes de reconstruir.
- Vendedor: campo com sugestões (`js/ui/escolherPessoa.js`) entre colaboradores ativos, os do
  setor comercial primeiro (`ehSetorComercial`: nome do setor com "comercial" ou "venda").
- Admin e organizador cadastram; só admin edita, desativa e importa. O cadastro devolve o ID na
  hora e espera o servidor por até 3,5 s: sem internet, fica no aparelho e sobe depois (para o
  check-in).
- Importação: vendedor achado pelo nome (igual, ou um só colaborador com todas as palavras); sem
  achar, o nome fica só como texto. WhatsApp entra quando tem DDD e não é de outro eletricista.

## Listas (Etapa 4)

Tela em `js/telas/listas.js` (visão geral e página da lista) com as partes em `js/telas/listas/`
(`checkin.js`, `convocados.js`, `resumo.js`, `formulario.js`, `historico.js`); regras em
`js/lib/listas.js` (com testes); gravação em `js/dados/listas.js`.

- Endereços: `#/listas`, `#/listas/{id}` (abre no check-in se aberta, no resumo se encerrada),
  `#/listas/{id}/checkin`, `/convocados` e `/resumo`.
- Visão geral separada por ano (17/12/2026, a pedido: "separe por ano, senão vai ficar as listas de 2027 juntas da de
  2026"): `listasPorAno` (`js/lib/listas.js`, com teste) agrupa o resultado de `filtrarListas`, o ano mais novo
  primeiro e "Sem data" no fim; cada ano é um `details.grupo-do-ano` (Etapa 31) com a barra (ano, quantidade e seta) e a
  sua `.grade-cartoes`. Começa fechado, menos o ano com lista aberta (`anoComecaAberto`, com teste; decisão minha, para o
  check-in não ficar escondido); com busca ou filtro, todos vêm abertos. O que a pessoa abriu ou fechou fica em
  `anosEscolhidos` enquanto ela navega. O título do cartão é `h3` (o do ano é o `h2`). O filtro "Ano" continua igual.
- Tipos: Treinamento CAE, Treinamento Comercial, Evento, Ação de Endomarketing, Outro (os dois de
  aniversário entram na Etapa 5). "Outro local" pede o local.
- Loja da lista (`LOCAIS` em `js/lib/listas.js`): as três lojas, "Todas as lojas" (`TODAS_AS_LOJAS`, Etapa 15, a pedido,
  para ações e eventos das três lojas juntas; o local continua opcional) e "Outro local". As regras do Firestore não
  conferem esse campo. "Loja inteira" em Convocados também tem "Todas as lojas", que traz todos os colaboradores
  ativos, até quem está sem loja (`ehDaLoja`).
- "Adicionar colaboradores" tem quatro modos: Um a um, Setor inteiro, Loja inteira e Pais e mães (Etapa 16, a pedido:
  "puxar a lista de pais e mães"). Os três por grupo saem de `GRUPOS` em `js/telas/listas/convocados.js` (rótulo,
  opções, ajuda e texto de vazio) e de `colaboradoresDoGrupo` (`js/lib/listas.js`, com teste). Pais e mães: "Pais e
  mães" (`PAIS_E_MAES`, os dois), "Só os pais" ou "Só as mães", pelo `paiOuMae` do cadastro, só ativos, como em
  Colaboradores > Pais e mães. No celular os quatro botões ficam em duas linhas.
- "Importar planilha" em Convocados (Etapa 19, só admin) e no Check-in (Etapa 20, só admin, ao lado de "Adicionar
  participante não convocado" em `.checkin__botoes`, que no celular vira coluna; aparece também na lista encerrada,
  porque o admin pode mexer nela): `abrirPlanilhaNaLista` (`js/telas/listas/planilha.js`) usa o
  mesmo `abrirImportador` dos colaboradores, que ganhou `indicadores`, `situacoes`, `textoDoBotao` e `textoDoFim`
  opcionais. Colunas (`CAMPOS_DA_PLANILHA_DA_LISTA`): Nome (obrigatória), "Participou?" (Sim/X/1/Presente, Não/Faltou,
  Outros; `lerParticipou`) e Observação. Regras em `js/lib/planilhaDaLista.js` (com testes):
  `acharPessoaDaPlanilha` (nome igual em colaborador ativo, desligado, eletricista ativo ou desativado; senão um só
  colaborador ou eletricista ativo com todas as palavras, com aviso "Nome parecido"), `prepararPlanilhaDaLista`
  (situações novo, existente, naoEncontrado, repetido, ignorado), `operacoesDaPlanilhaDaLista` (gravadas em lote por
  `importarPlanilhaNaLista`). Todo mundo entra como convocado; "Participou" grava `presente: true` sem hora (a planilha
  não diz) e `checkinPor` = quem importou. Quem já está na lista só muda no que a planilha disser (vazio não apaga).
  Opção: "Quem está na planilha participou" (marcada quando a data da lista já passou). A antiga opção "Incluir quem
  não está no cadastro como convidado" saiu em 27/11/2026 (Etapa 23); convidado que já está na lista continua sendo
  achado pelo nome.
- Não achados (Etapa 23, 27/11/2026, a pedido: "se aparecer assim [Não achado], eu quero que você adicione em outras
  pessoas. E também deixe um botão para eu marcar ou desmarcar para adicionar ou não"): com
  `cadastrarNaoAchados: true` (a tela passa quando `outrasPessoas` não está em `indisponiveis`), cada "Não achado" vem
  com `adicionar: true` e `grupo: "Outro"`; a coluna "Outras pessoas" da prévia tem a caixa "Cadastrar" e a escolha do
  grupo. As escolhas ficam num `Map` linha → `{ adicionar, grupo }` (`opcoes.escolhas`) e sobrevivem quando a prévia
  é refeita. `operacoesDaPlanilhaDaLista` (agora recebe `agora`) grava `outrasPessoas/{novoId}` (nome, grupo, empresa
  vazia, ativo, criadoEm) e a presença `outro_{id}` com a situação e a observação da planilha; desmarcado fica de
  fora. `contarNaoAchados` dá `{ cadastrar, deFora }` para os números do topo ("Novos em Outras pessoas", "Ficam de
  fora"). `abrirImportador` passa `{ atualizar }` como segundo argumento de `celula`: a caixa chama `atualizar()` e os
  números do topo e o botão são refeitos sem redesenhar a tabela.
- Inscrição no Treinamento CAE (16/12/2026, a pedido: "nos treinamentos do CAE, eu preciso adicionar as colunas de
  informações do C ao F", do formulário com Carimbo de data/hora, Nome Completo, "CPF, caso deseje o certificado",
  "Telefone para contato", "Você já é cadastrado no CAE?" e "Esteve no último evento?"). Só em lista com tipo
  `"Treinamento CAE"` (`ehTreinamentoCae`): `camposDaPlanilhaDaLista(lista)` junta `CAMPOS_DA_PLANILHA_DO_CAE` (com os
  títulos do formulário nos sinônimos) aos campos de sempre. `lerDadosDoCae` (`js/lib/planilhaDaLista.js`, com testes):
  CPF só com os 11 números (incompleto fica como veio, com aviso), telefone por `normalizarWhatsapp` (idem), as duas
  perguntas viram "Sim"/"Não" quando claras (senão o texto, até 60 letras). Gravado na presença em `cpf`, `telefone`,
  `cadastradoNoCae` e `ultimoEvento` (nova: todos os que a planilha tem; já na lista: `mudancaNaPresenca` só muda o
  que veio preenchido e é diferente). `CAMPOS_DO_CAE` em `js/lib/listas.js` (`rotulo` = título nas planilhas, `curto` =
  nas telas), `valorDoCae` (CPF e telefone com máscara), `temDadosDoCae`; `dadosDoCae` (`js/telas/listas/cae.js`)
  mostra em Convocados (coluna "Inscrição no CAE") e na janela do nome no check-in. Planilhas: a tela pede
  `{ sorteio: true, cae: ehTreinamentoCae(l) }`; as colunas do CAE vêm antes de "Participa do sorteio". O telefone
  fica só na presença (não vai para o WhatsApp do cadastro do eletricista). Perguntado
  em 16/12/2026, a pessoa decidiu que, no Treinamento CAE, quem não é achado continua indo para Outras pessoas (não
  vira eletricista novo).
- Admin cria, edita, encerra, reabre e exclui (apaga as presenças junto, com confirmação). Nova
  lista abre direto em Convocados.
- Convocados (admin): colaboradores um a um, setor inteiro ou loja inteira (só ativos e quem ainda
  não está); eletricistas (busca, filtro por vendedor, "Marcar todos os mostrados"); pessoa de
  fornecedor (marca + nome, várias seguidas). A marca entra sozinha em `fornecedores` da lista.
- Tirar da lista (Etapa 25, só admin, porque as regras só deixam o admin apagar presenças): lixeira na tabela de
  Convocados (que ganhou busca pelo nome, campo fixo e tabela refeita à parte para não perder o foco) e botão "Tirar da
  lista" (`perigo-claro`, à esquerda) na janela aberta pelo nome no check-in. Os dois usam `tirarDaLista`
  (`js/telas/listas/tirar.js`): confirmação com `textoDeTirarDaLista` (o que sai junto: check-in com a hora, situação,
  observação), `removerPresenca` e aviso com "Desfazer" (`avisar(texto, { acao })`, botão
  `.aviso-flutuante__acao`, 10 s), que chama `devolverPresenca` (grava `dadosParaDevolver(p)` no mesmo ID). Não mexe
  no cadastro nem em `fornecedores` da lista (a marca pode ter sido escolhida no Editar); quem a planilha cadastrou em
  Outras pessoas continua lá.
- Check-in (admin e organizador, celular): busca grande, filtros Todos/Faltam/Presentes, contador
  "presentes / convocados" (convocados presentes sobre convocados) e "+ N não convocados", barra
  presa no topo (abaixo do cabeçalho, medido em `--altura-cabecalho`). Botão grande; "Desfazer".
  Ao vivo por `onSnapshot`; não espera o servidor (cache do aparelho) e mostra "Enviando..."
  enquanto há gravação pendente. Após check-in pela busca, a busca é limpa. Lista encerrada não
  aceita check-in (tela e regras).
- Situação no check-in (Etapa 18): o nome vira botão (com lápis) e abre `abrirSituacao` (`js/telas/listas/checkin.js`):
  Participou, Não participou, Outros ou Sem marcação (`SITUACOES_DO_CHECKIN`) e observação até 300 letras. Grava em
  `status` ("participou", "nao_participou", "outros" ou "") e `observacao`, com `marcarSituacao`
  (`js/dados/listas.js`, `mudancaDeSituacao`: Participou = check-in, mantém a hora de quem já tinha; as outras tiram o
  check-in). O botão Check-in e o Desfazer também gravam `status`. `situacaoNoCheckin`: o check-in vale mais que o
  status. As regras já deixavam o organizador mudar `status` e `observacao` na lista aberta; na encerrada, só o admin
  abre o nome (`gerenciarListas`). Lista encerrada sem marcação mostra "Não participou" (era "Não veio").
- Onde aparece: etiqueta e observação na linha do check-in; Resumo (Ausentes com Situação e, se houver, Observação; as
  marcas dizem "(não participou)"); ficha da pessoa (`resultadoNaLista` devolve "Não participou" ou "Outros", com a
  observação embaixo); "Baixar lista completa" ganhou as colunas Situação e Observação (no fim; "Baixar presentes"
  não muda, por causa do sorteador). "Outros" não é falta: `contaComoFalta` (ranking da Participação), "Do setor
  comercial, faltou" do Resumo e do Dashboard. Os presentes continuam contados por `presente`.
- "Adicionar participante não convocado": colaborador ou eletricista cadastrado (quem já está na
  lista só recebe o check-in), eletricista novo (o mesmo formulário do cadastro) ou convidado só com o nome.
  Entra com `convocado: false` e já presente. "Já cadastrado" (Etapa 26) marca várias pessoas: caixas de marcar na
  busca (até 30 resultados; quem já está presente vem marcado e travado), `escolhidos` (`Map` "tipo_id" → presença)
  guardado ao trocar a busca e o modo, pílulas com X (o espaço fica reservado com uma dica, para a janela não pular) e
  "Adicionar com check-in". `separarParticipantes` (`js/lib/listas.js`, com teste) usa as presenças de agora: novos
  vão por `adicionarNaoConvocado`, quem já está sem check-in por `marcarPresenca`, quem já está presente fica de fora;
  `avisoDosParticipantes` monta o aviso. Grava sem esperar o servidor, como o check-in (vale para o organizador).
- Resumo: convocados, convocados presentes (com %), ausentes, não convocados que vieram, pessoas
  enviadas por marca. Treinamento Comercial destaca quem do setor comercial (setor atual do
  cadastro) foi convocado e faltou.
- Planilhas (admin e organizador): "Baixar presentes" (Nome, Tipo, Detalhe, Hora do check-in; a
  primeira coluna é Nome para o sorteador) e "Baixar lista completa" (mais Convocado, Presente e
  quem fez o check-in). Nome: `[lista] DD-MM-AAAA presentes.xlsx` / `... completa.xlsx`.
- Histórico nas fichas de colaborador e eletricista: consulta em grupo de `presencas` por
  `pessoaId` (índice em `firestore.indexes.json`, passo a passo no README); sem o índice, lê lista
  por lista pelo ID previsível. Resultado: Compareceu, Faltou, Veio sem convite, Ainda não chegou.
- Participações na ficha da marca: listas com a marca em `fornecedores` e quem ela enviou (consulta
  por `fornecedorId` em cada lista).

## Aniversariantes (Etapa 5)

Telas em `js/telas/aniversariantes.js` (mês) e `js/telas/aniversariantes/` (`controle.js`,
`historico.js`, `comum.js`); regras em `js/lib/aniversariantes.js` (com testes); gravação em
`js/dados/aniversariantes.js`.

- Endereços: `#/aniversariantes` (mês escolhido, abre no mês atual, guardado ao navegar),
  `#/aniversariantes/tempo-de-casa` (Etapa 24), `#/aniversariantes/historico` e `#/aniversariantes/controle/{id}`. Uma lista de aniversário
  aberta pela aba Listas vai direto para a tela de status (nunca para o check-in comum).
- Do mês: colaboradores ativos com `nascimentoMes` do mês, por dia. De empresa: ativos com mês de
  admissão igual e pelo menos um ano de casa no ano escolhido (mostra "N anos"). Quem faz hoje
  ganha a faixa "Hoje tem festa!" e a etiqueta "Hoje!".
- Controle do mês (só admin gera): lista em `listas` com ID previsível
  `aniversariantes-AAAA-MM` ou `aniversario-empresa-AAAA-MM`, nome "Aniversariantes de
  Novembro/2026" ou "Aniversário de empresa de Novembro/2026", `data` no dia 1, `loja` vazia.
  Gerado em transação: não gera duas vezes. Todos entram como convocados com `status:
  "pendente"` e `observacao: ""`. Quem virou aniversariante depois (cadastro novo) entra pelo botão
  "Incluir que faltam".
- Status (admin e organizador, lista aberta): Pendente, Participou, Não participou. `presente`
  acompanha "Participou"; `horaCheckin` e `checkinPor` guardam quando e quem marcou. Observação até
  300 letras, salva ao sair do campo; o texto em edição não é apagado por mudanças que chegam.
- "Outros" (Etapa 21) não é um status gravado: `categoriaDoAniversario` (`js/lib/aniversariantes.js`, com testes)
  põe em "outros" quem não está como Participou e tem observação (Não participou ou Pendente); Participou com
  observação continua Participou (confirmado pela pessoa em 27/11/2026: "Outros" é quem não participou com um motivo).
  `contarCategorias` alimenta: na tela do mês, os cartões de cada controle (Participou com % do controle, Não
  participou "sem observação", Outros "com observação" e Pendentes só quando > 0; `indicadores--tres` com três), a
  etiqueta "N pendentes" e a coluna Status (etiqueta "Outros" `marinho` e a observação embaixo); na tela do
  controle, os cinco cartões (`indicadores--cinco`) e o filtro "Outros". Histórico, rankings, Participação e a
  planilha continuam pelo status gravado.
- Histórico: por colaborador, os meses com o status (chips) e as observações, filtros de ano e tipo, e os rankings
  dos 10 que mais ficaram com "Participou" e com "Não participou", com as observações (ver "Participação").
- Planilha do mês (`Aniversariantes Mês-AAAA.xlsx`): abas "Aniversariantes" e "Aniversário de
  empresa" com o status do controle ("Controle não gerado" quando não existe). O controle também
  tem "Baixar planilha" própria.

## Tempo de casa (Etapa 24)

- Parte "Tempo de casa" da aba Aniversariantes (`js/telas/aniversariantes/marcos.js`, aba entre "Do mês" e
  "Histórico" em `cabecalhoDaAba`). Regras em `js/lib/aniversariantes.js` (com testes): `MARCOS_DE_CASA` (`[5, 10, 15,
  20]`, a única lista dos marcos: para incluir 25 ou 30, é só acrescentar), `ehMarcoDeCasa`, `marcosDeCasa`
  (ativos com `admissao`, anos = ano escolhido menos o ano da admissão, na ordem das datas no ano), `filtrarMarcos`,
  `contarMarcos`, `CABECALHO_DOS_MARCOS`, `linhaDoMarco` e `nomeDoArquivoDosMarcos`.
- Usa o mesmo `periodo.ano` da parte "Do mês" (`aniversariantes/comum.js`): trocar o ano numa parte troca na outra.
  Seletor só de ano (setinhas, caixa e "Ano atual") e "Baixar lista" (`Tempo de casa 5 10 15 20 anos em AAAA.xlsx`, ou
  `Tempo de casa N anos em AAAA.xlsx` com o marco filtrado; colunas Data, Nome, Tempo de casa, Setor, Loja, Admissão).
- Filtros guardados ao navegar: busca pelo nome, marco e loja. Cartões por marco (contam com a loja e a busca, sem o
  filtro de marco) e um bloco por marco (só o escolhido quando há filtro), com Data, Nome (link para a ficha, "Hoje!"
  no dia), Setor, Loja e Admissão. Só leitura: admin e organizador veem igual, sem gravação nem mudança de regras.
- Na parte "Do mês", a coluna "Tempo de casa" mostra os marcos como etiqueta `marinho`.
- Testado na demonstração com admissões trocadas só no navegador (a semente tem todos com 2020-03-01).

## Pais e mães e Ramal (Etapa 7)

- Pais e mães: `#/colaboradores/pais-e-maes`, terceira parte da aba Colaboradores (`desenharPaisEMaes` em
  `js/telas/colaboradores.js`; regras em `filtrarPaisEMaes` e `PAI_OU_MAE`, `js/lib/colaboradores.js`). Só
  ativos com `paiOuMae` preenchido. Indicadores (total, pais, mães), busca e filtros de pai ou mãe, setor e
  loja, guardados ao navegar. "Baixar lista" exporta o que está filtrado na tela.
- Contatos (`js/telas/colaboradores/contatos.js`): celular abre o WhatsApp, fixo abre a ligação, e-mail abre
  o `mailto:`. Aparecem em Pais e mães e na ficha. Quem tem acesso ao app vê; só o admin edita (as regras de
  `colaboradores` já cobrem, sem mudança no `firestore.rules`). Não há caixa de autorização LGPD (os eletricistas
  também não têm mais, desde 16/12/2026).
- Telefone, WhatsApp e e-mail ficam em `js/lib/contato.js`; `js/lib/eletricistas.js` e `js/lib/usuarios.js`
  reexportam o que outros arquivos já importavam deles.
- Planilha: colunas `Telefone` e `E-mail`; célula vazia não muda nada. A importação não tem mais a linha
  "Pai ou mãe" (tirada em 06/11/2026 a pedido): pai ou mãe vem só da lista oficial ou do cadastro.
- Lista oficial da empresa (aba "Lista Geral"): não tem `Pai ou mãe`, tem `Tem Filhos` (Sim ou Não) e `Gênero`.
  Sim + Masculino = Pai; Sim + Feminino = Mãe; Não tira a marcação; Sim sem gênero reconhecido gera aviso e a
  pessoa é marcada no cadastro. `Gênero` e `Tem Filhos` só servem
  para esse cálculo e não são guardados. Conferido em 04/11/2026 com a lista real, sem gravar: o cálculo bate com
  as abas "Pais" e "Mães" da própria lista (`normalizarTemFilhos`, `paiOuMaeDoGenero`).
- Na lista oficial, `Telefone` cai em "Celular", `E-mail` em "Email Pessoal" e `E-mail institucional` em "Email
  Corporativo" (teste em `tests/colaboradores.test.js`). "Telefone de Emergência" não é importado.
- E-mail institucional (21/12/2026, a pedido: "tem gente que tem e tem muitos que não tem"): campo opcional
  `emailInstitucional`, separado do `email` de contato. Formulário (abaixo de Telefone e E-mail), ficha ("Não tem"
  quando vazio, `emailInstitucionalDoColaborador` em `contatos.js`), filtro "E-mail institucional: Todos / Tem / Não
  tem" na lista geral (`filtrarColaboradores`, `temEmailInstitucional`; o nome do arquivo baixado diz o filtro) e
  coluna em "Baixar lista" (`CABECALHO_DA_LISTA`). Validação: formato de e-mail, sem forçar domínio, e nunca o mesmo
  de outro colaborador ("já está no cadastro de ..."). Na importação, inválido, de outra pessoa ou repetido na
  planilha fica em branco, com aviso. Títulos aceitos: "E-mail institucional", "E-mail corporativo", "E-mail da
  empresa"; esse campo vem antes do `email` em `CAMPOS_DA_PLANILHA`, porque o primeiro campo escolhe a coluna antes.
- Prévia da importação (`js/ui/importador.js`): colunas sem nenhum dado ficam de fora, e os avisos ficam junto do
  nome, para continuarem à vista nas planilhas com muitas colunas.
- Ramal: era a aba `#/ramal` até 29/12/2026 (ver "Ramais").

## Ramais (Etapas 28 e 29)

- Desde 29/12/2026 (Etapa 29) não há aba Ramal: a coluna "Ramal" fica em `tabelaDePessoas` (`js/telas/colaboradores.js`:
  "Todos" e página do setor), com `ramalDoColaborador` (`colaboradores/contatos.js`; "Sem ramal" quando vazio). A busca de
  "Todos" acha também ramal e telefone fixo (`filtrarColaboradores`); "Baixar lista" ganhou Ramal e Telefone fixo (antes
  de Situação; a importação ignora as duas) e a segunda aba "Ramais dos setores". O endereço `#/ramal` leva para
  `#/colaboradores` (`js/app.js`).
- Os números do setor (que não são de ninguém) ficam em "Ramais dos setores", um `details.recolhido` em cima da tabela,
  que segue a busca e os filtros de setor e loja e abre sozinho quando a busca acha algum (`ramaisNaLista`), e na página
  do setor ("Ramais do setor", `blocoDeRamaisDoSetor`).
- Só o admin edita: ícone `phone` na linha e botão "Ramal" na ficha (`abrirRamalDoColaborador(colaborador)`, com "Tirar
  ramal" quando já tem) e "Ramal de setor".
- Sem coleção nova, para não depender de publicar regras: o ramal do colaborador fica no cadastro (`ramal`,
  `telefoneFixo`) e o do setor na lista `ramais` do setor. As regras de `colaboradores` e `setores` (admin grava) já
  cobrem. Todas as gravações em `setores` e `colaboradores` são `update` ou `set` com `merge` (cadastro, importação,
  responsáveis), então os campos novos não somem quando alguém edita. O `telefone` do cadastro continua sendo o pessoal.
- Regras em `js/lib/ramais.js` (testes em `tests/ramais.test.js`): `normalizarRamal` (2 a 6 números),
  `normalizarTelefoneFixo` (10 números, terceiro dígito de 2 a 5, aceita +55 e 0; celular dá null), `ramalDoTelefone`
  (os 4 últimos), `validarRamalDoColaborador` e `validarRamalDoSetor` (ramal ou telefone; sem ramal, sai do final do
  telefone; nome do ramal de setor sem repetir na mesma loja), `ramaisComAlteracao`, `ramaisSem`, `novoIdDeRamal`,
  `ramaisDosSetores` (uma linha por ramal guardado nos setores, por loja na ordem de `LOJAS`, ramal e nome),
  `filtrarRamais` (busca por nome, setor, ramal ou telefone; loja; setor sem acentos), `CABECALHO_DOS_RAMAIS` e
  `linhaDoRamal`.
- Gravação em `js/dados/ramais.js`: `salvarRamalDoColaborador`, `tirarRamalDoColaborador` (grava vazio),
  `salvarRamalDoSetor` (transação; trocar o setor tira do antigo e põe no novo) e `tirarRamalDoSetor`.
- Telas: `js/telas/ramal/tabela.js` (`tabelaDeRamais`, dos ramais de setor) e `js/telas/ramal/formulario.js` (janelas e
  `tirarRamal`, com confirmação e "Desfazer").
- Dados de 28/12/2026: lidos das imagens em `Desktop\Claude\Assinatura de Email 2026` (fora do repositório) e ligados
  aos colaboradores ativos pelo e-mail e pelo nome; quem não está entre os ativos ficou de fora (desligados e a
  Diretoria, que está em Outras pessoas). 80 colaboradores e 8 ramais de setor (Logistica: Recebimento Salvador, EB
  Depósito, Transporte, Devolução EB e Recebimento Lauro; Financeiro: Financeiro EB, Análise de Crédito e Fiscal
  Auxiliar EB). Gravados pelo próprio site aberto como admin (`gravarLote`). A planilha entregue à pessoa
  (`Ramais Elétrica Bahiana.xlsx`, na mesma pasta) tem a aba "Para conferir" com os casos duvidosos (uma assinatura com
  o fixo incompleto, que ficou sem ramal; prefixos 3426 e 3096 em Lauro; ramais diferentes da "Lista de Emails.xlsx").
  Nomes de pessoas ficam só nessa planilha e no Firestore, nunca no repositório (é público).

## Desligados, exclusão e ordem das tabelas (Etapa 8)

- Desligados: `#/colaboradores/desligados`, quarta parte da aba Colaboradores (`desenharDesligados`). Mostra quem
  está desativado (`filtrarDesligados`), com a data de desligamento, os mais recentes primeiro e sem data no fim.
  Busca por nome e "Baixar lista" (`CABECALHO_DOS_DESLIGADOS`, volta na importação dos desligados).
- "Importar desligados" (`abrirImportacaoDesligados`): aba "Desligados" da lista oficial (Nome e Data de
  Desligamento), já escolhida sozinha (`aba` na config do importador). Quem está no cadastro é desativado e recebe a
  data (data vazia não apaga a que existe); quem não está entra só com nome e data, já desativado, para a lista
  ficar completa (`prepararDesligados`, `operacoesDosDesligados`). Quem está ativo e aparece lá ganha um aviso.
- Reativar (manual ou pela substituição da lista) apaga `desligamento`. A ficha de quem está desativado mostra o
  desligamento e volta para Desligados.
- Excluir de vez (`excluirColaborador`, `operacoesDaExclusao`): só para desativados (lixeira na tabela e botão na
  ficha), com confirmação. Apaga o documento, tira o ID das lideranças dos setores e limpa `vendedorId` dos
  eletricistas (o `vendedorNome` fica como texto). Presenças e controles de aniversário guardam o nome e não mudam;
  a ficha e o histórico da pessoa somem. As regras de `colaboradores` (admin grava) já permitem.
- Setinhas de ordem em todas as tabelas (`tabela` em `js/ui/componentes.js`): o título de cada coluna vira um
  botão (crescente, depois decrescente); no celular, onde o cabeçalho some, aparece "Ordenar por". A lista inteira
  é ordenada antes de mostrar os primeiros (`limite` no lugar de `listaComLimite` em volta da tabela). O valor é o
  texto da célula (datas DD/MM/AAAA viram AAAA-MM-DD; números em ordem numérica; vazios no fim) ou `ordem(item)`;
  `ordenavel: false` e a coluna de Ações ficam sem setas. A escolha fica guardada por tela e colunas enquanto a
  pessoa navega. Telas em cartões (Fornecedores, Listas) mantêm a ordem própria.
- Aniversariantes: coluna Contato (`contatosDoColaborador`) nas tabelas do mês; a planilha do mês ganhou Telefone e
  E-mail.

## Desligar (Etapa 9)

A pessoa reclamou que só havia "Desativar" e não via como mandar alguém para Desligados. Para colaboradores, a
palavra na tela é sempre **Desligar/Desligado** (no banco continua `ativo: false` + `desligamento`). Eletricistas,
fornecedores e usuários continuam com "Desativar".

- `abrirDesligamento` (`js/telas/colaboradores/formularios.js`): janela com a data (hoje de início, máscara
  DD/MM/AAAA), validada por `validarDesligamento` (`js/lib/colaboradores.js`, com testes): obrigatória, sem data no
  futuro e nunca antes da admissão. Grava com `desligarColaborador(id, data)` (`ativo: false` + `desligamento`);
  `reativarColaborador` volta `ativo: true` e apaga a data. Não há mais `definirAtivoColaborador`.
- Três entradas: ícone `user-x` "Desligar" na linha (lista, setor), botão "Desligar" na ficha e "Desligar
  colaborador" no topo de Desligados (sem colaborador: escolhe a pessoa entre os ativos com `campoEscolherPessoa`).
- Em quem já está em Desligados, a mesma janela vira "Data de desligamento" (ícone `calendar` na linha, botão na
  ficha) para corrigir ou informar a data (quem foi pela substituição da lista fica sem data).
- Etiqueta "Desligado", filtro Situação "Desligados", coluna Situação da planilha "Desligado" e os avisos da
  substituição da lista e da importação de desligados falam em "vai para Desligados".

## Pessoas da marca (Etapa 10)

Pedido: na ficha do fornecedor, adicionar palestrante, representante ou convidado da marca.

- Guardadas no próprio documento da marca (campo `pessoas`), não em subcoleção: as regras de `fornecedores`
  (admin grava) já cobrem, sem mudar `firestore.rules`, e as pessoas chegam junto com o ouvinte de `fornecedores`.
- Regras em `js/lib/fornecedores.js` (com testes): `FUNCOES_DO_FORNECEDOR` (ordem da tela), `pessoasDoFornecedor`
  (por função e nome), `validarPessoaDoFornecedor` (nome e função obrigatórios, nome sem repetir na marca, telefone e
  e-mail opcionais como nos colaboradores), `pessoasComAlteracao`, `pessoasSem`, `novoIdDePessoa`.
- Gravação em `js/dados/fornecedores.js` (`salvarPessoaDoFornecedor`, `tirarPessoaDoFornecedor`), em transação:
  lê a lista atual da marca e grava a lista nova, para duas pessoas não apagarem o que a outra fez.
- Tela em `js/telas/fornecedores/pessoas.js`: bloco "Pessoas da marca" (tabela com Nome, Função, Contatos de
  `contatosDoColaborador` e, para admin, editar e tirar com confirmação) e a janela de cadastro. Organizador só vê.
- Listas (`abrirFornecedor` em `js/telas/listas/convocados.js`): o nome é um `campoEscolherPessoa` com as pessoas da
  marca escolhida (`semResultado: null`: sem sugestão, a lista não abre e o nome novo é aceito); escolher alguém
  preenche a função (`aoEscolher`). Função obrigatória. Nome novo mostra a caixa "Guardar também na ficha da marca"
  (marcada). A mesma pessoa da mesma marca não entra duas vezes (`fornecedorJaNaLista`).
- Presença de fornecedor: `detalhe` vira `"Marca · Função"` (`presencaDeFornecedor(nome, fornecedor, funcao)`);
  presenças antigas têm só a marca. `marcaDaPresenca`, `funcaoDaPresenca` e `nomeComFuncao` (`js/lib/listas.js`) leem
  o detalhe; o resumo agrupa pela marca e mostra "Nome (Função)", assim como "Quem a marca enviou" na ficha.

## Verbas e arquivos dos fornecedores (Etapa 27)

- Só admin (permissão `verVerbas` em `js/lib/papeis.js` e regras do Firestore; decisão minha, por serem valores e
  documentos comerciais). O organizador não ouve essas coleções e não vê as abas, os blocos nem o saldo no cartão.
- Verbas: regras em `js/lib/verbas.js` (testes em `tests/verbas.test.js`), gravação em `js/dados/verbas.js`, telas em
  `js/telas/fornecedores/verbas.js`. O saldo nunca é gravado nem digitado: sai de `totaisDeVerbas` (verbas menos
  gastos). Contas sempre em centavos inteiros (`lerValor`, `formatarReais`, `formatarValor`); `lerValor` devolve null na
  dúvida ("1,500"). `extrato` dá o saldo depois de cada lançamento (no mesmo dia, verba antes de gasto).
- Cada ano é uma conta (o ano da `data`); o saldo não passa para o ano seguinte (decisão minha, avisada). O ano
  escolhido (`anoDasVerbas`) é o mesmo na ficha, em `#/fornecedores/verbas` e no cartão da marca, e muda para o ano do
  lançamento salvo. Ainda não há "verba combinada" separada de "verba recebida": perguntar antes de criar.
- `#/fornecedores/verbas`: total geral, tabela por marca (`resumoPorMarca`: ativas sempre, desativadas só com
  lançamento) e "Baixar planilha" (abas Resumo e Lançamentos). `abas` "Marcas" / "Verbas" só para admin.
- Arquivos: o Firebase Storage não está ligado (exige o plano pago Blaze), então o conteúdo fica no próprio Firestore,
  em partes. Regras em `js/lib/arquivos.js` (com testes), gravação em `js/dados/arquivos.js`, tela em
  `js/telas/arquivos.js` (as duas também dos orçamentos, Etapa 29). Limites: 10 MB por arquivo e 700 MB no total (`LIMITE_DE_TODOS`), porque o plano
  gratuito tem 1 GB e, cheio, pararia até o check-in. Envio: documento com `pronto: false`, partes, `pronto: true`; se
  falhar, apaga o que subiu. O arquivo é sempre baixado, nunca aberto dentro do site, e HTML e SVG não são aceitos.
- A ficha é redesenhada a cada mudança: o andamento do envio fica em `fixos.envio`, que sobrevive aos desenhos.
- `verbas` e `arquivosFornecedores` são fontes opcionais: sem as regras novas, os blocos mostram `avisoDasRegras` e o
  resto da aba funciona. Demonstração: `?semRegra=verbas,arquivosFornecedores`.

## Orçamentos (Etapa 29)

- Só admin (permissão `verOrcamentos`, aba com `soAdmin` e regras do Firestore; decisão minha, por serem valores
  comerciais, como as verbas). Endereços: `#/orcamentos`, `#/orcamentos/bi` e `#/orcamentos/{id}`. Telas em
  `js/telas/orcamentos.js` (lista e troca de partes) e `js/telas/orcamentos/` (`ficha.js`, `formularios.js`, `bi.js`);
  regras em `js/lib/orcamentos.js` (testes em `tests/orcamentos.test.js`); gravação em `js/dados/orcamentos.js`.
- As propostas ficam no próprio documento (como as pessoas da marca), gravadas em transação. Nada calculado é guardado:
  `analisar(o)` dá as propostas da mais barata para a mais cara (`acima`, `acimaPorCento`), a diferença, a escolhida e a
  economia (a mais cara menos a escolhida; null sem escolha ou com uma proposta só). Valores em centavos, com
  `problemaDoValor` e `problemaDaData` de `js/lib/verbas.js`.
- Situação: "Decidido" quando há proposta escolhida, senão "Em aberto". Tirar a proposta escolhida volta para em aberto.
- Empresa é texto livre com sugestões (`empresasConhecidas`: marcas de Fornecedores e empresas já usadas); no BI, a mesma
  empresa é juntada sem diferenciar maiúsculas e acentos (`resumoPorEmpresa`). Não é ligada ao cadastro de Fornecedores.
- Arquivos: peça comum com os fornecedores (`js/telas/arquivos.js`: `blocoDeArquivos`, `enviarArquivos`,
  `baixarArquivo`, `entradaDeArquivos`; `js/dados/arquivos.js`; `arquivosDe(arquivos, destino)` em `js/lib/arquivos.js`).
  Ficam na mesma coleção `arquivosFornecedores` para o limite de 700 MB contar tudo junto. Excluir a proposta ou o
  orçamento apaga os arquivos dele, com as partes.
- BI: filtros de ano (começa no atual) e categoria, guardados ao navegar. Indicadores de `resumoDosOrcamentos`; gráfico
  com os 8 mais recentes comparados (azul médio, marinho e vermelho); por categoria, por mês (ou por ano, em "Todos os
  anos"; gráfico de uma barra só não aparece); tabelas de comparação e de empresas; planilha com três abas. `grafico` ganhou
  `dinheiro: true` (valores em centavos, eixo e dica em reais) e `cor` pode ser uma lista. Os gráficos são destruídos a
  cada desenho (lista `graficos`).
- `orcamentos` e `arquivosFornecedores` são fontes opcionais: sem as regras, a aba mostra `avisoDasRegras`. Demonstração:
  `?semRegra=orcamentos`.
- Fora do pedido, perguntar antes de criar: ligar o orçamento à verba da marca (lançar o gasto sozinho).

## Informações Pessoais (Etapa 12)

Pedido: na ficha do colaborador, um quadro "Informações Pessoais" ligado à participação nas ações internas, com os
espaços Pet, Família, Sonhos, Time e Hobby (nomes e ordem como a pessoa pediu).

- Campo `informacoesPessoais` no próprio documento do colaborador: as regras de `colaboradores` (admin grava) já
  cobrem, sem mudar `firestore.rules`. Gravado sozinho (`salvarInformacoesPessoais` em `js/dados/colaboradores.js`),
  então o formulário "Editar" do cadastro e a importação nunca apagam as respostas.
- Regras em `js/lib/colaboradores.js` (com testes): `INFORMACOES_PESSOAIS` (campo, rótulo e exemplo, na ordem da
  tela; é a única lista dos espaços), `LIMITE_DA_INFORMACAO_PESSOAL` (300), `informacoesPessoaisDe`,
  `temInformacoesPessoais`, `validarInformacoesPessoais` (todas opcionais; limpa espaços e mantém as quebras de linha).
- Tela em `js/telas/colaboradores/informacoes.js`: bloco logo abaixo de "Dados" na ficha (ícone `star`), com
  "Preencher" (vazio) ou "Editar" só para admin, e a janela com cinco caixas de texto. Organizador só vê. A
  classe `bloco--informacoes-pessoais` mostra as quebras de linha.
- Não entram na planilha "Baixar lista" nem na importação (não foi pedido).

## Participação (Etapa 13)

Pedido: uma aba em Colaboradores com o ranking de quem participou das listas que são ações, outra lista de quem mais
participou dos aniversariantes, e a observação na lista. "Ações" foi lido como o tipo "Ação de Endomarketing" (o
filtro troca o tipo); a observação é a dos controles de aniversariantes (as outras listas não têm observação).

- `#/colaboradores/participacao`, quinta parte da aba Colaboradores, antes de Desligados (ícone `trophy`). Montada uma
  vez por `montarParticipacao` (`js/telas/colaboradores/participacao.js`), que ouve `fonte('listas')` e recebe os
  colaboradores novos pela função `colaboradores` (a busca não perde o foco). Filtros guardados ao navegar: busca, tipo
  (`TIPO_PADRAO` "Ação de Endomarketing") e ano (vazio = todos).
- Leitura: presenças com `tipoPessoa == "colaborador"` de cada lista escolhida (`lerPresencas` com filtro) e os
  controles de aniversário do ano (`lerControles`). Só relê quando mudam os IDs das listas escolhidas; check-ins novos
  aparecem ao reabrir a tela.
- Regras em `js/lib/participacao.js` (com testes): `TIPOS_DA_PARTICIPACAO` (rótulo e frases de cada tipo; vazio = todas
  as listas), `listasDaParticipacao` (tipo por `ehDoTipo`, ano e data até hoje; as ações e "todas" trazem os controles
  de aniversariantes, Etapa 17), `controlesDaParticipacao`, `anosDasListas`,
  `rankingDeParticipacao` (por colaborador ativo: participou = check-in, convocado ou não; convocado; faltou = convocado
  sem check-in, e no controle só "Não participou", nunca "Pendente"; última participação; ordem: participou, menos
  faltas, nome), `aniversariosDosAtivos`, e as planilhas
  (`CABECALHO_DA_PARTICIPACAO`, `linhasDaParticipacao`, `CABECALHO_DOS_ANIVERSARIOS`, `linhasDosAniversarios`).
- Só colaboradores ativos nos dois rankings da Participação (desligados e cadastros apagados ficam de fora). Em
  Aniversariantes > Histórico os rankings continuam com todo mundo dos controles.
- `historicoDosAniversarios` devolve também `participaram` (mais "Participou", depois menos "Não participou", nome);
  `observacoesDaPessoa` (`js/lib/aniversariantes.js`) dá `[{ rotulo: "Nov/2026" ou "Nov/2026 (empresa)", texto }]`.
- Tabela dos rankings de aniversário em `js/telas/aniversariantes/comum.js` (`tabelaDoRankingDeAniversarios`,
  `listaDeObservacoes`, `linkDaPessoa`), usada no Histórico e na Participação. A posição vem do ranking inteiro, então
  a busca não muda a posição. Classe `observacoes` no CSS.
- "Baixar planilha" (quem pode `baixarListas`): abas com o tipo escolhido e "Aniversariantes" (observações juntas com
  " | ").

## Outras pessoas (Etapa 22)

- Aba `#/outras-pessoas` (ficha `#/outras-pessoas/{id}`), ícone `briefcase`, depois de Eletricistas do CAE; todos veem,
  só o admin (`editarCadastros`) cadastra, edita, importa e desativa (não há excluir). Tela em
  `js/telas/outrasPessoas.js` e `js/telas/outrasPessoas/formulario.js`; regras em `js/lib/outrasPessoas.js` (com
  testes); gravação em `js/dados/outrasPessoas.js`.
- Grupos `GRUPOS_DE_OUTRAS_PESSOAS` (Diretoria, Prestador de serviço, Outro). `validarOutraPessoa` pede confirmação
  quando o nome já existe em Outras pessoas ou num colaborador ativo. Importação (`CAMPOS_DA_PLANILHA`: Nome, Grupo,
  Empresa ou função; `lerGrupo` entende "Diretor", "Sócio", "Terceirizado"...; sem grupo, novo entra como Outro;
  existente só muda os campos preenchidos). "Baixar lista" com as colunas que voltam na importação. Ficha com o
  histórico de listas (`historicoDaPessoa` com tipo `outro`).
- Regras: `outrasPessoas` só existe nas regras novas. Enquanto a pessoa não publica o `firestore.rules` no console, a
  leitura dá `permission-denied` e a aba mostra `avisoDasRegras` (em `js/telas/outrasPessoas/formulario.js`, passo a
  passo do README). Demonstração: `?semRegra=outrasPessoas` simula isso.
- Nas listas (parte b): presença `tipoPessoa: "outro"`, ID `outro_{id}` (`idDaPresenca`), `grupo` gravado na presença e
  `detalhe` = empresa ou função (`presencaDeOutraPessoa`). `tipoDaPresenca(p)` dá o grupo para "outro" e o rótulo de
  `TIPOS_DE_PESSOA` para os demais; usado no check-in, Convocados, Resumo e nas planilhas (coluna Tipo). Convocados >
  "Adicionar outras pessoas" (busca por nome ou empresa, filtro de grupo, "Marcar todos os mostrados"; só ativos). No
  check-in, "Já cadastrado" busca também em Outras pessoas. `acharPessoaDaPlanilha` procura colaborador, eletricista e
  outra pessoa, nessa ordem (iguais primeiro, depois um só parecido); `noCadastro` mostra "Nome (Diretoria)".
- A tela da lista ouve `outrasPessoas` como fonte opcional (`ouvirFontes(..., { opcionais: ['outrasPessoas'] })`): se
  a leitura falhar, chega `[]` e `dados.indisponiveis` traz o nome; a lista abre e "Adicionar outras pessoas" mostra
  `avisoDasRegras`. Depois de publicar as regras, é preciso recarregar a página (a fonte guarda o erro).
- Sorteio (parte c), em toda lista. No começo era só na lista com `temSorteio` (caixa "Esta lista tem sorteio" no
  Editar); no mesmo dia ela não achou a opção no check-in e pediu "coloque um botão 'Sorteio' do lado do Check-in", e
  a caixa saiu: o sorteio vale em toda lista e `temSorteio` (que pode existir em listas gravadas nesse intervalo) não
  é mais lido. Presença `sorteio` (`true`/`false`, gravado só quando alguém troca; `marcarSorteio`, sem esperar o
  servidor). Desde 10/12/2026 (a pedido: "todo fornecedor ou Outras pessoas sempre que eu adicionar na lista já venha
  com a opção de fora do sorteio marcada. Essa opção só vai servir para colaboradores ou eletricistas"):
  `podeEntrarNoSorteio(p)` só para `colaborador` e `eletricista`; `participaDoSorteio(p)` = pode entrar e
  `sorteio !== false` (os demais, inclusive convidado, ficam sempre fora, mesmo com `sorteio: true` gravado antes);
  para eles `botaoDoSorteio` e `marcaDoSorteio` mostram só a etiqueta "Fora do sorteio", e "Tirar todos" / "Pôr
  todos" (`marcarSorteioDeTodos`) só contam e mudam colaboradores e eletricistas. Convidado ficar fora foi leitura
  minha da frase. `js/telas/listas/sorteio.js`: `botaoDoSorteio` (check-in:
  botão "Sorteio" em `.checkin__botoes-da-pessoa`, ao lado do Check-in ou do Desfazer; `--sim` azul com
  `circle-check`, `--nao` vermelho com `circle-x` e texto riscado; no celular, um embaixo do outro) para quem pode
  marcar a situação (organizador na lista aberta, admin sempre; regra com `sorteio` nas chaves do organizador); quem
  não pode vê `marcaDoSorteio`, a etiqueta "No sorteio" / "Fora do sorteio", que também é a coluna Sorteio de
  Convocados (o admin troca ali). Check-in mostra "N presentes no sorteio" e, para quem pode marcar a situação, os
  botões "Tirar todos do sorteio" / "Pôr todos no sorteio" (02/12/2026, a pedido: "uma opção para desmarcar todo
  mundo da lista do sorteio"; o "Pôr todos" foi decisão minha, para desfazer): `marcarSorteioDeTodos` grava em lote
  só quem muda, com confirmação; cada botão só aparece quando tem alguém para mudar. Resumo tem a coluna Sorteio nos
  presentes. Planilhas: a tela pede `{ sorteio: true }` a `cabecalhoPresentes`/`linhasPresentes` e
  `cabecalhoCompleta`/`linhasCompleta` ("Participa do sorteio", Sim/Não, no fim); "Baixar lista do sorteio"
  (`CABECALHO_SORTEIO`, `linhasDoSorteio`): presentes que participam, Nome na primeira coluna (o sorteador procura
  "Nome"). O sorteio em si é feito fora do site (escolha dela).

## Nomes no mesmo padrão (16/12/2026)

- Pedido: "eu quero que os nomes tenham o mesmo padrão de letras maiúsculas e minúsculas. Como o de Ubirajara"
  (comparando "PATRICIA MÔNICA HONORATO DE SOUZA" com "Ubirajara Martins Costa").
- `padronizarNome` (`js/lib/texto.js`, com testes): primeira letra de cada palavra maiúscula e o resto minúsculo
  (`pt-BR`), de/da/do/das/dos/e minúsculas menos no começo, II/III/IV maiúsculas, maiúscula depois de hífen ou
  apóstrofo; acentos ficam. Siglas viram palavra comum ("CAE" vira "Cae"), então só vale para nome de pessoa.
- Usado onde o nome de pessoa entra: `validarColaborador`, importação de colaboradores e de desligados,
  `validarEletricista` e importação de eletricistas, `validarOutraPessoa` e importação de Outras pessoas,
  `validarPessoaDoFornecedor` e o `contatoNome` da marca, `presencaDeFornecedor`, `presencaDeConvidado`, o nome lido
  na planilha da lista (`prepararPlanilhaDaLista`) e o nome novo de "Adicionar pessoa de fornecedor" em Convocados
  (que vai também para a ficha da marca). Nome de marca, de lista e de usuário não mudam.
- Nomes antigos: bloco "Padronizar nomes" no fim da tela de Usuários (só admin; `js/telas/padronizarNomes.js`).
  "Conferir nomes" lê tudo (`lerNomesParaPadronizar`: colaboradores, eletricistas, outrasPessoas, fornecedores e as
  presenças de todas as listas por `lerGrupo('presencas')`) e `mudancasDeNomes` (`js/lib/padronizarNomes.js`, com
  testes) devolve as operações (nome; `vendedorNome` do eletricista; `pessoas` e `contatoNome` da marca; nome da
  presença em `listas/{paiId}/presencas/{id}`), a contagem por parte e até 5 exemplos. "Padronizar" grava com
  `gravarLote` (lotes de 450, com progresso). Feito para usar uma vez; pode rodar de novo sem problema.

## Papéis

- `admin`: cadastra, edita e apaga tudo e gerencia usuários.
- `organizador`: vê tudo, faz check-in, cadastra eletricista novo e baixa listas.
- Sem cadastro, desativado ou com papel inválido: "Seu acesso ainda não foi liberado. Fale com a
  equipe de Marketing." e botão Sair. E-mail fora do domínio sai na hora, com aviso no login.
- O admin não desativa o próprio acesso nem muda o próprio papel (tela e regras).

## Identidade visual (Endomarketing EB #EnergiaBahiana 2026)

Mesma do Controle_Atividades, com variáveis no topo de `css/estilos.css`:

- Só 7 cores: `#001780` marinho, `#0037ff` brilhante, `#4069ff` médio, `#d4121a` vermelho,
  `#a92a2e` vermelho escuro, `#ffffff`, `#000000`. Tons claros só como transparência delas.
  Proibido amarelo, laranja, cinza, verde, roxo ou outros azuis.
- Gradientes principal, vermelho e premium. Lato (local, `EB Lato`) em tudo; Klavika em títulos e
  números grandes, com Lato Black de alternativa até os arquivos `.otf` chegarem em `fontes/`.
- Logos em `marca/logos/` (no par azul os nomes dos arquivos estão trocados; `js/ui/marca.js`
  escolhe pelo formato real). Nunca recriar o logo em texto nem mudar cor, sombra ou rotação.
- Mascotes só no login, em telas vazias e em boas-vindas; nunca no Dashboard.
- Hashtag `#EnergiaBahiana` em Lato Black e "Mais forte por você!" no rodapé.
- Tabelas com cabeçalho marinho e linhas alternadas em médio a 10%; no celular viram cartões.
- Largura e menu (Etapa 30): cabeçalho, menu e conteúdo usam a mesma largura, `--largura-do-site` (1600px; era 1280px,
  e as nove abas do admin precisam de 1467px, então Orçamentos cortava e Usuários sumia). No computador nenhuma aba pode
  ficar escondida: até 1500px o menu aperta os espaços, até 1340px perde os ícones e, se ainda não couber (perto de 1024px),
  quebra a linha (`flex-wrap`). No celular (até 760px) continua numa linha que desliza. Ao criar aba nova, conferir em
  1366, 1280 e 1024px como admin. `.grade-duas` vira uma coluna em 1250px, e os títulos das tabelas dela quebram a linha.
- Variável CSS com `url(...)` precisa de endereço completo (ver `fundoMarca`), senão o navegador
  procura a imagem dentro de `css/`.

## Dashboard (Etapa 6)

Tela inicial depois do login: `js/telas/dashboard.js`; cálculos em `js/lib/dashboard.js` (com
testes); consultas em `js/dados/dashboard.js`; gráficos em `js/ui/grafico.js` (Chart.js por CDN,
carregado só aqui, só cores da paleta, sem animação com `prefers-reduced-motion`).

- Números gerais: colaboradores ativos (total e por loja), eletricistas ativos (contagem no
  banco), fornecedores ativos, listas realizadas no ano (até hoje, sem controles de aniversário).
- Listas abertas e próximas (as futuras primeiro) com atalho para o check-in.
- Aniversariantes do mês atual (nascimento e tempo de casa), hoje em destaque, e quantos "Pendente"
  faltam em cada controle do mês.
- Setores: cartão com a liderança em ordem hierárquica e o total; abre
  `#/colaboradores/setores/{id}`.
- Filtro de período (mês ou ano inteiro + ano), guardado ao navegar, vale para:
  - Fornecedores: marcas ativas, quantas participaram e ranking (barras deitadas, 10 primeiras).
  - CAE: eletricistas, presença média (média das taxas dos treinamentos com convocados), média de
    presentes, gráfico convocados x presentes dos 8 últimos e tabela.
  - Treinamentos do Comercial: presença média, faltas do comercial (soma), gráfico da taxa e tabela
    com quantos do comercial faltaram em cada um.
  - Endomarketing e eventos (Etapa 14, a pedido: "só tem CAE, Treinamento de Fornecedor e Comercial"): bloco largo
    abaixo de CAE e Comercial com as ações de endomarketing (com os controles de aniversariantes, Etapa 17) e os
    eventos (`ehDoEndomarketing`; o pedido falou em "Eventos do Endomarketing", e Evento não aparecia em lugar nenhum
    do Dashboard). As listas saem de `listasDoPeriodo(..., { comAniversarios: true })`, e os controles entram na chave
    do período. Indicadores: ações (quantas de aniversariantes) e eventos, participantes (soma dos presentes,
    convocados ou não, e a média por lista) e presença média dos convocados (no controle: "Participou" sobre todos os
    aniversariantes, pendentes inclusive). Gráfico convocados x participantes das 8 últimas e tabela com tipo
    (Endomarketing, Aniversariantes, Tempo de casa ou Evento), data, participantes, presentes/convocados e presença; o
    nome do controle abre `#/aniversariantes/controle/{id}`. Contagens de `contagensDaLista`; resumo em
    `resumoDoEndomarketing` (`js/lib/dashboard.js`, com teste). Atalho "Quem mais participou" para a Participação.
- Só entram listas que já aconteceram (data até hoje).

## Revisão (Etapa 6)

- Navegação: todas as rotas abrem; endereço desconhecido ou sem permissão volta ao Dashboard;
  registro inexistente mostra "não encontrado" com link de volta; `404.html` cobre endereço sem `#`.
- Permissões da tela iguais às regras: organizador só vê Baixar lista/planilha, Novo eletricista,
  check-in, adicionar não convocado e marcar status de aniversariantes.
- Erros: tudo passa por `mensagemDeErro` (`js/lib/erros.js`), em português.
- Cores e textos: só as 7 cores da paleta (conferido por busca de `#...` e `rgba(...)`), sem
  travessão. Ícones: só os usados (62).
- Desempenho das consultas:
  - Coleções pequenas (`colaboradores`, `setores`, `fornecedores`, `listas`) têm um ouvinte só,
    compartilhado entre as telas (`js/dados/fontes.js`); `eletricistas` só nas telas que precisam.
  - Presenças: só a lista aberta na tela fica ouvindo. Histórico da pessoa por consulta em grupo
    (com índice); participações da marca só nas listas da marca.
  - Dashboard por contagens no banco (`getCountFromServer`), guardadas para listas encerradas;
    faltas do comercial leem só os ausentes de cada Treinamento Comercial.
  - Cache do aparelho (Firestore) deixa reabrir as telas rápido e o check-in funcionar sem
    internet.

## Demonstração local (fora do repositório)

`.claude/demo/` (ignorada pelo git): `servidor.mjs` serve a pasta em `http://localhost:5181/` e
`/demo.html`, que é o `index.html` com `js/dados/banco.js` trocado (pelo import map) por
`banco-demo.js`, um banco de mentira no `localStorage` com dados de `semente.js`. Papel pela URL:
`/demo.html?papel=admin|organizador`; `?vazio` começa sem pais e mães; `?zerar` volta à semente. Nunca
grava no Firestore real. Como a pasta é ignorada, ela não vem junto ao clonar o repositório e não passa de um
computador para o outro pelo `git pull` (vai só quando a pasta é copiada). Ela fica fora porque `banco-demo.js` usa
um e-mail fictício no domínio da empresa. Se ela faltar neste computador, avisar a pessoa e conferir só com `npm test`.
Se a semente mudar aqui, a do outro computador continua a antiga, o que não atrapalha: é só para testar.

## Notas técnicas

- Login com `signInWithPopup`; se o popup não funcionar (navegador bloqueia ou celular), cai no
  `signInWithRedirect`. O redirecionamento pode falhar em navegadores que bloqueiam cookies de
  terceiros, porque o site está no GitHub Pages e o login no domínio do Firebase.
- Testes de tela feitos na demonstração local; o login real e as regras publicadas só podem ser
  conferidos com uma conta de verdade.
- Regras: em 27/11/2026 a pessoa publicou no console o `firestore.rules` inteiro (com `outrasPessoas` e `sorteio`, Etapa
  22) e, em 23/12/2026, publicou de novo com `verbas` e `arquivosFornecedores` (Etapa 27; publicação confirmada por ela na
  conversa). Em 29/12/2026, publicou de novo com `orcamentos` (Etapa 29; confirmado por ela na conversa), então o console
  e o arquivo estão iguais. Ao mudar regra de novo, mandar o texto completo para ela colar.

## Pendências

- Índice de `pessoaId` para grupos de coleção (README); sem ele, o histórico lê lista por lista.
- Arquivos da Klavika em `fontes/` quando chegarem.
