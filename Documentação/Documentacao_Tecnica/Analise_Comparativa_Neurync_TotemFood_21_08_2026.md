# Análise Comparativa: Neurync vs. Totem Food

### 1. Quadro Comparativo Direto

| Aspecto | **Neurync** | **Totem Food** |
| :--- | :--- | :--- |
| **Foco / Propósito** | Inclusão e acessibilidade para alunos neurodivergentes (comunicação alternativa e prevenção de crises). | Automação comercial / autoatendimento para cantinas escolares (redução de filas). |
| **Stack de Software** | **Front:** React Native + Expo (Mobile), HTML/CSS/JS (Web).<br>**Back:** Node.js com Fastify, TypeScript, Zod, Prisma ORM, OpenAPI/Swagger.<br>**DB:** SQLite. | **Front:** HTML, CSS, JavaScript.<br>**Back:** Não especificado detalhadamente.<br>**DB:** SQLite (com menção futura a PostgreSQL). |
| **Padrões de Engenharia** | Arquitetura Limpa (*Clean Architecture*), *Clean Code*, Repository Pattern, DTOs e validação de schema. | Metodologia ágil (Scrum) com divisão de núcleos (Front, Back, DB, Doc). Padrão arquitetural de código não explicitado. |
| **Hardware / Totem** | Totem embarcado próprio: ESP32 (C++), Sensor de ruído KY-038, Potenciômetro, Display TFT, botões físicos e case projetado em 3D. | Estrutura física de totem aproveitando computador convencional (Gabinete, monitor convencional, teclado e mouse). |
| **Nível de Detalhamento Técnico no Documento** | **Muito alto:** Apresenta diagramas DER, mapeamentos do Prisma, interfaces de repositório, controladores, rotas e código-fonte nos apêndices. | **Médio/Conceitual:** Apresenta telas e fluxos, mas faltam diagramas de arquitetura de software, modelagem de banco (DER) e definição da API. |

---

### 2. O que FALTA no Totem Food?

#### A. No Documento e na Fundamentação Técnica
1. **Definição Clara da Stack de Back-End:**
   * O documento menciona apenas *HTML, CSS, JS e SQLite*, mas não explica **como** o front-end se comunica com o banco. Falta especificar o runtime/framework de back-end (ex: Node.js/Express/Fastify, Python/Django, PHP, etc.) e o formato da API (REST ou GraphQL).
2. **Diagramas de Engenharia de Software:**
   * **DER / MER (Diagrama Entidade-Relacionamento):** Essencial para mostrar as tabelas (Usuários, Produtos, Pedidos, Itens do Pedido, Pagamentos, Estoque).
   * **Diagramas de Fluxo / Casos de Uso:** Mostrar a jornada do aluno (pedido $\rightarrow$ pagamento $\rightarrow$ fila de preparo $\rightarrow$ retirada).
3. **Mecanismo de Pagamento Digital Real:**
   * O texto cita pagamento via Pix e Cartão, mas não detalha qual API de pagamento (*Mercado Pago, EFI/Gerencianet, Stripe, etc.*) ou se haverá integração via Webhook para confirmação instantânea.
4. **Comunicação em Tempo Real:**
   * Para atualização do status do pedido ("Em preparo" $\rightarrow$ "Pronto") e do painel da cantina, é necessário explicar se usarão **WebSockets**, **Server-Sent Events (SSE)** ou *Polling*.

---

#### B. Na Estrutura do Totem Físico e Hardware
1. **Experiência do Totem (Usabilidade Kiosk):**
   * A foto apresentada mostra um computador de mesa convencional (monitor com bordas largas, teclado com fio e mouse solto em uma bancada). Para um totem de autoatendimento escolar, isso gera problemas de:
     * **Higiene e durabilidade:** Teclado e mouse acumulam sujeira e desgastam rápido em ambiente de alimentação.
     * **Lentidão:** Digitar e usar mouse em pé atrasa a fila em vez de agilizar.
     * **Falta de componentes dedicados:** Falta uma tela touch-screen, um leitor de código de barras/QR Code ou leitor RFID para login rápido, e uma impressora térmica para emitir a comanda/senha.

---

### 3. O que pode ser MELHORADO no Totem Food?

#### 1. Modernização da Arquitetura e Stack de Software (Inspirando-se no Neurync)
* **Adotar TypeScript e um Framework Moderno:** Substituir o JavaScript puro por TypeScript no back-end e um framework reativo no front-end (como React, Vue ou Next.js). Isso garante tipagem estática, menos bugs e maior velocidade de desenvolvimento para uma equipe de 9 pessoas.
* **Uso de ORM e Validações:** Implementar uma ferramenta como **Prisma ORM** e validação com **Zod**, trazendo robustez e padronização às consultas e regras de negócio.
* **Documentação Automática da API:** Integrar Swagger/OpenAPI para documentar as rotas que atendem tanto o app mobile quanto o totem físico.

#### 2. Melhorias na Experiência do Usuário (UX/UI) e Fluxo da Cantina
* **Login Ágil no Totem Físico:** Alunos têm apenas 15 a 20 minutos de intervalo. Digitar e-mail institucional e senha no totem físico gera filas. 
  * *Solução:* Permitir login via **QR Code gerado no celular do aluno** ou leitura de carteirinha/RFID, fazendo a autenticação em 1 segundo.
* **Painel KDS (Kitchen Display System) para a Cozinha:**
  * Implementar uma tela específica para a cozinha com separação visual de pedidos prioritários, tempo decorrido e botão rápido para mudar o status para "Pronto".
* **Impressão Térmica de Senha:** Ter um módulo de impressora térmica econômica (ex: ESC/POS de 58mm ou 80mm) para emitir a senha com o número do pedido.

#### 3. Recursos de Negócio e Acessibilidade
* **Agendamento Prévio de Pedidos:** Permitir que o aluno faça o pedido durante a aula ou antes de sair de casa para apenas retirar no intervalo (redução drástica das filas).
* **Filtros Nutricionais e Alergênicos:** Adicionar avisos sobre intolerâncias (glúten, lactose, açúcar, nozes), alinhando o projeto às exigências modernas de nutrição escolar.
* **Acessibilidade Digital (Lição do Neurync):** Incluir modos de alto contraste, tamanhos de fonte ajustáveis e navegação simplificada para pessoas com deficiência ou neurodivergências.

#### 4. Melhorias no Documento Acadêmico (Para Feiras / TCC)
* **Métricas Claras de Validação:** Em vez de apenas dizer que "espera-se reduzir as filas", incluir testes reais medindo o tempo médio de atendimento: *Tempo manual vs. Tempo com Totem Food*.
* **Organização das Responsabilidades da Equipe:** Como são 9 integrantes (equipe grande), descrever detalhadamente as entregas de cada núcleo e o fluxo de versionamento no Git/GitHub.
* **Apêndices Técnicos:** Adicionar o DER, schemas do banco e exemplos de código estruturado nos anexos para enriquecer o trabalho.
