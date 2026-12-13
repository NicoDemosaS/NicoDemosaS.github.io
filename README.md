# Blog do Nicolas Brunismann

Site pessoal e blog: segurança ofensiva, redes e CTF. Feito com [Astro](https://astro.build), em PT e EN.

## Rodar no teu PC

```bash
npm install
npm run dev      # abre em http://localhost:4321 e recarrega sozinho quando você edita
npm run build    # gera o site final em dist/
```

Precisa de Node.js 22 ou mais novo.

## Escrever um post novo

Crie um arquivo `.md` em `src/content/posts/pt/` (ou `en/`). O nome do arquivo vira a URL.

```markdown
---
title: "Título do post"
description: "Uma frase que aparece na capa e no Google."
date: 2026-12-20
lang: pt
tags: [ctf, web]
cover: /covers/minha-capa.png   # opcional
translationKey: minha-edicao   # opcional: mesmo valor no post PT e no EN liga um ao outro
draft: false             # true = não publica
---

Texto em Markdown aqui. Blocos de código com ```bash, ```python etc. ganham cor.
```

- Post só em PT aparece também na capa em inglês, com o selo "PT only".
- Pra traduzir, crie o mesmo post em `en/` com o mesmo `translationKey`. O botão "Read in English" aparece sozinho.
- Os posts aparecem do mais novo pro mais antigo (pela `date`).

## Publicar no GitHub Pages (nicodemosas.github.io)

1. No GitHub, crie um repositório **público** com o nome exato `NicoDemosaS.github.io`.
2. Suba essa pasta pra ele, na branch `main`:
   ```bash
   git init && git add . && git commit -m "primeira versão do site"
   git branch -M main
   git remote add origin https://github.com/NicoDemosaS/NicoDemosaS.github.io.git
   git push -u origin main
   ```
3. No repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Espera a Action terminar (aba **Actions**). O site fica em **https://nicodemosas.github.io/**.
5. A cada `git push` ele publica de novo sozinho.

O portfólio antigo continua em `/portfolio/` enquanto o repo `portfolio` tiver o Pages ligado. Pra tirar do ar: no repo `portfolio`, **Settings → Pages** e desliga, ou arquiva o repo.

## Onde mexer no visual

- Cores e fontes: `src/styles/global.css` (variáveis no topo).
- Cabeçalho e rodapé: `src/layouts/Base.astro`.
- Página inicial (hero + cards): `src/components/HomePage.astro` e `PostCard.astro`.
- Sobre e Projetos (experiência, CTFs, cursos, projetos): `src/lib/data.ts`.
- Imagem de capa de um post: coloque um PNG em `public/covers/` e ponha `cover: /covers/nome.png` no post. `scripts/gen-art.py` gera capas no mesmo estilo pontilhado.
- Página Sobre: `src/components/AboutPage.astro`.
- Textos fixos em PT/EN: `src/lib/i18n.ts`.
