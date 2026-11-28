# Quiz do Claudemir | Palestra Magnética 10K

Quiz de diagnóstico em 6 perguntas (`1 de 6` a `6 de 6`), com avanço ao tocar na resposta, opção de voltar, tela dedicada de insight entre as perguntas 3 e 4 (fora da contagem) e página final exibindo o diagnóstico personalizado seguido pelo convite para o workshop presencial **Palestra Magnética 10K** (sem cadastro no quiz).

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
| As 6 perguntas, opções e tela de insight (entre Q3 e Q4) | `src/data/questions.ts` |
| Retomada da Q1, diagnósticos padrão e orientações para começar | `src/data/results.ts` |
| Textos do convite e regra da condição comercial | `src/data/invite.ts` |
| Cálculo de pontos e critérios de desempate | `src/lib/scoring.ts` |
| Eventos Meta Pixel / `dataLayer` | `src/lib/tracking.ts` |
| Identidade visual (azul petróleo, grafite, branco, dourado, Inter) | `src/styles.css` |
| Política de privacidade (modelo para revisão) | `public/privacidade.html` |

## Regras internas implementadas

1. **Entrada direta na Pergunta 1:** uma pergunta por tela (`1 de 6` a `6 de 6`), avanço automático ao tocar em uma opção e botão `Voltar`.
2. **Tela própria de insight após a Pergunta 3:** exibida fora da contagem das perguntas; ao tocar em **Continuar**, abre a Pergunta 4 (`4 de 6`) sozinha.
3. **Retomada da Pergunta 1 e adaptação para iniciantes:** a frase acima do diagnóstico retoma a alternativa marcada na Q1. Quem marcou *“Nunca usei esse formato para vender.”* recebe uma orientação prática para começar, sem qualquer referência a uma palestra anterior.
4. **Pontuação (Q2 a Q5):** 1ª opção = `2` pontos, 2ª = `1` ponto, 3ª = `0` pontos.
   - `Oferta` = nota da Q2
   - `Roteiro` = nota da Q3
   - `Organização` = média de Q4 e Q5
5. **Escolha do resultado e desempate:**
   - Todas as notas zero → **Estrutura montada** (ou **Primeiro encontro** para quem nunca vendeu nesse formato).
   - Maior nota vence; em empate, usa a preferência da Q6 se estiver entre os temas empatados; persistindo o empate, segue a ordem `oferta` → `roteiro` → `organização`.
   - Quando `Organização` vence: `nota Q4 > nota Q5` exibe foco no convite; nos demais casos (`Q4 <= Q5`), exibe foco no retorno.
6. **Convite somente após o diagnóstico:** aparece exclusivamente na tela final, logo abaixo do diagnóstico.

## Rastreamento de eventos

Eventos disparados (uma vez por sessão, com `eventID` e push em `window.dataLayer`, sem enviar texto das respostas):

- `PageView` (Meta padrão `PageView`)
- `QuizStart` (ao responder a Q1)
- `QuizQuestionAnswered` (`{ question_number: 1..6 }`)
- `QuizMidpoint` (ao visualizar a tela de insight após Q3)
- `QuizComplete` (ao concluir a Q6)
- `QuizResultViewed` (opcionalmente envia `result_key` se `VITE_SEND_RESULT_THEME=true`)
- `TicketClick` (enviado à Meta como `InitiateCheckout`)
- `RegistrationComplete` (enviado à Meta como `CompleteRegistration` caso a plataforma redirecione de volta com `?inscricao=confirmada` ou `#inscricao-confirmada`).

## Pendências antes de publicar

| Item | Variável / Arquivo | Observação |
| --- | --- | --- |
| Link real de inscrição ou checkout (`https://`) | `VITE_TICKET_URL` | Enquanto vazio, o botão fica desabilitado por segurança |
| Condição comercial confirmada | `VITE_TICKET_MODE` e `VITE_TICKET_PRICE` | Padrão atual: `cortesia` (*“Participação cortesia para convidados”* / *“Reservar meu ingresso”*). Para ingresso pago, defina `VITE_TICKET_MODE=pago` e `VITE_TICKET_PRICE=valor` |
| ID do Meta Pixel | `VITE_META_PIXEL_ID` | Preencher apenas com os dígitos do Pixel |
| Logo oficial (opcional) | `VITE_BRAND_LOGO_URL` | Se informado, aparece no topo; não foi recriado logo artificial |
| Política de privacidade | `public/privacidade.html` | Revisar e preencher CNPJ e e-mail de contato |
