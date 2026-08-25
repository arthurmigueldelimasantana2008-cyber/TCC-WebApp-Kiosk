# Plano de Pesquisa — TotemFood (versão atualizada)

> Base: documento original `planodepesquisa_preprojeto2026_PUBLICAR (1).docx`.
> Alterações: seção "Metodologia" (parágrafo de tecnologias) e trecho da "Introdução"/"Resultados Esperados" que citavam a stack antiga (HTML/CSS/JS puro + SQLite com migração planejada para PostgreSQL). O restante do texto (introdução conceitual, objetivos, cronograma, referências) foi mantido como está — revise antes de reenviar.
> Pontos que ainda podem exigir sua decisão estão marcados com **[REVISAR]**.

---

## Título do Projeto
Totem Food: Sistemas de Vendas para Cantinas Escolares

## Categoria
( x ) Engenharias

## Resumo

A transformação digital tem mudado as dinâmicas de consumo em diversos setores, incluindo o ambiente educacional. No contexto das cantinas escolares, um dos desafios está no equilíbrio entre o pouco tempo de intervalo e a alta demanda de pedidos, o que quase sempre resulta em filas grandes e insatisfação de alunos e professores. Com isso, o projeto Totem Food propõe o desenvolvimento de um sistema web de autoatendimento para cantinas escolares, com o objetivo de reduzir o tempo de espera, proporcionar maior autonomia para alunos e professores e otimizar a forma de operar do estabelecimento. Para realizar o projeto, foi adotada uma metodologia de caráter exploratório, bibliográfico e aplicado, fundamentada nos princípios da engenharia de software. O desenvolvimento seguiu etapas como levantamento de requisitos, prototipação de interfaces, implementação das funcionalidades, integração de banco de dados e testes. Entre os recursos presentes estão login e cadastro de usuários, cardápio digital, carrinho de compras, acompanhamento de pedidos, controle de estoque, monitoramento de vendas e painel administrativo. Além disso, o sistema pode ser utilizado tanto por dispositivos pessoais quanto por um totem físico disponibilizado pela instituição. Como resultados, espera-se uma boa redução das filas e do tempo de atendimento, o aumento da satisfação dos alunos e professores e a melhoria do controle financeiro e de estoque da cantina. Espera-se, ainda, demonstrar a viabilidade da aplicação de tecnologias de autoatendimento no ambiente escolar, contribuindo para a modernização dos serviços oferecidos pelas instituições de ensino.

## Palavras-Chave
Autoatendimento, Cantina Escolar, Sistema Web

---

## Introdução

A transformação digital tem mudado as dinâmicas de consumo em diversos setores, incluindo o ambiente educacional. Nas cantinas escolares, um dos desafios está em equilibrar o pouco tempo de intervalo e a alta demanda de pedidos, o que gera quase sempre filas grandes e insatisfação de alunos e professores. De acordo com Castells (2003), a implementação de sistemas em processos cotidianos não é apenas uma conveniência, mas uma necessidade para a otimização de fluxos em uma sociedade cada vez mais globalizada.

O uso de aplicações de autoatendimento aparece como uma solução para reduzir esses problemas. De acordo com Rezende (2016), a implementação de tecnologias de autoatendimento permite que o consumidor tenha mais autonomia, o que reduz erros de comunicação e acelera o tempo de resposta do serviço. Com essa tecnologia nas escolas, é possível não apenas aumentar a velocidade de venda e a satisfação de alunos e professores, mas oferecer também aos gestores da cantina um controle de estoque e financeiro em tempo real, garantindo uma administração mais eficaz.

O projeto propõe o desenvolvimento de um sistema web focado na experiência do usuário e na eficiência operacional. O objetivo é mostrar como a tecnologia pode transformar a cantina escolar em um ambiente mais rápido e organizado.

A justificativa deste projeto é baseada na necessidade de otimizar o tempo do intervalo escolar, que geralmente tem filas extensas que geram grande insatisfação por parte dos alunos. Segundo Fitzsimmons (2014), a espera excessiva é um dos fatores que mais prejudicam a percepção de qualidade em serviços de alimentação.

A implementação de um aplicativo web de autoatendimento aparece como solução para dar autonomia ao estudante e agilidade ao processo de compra. Além do benefício para estudantes e funcionários, o sistema permite ao gestor um controle maior do próprio estoque e finanças em tempo real, garantindo a eficiência operacional. Com isso, o projeto junta viabilidade técnica e relevância social ao modernizar o funcionamento das cantinas.

O principal problema enfrentado nas cantinas é o grande tempo de espera nas filas: com tempo de intervalo curto e demanda de pedidos alta, o atendimento manual, na maioria das vezes, gera filas extensas que consomem todo o período de descanso dos alunos, resultando em desistência das compras e insatisfação.

---

## Objetivos

Desenvolver um sistema web de autoatendimento para cantinas escolares com o objetivo de reduzir o tempo de espera nas filas, melhorar a experiência dos alunos e professores e otimizar a gestão operacional da cantina.

- **Otimização do fluxo de atendimento:** desenvolver uma interface de autoatendimento intuitiva, permitindo aos alunos realizar e pagar os pedidos de forma digital, reduzindo o tempo de espera em filas e garantindo melhor aproveitamento do intervalo escolar.
- **Autonomia do consumidor:** implementar um cardápio digital onde o aluno tem total autonomia para visualizar os produtos e preços, impedindo erros de comunicação no atendimento.
- **Gestão estratégica em tempo real:** criar um módulo de administração para os gestores da cantina, permitindo grande controle tanto do estoque quanto dos pedidos e pagamentos, facilitando a organização da cantina.
- **Experiência do usuário:** projetar o sistema com foco na agilidade e usabilidade, adaptando o ambiente escolar e a cantina para algo mais rápido e eficiente, priorizando soluções tecnológicas e imediatas.

---

## Metodologia

O desenvolvimento do projeto TotemFood foi conduzido por meio de uma abordagem metodológica de caráter exploratório, bibliográfico, aplicado e tecnológico (GIL, 2008), articulada ao método da engenharia de software (PRESSMAN; MAXIM, 2016), visando entender o problema existente no atendimento da cantina escolar e estruturar uma solução digital funcional, acessível e adaptável ao ambiente educacional. O sistema encontra-se em fase de aperfeiçoamento e correção de suas funcionalidades, sendo continuamente ajustado conforme a evolução do projeto.

No começo, foi utilizada a pesquisa exploratória, baseada na observação direta da rotina escolar e na análise do fluxo de alunos durante os intervalos. A etapa possibilitou identificar fatores recorrentes que comprometem a eficiência do atendimento da cantina, como a formação de extensas filas, a lentidão no processo de compra, a perda significativa do tempo de intervalo dos estudantes e a sobrecarga operacional da responsável pelo atendimento. Com essas observações, verificou-se a necessidade de mecanismos capazes de reorganizar a dinâmica de pedidos e retirada de produtos.

Depois, foi aplicada a pesquisa bibliográfica, fundamentada em estudos e materiais relacionados aos sistemas de autoatendimento, automação comercial, digitalização de serviços, experiência do usuário e inserção de recursos tecnológicos no contexto escolar. Foram analisados modelos de totens digitais muito utilizados em redes de alimentação e estabelecimentos comerciais, observando sua eficácia na redução do tempo de espera, no aumento da produtividade e na melhoria da organização interna dos pedidos.

Por se tratar da elaboração de um produto com finalidade prática e solucionadora, o trabalho se encaixa também como pesquisa aplicada, pois busca transformar um problema cotidiano em uma solução tecnológica concreta. Para isso, adotou-se o método da engenharia de software, estruturando o desenvolvimento em etapas progressivas de levantamento de requisitos, modelagem do sistema, prototipação de interfaces, implementação, integração de banco de dados, testes funcionais e validação operacional.

Na etapa de levantamento e análise de requisitos, foram definidos os recursos essenciais que o sistema deveria possuir para garantir usabilidade, praticidade e eficiência. Dentre eles, foram estabelecidos: sistema de login e cadastro mediante e-mail institucional, menu digital com os produtos comercializados pela cantina, carrinho de compras, área de pagamento, acompanhamento do status do pedido, painel administrativo da cantina, controle automatizado de estoque e monitoramento de vendas. A definição dessas funcionalidades ocorreu com base na tentativa de integrar, em uma única plataforma, tanto a experiência do aluno quanto a gestão interna do atendimento.

A organização do grupo de desenvolvimento, composto por nove integrantes, foi feita por meio de uma adaptação de princípios da metodologia ágil Scrum, frequentemente utilizada na área de desenvolvimento de software (SCHWABER, 2004). Dessa forma, as tarefas foram divididas em núcleos de atuação, sendo distribuídas entre desenvolvimento front-end, desenvolvimento back-end, modelagem e gerenciamento do banco de dados e elaboração documental. A utilização dessa divisão incremental permitiu maior produtividade, acompanhamento contínuo do progresso e integração gradativa entre as partes do sistema.

No que se refere à modelagem estrutural do software, foi realizada a prototipação incremental das interfaces e do fluxo de navegação, permitindo a visualização prévia da jornada do usuário e da interação entre os módulos internos do sistema. Para isso, foram desenvolvidas as telas de login, cadastro, cardápio digital, carrinho, pagamento, status do pedido, painel administrativo, controle de estoque e painel de vendas. Paralelamente, foram elaborados fluxos visuais de funcionamento para facilitar a integração entre usuário, banco de dados e administração da cantina, garantindo maior clareza no desenvolvimento lógico.

A construção técnica do sistema foi feita com base em tecnologias de desenvolvimento web modernas. Para a camada de apresentação e interatividade, foi utilizada a biblioteca **React** (versão 18), estruturada com o *bundler* **Vite** e estilizada com o *framework* utilitário **TailwindCSS**, responsáveis pela estruturação de componentes reutilizáveis, pela estilização da interface e pela navegação entre páginas via **React Router**. A comunicação entre front-end e back-end é feita por meio de requisições HTTP com a biblioteca **Axios**.

Para a camada de servidor, foi adotado **Node.js** com o *framework* **Express.js**, responsável por expor uma API REST consumida pelo front-end e, futuramente, pelo totem físico. A autenticação dos usuários é realizada por meio de **tokens JWT** (JSON Web Token), com um token de acesso de curta duração e um token de renovação (*refresh token*) de longa duração, e as senhas são armazenadas com hash criptográfico (bcrypt).

Para a persistência e manipulação das informações do sistema, diferentemente do planejamento inicial (que previa o uso de SQLite em fase de testes com migração futura para PostgreSQL), optou-se por adotar diretamente o **PostgreSQL**, hospedado em um serviço de banco de dados serverless na nuvem (Neon), acessado por meio do *query builder* **Knex.js**, responsável pelas migrações de schema e pelas consultas ao banco. Essa escolha antecipada se deu pela necessidade de um ambiente de testes já próximo do cenário de produção, evitando divergências de comportamento entre bancos de dados diferentes (ELMASRI; NAVATHE, 2011).

Todo o desenvolvimento foi centralizado na plataforma Visual Studio Code (VSCode), ambiente escolhido por ser compatível com várias linguagens e pela otimização do trabalho colaborativo, com controle de versão realizado por meio do Git e hospedagem do repositório no GitHub.

Além da versão acessível por navegadores em computadores e dispositivos móveis, o projeto conta com a utilização de um totem físico disponibilizado pela própria instituição, no qual será implementada a interface principal de autoatendimento. O recurso amplia a acessibilidade do sistema, permitindo que os alunos façam seus pedidos diretamente no ambiente da cantina sem depender exclusivamente de aparelhos pessoais, embora o acesso remoto também esteja disponível para ampliar a praticidade de uso. Atualmente, a estrutura física do totem ainda está em fase de planejamento: o grupo está avaliando a troca da tela e dos periféricos utilizados, sem definição concluída até o momento.

A lógica funcional do TotemFood foi planejada de forma integrada entre usuário e administrador. Após o login no sistema e a seleção dos produtos desejados, o estudante encaminha seu pedido à cantina, escolhendo entre pagamento antecipado por meios digitais, como Pix e cartão, ou pagamento presencial em dinheiro no momento da retirada. Automaticamente, as informações são direcionadas ao painel administrativo, no qual a responsável pelo atendimento visualiza os pedidos em ordem cronológica de solicitação, organizando o preparo de maneira sistemática e avançando o status do pedido (recebido → em preparo → pronto → entregue). Após a conclusão, o sistema sinaliza o pedido pronto por meio de notificação na tela de acompanhamento do aluno.

---

## Cronograma

| Etapa | Fev | Mar | Abr | Mai | Jun | Jul | Ago | Set |
|---|---|---|---|---|---|---|---|---|
| Pesquisa bibliográfica | X | X | X | | | | | |
| Levantamento de requisitos | X | X | | | | | | |
| Modelagem do sistema | X | X | X | X | | | | |
| Front-end | | X | X | X | X | X | | |
| Back-end | | X | X | X | X | X | | |
| Banco de dados | | X | X | X | X | X | | |
| Testes e correções | | | | X | X | X | | |
| Implementação | | | X | X | X | X | X | |
| Documentação | X | X | X | X | X | X | X | |
| Correção de bugs críticos e segurança | | | | | | X | X | |
| Apresentação na feira | | | | | | | | X |

---

## Resultados Esperados

Com a implementação final do TotemFood, espera-se uma redução significativa no tempo de permanência dos alunos em filas, promovendo um ambiente de intervalo mais dinâmico e organizado. Estima-se a eliminação de ruídos de comunicação durante a realização dos pedidos, garantindo maior precisão na entrega. Para a gestão da cantina, o resultado esperado é a obtenção de um fluxo de caixa mais claro e um controle de estoque automatizado, diminuindo a sobrecarga de trabalho dos funcionários. Por fim, espera-se que o sistema valide a eficácia da inserção de tecnologias de autoatendimento no ambiente escolar.

---

## Referências Bibliográficas

CASTELLS, Manuel. A galáxia da internet: reflexões sobre a internet, os negócios e a sociedade. Rio de Janeiro: Jorge Zahar, 2003.

ELMASRI, Ramez; NAVATHE, Shamkant B. Sistemas de banco de dados. 6. ed. São Paulo: Pearson, 2011.

FITZSIMMONS, James A.; FITZSIMMONS, Mona J. Administração de serviços: operações, estratégia e tecnologia de informação. 7. ed. Porto Alegre: AMGH, 2014.

GIL, Antônio Carlos. Como elaborar projetos de pesquisa. 4. ed. São Paulo: Atlas, 2008.

LAUDON, Kenneth C.; LAUDON, Jane P. Sistemas de informações gerenciais. 11. ed. São Paulo: Pearson Education do Brasil, 2014.

PRESSMAN, Roger S.; MAXIM, Bruce R. Engenharia de software: uma abordagem profissional. 8. ed. Porto Alegre: AMGH, 2016.

REZENDE, Denis Alcides. Planejamento de sistemas de informação e informática: guia prático para planejar a tecnologia da informação integrada ao planejamento estratégico das organizações. 5. ed. São Paulo: Atlas, 2016.

SCHWABER, Ken. Agile project management with Scrum. Redmond: Microsoft Press, 2004.
