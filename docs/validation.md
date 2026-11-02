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

Antes de publicar: revisar staged/configuração/lockfile, examinar staged/histórico/export com Gitleaks confiável externo, confirmar remote e identidade. Verificação remota e campanha pública são registradas na atualização final desta evidência.

## Limites

Sem validação em telefone físico, Safari, gamepad ou auditoria completa de leitor de tela. Canvas é decorativo com controles DOM e feedback textual, mas não alegamos acessibilidade integral. Áudio procedural ativável por gesto; não houve avaliação auditiva humana de qualidade. Sem garantia offline, FPS universal ou ausência absoluta de vulnerabilidades. A tentativa atual não sobrevive ao reload. Erros de extensões de navegador são distinguidos dos erros do próprio bundle.
