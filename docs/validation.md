# Validação

## Modelo, player e build

- 18 testes Node aprovados: geração reproduzível e sem repetição adjacente, inversões de ambos os modos, campanhas completas, entradas inválidas, pontuação sem duplicação, tentativas, reouvir guiado, pausa/retomada, reinício, schema de save e recordes separados. Player testado com relógio controlado para ordem, cancelamento, callbacks antigos e reinícios repetidos.
- TypeScript sem erros e export Vite concluído. JavaScript de produção em aproximadamente 12,1 kB gzip; CSS em 3,1 kB gzip. `npm audit` sem achados. Assets e fontes não dependem de rede externa. Licenças de dependências preservadas no export.
- Primeiro teste de navegador detectou uma chamada de timer sem o vínculo nativo exigido pelo browser. Corrigida com binding explícito de `globalThis`; reprodução real repetida com sucesso antes do commit/publicação.

## Interface real local

- Campanha Sereno inteira concluída pelo navegador, código 6143, 3.900 pontos/zero erros/solo. Contratempo inteiro concluído em viewport 390 × 844, 5.600 pontos/zero erros/solo. Caminhos de resposta derivados da seed, executados apenas por controles normais, sem injeção de estado. A primeira nota visível e seu `aria-pressed` foram conferidos na demonstração. Isso não equivale a avaliar memória, dificuldade ou diversão humana. Evidências `local-sereno.png` e `local-contratempo.png`.
- Pausa durante demonstração recomeçou a frase; pausa por P após uma nota correta e Escape preservaram o prefixo, completado via teclado com pontuação correta. Erro real consumiu tentativa; após três erros houve derrota. Nova sessão restaurou tentativas/score. Reouvir voluntariamente identificou a sessão como guiada.
- Viewport 390 × 844: documento 390 px, sem overflow horizontal; cinco teclas com cerca de 64,4 × 165 px. Resize e cliques no layout móvel exercitados. Override temporário restaurado. Não testado em telefone físico.
- Harness de navegador em origem local separada: oito verificações aprovadas com timers nativos, save corrompido, teclado, blur, entrada bloqueada enquanto pausado, preservação do prefixo, cancelamento após reinício e limpeza das teclas acesas. Blur foi disparado por Event; não alegamos que uma troca física de aba foi validada. Harness excluído do export.
- Som e movimento reduzido persistiram após reload, assim como os recordes. Manual abriu/fechou sem travar a sessão. Edição do código fora de faixa revelou uma divergência entre input e modelo, corrigida com captura de input, normalização ao sair do campo e geração no início. Código 0 normalizou para 1; a frase 4–3–4 foi observada/reproduzida com 400 pontos, confirmando que o código altera a reprodução real.

## Segurança e gratuidade

Hospedagem estática de repositório público no GitHub Pages, disponível no GitHub Free conforme documentação oficial consultada: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages. Nenhum cartão, faturamento, trial, conta de jogador ou API de consumo foi ativado. Sem backend/placar global. Recordes locais podem ser alterados pelo usuário e não são uma competição confiável online.

- Implementação publicada no commit `4720717f90b44211881dd3263986a891b6d91a8f`; testes/auditoria/build/deploy aprovados no run `41455114983`. O acabamento posterior altera somente documentos, screenshots e normalização de fim de linha da licença distribuída; JavaScript/CSS de produção permanecem iguais.
- Campanha Sereno completa jogada também em https://gustapaz.github.io/sincope/: seis frases, 3.900 pontos, zero erros, solo, código 6143. Reinício, pausa, Escape, retomada e recorde mantido após reload conferidos na demo. Evidências `public-victory.png` e `public-gameplay.png`. Contratempo inteiro foi validado localmente em viewport móvel, não alegado como campanha pública integral.
- HTML, JS, CSS e favicon públicos comparados byte a byte ao build local: iguais. Texto de licença também equivalente após normalização de fim de linha; arquivo padronizado para LF no acabamento. Recibo de hashes fora do repositório, sem dados de conta. Export contém somente cinco arquivos públicos, sem testes, docs, fontes TS, `.git` ou segredos.
- Gitleaks 8.30.1 com configuração confiável externa ao projeto e sem supressões locais: staged antes do commit, histórico completo, build e clone remoto novo sem achados de segredos. Revisão manual da lista de arquivos, configuração, lockfile e workflow. Mudanças finais documentais passam novamente pela verificação antes do push.
- Confirmados repositório público `gustapaz/sincope`, secret scanning/push protection/alertas e atualizações de segurança gratuitos habilitados; somente `gustapaz` na API de contribuidores. Autor e committer `Gustavo Paz <96732649+gustapaz@users.noreply.github.com>`, sem coautores adicionados. Sem faturamento/cartão contratado.

## Limites

Sem validação em telefone físico, Safari, gamepad ou auditoria completa de leitor de tela. Canvas é decorativo com controles DOM e feedback textual, mas não alegamos acessibilidade integral. Áudio procedural ativável por gesto; não houve avaliação auditiva humana de qualidade. Sem garantia offline, FPS universal ou ausência absoluta de vulnerabilidades. A tentativa atual não sobrevive ao reload. Erros de extensões de navegador são distinguidos dos erros do próprio bundle.
