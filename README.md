# Síncope

**Ouça. Lembre. Devolva.**

[Jogar gratuitamente](https://gustapaz.github.io/sincope/)

Um jogo de memória audiovisual com cinco timbres e um instrumento original. Observe a frase, devolva as notas e inverta a ordem quando indicado. Não é um teste de velocidade: o tempo de resposta é livre.

![Síncope na demonstração publicada](docs/public-gameplay.png)

## O que está completo

- **Sereno:** seis frases de 3–8 notas; frases 3 e 6 invertidas.
- **Contratempo:** sete frases de 4–10 notas, mais rápidas; frases pares invertidas.
- Três tentativas por sessão, erro/retentativa, vitória/derrota, reinício, ajuda e pausa automática ao perder foco/visibilidade.
- Código de sequência reproduzível, recordes separados por modo e solo/guiado, contador de campanhas local.
- Reouvir voluntariamente durante resposta marca a sessão como guiada. Retentar após erro não acrescenta assistência. Cada frase vale 100 por nota + 100 se não houve erro naquela frase.
- Som procedural opcional, inicialmente desligado, com feedback equivalente por números, símbolos e texto. Movimento reduzido configurável e preferência do sistema respeitada.

## Controles

Clique/toque nas teclas ou use **1–5** quando o instrumento estiver focado. **P** pausa; **Escape** retoma/fecha ajuda. Tab/Enter navegam pelos controles. A demonstração recomeça inteira ao retomar; a resposta parcial é preservada. O código e o modo só podem mudar fora da tentativa ativa. Reiniciar mantém recordes e preferências.

## Stack e execução

**SolidJS 1.9 + TypeScript 7 + Canvas 2D + Web Audio + Vite 8.** Modelo puro separado da interface, player cancelável com geração de callbacks e animações curtas por evento. Canvas é decorativo: teclas, instruções e estado relevante ficam em DOM. Sem engine, WebGL, servidor ou API de consumo.

Requer Node 24.

```sh
npm ci
npm test
npm run build
npm run preview
```

Abra `http://127.0.0.1:4179/`. O build verifica TypeScript e exporta somente `dist/`, com caminhos relativos compatíveis com `/sincope/`. Para desenvolver: `npm run dev`.

Harness de navegador, excluído do build: com o servidor de desenvolvimento ativo, abra `/tests/browser.html`. Ele usa apenas o armazenamento da origem local e simula um evento blur para verificar pausa/cancelamento e save corrompido. Não executar esse harness na demo de produção.

## Privacidade, custos e licença

Preferências e recordes ficam no `localStorage` deste navegador. Save inválido é descartado; falha de armazenamento não impede jogar. A tentativa atual não persiste ao recarregar. Não há conta, placar online, telemetria, compra ou promessa de cache offline. O host GitHub Pages mantém seus próprios logs de acesso.

Hospedagem estática em repositório público pelo [GitHub Pages no plano gratuito](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), sem cadastrar cartão, ativar faturamento ou trial. Nenhum serviço de consumo contratado.

Veja [design](docs/game-design.md), [validação](docs/validation.md) e [assets/licenças](docs/assets.md). Código e arte originais: MIT, © 2026 Gustavo Paz. Licenças de dependências preservadas em `public/third-party.txt` e no export.
