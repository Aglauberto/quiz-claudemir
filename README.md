# Quiz do Claudemir | Palestra Magnética 10K

Quiz de diagnóstico em 6 perguntas para quem já palestra perceber o que ajustar para gerar pedidos de proposta, abrindo diretamente na Pergunta 1, com avanço ao tocar na resposta, opção de voltar, insight integrado na Tela 4 e página única final com diagnóstico + convite para o workshop presencial **Palestra Magnética 10K** (sem cadastro no quiz).

**Stack:** Vite + React 18 + TypeScript + Vitest (100% estático na pasta `dist/`).

## Como rodar localmente

```bash
npm install
cp .env.example .env      # configure link real, condição do ingresso e Pixel
npm run dev               # http://localhost:5173
npm test                  # executa os testes das regras de pontuação, UTMs e ingresso
npm run build             # checa tipos e gera dist/
npm run preview           # serve o build de produção localmente
```

> No Windows PowerShell com política de execução restrita, use `npm.cmd` no lugar de `npm`.

## Onde editar

| O quê | Arquivo |
| --- | --- |
| As 6 perguntas, opções e insight da Tela 4 | `src/data/questions.ts` |
| Retomada da Q1 e os 5 diagnósticos | `src/data/results.ts` |
| Textos do convite e regra da condição comercial | `src/data/invite.ts` |
| Cálculo de pontos e critérios de desempate | `src/lib/scoring.ts` |
| Eventos Meta Pixel / `dataLayer` | `src/lib/tracking.ts` |
| Identidade visual (azul petróleo, grafite, branco, dourado, Inter) | `src/styles.css` |
| Política de privacidade (modelo para revisão) | `public/privacidade.html` |

## Regras internas implementadas

1. **Entrada direta na Pergunta 1:** uma pergunta por tela (`1 de 6` a `6 de 6`), avanço automático ao tocar em uma opção e botão `Voltar` a partir da pergunta 2 (e no topo do resultado).
2. **Tela 4 sem clique extra:** o insight aparece integrado acima da pergunta 4.
3. **Retomada da Pergunta 1:** linha curta acima do diagnóstico na página final (*“Na sua última palestra, você…”*).
4. **Pontuação (Q2 a Q5):** 1ª opção = `2` pontos, 2ª = `1` ponto, 3ª = `0` pontos.
   - `Oferta` = nota da Q2
   - `Roteiro` = nota da Q3
   - `Organização` = média de Q4 e Q5
5. **Escolha do resultado e desempate:**
   - Todas as notas zero → **Estrutura montada** (*“Descubra o que já funciona”*).
   - Maior nota vence; em empate, usa a preferência da Q6 se estiver entre os temas empatados; persistindo o empate, segue a ordem `oferta` → `roteiro` → `organização`.
   - Quando `Organização` vence: `nota Q4 > nota Q5` exibe foco no convite (*“Comece pela lista de convidados”*); nos demais casos (`Q4 <= Q5`), exibe foco no retorno (*“Combine o próximo passo na saída”*).

## Rastreamento de eventos

Eventos disparados (uma vez por sessão, com `eventID` e push em `window.dataLayer`, sem enviar texto das respostas):

- `PageView` (Meta padrão `PageView`)
- `QuizStart` (ao responder a Q1)
- `QuizQuestionAnswered` (`{ question_number: 1..6 }`)
- `QuizComplete` (ao concluir a Q6)
- `QuizResultViewed` (opcionalmente envia `result_key` se `VITE_SEND_RESULT_THEME=true`)
- `TicketClick` (enviado à Meta como `InitiateCheckout`)
- `RegistrationComplete` (enviado à Meta como `CompleteRegistration` caso a plataforma redirecione de volta com `?inscricao=confirmada` ou `#inscricao-confirmada`; caso a inscrição termine na própria plataforma externa, instale o Pixel/CAPI diretamente lá).

## Pendências antes de publicar

| Item | Variável / Arquivo | Observação |
| --- | --- | --- |
| Link real de inscrição ou checkout (`https://`) | `VITE_TICKET_URL` | Enquanto vazio, o botão fica desabilitado por segurança |
| Condição comercial confirmada | `VITE_TICKET_MODE` e `VITE_TICKET_PRICE` | Padrão atual: `cortesia` (*“Participação cortesia para convidados”* / *“Reservar meu ingresso”*). Para ingresso pago, defina `VITE_TICKET_MODE=pago` e `VITE_TICKET_PRICE=valor` |
| ID do Meta Pixel | `VITE_META_PIXEL_ID` | Preencher apenas com os dígitos do Pixel |
| Logo oficial (opcional) | `VITE_BRAND_LOGO_URL` | Se informado, aparece no topo; não foi recriado logo artificial |
| Política de privacidade | `public/privacidade.html` | Revisar e preencher CNPJ e e-mail de contato |
