# Quiz do Claudemir | Palestra Magnética 10K

Quiz de diagnóstico em **4 perguntas** (`1 de 4` a `4 de 4`), com **Tela de Abertura**, tela visual de dados/insight no meio do quiz (entre as perguntas 2 e 3, fora da contagem), botão **Ver meu resultado** na última pergunta e página final com diagnóstico personalizado seguido pela oferta do **Workshop presencial Palestra Magnética 10K (R$ 67)**.

**Stack:** Vite + React 18 + TypeScript + Vitest (100% estático na pasta `dist/`).

## Como rodar localmente

```bash
npm install
cp .env.example .env      # configure link real de checkout e Pixel
npm run dev               # http://localhost:5173
npm test                  # executa os testes das regras de pontuação, UTMs e oferta
npm run build             # checa tipos e gera dist/
npm run preview           # serve o build de produção localmente
```

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Abertura, as 4 perguntas, opções e tela de insight | `src/data/questions.ts` |
| Retomada da Q1 e os 4 diagnósticos de desafio | `src/data/results.ts` |
| Textos do workshop, pilares, palestrante e ingresso (R$ 67) | `src/data/invite.ts` |
| Cálculo de pontos e critérios de desempate | `src/lib/scoring.ts` |
| Eventos Meta Pixel / `dataLayer` | `src/lib/tracking.ts` |
| Identidade visual (azul petróleo, grafite, branco, dourado, Inter) | `src/styles.css` |
| Política de privacidade | `public/privacidade.html` |

## Configuração atual

| Item | Valor padrão | Variável de sobrescrita |
| --- | --- | --- |
| Link do checkout (Kiwify) | `https://pay.kiwify.com.br/HFq7NQO` | `VITE_TICKET_URL` |
| Condição comercial | `pago` · `R$ 67` | `VITE_TICKET_MODE` / `VITE_TICKET_PRICE` |
| ID do Meta Pixel | `1183519434622170` | `VITE_META_PIXEL_ID` |
