# Controle Pessoal | Elétrica Bahiana

App interno da Elétrica Bahiana para organizar, num lugar só:

- **Dashboard** (tela inicial): números gerais, listas abertas, aniversariantes do mês, setores,
  participação das marcas, presença nos treinamentos do CAE e do Comercial e nas ações de endomarketing e eventos.
- **Colaboradores**: quem trabalha em cada setor e loja, com gerentes, coordenadores e supervisores, e o **ramal** de
  cada pessoa.
  A parte **Pais e mães** mostra quem é pai ou mãe na empresa, com os contatos, e a parte **Desligados**
  mostra quem saiu, com a data de desligamento. A ficha de cada pessoa tem as **Informações Pessoais** (pet,
  família, sonhos, time e hobby) para as ações internas, e a parte **Participação** mostra o ranking de quem mais
  participou das ações e dos aniversariantes.
- **Aniversariantes**: do mês (nascimento) e de empresa (tempo de casa), com o contato de cada pessoa. Quando o
  controle do mês existe, aparecem os cartões **Participou**, **Não participou** e **Outros** (quem não participou
  e tem observação, como férias ou atestado), e a tabela mostra a observação embaixo do status.
  A parte **Tempo de casa** mostra quem completa **5, 10, 15 e 20 anos** de empresa no ano escolhido.
- **Fornecedores**: as marcas parceiras (Soprano, Legrand, Ledvance...), com os palestrantes, representantes e
  convidados de cada uma.
- **Eletricistas do CAE**: cadastro dos eletricistas, com o vendedor de cada um, o **CPF** (para o certificado) e se
  **já é cadastrado no CAE**. A importação aceita a própria planilha de inscrição do Treinamento CAE: o CPF e o "Você
  já é cadastrado no CAE?" entram sozinhos, junto com o telefone (que vira o WhatsApp do cadastro).
- **Outras pessoas**: a Diretoria, os prestadores de serviço e outras pessoas que não são colaboradores, mas entram
  nas listas (como na festa de final de ano).
- **Listas**: listas de presença com check-in pelo celular nos treinamentos, eventos e ações
  internas, com planilha para usar no sorteador e o botão **Sorteio** para marcar quem participa ou não.
- **Orçamentos** (só administração): o que foi pedido para gráficas, buffets, brindes e outras empresas, com as
  propostas de cada uma, os arquivos e o **BI**, que compara os valores.
- **Usuários** (só administração): quem pode entrar e com qual papel.

Endereço: https://marketing-eletrica-bahiana.github.io/Controle_Pessoal/

## Quem pode entrar

Só entra quem usa um e-mail `@eletricabahiana.com.br` **e** está cadastrado na aba Usuários com
o acesso ativo. Quem entra sem cadastro vê a mensagem "Seu acesso ainda não foi liberado. Fale com
a equipe de Marketing."

| Papel | O que pode fazer |
|---|---|
| Administração (`admin`) | Cadastra, edita e apaga tudo e gerencia os usuários. |
| Organização (`organizador`) | Vê tudo, faz check-in nas listas, cadastra eletricista novo e baixa as listas. Não edita nem apaga cadastros. |

A tela esconde os botões que a pessoa não pode usar, e as regras do Firestore garantem o mesmo
no banco de dados.

## Check-in no evento

1. Abra a aba **Listas** no celular e toque em **Fazer check-in** na lista do dia.
2. Busque o nome no campo grande do topo e toque em **Check-in**. Errou? Toque em **Desfazer**.
   Toque no **nome da pessoa** para marcar a situação (**Participou**, **Não participou**, **Outros** ou **Sem
   marcação**) e escrever uma **observação** (por exemplo, atestado ou férias). "Outros" não conta como falta. Depois
   que a lista é encerrada, só a administração muda a situação.
3. Chegou alguém que não estava na lista? **Adicionar participante não convocado**: busque o
   colaborador, eletricista ou outra pessoa, cadastre um eletricista novo ou anote um
   convidado só com o nome. Em **Já cadastrado** dá para marcar **várias pessoas**: busque um nome, marque, busque o
   próximo e marque de novo (as marcadas ficam guardadas e aparecem embaixo da lista; um toque no X tira). No fim,
   **Adicionar com check-in** põe todas de uma vez. Quem já estava convocado só recebe o check-in.
4. Duas pessoas podem fazer check-in ao mesmo tempo, cada uma no seu celular. Se a internet cair,
   os check-ins ficam guardados no aparelho e sobem sozinhos quando a conexão voltar (não saia do
   app antes disso).
5. No fim, **Baixar presentes** gera a planilha para o sorteador (a primeira coluna é "Nome").

## Tirar uma pessoa da lista

Entrou alguém na lista sem querer? A **administração** tira a pessoa de dois jeitos:

- em **Convocados**, busque o nome e toque na **lixeira** da linha;
- no **Check-in**, toque no **nome da pessoa** e depois em **Tirar da lista**.

A confirmação diz o que sai junto (check-in, situação ou observação). Sai só a presença daquela lista: o cadastro da
pessoa e as outras listas não mudam. Logo depois, o aviso no pé da tela tem o botão **Desfazer** (por 10 segundos),
que devolve a pessoa do jeito que estava, com check-in, hora e observação. A organização não tira pessoas da lista.

## Subir uma planilha do Excel na lista

Em **Listas**, abra a lista e clique em **Importar planilha**: o botão fica no **Check-in** (ao lado de "Adicionar
participante não convocado") e em **Convocados**, e só aparece para a Administração. A planilha precisa de uma coluna com o
**nome** da pessoa; se tiver, também **Participou?** (Sim, Não ou Outros) e **Observação**. O app procura cada nome
nos colaboradores (inclusive os desligados, para listas antigas), nos eletricistas e em Outras pessoas, e mostra uma
prévia antes de gravar:

- **Entra na lista**: achou a pessoa. Nome parecido (por exemplo "Ana Santos" para "Ana Exemplo Santos") aparece com aviso.
- **Já está na lista**: recebe a situação e a observação da planilha (célula vazia não apaga nada).
- **Não achado**: o nome não está em nenhum cadastro. Na coluna **Outras pessoas** a linha vem com **Cadastrar**
  marcado e o grupo **Outro**: ao gravar, a pessoa é cadastrada em Outras pessoas e entra na lista. Troque o grupo
  (Diretoria, Prestador de serviço) se quiser, ou desmarque para ela ficar de fora (por exemplo, um colaborador com o
  nome escrito diferente: confira a grafia).

Se a planilha é a lista de quem esteve na ação, deixe marcada **Quem está na planilha participou** (ela já vem marcada
quando a data da lista passou).

Nas listas de **Treinamento CAE**, a importação também lê as colunas do formulário de inscrição: **CPF** (para o
certificado), **Telefone**, **Já é cadastrado no CAE?** e **Esteve no último evento?**. Os títulos do formulário são
reconhecidos sozinhos. Essas informações aparecem em Convocados (coluna **Inscrição no CAE**), ao tocar no nome no
check-in e nas planilhas baixadas (**Baixar presentes** e **Baixar lista completa**). Quem já está na lista recebe o
que a planilha tiver; célula vazia não apaga nada.

## Outras pessoas (Diretoria e prestadores de serviço)

Na aba **Outras pessoas** ficam quem não é colaborador mas entra nas listas, como a Diretoria e os prestadores de
serviço na festa de final de ano. Cada pessoa tem nome, **grupo** (Diretoria, Prestador de serviço ou Outro) e, se
quiser, a empresa ou função. A Administração cadastra uma de cada vez em **Nova pessoa** ou sobe uma planilha em
**Importar planilha** (colunas Nome, Grupo e Empresa ou função). Quem não vem mais pode ser **desativado**: sai das
escolhas nas listas, mas o histórico fica guardado.

Para pôr essas pessoas numa lista (por exemplo a festa de final de ano):

- Em **Convocados > Adicionar outras pessoas**: filtre pelo grupo (Diretoria ou Prestador de serviço), toque em
  **Marcar todos os mostrados** e em **Adicionar**.
- No **check-in**, em **Adicionar participante não convocado > Já cadastrado**, a busca também acha essas pessoas.
- Em **Importar planilha** na lista, os nomes também são procurados em Outras pessoas.

Na lista e nas planilhas baixadas, o tipo da pessoa aparece como o grupo (Diretoria, Prestador de serviço).

## Sorteio na lista (festa de final de ano)

1. No **check-in** de qualquer lista, cada pessoa tem o botão **Sorteio** ao lado do **Check-in** (no celular, embaixo
   dele). **Azul com o visto**: participa. **Vermelho, com X e riscado**: fica fora. Um toque troca. **Só colaboradores
   e eletricistas** entram no sorteio (começam dentro). Pessoas de fornecedor, de Outras pessoas (Diretoria,
   prestadores de serviço) e convidados ficam **sempre fora**: no lugar do botão aparece só "Fora do sorteio". A
   Organização também pode trocar, com a lista aberta. Em Convocados, a coluna **Sorteio** faz o mesmo.
2. Ao baixar, **Baixar presentes** e **Baixar lista completa** trazem a coluna **Participa do sorteio** (Sim ou Não).
   **Baixar lista do sorteio** traz só quem está presente e participa, com o Nome na primeira coluna, pronto para o
   sorteador.

O topo do check-in mostra quantos presentes estão no sorteio e tem os botões **Tirar todos do sorteio** e **Pôr todos
no sorteio**, para mudar a lista inteira de uma vez (pede confirmação; cada botão só aparece quando tem alguém para
mudar). Depois dá para ajustar pessoa por pessoa no botão Sorteio.

## Pessoas das marcas

Na ficha de cada marca (aba **Fornecedores**, clique na marca), a parte **Pessoas da marca** guarda os
palestrantes, consultores técnicos, representantes e convidados que ela costuma enviar. Clique em **Adicionar
pessoa**, preencha o nome, escolha a função (Palestrante, Consultor Técnico, Representante ou Convidado) e, se quiser,
o telefone e o e-mail. O lápis edita e a
lixeira tira a pessoa da marca (as listas já feitas continuam com o nome).

Ao montar uma lista de presença, em **Convocados > Adicionar pessoa de fornecedor**, escolha a marca e comece a
digitar: as pessoas da marca aparecem como sugestão, já com a função. Dá para digitar um nome novo também; nesse caso,
a caixa **Guardar também na ficha da marca** (já marcada) cadastra a pessoa para as próximas listas. A função aparece
junto da marca no check-in, no resumo e nas planilhas (por exemplo, "Soprano · Palestrante").

## Verbas e arquivos dos fornecedores

Só a **Administração** vê esta parte. A Organização continua vendo as marcas, os contatos e as pessoas.

**Verbas.** Na ficha da marca, use **Adicionar verba** para o que a marca liberou (soma) e **Lançar gasto** para o que foi
usado (subtrai). Cada lançamento tem valor, data e do que se trata. O site calcula sozinho o total de verbas, o total
de gastos e o saldo, e a janela já mostra como o saldo vai ficar antes de salvar. Quando os gastos passam da verba, o
saldo aparece em vermelho. O lápis corrige um lançamento e a lixeira tira; o saldo é refeito na hora.

- Cada ano tem a sua conta: o ano da data diz onde o valor entra, e o saldo de um ano não passa para o outro. Se
  sobrar verba e ela valer para o ano seguinte, lance o valor como verba no ano novo.
- Em **Fornecedores > Verbas** ficam todas as marcas juntas no ano escolhido, com o total geral. **Baixar planilha**
  traz o resumo por marca e todos os lançamentos.

**Arquivos.** Na ficha da marca, **Enviar arquivos** guarda propostas, notas, contratos e materiais (PDF, imagem, Word,
Excel, PowerPoint, XML ou ZIP). Dá para escolher vários de uma vez. O limite é de 10 MB por arquivo e 700 MB somando
todas as marcas, para caber no plano gratuito do Firebase. Durante o envio, deixe a página aberta. Um arquivo com a
etiqueta "Envio incompleto" não terminou de subir: exclua e envie de novo.

## E-mail institucional

O cadastro de cada colaborador tem o campo **E-mail institucional** (o e-mail da empresa), separado do e-mail de
contato. Ele é opcional: quem não tem fica com "Não tem" na ficha.

- **Uma pessoa de cada vez:** edite o cadastro e preencha "E-mail institucional".
- **Muitas de uma vez:** em **Importar planilha**, a coluna "Email Corporativo" da lista oficial (ou "E-mail
  institucional") entra sozinha nesse campo. E-mail inválido, repetido na planilha ou que já é de outra pessoa fica em
  branco, com aviso na prévia.
- **Quem tem e quem não tem:** na lista de **Colaboradores**, use o filtro "E-mail institucional" (Tem ou Não tem).
  "Baixar lista" baixa o que está filtrado, com a coluna do e-mail institucional.

## Ramais

Em **Colaboradores**, a coluna **Ramal** mostra o ramal e o telefone fixo da empresa de cada pessoa. Tocar no telefone
faz a ligação pelo celular. Os números que são do setor e não de uma pessoa (Recebimento, Depósito, Transporte,
Financeiro...) ficam em **Ramais dos setores**, em cima da tabela: um toque abre.

- **Procurar:** a busca de Colaboradores acha pelo nome, pelo ramal ou pelo telefone fixo, também nos ramais dos
  setores. Os filtros de setor e loja valem para os dois.
- **Baixar lista:** a planilha tem as colunas Ramal e Telefone fixo e, na segunda aba, os ramais dos setores.
- **Onde mais aparece:** na ficha do colaborador (linha "Ramal") e na página de cada setor.
- **Cadastrar ou corrigir (Administração):** o ícone de telefone na linha da pessoa (ou o botão "Ramal" na ficha), e
  "Ramal de setor" dentro de Ramais dos setores ou na página do setor. Se o ramal ficar em branco, ele sai do final do
  telefone fixo: (71) 3496-3159 vira o ramal 3159. "Tirar ramal" pede confirmação e tem "Desfazer" por alguns segundos.
- O ramal não mexe no telefone de contato do cadastro, que continua sendo o pessoal.

## Orçamentos

Só a Administração vê esta aba. Cada orçamento é uma coisa que se quer comprar ou contratar (camisas, buffet, banner...)
e junta as propostas das empresas que responderam.

1. **Novo orçamento:** o que está sendo orçado, a categoria, a data do pedido e, se quiser, uma observação.
2. **Adicionar proposta:** uma para cada empresa, com o valor total, o prazo, o pagamento e os arquivos dela. Use sempre
   o mesmo nome para a mesma empresa (o campo sugere os que já existem), para o BI somar certo.
3. **Escolher:** marca a proposta que ganhou. O orçamento passa de "Em aberto" para "Decidido". "Desfazer" volta atrás.

O site calcula sozinho a mais barata, quanto cada uma custa acima dela e a economia (a proposta mais cara menos a
escolhida).

**Arquivos.** O clipe na linha da empresa guarda o arquivo da proposta dela; "Enviar arquivos", embaixo, guarda o que é do
orçamento inteiro. Valem os mesmos tipos e limites dos arquivos dos fornecedores: até 10 MB cada e 700 MB no total,
somando fornecedores e orçamentos.

**BI.** Em **Orçamentos > BI**, escolha o ano (ou todos) e a categoria. Aparecem o total contratado, a economia, quanto se
pagou acima da menor proposta, o gráfico que compara a mais barata, a escolhida e a mais cara, o contratado por categoria
e por mês, e a tabela das empresas (quantas propostas, quantas vezes foi a mais barata e quanto foi contratado). **Baixar
planilha** leva tudo em três abas: Orçamentos, Propostas e Empresas.

## Pais e mães

A lista fica em **Colaboradores > Pais e mães** e só mostra quem está ativo e marcado no cadastro.
Quem tem acesso ao app vê os contatos; só a administração edita. Há dois jeitos de preencher:

1. **Uma pessoa de cada vez:** edite o cadastro, escolha **Pai** ou **Mãe** em "É pai ou mãe?" e
   preencha o telefone e o e-mail.
2. **Muitas de uma vez:** em **Importar planilha**, use a lista oficial de colaboradores: as colunas
   `Tem Filhos` (Sim ou Não) e `Gênero` dizem se a pessoa é pai ou mãe, e o gênero não fica guardado.
   Quem já está cadastrado com o mesmo nome só recebe o que estiver preenchido na planilha.

Celular abre a conversa no WhatsApp; telefone fixo abre a ligação. **Baixar lista** gera a planilha
do que está filtrado na tela.

## Quem completa 5, 10, 15 e 20 anos de empresa

Em **Aniversariantes > Tempo de casa**, escolha o ano (setinhas ou a caixa do ano). Os cartões mostram quantas pessoas
completam 5, 10, 15 e 20 anos de empresa naquele ano, e embaixo há uma lista para cada marco, na ordem das datas, com
setor, loja e data de admissão. Dá para buscar pelo nome e filtrar por marco e por loja; **Baixar lista** gera a
planilha do que está filtrado. Entram só colaboradores ativos que têm a data de admissão no cadastro. Na parte
**Do mês**, quem completa um desses marcos aparece com o tempo de casa em destaque.

## Informações Pessoais

Na ficha de cada colaborador (clique no nome da pessoa), o quadro **Informações Pessoais** guarda o que ela conta
sobre si para as nossas ações internas: **Pet**, **Família**, **Sonhos**, **Time** e **Hobby**. Clique em
**Preencher** (ou **Editar**, se já houver algo) e escreva as respostas. Todos os espaços são opcionais, com até 300
letras cada: deixe em branco o que a pessoa não quiser contar. Quem tem acesso ao app vê o quadro; só a administração
preenche.

## Participação (ranking)

Em **Colaboradores > Participação** ficam dois rankings, só com colaboradores ativos:

1. **Quem mais participou das ações**: conta em quantas listas do tipo **Ação de Endomarketing** cada pessoa fez
   check-in (convocada ou não), em quantas foi convocada e em quantas faltou (convocada e sem check-in). Os controles
   de aniversariantes também são ações: "Participou" conta como check-in, "Não participou" como falta e "Pendente" não
   conta. Só contam as listas que já aconteceram. O filtro **Tipo de lista** troca para Eventos, Treinamentos ou todas
   as listas.
2. **Quem mais participou dos aniversariantes**: conta os meses marcados como "Participou" nos controles de
   aniversariantes (do mês e de empresa), com as **observações** escritas em cada mês.

Os números do topo mostram quantas listas entraram, quantos participaram e quantos ainda não participaram. O filtro
**Ano** vale para os dois rankings, a busca acha a pessoa sem mudar a posição dela, e **Baixar planilha** gera os dois
rankings em abas separadas.

Em **Aniversariantes > Histórico** também estão os rankings de quem mais participou e de quem mais deixou de
participar, com as observações, e a tabela "Por colaborador" mostra as observações de cada pessoa.

## Corrigir a lista de colaboradores sem duplicar

Se um nome foi corrigido na planilha, importar de novo cria um cadastro com o nome novo e o antigo continua
lá. Para evitar isso, importe a lista completa e marque, na prévia, **Substituir a lista atual pela planilha**:

- quem está na planilha é atualizado e, se estava em Desligados, volta a ficar ativo;
- quem está ativo no sistema e não está na planilha vai para **Desligados**, não é apagado. O histórico de listas
  e aniversários continua guardado, e dá para reativar depois (ou importar de novo a lista certa).

A prévia mostra quem vai para Desligados e avisa em vermelho se for mais da metade da equipe (sinal de planilha
ou aba errada). Antes de gravar, o app pede confirmação.

## Desligados

Quando alguém sair da empresa, há três jeitos de levar a pessoa para **Colaboradores > Desligados**:

1. Na lista de colaboradores, clique no ícone de pessoa com um X (**Desligar**) na linha dela.
2. Na ficha da pessoa, clique em **Desligar**.
3. Na parte **Desligados**, clique em **Desligar colaborador** e digite o nome.

A janela pede a data de desligamento (já vem com a de hoje). A pessoa sai dos setores, das novas listas e dos
aniversariantes, mas o histórico fica guardado. Para corrigir a data depois, use o ícone de calendário na linha
dela em Desligados (ou **Data de desligamento** na ficha). **Reativar** traz a pessoa de volta e apaga a data.

Para trazer a lista oficial, clique em **Importar desligados** e escolha o arquivo: a aba "Desligados" já vem
escolhida. Quem já está no cadastro vai para Desligados e recebe a data; quem não está entra só com o nome e a data.

Para tirar alguém do cadastro para sempre (um cadastro duplicado, por exemplo), use a lixeira na linha da pessoa
ou **Excluir de vez** na ficha. O botão só aparece para quem já está em Desligados, e não dá para desfazer. As
listas de presença e os controles de aniversário continuam mostrando o nome.

## Mudar a ordem das listas

Em qualquer tabela, clique no título de uma coluna para ordenar por ela; clique de novo para inverter. No
celular, use o campo **Ordenar por** acima da lista. A ordem escolhida fica guardada enquanto você navega.

## Nomes no mesmo padrão

Os nomes de pessoas ficam todos no padrão **"Ubirajara Martins Costa"**: primeira letra de cada palavra maiúscula, o
resto minúsculo, e "de", "da", "do", "das", "dos" e "e" em minúsculas. Quem é cadastrado ou importado (colaboradores,
eletricistas, Outras pessoas, pessoas das marcas, convidados e nomes das planilhas das listas) já entra assim, mesmo
que tenha sido digitado TODO EM MAIÚSCULAS.

Para os nomes que já estavam gravados antes, use uma vez **Usuários > Padronizar nomes**: **Conferir nomes** mostra
quantos estão fora do padrão (com exemplos) e **Padronizar** corrige todos de uma vez, inclusive os nomes já gravados
nas listas. Só muda o jeito de escrever; letras e acentos ficam como estão.

## Como cadastrar um novo usuário

1. Entre no app com uma conta de administração.
2. Abra a aba **Usuários** e clique em **Novo usuário**.
3. Preencha o e-mail da pessoa (`@eletricabahiana.com.br`), o nome, o cargo e o papel.
4. Clique em **Cadastrar**. A pessoa já pode entrar com o Google.

O e-mail vira o identificador do cadastro (sempre em minúsculas) e não muda depois. Para tirar o
acesso de alguém, use o botão de desativar na linha da pessoa: nada é apagado, e dá para reativar
depois. Ninguém consegue desativar o próprio acesso nem mudar o próprio papel.

### Primeiro administrador

Se ainda não existe nenhum administrador, cadastre o primeiro direto no console do Firebase:

1. Abra https://console.firebase.google.com/ e o projeto `controle-pessoal-eb`.
2. Vá em **Firestore Database > Dados** e crie (ou abra) a coleção `usuarios`.
3. Crie um documento com o **ID igual ao e-mail em minúsculas** e os campos:
   - `nome` (string)
   - `cargo` (string)
   - `papel` (string): `admin`
   - `ativo` (boolean): `true`

## Como publicar novas regras do Firestore

As regras ficam no arquivo [`firestore.rules`](firestore.rules), que serve de registro do que está
publicado. Para publicar uma versão nova:

1. Abra https://console.firebase.google.com/ e o projeto `controle-pessoal-eb`.
2. Vá em **Firestore Database > Regras**.
3. Apague o texto que está lá, cole o conteúdo de `firestore.rules` e clique em **Publicar**.
4. Se mudou alguma coisa direto no console, copie o texto de volta para `firestore.rules` e faça
   o commit, para o arquivo continuar igual ao que está publicado.

Quem usa a linha de comando do Firebase também pode publicar com
`firebase deploy --only firestore:rules`.

## Índice para o histórico das pessoas (recomendado)

A ficha de cada colaborador e eletricista mostra o histórico de listas. Para essa consulta ficar
rápida e barata, o Firestore precisa de um índice de "grupo de coleções" no campo `pessoaId` das
presenças (registrado em [`firestore.indexes.json`](firestore.indexes.json)). Sem ele, o app
continua funcionando, mas lê lista por lista.

1. No console do Firebase, abra **Firestore Database > Índices > Campo único** (ou "Isenções").
2. Clique em **Adicionar isenção** e preencha: ID da coleção `presencas`, campo `pessoaId`, e
   marque **Grupo de coleções** com a ordem **Crescente**.
3. Salve e espere o índice ficar pronto (alguns minutos).

Pela linha de comando: `firebase deploy --only firestore:indexes`.

## Tecnologia

- Site estático, sem etapa de build: HTML, CSS e JavaScript em módulos (ES modules).
- Firebase 13 por CDN (gstatic): login com Google e Firestore.
- SheetJS para ler e gerar planilhas `.xlsx` e Chart.js para os gráficos, carregados só quando
  uma tela precisa.
- Identidade visual do Endomarketing #EnergiaBahiana (cores, fontes Lato e Klavika, logos,
  patterns e mascotes em `marca/` e `fontes/`).
- Publicação automática no GitHub Pages a cada envio na branch `main`
  (`.github/workflows/publicar.yml`). Em **Settings > Pages**, a origem precisa estar em
  **GitHub Actions**.

## Para quem mexe no código

- `index.html`: página única do app.
- `js/app.js`: login, conferência do cadastro e troca de telas (endereços com `#/`).
- `js/dados/`: leitura e gravação no Firestore. Só `js/dados/banco.js` fala com o Firebase.
- `js/lib/`: regras e cálculos puros, com testes em `tests/`.
- `js/telas/`: uma tela por aba.
- `js/ui/`: componentes visuais, logos e ícones.

Para testar em casa, sirva a pasta com qualquer servidor estático (por exemplo
`python -m http.server 8000`) e abra `http://localhost:8000/`. Os testes rodam com Node 24:
`npm test`.

### Editar em mais de um computador

O site é editado em dois computadores. O GitHub é o lugar que junta tudo: o que fica só em um computador o outro
não vê.

1. **Antes de começar qualquer alteração**, puxe o que foi feito no outro computador (`git pull` na pasta do projeto)
   e leia o **Histórico de alterações** logo abaixo.
2. **Ao terminar**, escreva a alteração no histórico, faça o commit e envie para a `main` (`git push`).

Para preparar um computador novo: copie a pasta do projeto (ou clone o repositório), instale o Git e o Node 24 e
entre no GitHub com uma conta que tenha acesso à organização Marketing-Eletrica-Bahiana. A demonstração local
(`.claude/demo/`) e a pasta `Fonte - Klavika` ficam fora do repositório: vão junto só quando a pasta é copiada.

## Histórico de alterações

A mais recente primeiro. Cada alteração entra aqui no mesmo envio em que vai para o site.

- **29/12/2026**: na aba **Listas**, cada **ano** virou uma barra que **abre e fecha** com um clique. Os anos começam
  fechados, menos quando têm lista aberta. Ao buscar ou filtrar, o que foi achado já aparece aberto.
- **29/12/2026**: o site inteiro ficou **mais largo** e o menu do topo mostra **todas as abas** no computador (Orçamentos
  aparecia cortada e Usuários ficava escondida). Em telas menores as abas se apertam e, se preciso, passam para outra
  linha. As tabelas lado a lado do Dashboard também não cortam mais na lateral.
- **29/12/2026**: nova aba **Orçamentos** (só Administração), no lugar da aba Ramal: propostas de várias empresas para
  cada pedido, com valor, prazo, arquivos, a escolhida e a economia calculada sozinha, e o **BI** para comparar os
  orçamentos feitos, com gráficos e planilha. As regras novas do Firebase foram
  publicadas no mesmo dia.
- **29/12/2026**: os **ramais** foram para a tabela principal de **Colaboradores** (coluna Ramal, na busca e em "Baixar
  lista"), com os ramais dos setores em cima da tabela. A aba Ramal saiu; nenhum número foi apagado.
- **28/12/2026**: a aba **Ramal** ganhou a lista de ramais e telefones fixos das três lojas, com busca, filtros por
  loja, setor e tipo, cartões por loja e "Baixar lista". Os números vieram das assinaturas de e-mail de 2026 e foram
  ligados aos colaboradores ativos (80 pessoas) e aos setores (8 ramais de setor, como Recebimento e Depósito). O ramal
  aparece também na ficha do colaborador e na página do setor. A Administração cadastra, corrige e tira ramais.
- **23/12/2026**: a aba **Fornecedores** ganhou o **controle de verbas** por marca (verbas somam, gastos subtraem e o
  saldo do ano é calculado sozinho), com a parte "Verbas" juntando todas as marcas e a planilha para baixar, e os
  **arquivos** de cada marca (enviar, baixar e excluir). Só a Administração vê. As regras novas do Firebase
  foram publicadas no mesmo dia.
- **21/12/2026**: novo campo **E-mail institucional** no cadastro dos colaboradores (opcional, porque muita gente não
  tem), na ficha ("Não tem" quando vazio), na importação (coluna "Email Corporativo" da lista oficial) e em "Baixar
  lista". Na lista de Colaboradores, o filtro "E-mail institucional" mostra quem tem e quem não tem.
- **17/12/2026**: a aba **Listas** separa as listas **por ano** (o mais novo primeiro), com o ano e a quantidade de
  listas em cima de cada grupo. O filtro "Ano" continua funcionando.
- **16/12/2026**: nova função de pessoa de fornecedor, **Consultor Técnico** (junto de Palestrante, para quem vem dar
  o treinamento). Também: o nome digitado em **Adicionar pessoa de fornecedor** agora entra no padrão de nomes na
  ficha da marca.
- **16/12/2026**: **nomes no mesmo padrão** ("Ubirajara Martins Costa", nunca "PATRICIA MÔNICA HONORATO DE SOUZA"):
  quem é cadastrado ou importado já entra assim, e em **Usuários > Padronizar nomes** a Administração corrige de uma
  vez os nomes que já estavam gravados (cadastros, pessoas das marcas e nomes nas listas).
- **16/12/2026**: em **Eletricistas do CAE**, saiu a **autorização LGPD** (a caixa do formulário, a coluna da tabela, a
  linha da ficha, a opção e a coluna da importação e as colunas da planilha). O WhatsApp passa a ser salvo sempre.
  O assunto deve voltar no futuro, com outra forma.
- **16/12/2026**: em **Eletricistas do CAE**, o cadastro ganhou **CPF** e **Já é cadastrado no CAE?** (no formulário,
  na ficha, na tabela, na importação e na planilha baixada). A importação reconhece as colunas da planilha de
  inscrição do Treinamento CAE.
- **16/12/2026**: nas listas de **Treinamento CAE**, a **Importar planilha** lê também **CPF**, **Telefone**, **Já é
  cadastrado no CAE?** e **Esteve no último evento?** (colunas C a F do formulário de inscrição). Elas aparecem em
  Convocados, ao tocar no nome no check-in e nas planilhas baixadas.
- **10/12/2026**: pessoa de **fornecedor** e de **Outras pessoas** conta sempre como **convocada**, mesmo quando entra
  pelo check-in em "Adicionar participante não convocado" (vale também para quem já estava nas listas). E o
  **sorteio** passa a ser só para **colaboradores e eletricistas**: fornecedores, Outras pessoas e convidados ficam
  sempre fora, sem o botão.
- **10/12/2026**: no check-in, **Adicionar participante não convocado > Já cadastrado** aceita **várias pessoas de uma
  vez**: busque, marque, busque o próximo e toque em **Adicionar com check-in**.
- **10/12/2026**: **tirar uma pessoa da lista** sem afetar o resto: lixeira em Convocados (que ganhou busca pelo nome)
  e **Tirar da lista** ao tocar no nome no Check-in, só para a administração. A confirmação diz o que sai junto e o
  aviso tem **Desfazer**, que devolve a pessoa como estava.
- **10/12/2026**: em Aniversariantes, a parte **Tempo de casa** mostra quem completa **5, 10, 15 e 20 anos** de
  empresa no ano escolhido, com filtros e **Baixar lista**. Na parte Do mês, esses marcos aparecem em destaque.
- **02/12/2026**: no topo do check-in, ao lado de "presentes no sorteio", os botões **Tirar todos do sorteio** e
  **Pôr todos no sorteio** mudam a lista inteira de uma vez, com confirmação.
- **27/11/2026**: no check-in, o botão **Sorteio** fica ao lado do **Check-in** de cada pessoa, em todas as listas
  (azul = participa; vermelho riscado = fora). Saiu a opção "Esta lista tem sorteio" do Editar: o sorteio vale em toda
  lista, e as planilhas sempre trazem a coluna "Participa do sorteio".
- **27/11/2026**: na **Importar planilha** da lista, quem aparece como **Não achado** vem marcado em **Cadastrar**: ao
  gravar, é cadastrado em Outras pessoas (grupo escolhido na linha, Outro de início) e entra na lista. Desmarcado,
  fica de fora. Saiu a opção antiga "Incluir quem não está no cadastro como convidado".
- **27/11/2026**: as regras novas do Firebase (`firestore.rules`, com Outras pessoas e o sorteio) foram publicadas no
  console. O arquivo e o console estão iguais.
- **27/11/2026**: **sorteio** nas listas. Em Editar, a opção **Esta lista tem sorteio**; no check-in, cada pessoa fica
  **No sorteio** ou **Fora do sorteio** (um toque troca; Diretoria e prestadores começam fora); as planilhas ganham a
  coluna **Participa do sorteio** e há o botão **Baixar lista do sorteio** (só presentes que participam).
- **27/11/2026**: as pessoas da aba **Outras pessoas** entram nas listas: **Convocados > Adicionar outras pessoas**
  (por grupo), a busca do check-in em "Adicionar participante não convocado" e a importação de planilha na lista. O
  tipo mostrado é o grupo (Diretoria, Prestador de serviço). Sem as regras novas publicadas, a lista continua abrindo.
- **27/11/2026**: nova aba **Outras pessoas**, para cadastrar a Diretoria, os prestadores de serviço e outras pessoas
  que não são colaboradores (com importação de planilha). As regras do Firebase mudaram (`firestore.rules`): é preciso
  publicar de novo no console para a aba funcionar.
- **27/11/2026**: em Aniversariantes, cada controle do mês ganhou os cartões **Participou**, **Não participou** e
  **Outros** (como os do Dashboard). "Outros" é quem não participou, ou ficou pendente, e tem observação; quem
  participou continua em Participou mesmo com observação. A tabela mostra "Outros" e a observação no status, e a tela
  do controle ganhou o cartão e o filtro "Outros".
- **27/11/2026**: o botão **Importar planilha** também fica no **Check-in** da lista, ao lado de "Adicionar participante
  não convocado" (só para a Administração). É a mesma janela de Convocados.
- **27/11/2026**: em Listas > Convocados, **Importar planilha**: sobe um Excel com os nomes (e, se tiver, se participou
  e a observação) direto na lista, com prévia antes de gravar.
- **27/11/2026**: correção do erro "Algo deu errado" na aba Listas logo depois de uma atualização (o navegador juntava
  um arquivo antigo com um novo). Agora cada publicação tem a sua versão nos endereços dos arquivos, e se a página
  aberta perceber a mistura, ela se recarrega sozinha.
- **27/11/2026**: no check-in, tocar no **nome da pessoa** abre a situação (**Participou**, **Não participou**,
  **Outros** ou **Sem marcação**) e a **observação**. Quem não fez check-in na lista encerrada aparece como "Não
  participou" (antes, "Não veio"). O resumo, a ficha da pessoa e a planilha completa mostram a situação e a
  observação. "Outros" não conta como falta.
- **27/11/2026**: os controles de **aniversariantes** (do mês e de empresa) passam a contar como **Ações de
  Endomarketing**: no filtro de tipo da aba Listas, no ranking de Colaboradores > Participação e no bloco Endomarketing
  e eventos do Dashboard.
- **27/11/2026**: em Convocados > Adicionar colaboradores, a opção **Pais e mães** puxa de uma vez quem está marcado
  como pai ou mãe no cadastro: os dois, só os pais ou só as mães.
- **27/11/2026**: na lista de presença, a loja pode ser **Todas as lojas** (para ações e eventos das três lojas). Em
  Convocados > Adicionar colaboradores > Loja inteira, **Todas as lojas** convoca todos os colaboradores ativos de uma
  vez.
- **27/11/2026**: no Dashboard, o bloco **Endomarketing e eventos**, com as listas do tipo Ação de Endomarketing e
  Evento do período: quantas foram, quantos participaram, a presença dos convocados, um gráfico e a tabela de cada uma.
- **27/11/2026**: em Colaboradores, a parte **Participação**, com o ranking de quem mais participou das ações de
  endomarketing (ou de outro tipo de lista) e dos aniversariantes. Em Aniversariantes > Histórico, o ranking de quem
  mais participou e as **observações** nos rankings e na tabela por colaborador.
- **26/11/2026**: na ficha do colaborador, o quadro **Informações Pessoais** (Pet, Família, Sonhos, Time e Hobby),
  para as ações internas. Só a administração preenche.
- **26/11/2026**: o site passa a ser editado em dois computadores. Criados este histórico e o passo a passo acima.
- **24/11/2026**: na ficha do fornecedor, **Pessoas da marca** (palestrantes, representantes e convidados). Elas
  aparecem como sugestão em Convocados > Adicionar pessoa de fornecedor, e a função aparece junto da marca na lista.
- **24/11/2026**: em Colaboradores, **Desativar** virou **Desligar**, com a data de desligamento. A pessoa vai para
  Desligados, e a data pode ser corrigida depois pelo ícone de calendário.
- **06/11/2026**: parte **Desligados** (com a importação da aba "Desligados" da lista oficial), **Excluir de vez**,
  ordem das tabelas pelo título das colunas e contato nos aniversariantes.
- **06/11/2026**: importação de colaboradores com a opção **Substituir a lista atual pela planilha**, sem duplicar.
- **04/11/2026**: a importação reconhece "Tem Filhos" e "Gênero" para marcar pai ou mãe, e o CSV mantém os acentos.
- **04/11/2026**: parte **Pais e mães**, contatos dos colaboradores e aba **Ramal** (ainda vazia).
- **02/11/2026**: a liderança ganhou o nível **Coordenador**.
- **31/10/2026**: primeira versão: login com Google, Usuários, Colaboradores, Fornecedores, Eletricistas do CAE,
  Listas com check-in, Aniversariantes e Dashboard.
