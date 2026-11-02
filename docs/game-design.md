# Síncope — ouça, lembre, devolva

Memória audiovisual para sessões curtas, inspirado apenas no princípio genérico de ouvir/repetir sequências. Cinco timbres, ícones e teclas verticais assimétricas, sem reproduzir a identidade de brinquedos/jogos comerciais. O instrumento é a área principal, não uma landing page.

## Núcleo e conteúdo fechado

Duas campanhas locais: Sereno, seis frases de 3 a 8 notas em intervalos de 720 ms; Contratempo, sete frases de 4 a 10 notas em intervalos de 500 ms. Sequência determinística por código numérico, sem notas consecutivas iguais. Cada frase acrescenta uma nota ao prefixo. No Sereno, frases 3/6 são respondidas ao contrário; no Contratempo, frases pares. A instrução de direção está sempre visível.

Após observar a frase, reproduza-a sem limite de tempo de resposta. Uma tecla errada consome uma das três tentativas globais e permite ouvir a mesma frase novamente. Três erros encerram a sessão. Acertar a última frase vence. A cada frase completa: 100 pontos por nota, mais 100 se não houve erro naquela frase; progresso parcial nunca pontua. Reouvir voluntariamente durante resposta marca a sessão como guiada, com recorde separado do solo. Retentativa após erro não é assistência extra. Vitória registra score e contador de campanhas localmente. Nenhum placar global ou autenticação.

## Stack e identidade

SolidJS + TypeScript + Canvas 2D/Web Audio + Vite. Estado puro independente do componente. Player cancelável de timers; Canvas decorativo reage às notas em animações curtas, sem simulação contínua. Teclas e instruções são DOM sem dependência da cor, do som ou do Canvas. Formas de onda procedurais; nada baixado de bancos de assets.

Direção visual: papel manteiga, serifas grandes, teclas de cerâmica em terracota, sálvia, azul, ocre e malva, dispostas em alturas alternadas. Halo de ondas/curvas no centro do instrumento; controles em uma faixa baixa. Nada de mapas de vigilância, cartas medievais, torre 3D ou floresta hexagonal. Áudio desligado inicialmente e ativável por interação; feedback equivalente por símbolos/números. Sem flashes de tela. Preferência de movimento reduzido local e do sistema.

Controles: clique/toque nas cinco teclas ou números 1–5 no instrumento focado; P pausa, Escape retoma/fecha ajuda. Tab/Enter nos controles. Perda de foco/visibilidade pausa e cancela reprodução. Ao retomar uma demonstração, a frase recomeça; ao retomar uma resposta, o progresso é mantido. Reinício cancela timers/sons pendentes. Código e modo são configurados fora da tentativa ativa.

## Critérios de entrega

Testar invariantes, geração, inversão, pontuação/erro, resultados/reinício, save, cancelamento e callbacks antigos do player. Completar campanhas pelos controles reais e conferir ao menos campanha Sereno inteira na demo pública. Testar teclado, erro/repetição/derrota, pausa em demonstração/resposta, resize, preferências e integridade do export. Sem cartão/faturamento, dados sensíveis, serviços de consumo ou assets sem licença. Declarar limites de teste físico/acessibilidade.
