# site-esrtecnologia

Site institucional da ESR Tecnologia, publicado em https://esrtecnologia.com.br pelo GitHub Pages.

HTML e CSS estáticos, sem etapa de build.

## Rodar localmente

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

## Publicação

- GitHub → Settings → Pages → Source: **Deploy from a branch**, branch `main`, pasta `/ (root)`.
- O arquivo `CNAME` define o domínio personalizado.
- O DNS fica na Cloudflare (registros A do GitHub Pages no `@` e CNAME `www` → `<org>.github.io`, com a nuvem cinza).

## Arquivos

- `index.html`, `styles.css`: a página.
- `orcamento.js`: wizard de orçamento. Envia por POST JSON para `data-endpoint` (no `.wizard` do `index.html`); sem endpoint, abre o e-mail do visitante com a mensagem pronta para `data-email`.
- `assets/`: logos gerados a partir de `../criacao/logo_esr.png`, favicon e imagem de compartilhamento.
- `CNAME`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `404.html`: configuração do Pages.
