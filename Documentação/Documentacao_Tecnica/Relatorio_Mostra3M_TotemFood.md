ESCOLA TÉCNICA ESTADUAL ROSA PERRONE SCAVONE

DESENVOLVIMENTO DE SISTEMAS

Arthur Miguel De Lima Santana
João Victor de Macedo Ramos
Nicolas Diório Zequin
Guilherme Franco Macari
Felipe Gomes Casenaves
Kauan Oliveira Papik
Lucas Lacerda Gadelha
Thiago Bruno Magnani
Breno Augusto Ferreira

Orientador: Me. Anderson Wilker Sanfins
Coorientador: Dr. Humberto A. P. Zanetti

TOTEM FOOD: SISTEMA DE VENDAS PARA CANTINAS ESCOLARES

ITATIBA-SP
2026

---

ARTHUR MIGUEL DE LIMA SANTANA
JOÃO VICTOR DE MACEDO RAMOS
NICOLAS DIÓRIO ZEQUIN
GUILHERME FRANCO MACARI
FELIPE GOMES CASENAVES
KAUAN OLIVEIRA PAPIK
LUCAS LACERDA GADELHA
THIAGO BRUNO MAGNANI
BRENO AUGUSTO FERREIRA

**Totem Food:** sistema de vendas para cantinas escolares

Projeto apresentado pelo curso de desenvolvimento de sistemas da Etec Rosa Perrone Scavone, no ano de 2026.

Orientador: Me. Anderson Wilker Sanfins
Coorientador: Dr. Humberto Augusto Piovesana Zanetti

ITATIBA
2026

---

## RESUMO

O projeto Totem Food propõe o desenvolvimento de um sistema web de autoatendimento para cantinas escolares, com o objetivo de reduzir o tempo de espera nas filas, proporcionar maior autonomia para alunos e professores e otimizar a forma de operar do estabelecimento. O sistema é composto por uma aplicação web responsiva, acessível tanto por dispositivos pessoais quanto por um totem físico disponibilizado pela instituição, e por um painel administrativo voltado à gestão da cantina. O aluno realiza login com e-mail institucional, navega por um cardápio digital, monta seu pedido em um carrinho de compras, escolhe a forma de pagamento (Pix, cartão de crédito, débito ou dinheiro) e acompanha o status da preparação em tempo real, do recebimento até a retirada. Já o administrador conta com um painel para gerenciar produtos e estoque, avançar o status dos pedidos, controlar a lista de e-mails autorizados a se cadastrar e acompanhar relatórios de vendas. Uma verificação de geolocalização, baseada no algoritmo de *ray casting*, garante que os pedidos só sejam finalizados quando o aluno está fisicamente dentro da área da escola. O sistema foi desenvolvido com React, Vite e TailwindCSS no front-end, Node.js com Express.js no back-end, banco de dados PostgreSQL hospedado na nuvem (Neon) e autenticação via tokens JWT. Espera-se, com a implementação do Totem Food, reduzir significativamente o tempo de permanência dos alunos em filas, eliminar ruídos de comunicação nos pedidos e oferecer à gestão da cantina um controle de estoque e financeiro mais claro e automatizado.

Palavras-chave: Autoatendimento; Cantina escolar; Sistema web.

---

## SUMÁRIO

1. INTRODUÇÃO.........................................................................................................3
2. OBJETIVOS E RELEVÂNCIA................................................................................. 4
3. DESENVOLVIMENTO............................................................................................. 5
4. RESULTADOS.......................................................................................................12
5. CONCLUSÕES......................................................................................................12
6. REFERÊNCIAS BIBLIOGRÁFICAS...................................................................... 13
APÊNDICE A – Migration das tabelas do banco de dados.................................... 14
APÊNDICE B – Middleware de autenticação (validação de token JWT)............... 16
APÊNDICE C – Controlador das requisições da entidade "orders" (pedidos)....... 17
APÊNDICE D – Roteador das rotas http da entidade "orders" (pedidos)............... 19

---

## 1. INTRODUÇÃO

A transformação digital tem mudado as dinâmicas de consumo em diversos setores, incluindo o ambiente educacional. Nas cantinas escolares, um dos desafios está em equilibrar o pouco tempo de intervalo e a alta demanda de pedidos, o que gera quase sempre filas grandes e insatisfação de alunos e professores. De acordo com Castells (2003), a implementação de sistemas em processos cotidianos não é apenas uma conveniência, mas uma necessidade para a otimização de fluxos em uma sociedade cada vez mais globalizada.

O uso de aplicações de autoatendimento aparece como uma solução para reduzir esses problemas. De acordo com Rezende (2016), a implementação de tecnologias de autoatendimento permite que o consumidor tenha mais autonomia, o que reduz erros de comunicação e acelera o tempo de resposta do serviço. Com essa tecnologia nas escolas, é possível não apenas aumentar a velocidade de venda e a satisfação de alunos e professores, mas também oferecer aos gestores da cantina um controle de estoque e financeiro em tempo real, garantindo uma administração mais eficaz.

A espera excessiva é apontada por Fitzsimmons (2014) como um dos fatores que mais prejudicam a percepção de qualidade em serviços de alimentação. No ambiente escolar, esse problema se agrava pelo tempo de intervalo reduzido, o que faz com que o atendimento manual, na maioria das vezes, gere filas extensas que consomem todo o período de descanso dos alunos, resultando em desistência de compras e insatisfação generalizada.

A implementação de um sistema web de autoatendimento surge, portanto, como solução para dar autonomia ao estudante e agilidade ao processo de compra. Além do benefício direto para estudantes e funcionários, o sistema permite ao gestor da cantina um controle maior do próprio estoque e das finanças em tempo real, garantindo maior eficiência operacional. O projeto Totem Food foi desenvolvido para responder a essa necessidade, unindo viabilidade técnica e relevância social na modernização do funcionamento das cantinas escolares.

## 2. OBJETIVOS E RELEVÂNCIA

O projeto tem como objetivo desenvolver um sistema web de autoatendimento para cantinas escolares, capaz de reduzir o tempo de espera nas filas, melhorar a experiência de alunos e professores e otimizar a gestão operacional da cantina. Para atingir essa meta, os objetivos específicos estabelecidos foram:

- **Otimização do fluxo de atendimento:** desenvolver uma interface de autoatendimento intuitiva, permitindo aos alunos realizar e pagar os pedidos de forma digital, reduzindo o tempo de espera em filas e garantindo melhor aproveitamento do intervalo escolar.
- **Autonomia do consumidor:** implementar um cardápio digital em que o aluno tenha total autonomia para visualizar produtos, preços e disponibilidade de estoque, impedindo erros de comunicação no atendimento.
- **Gestão estratégica em tempo real:** criar um painel administrativo para os gestores da cantina, permitindo controle tanto do estoque quanto dos pedidos e pagamentos, facilitando a organização do estabelecimento.
- **Experiência do usuário:** projetar o sistema com foco na agilidade e na usabilidade, adaptando o ambiente escolar e a cantina para algo mais rápido e eficiente, priorizando soluções tecnológicas imediatas.
- **Segurança e restrição de acesso:** garantir que apenas usuários com e-mail institucional autorizado possam se cadastrar e que os pedidos só sejam finalizados quando o aluno estiver fisicamente dentro da área da escola.

## 3. DESENVOLVIMENTO

O desenvolvimento do projeto começou com um levantamento exploratório baseado na observação direta da rotina escolar e na análise do fluxo de alunos durante os intervalos. Essa etapa possibilitou identificar fatores recorrentes que comprometem a eficiência do atendimento da cantina, como a formação de extensas filas, a lentidão no processo de compra, a perda significativa do tempo de intervalo dos estudantes e a sobrecarga operacional da funcionária responsável pelo atendimento.

Em seguida, foi conduzida uma pesquisa bibliográfica sobre sistemas de autoatendimento, automação comercial, digitalização de serviços, experiência do usuário e inserção de recursos tecnológicos no contexto escolar, analisando modelos de totens digitais amplamente utilizados em redes de alimentação e estabelecimentos comerciais.

Com base nesse levantamento, a equipe — composta por nove integrantes — organizou o trabalho por meio de uma adaptação dos princípios da metodologia ágil Scrum (SCHWABER, 2004), dividindo as tarefas em núcleos de atuação: desenvolvimento front-end, desenvolvimento back-end, modelagem e gerenciamento do banco de dados e elaboração documental. Essa divisão permitiu maior produtividade, acompanhamento contínuo do progresso e integração gradativa entre as partes do sistema.

Na etapa de levantamento de requisitos, foram definidos os recursos essenciais do sistema: login e cadastro mediante e-mail institucional, cardápio digital, carrinho de compras, seleção de forma de pagamento, acompanhamento do status do pedido, painel administrativo, controle automatizado de estoque e monitoramento de vendas. Paralelamente, foi realizada a prototipação incremental das interfaces e do fluxo de navegação — telas de login, cadastro, cardápio, carrinho, pagamento, status do pedido, painel administrativo, controle de estoque e painel de vendas — permitindo a visualização prévia da jornada do usuário antes da implementação.

### 3.1 Tecnologias utilizadas

Para a construção técnica do sistema, foram adotadas as seguintes tecnologias:

- **React 18 + Vite:** biblioteca e *bundler* utilizados para a camada de apresentação e interatividade, responsáveis pela estruturação de componentes reutilizáveis e pela navegação entre páginas via **React Router**;
- **TailwindCSS:** *framework* utilitário de estilização, responsável pelo design system da aplicação (botões, cards, inputs, badges, animações de carregamento e transição);
- **Axios:** biblioteca cliente HTTP, utilizada para a comunicação entre front-end e back-end, com interceptors responsáveis pela renovação automática de tokens expirados;
- **Node.js + Express.js:** ambiente de execução e *framework* utilizados na camada de servidor, responsáveis por expor uma API REST consumida pelo front-end e, futuramente, pelo totem físico;
- **PostgreSQL (Neon):** banco de dados relacional hospedado em serviço serverless na nuvem, escolhido no lugar do SQLite originalmente planejado para o protótipo, de forma a aproximar o ambiente de testes do cenário de produção (ELMASRI; NAVATHE, 2011);
- **Knex.js:** *query builder* utilizado para as migrações de schema e para as consultas ao banco de dados;
- **JWT (JSON Web Token) + bcrypt:** estratégia de autenticação com token de acesso de curta duração (15 minutos) e token de renovação de longa duração (30 dias), com senhas armazenadas por meio de hash criptográfico;
- **Git e GitHub:** controle de versão e hospedagem do repositório, utilizados ao longo de todo o desenvolvimento em ambiente colaborativo no Visual Studio Code (VSCode).

### 3.2 Modelagem do banco de dados

A modelagem de dados foi estruturada em seis tabelas principais, conforme a migration apresentada no Apêndice A: `authorized_emails` (lista de e-mails institucionais autorizados a se cadastrar), `users` (alunos e administradores, com o campo `role` distinguindo os perfis), `products` (itens do cardápio, com controle de estoque e estoque mínimo), `orders` (pedidos realizados, com número sequencial, status e forma de pagamento), `order_items` (itens de cada pedido, preservando nome e preço no momento da compra) e `geo_polygon` (pontos de latitude e longitude que formam a área geográfica permitida da escola). O relacionamento entre as entidades está representado no diagrama a seguir.

```
authorized_emails                users                          products
+----+-------+          +----+----------+----------+     +----+---------+-------+
| id | email |          | id | name     | email    |     | id | name    | price |
+----+-------+          | id | role     | password |     | id | stock   | min.. |
                         +----+----------+----------+     +----+---------+-------+
                               | 1                              | 1
                               | N                               | N
                          +----+-----+                     +----+-----------+
                          | orders   |                     | order_items    |
                          | id       |----1..N------------>| order_id  FK   |
                          | order_nr |                     | product_id FK  |
                          | status   |                     | product_name   |
                          | total    |                     | quantity       |
                          | payment  |                     | unit_price     |
                          +----------+                     +----------------+

                          geo_polygon
                          +----+-----------+----------+-----------+
                          | id | order_idx | latitude | longitude |
                          +----+-----------+----------+-----------+
```

*Figura 1 – Diagrama Entidade Relacionamento simplificado do servidor.*

### 3.3 Backend — API REST

O servidor Express expõe rotas organizadas por entidade (`/api/auth`, `/api/products`, `/api/orders`, `/api/users`), conforme os Apêndices C e D. A autenticação é validada por um middleware que verifica o cabeçalho `Authorization: Bearer <token>` em toda requisição protegida (Apêndice B), enquanto um segundo middleware (`adminOnly`) restringe rotas administrativas a usuários com `role === 'admin'`.

A criação de um pedido segue uma sequência de validações críticas para a integridade do sistema: verificação do horário de funcionamento da cantina (09:00 às 15:30), validação de cada item do pedido, checagem de disponibilidade e de estoque suficiente para cada produto, decremento atômico do estoque e geração de um número sequencial de pedido — tudo executado dentro de uma transação de banco de dados (`trx`), garantindo que, em caso de falha em qualquer etapa, nenhuma alteração parcial seja persistida (Apêndice C). O status do pedido evolui de forma linear: `recebido → preparando → pronto → entregue`.

A verificação de geolocalização implementa o algoritmo de **ray casting**, que determina se um ponto de latitude e longitude está contido dentro do polígono cadastrado pelo administrador, restringindo a finalização de pedidos a alunos que estejam fisicamente dentro da área da escola.

### 3.4 Frontend — React + Vite

A interface foi dividida em dois grandes fluxos, cada um com seu próprio *layout*: o `StudentLayout`, com navegação para cardápio, carrinho e acompanhamento de pedidos; e o `AdminLayout`, com uma barra lateral de acesso ao dashboard, gerenciamento de pedidos, produtos, usuários, e-mails autorizados e área geográfica.

O estado de autenticação é gerenciado por um `AuthContext`, responsável por armazenar o usuário logado e os tokens no `localStorage`, enquanto o carrinho de compras é controlado por um `CartContext` independente. A tela de pedidos do aluno (`MyOrdersPage`) atualiza automaticamente a cada 30 segundos, permitindo o acompanhamento do status em tempo quase real sem a necessidade de recarregar a página manualmente.

Foi construído também um conjunto de componentes de interface reutilizáveis — `Badge`, `Modal`, `Toast`, `Skeleton` e `StatCard` — de forma a manter consistência visual entre as telas do aluno e as telas administrativas, seguindo um design system próprio construído sobre o TailwindCSS, com a fonte Inter e uma paleta baseada no azul como cor primária da marca.

### 3.5 Totem físico

Além da versão acessível por navegadores em computadores e dispositivos móveis, o projeto prevê a utilização de um totem físico disponibilizado pela própria instituição, no qual será implementada a interface principal de autoatendimento dentro do ambiente da cantina. Atualmente, a estrutura física do totem ainda está em fase de planejamento, com o grupo avaliando a definição da tela e dos periféricos a serem utilizados.

## 4. RESULTADOS

Dadas as funcionalidades do projeto proposto, espera-se uma redução significativa no tempo de permanência dos alunos em filas, promovendo um ambiente de intervalo mais dinâmico e organizado. Estima-se também a eliminação de ruídos de comunicação durante a realização dos pedidos, garantindo maior precisão na entrega e reduzindo erros no atendimento. Para a gestão da cantina, o resultado esperado é a obtenção de um fluxo de caixa mais claro e de um controle de estoque automatizado, diminuindo a sobrecarga de trabalho da funcionária responsável pelo atendimento. Por fim, espera-se que o sistema valide a eficácia da inserção de tecnologias de autoatendimento no ambiente escolar, contribuindo para a modernização dos serviços oferecidos pela instituição.

## 5. CONCLUSÕES

Considerando os estudos e o sistema desenvolvidos ao longo deste projeto, enfatiza-se a necessidade de soluções tecnológicas que otimizem processos cotidianos do ambiente escolar, como o atendimento das cantinas durante o intervalo. A falta de ferramentas de autoatendimento resulta em filas extensas, perda de tempo de descanso dos alunos e sobrecarga operacional dos funcionários.

A hipótese principal do projeto — de que um sistema web de autoatendimento pode reduzir o tempo de espera nas filas e melhorar a experiência de compra na cantina escolar — mostrou-se viável diante dos desafios identificados e das tecnologias empregadas. A criação de um sistema acessível tanto por dispositivos pessoais quanto por um totem físico, aliado a um painel de gestão em tempo real, pretende-se contribuir não apenas para a agilidade do atendimento, mas também para um controle financeiro e de estoque mais eficiente por parte da gestão da cantina.

Os resultados esperados reforçam essa perspectiva, evidenciando a possibilidade de avanço em aspectos como a autonomia dos alunos, a redução do tempo de espera e a organização operacional do estabelecimento. Portanto, conclui-se que a proposta desenvolvida apresenta elevado potencial de trazer um impacto positivo no cotidiano escolar, além da possibilidade de futuras pesquisas, integrações e atualizações — como a implementação definitiva do totem físico e a integração com meios de pagamento digitais. Com isso, é esperada a construção de cantinas escolares mais ágeis, organizadas e adaptadas às necessidades da comunidade escolar.

## 6. REFERÊNCIAS BIBLIOGRÁFICAS

CASTELLS, Manuel. A galáxia da internet: reflexões sobre a internet, os negócios e a sociedade. Rio de Janeiro: Jorge Zahar, 2003.

ELMASRI, Ramez; NAVATHE, Shamkant B. Sistemas de banco de dados. 6. ed. São Paulo: Pearson, 2011.

FITZSIMMONS, James A.; FITZSIMMONS, Mona J. Administração de serviços: operações, estratégia e tecnologia de informação. 7. ed. Porto Alegre: AMGH, 2014.

GIL, Antônio Carlos. Como elaborar projetos de pesquisa. 4. ed. São Paulo: Atlas, 2008.

LAUDON, Kenneth C.; LAUDON, Jane P. Sistemas de informações gerenciais. 11. ed. São Paulo: Pearson Education do Brasil, 2014.

PRESSMAN, Roger S.; MAXIM, Bruce R. Engenharia de software: uma abordagem profissional. 8. ed. Porto Alegre: AMGH, 2016.

REZENDE, Denis Alcides. Planejamento de sistemas de informação e informática: guia prático para planejar a tecnologia da informação integrada ao planejamento estratégico das organizações. 5. ed. São Paulo: Atlas, 2016.

SCHWABER, Ken. Agile project management with Scrum. Redmond: Microsoft Press, 2004.

---

## APÊNDICE A – Migration das tabelas do banco de dados

```javascript
// migrations/001_create_tables.js

export async function up(knex) {

  await knex.schema.createTable('authorized_emails', (table) => {
    table.increments('id').primary()
    table.string('email').notNullable().unique()
    table.timestamps(true, true)
  })

  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary()
    table.string('name').notNullable()
    table.string('email').notNullable().unique()
    table.string('password').notNullable()
    table.string('serie').nullable()
    table.string('turma').nullable()

    table
      .enu('role', ['student', 'admin'])
      .defaultTo('student')

    table.string('refresh_token').nullable()

    table.timestamps(true, true)
  })

  await knex.schema.createTable('geo_polygon', (table) => {
    table.increments('id').primary()
    table.integer('order_index').notNullable()
    table.decimal('latitude', 10, 8).notNullable()
    table.decimal('longitude', 11, 8).notNullable()
    table.timestamps(true, true)
  })

  await knex.schema.createTable('products', (table) => {
    table.increments('id').primary()
    table.string('name').notNullable()
    table.string('description').nullable()
    table.decimal('price', 8, 2).notNullable()
    table.integer('stock').defaultTo(0)
    table.integer('min_stock').defaultTo(5)
    table.string('category').nullable()
    table.string('image').nullable()
    table.boolean('available').defaultTo(true)
    table.timestamps(true, true)
  })

  await knex.schema.createTable('orders', (table) => {
    table.increments('id').primary()

    table
      .integer('user_id')
      .references('id')
      .inTable('users')
      .onDelete('SET NULL')
      .nullable()

    table.string('order_number').notNullable().unique()
    table.decimal('total', 8, 2).notNullable()

    table
      .enu('status', ['recebido', 'preparando', 'pronto', 'entregue'])
      .defaultTo('recebido')

    table
      .enu('payment_method', ['pix', 'credito', 'debito', 'dinheiro'])
      .defaultTo('dinheiro')

    table.timestamps(true, true)
  })

  await knex.schema.createTable('order_items', (table) => {
    table.increments('id').primary()

    table
      .integer('order_id')
      .references('id')
      .inTable('orders')
      .onDelete('CASCADE')
      .notNullable()

    table
      .integer('product_id')
      .references('id')
      .inTable('products')
      .onDelete('SET NULL')
      .nullable()

    table.string('product_name').notNullable()
    table.integer('quantity').notNullable()
    table.decimal('unit_price', 8, 2).notNullable()
  })
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('order_items')
  await knex.schema.dropTableIfExists('orders')
  await knex.schema.dropTableIfExists('products')
  await knex.schema.dropTableIfExists('geo_polygon')
  await knex.schema.dropTableIfExists('users')
  await knex.schema.dropTableIfExists('authorized_emails')
}
```

## APÊNDICE B – Middleware de autenticação (validação de token JWT)

```javascript
import jwt from 'jsonwebtoken'

const auth = (req, res, next) => {
  const authHeader = req.headers['authorization']

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Acesso negado. Token não fornecido.',
    })
  }

  const token = authHeader.split(' ')[1]

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expirado.',
      })
    }

    return res.status(401).json({
      error: 'Token inválido.',
    })
  }
}

export default auth
```

## APÊNDICE C – Controlador das requisições da entidade "orders" (pedidos)

```javascript
import db from '../config/database.js'

// Verifica se a cantina está aberta (09:00 às 15:30)
const isCantinhaAberta = () => {
  const agora = new Date(
    new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })
  )
  const totalMinutos = agora.getHours() * 60 + agora.getMinutes()
  const abertura = 9 * 60
  const fechamento = 15 * 60 + 30
  return totalMinutos >= abertura && totalMinutos <= fechamento
}

// Gera o próximo número sequencial de pedido
const gerarNumeroPedido = async (trx) => {
  const ultimoPedido = await trx('orders')
    .orderBy('id', 'desc')
    .forUpdate()
    .first()

  const proximoNumero = ultimoPedido
    ? parseInt(ultimoPedido.order_number) + 1
    : 1

  return String(proximoNumero).padStart(3, '0')
}

// POST /api/orders
const create = async (req, res) => {
  const { items, payment_method } = req.body

  if (!isCantinhaAberta()) {
    return res.status(400).json({
      error: 'A cantina está fechada. Pedidos aceitos das 09:00 às 15:30.',
    })
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'O pedido deve ter ao menos um item.' })
  }

  const trx = await db.transaction()

  try {
    let totalPedido = 0
    const itensProcessados = []

    for (const item of items) {
      if (!item.product_id || !item.quantity || item.quantity <= 0) {
        throw new Error('Item inválido: product_id e quantity são obrigatórios.')
      }

      const produto = await trx('products').where({ id: item.product_id }).first()

      if (!produto) throw new Error(`Produto #${item.product_id} não encontrado.`)
      if (!produto.available) throw new Error(`O produto "${produto.name}" está indisponível.`)
      if (produto.stock < item.quantity) throw new Error(`Estoque insuficiente para "${produto.name}".`)

      const subtotal = produto.price * item.quantity
      totalPedido += subtotal
      itensProcessados.push({ produto, quantidade: item.quantity, subtotal })

      const novoEstoque = produto.stock - item.quantity
      await trx('products').where({ id: produto.id }).update({
        stock: novoEstoque,
        available: novoEstoque > 0,
      })
    }

    const orderNumber = await gerarNumeroPedido(trx)

    const [{ id: orderId }] = await trx('orders')
      .insert({
        user_id: req.user.id,
        order_number: orderNumber,
        total: totalPedido,
        status: 'recebido',
        payment_method: payment_method || 'dinheiro',
      })
      .returning('id')

    for (const { produto, quantidade } of itensProcessados) {
      await trx('order_items').insert({
        order_id: orderId,
        product_id: produto.id,
        product_name: produto.name,
        quantity: quantidade,
        unit_price: produto.price,
      })
    }

    await trx.commit()

    const pedidoCriado = await db('orders').where({ id: orderId }).first()
    const itensDoPedido = await db('order_items').where({ order_id: orderId })

    return res.status(201).json({ ...pedidoCriado, items: itensDoPedido })
  } catch (err) {
    await trx.rollback()
    return res.status(400).json({ error: err.message })
  }
}

// PATCH /api/orders/:id/status
const updateStatus = async (req, res) => {
  const { status } = req.body
  const statusValidos = ['recebido', 'preparando', 'pronto', 'entregue']

  if (!status || !statusValidos.includes(status)) {
    return res.status(400).json({ error: 'Status inválido.' })
  }

  const pedido = await db('orders').where({ id: req.params.id }).first()
  if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado.' })

  await db('orders').where({ id: req.params.id }).update({ status })

  return res.json({ message: 'Status atualizado.', status })
}

export { create, updateStatus }
```

## APÊNDICE D – Roteador das rotas http da entidade "orders" (pedidos)

```javascript
import express from 'express'

const router = express.Router()

import auth from '../middlewares/auth.js'
import adminOnly from '../middlewares/adminOnly.js'

import {
  create,
  mine,
  listAll,
  updateStatus,
} from '../controllers/orderController.js'

router.post('/', auth, create)

router.get('/mine', auth, mine)

router.get('/', auth, adminOnly, listAll)

router.patch('/:id/status', auth, adminOnly, updateStatus)

export default router
```
