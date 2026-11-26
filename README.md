# Sua Escola Esta Realmente Protegida? | Sue Ellen Gelli

Pagina da aula ao vivo de compliance antibullying para a gestao de escolas particulares, com quatro versoes de abertura compartilhando a mesma arquitetura e conteudo.

## Rotas publicadas

| Rota | Papel | Abertura |
|---|---|---|
| `/` e `/a1` | Principal | O que sua escola consegue provar? |
| `/a2` | Variacao | Palestra nao e politica antibullying |
| `/a3` | Variacao | Denuncia chegou. Quem faz o que? |
| `/a4` | Variacao | A violencia que parece brincadeira |
| `/obrigado` | Pos-inscricao | Confirmacao neutra de inscricao |

## Configuracao de checkout e data

Edite `src/assets/config.js` (e rode `npm run build` para gerar `dist/`):

- `checkoutUrl`: quando vazio, os CTAs direcionam com seguranca para a secao `#investimento`. Ao preencher o link oficial da Kiwify, todos os CTAs passam a abrir o checkout preservando os parametros de campanha (`utm_*`, `src`, `sck`, `fbclid`, `gclid`, `ttclid`).
- `eventIso`: data oficial confirmada da aula (`2027-01-26T19:30:00-03:00`).

## Desenvolvimento local e build

```bash
npm run build
npm run serve
```

O servidor local serve `dist/` em `http://127.0.0.1:4173/`.
