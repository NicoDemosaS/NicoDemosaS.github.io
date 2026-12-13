---
title: "Quanto da sua rede dá pra deduzir somente com o que o navegador carrega?"
description: "Testei em mim mesmo a ideia de uma palestra da 307 Conference: capturar o que o Instagram já manda pro navegador e triangular relações só com curtida, comentário e follow."
date: 2026-12-13
lang: pt
cover: /covers/osint-instagram.png
tags: [osint, instagram, privacidade]
---

Então, nessa primeira semana de dezembro, 05/06 de dezembro, teve a 307 Conference, e uma das poucas palestras que eu consegui realmente entender foi uma de digital investigation, do William Wastuba (nem sei se eu poderia mencionar ele aqui).

Basicamente o tema da palestra era scraping de dados no Instagram, coisa que é muito difícil de se automatizar, mas são informações essenciais para qualquer investigação, no caso do William na parte de corrupção/TCE, não sei dizer direito.

A ideia dele era utilizar o Tampermonkey e um script criado pelo Claude para capturar as requisições feitas pelo navegador, e o Tampermonkey filtraria elas e salvaria num JSON, com somente os dados importantes.

Resumidamente, depois disso ele jogava num Google Colab, depois de capturar muitos dados, e conseguia triangular possíveis alvos e relações entre eles.

Eu achei sensacional a ideia, pois é algo muito simples de fazer, e eu quis fazer por mim mesmo, pra ver o quanto de informação eu consigo obter a partir de perfis públicos e OSINT no Instagram.

Então, diferente dele que capturava tudo pelo F12, eu usei o Burp Suite e fiz um proxy no meu navegador, configurando o scope do Burp para capturar somente os requests feitos do www.instagram.com, para ver quais informações eu obtinha!

Estes endpoints trazem muitas informações interessantes, algumas que não são perceptíveis na própria página, mas aparecem no request.

Todos vinham de POST requests feitos no endpoint /api/graphql

```json
{ "data": { "fetch__XDTMediaDict": {
"id": "3500000000000000001_1000000001",
"likers_connection": { "edges": [
{ "node": { "pk": "1000000002", "username": "pessoa_exemplo",
"full_name": "Pessoa Exemplo",
"profile_pic_url": "https://exemplo.com/foto.jpg",
"is_verified": false,
"friendship_status": { "following": true, "followed_by": true,
"is_bestie": false, "is_feed_favorite": false } } } ] } } } }
```

Então eu mexi em todo meu perfil e timeline, e depois exportei esses requests pelo Burp e mandei ao Claude, para criar o script do Tampermonkey para mim.

![HTTP history do Burp com os POST /api/graphql do Instagram](/posts/osint-instagram/burp-http-history.png)

Com o script testei no meu usuário, quem quiser segue lá @gabrielnicokolas

![Meu perfil com o painel do coletor no canto](/posts/osint-instagram/perfil-coletor.png)

Pros requests serem feitos, é necessário abrir os posts, verificar os likes ou scrollar os followers, é dinâmico, ou seja, você tem de mexer e abrir essas páginas, não é tudo enviado de uma vez, o que é triste, pois eu sigo 2k de pessoas e tive de scrollar por bastante tempo pra capturar tudo.

Com isso eu joguei no Claude e ele me trouxe algumas informações legais (não quis ir ao Google Colab, tenho trauma).

Na hora eu pensei: blz, massa, consigo ver quem mais interagiu comigo, e se eu fosse meu próprio alvo, teria uma noção de pessoas próximas, com base nas curtidas, follow mútuo e comentários.

Mas a ideia é seguir com isso mais à frente. Eu pedi pro Claude me dar o top 3 usuários que teoricamente são mais próximos, com base nas curtidas nos meus posts, comentários e follow mútuo, e ele criou pesos e um ranking.

A ideia é fazer a mesma coisa, o scraping nesses 5 ou 10 colegas do ranking, e obter mais e mais informações para triangular elas, assim eu consigo identificar terceiros que têm relação com A e B. Ficou complicado?

Simplificando: eu tenho Alvo A e Alvo B, com scraping deles consigo a possível relação entre os dois, ou seja, perfis que interagem com os dois, e com base de peso para entender a proximidade.

Isso a gente falando SOMENTE em curtidas, follow back e comentários, coisas determinísticas. Para esse caso específico vamos deixar de fora o horário de postagem e localização, ou até uma análise de legendas/comentários para obter mais informações do alvo.

Com essas informações em mão, pedi pro Claude (novamente, Claudinho) me ajudar com um dashboard, porque tenho MUITAS informações, e sinceramente não quero depender da IA, quero um algoritmo que me traga de volta essas informações, algo determinístico, e não passível a erro por análise da IA.

Com isso o Claude criou um dashboard interativo que ficou sensacional, sinceramente, valeu Anthropic (e incrivelmente não reclamou muito, falei que eu tinha permissão ~eu tinha tá??~ e ele meteu bala).

Segue print do dashboard interativo, me lembra bastante aqueles grafos do Obsidian (sim, eu copiei tudo).

Segue grafo:

![Grafo com os alvos A, B e C e as pessoas ligadas a eles](/posts/osint-instagram/grafo-triangulacao.png)

Nesse grafo eu consigo visualizar pessoas que têm relação com esses 3 alvos, ou somente dois deles, e ao clicar eu também tenho uma noção do cálculo do quão próximo é, colocando peso no valor de cada curtida/comentário e do follow mútuo (um segue o outro).

Também tem um diagrama de Venn (minha professora de matemática ficaria orgulhosa), onde eu consigo ter uma visualização melhor dessas interligações entre os alvos.

![Diagrama de Venn e matriz alvo por alvo](/posts/osint-instagram/venn-matriz.png)

Bem, eu falei isso pra uma colega minha, e ela perguntou: tá bom, tudo isso PRA QUÊ?

Bem, eu acho que na era de hoje a informação VALE muitissisisisimo, você vê casos como o da Amazon comprando a One Medical, uma rede de clínicas, por US$ 3,9 bi, e a própria FTC (o órgão regulador dos EUA) mandando carta avisando a Amazon pra não usar os dados de saúde dos pacientes de forma indevida ([carta da FTC](https://www.ftc.gov/system/files/ftc_gov/pdf/2210191amazononemedicalkhanslaughterwilsonbedoya.pdf), [matéria da Healthcare Dive](https://www.healthcaredive.com/news/why-regulators-didnt-challenge-amazon-one-medical-deal-data/643316/)). Hoje tem tudo seu na internet, e esses dados foram capturados SOMENTE do Instagram. E se fosse feito um OSINT total na sua pessoa, LinkedIn, Facebook, TikTok, Instagram, o quanto da sua informação é pública? E o que uma pessoa mal-intencionada pode fazer com isso? INÚMERAS e INÚMERAS coisas! E aí que tá o perigo.

Acredito que isso seja mais sobre conscientização, e é um projeto muito pequeno, vibe codado em um final de semana, por um estudante de meio período, sinceramente. Imagina um engenheiro de verdade, a Palantir? (que inclusive faz isso pro governo americano: o ICE, a imigração dos EUA, contratou ela pra montar o "ImmigrationOS", que cruza várias bases de dados pra localizar pessoas, [The Register](https://www.theregister.com/2025/04/21/ice_enlists_palantir_to_develop/), [ACLU](https://www.aclu.org/news/privacy-technology/palantir-deportation-roundup))

Sei lá, só eu acho isso absurdo??

métodos contraceptivos -> não ter rede social e jogar o celular fora, tmj  
	se tiver de ter rede social: privada, não deixe ninguém te seguir, mínimo de informação possível, zero trust neles!!

Não deixei o projeto público, acredito que deu pra entender fácil o que eu fiz, e com a IA dá pra refazer, mas caso queira bater um papo, chama lá no LinkedIn! (No Instagram talvez eu não aceite o follow), acho que também os motivos estão claros.

Texto escrito por MIM, EU JURO, e revisado por IA, ok, sou de exatas, mano.
