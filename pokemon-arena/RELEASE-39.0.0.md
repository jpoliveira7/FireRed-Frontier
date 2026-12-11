# Arena 39.0.0 · Ultimate Combat Experience

Base preservada: 38.8.0 (09e850d). Atualiza o módulo normal e o motor incorporado.
- Gestos com deteção no fim do toque, fila de duas cartas, antecipação de comandos, esquiva perfeita de 170 ms, contra-ataque de 1,55 s.
- Câmara adaptativa, HUD compacto, partículas de impacto por tipo, efeitos suplementares de sete estilos de supremo e atmosfera por cenário.
- A IA usa amostras de posição observada, em vez do destino futuro do movimento. Efeitos reduzidos no modo leve.
- Dados, economia, modelos e alterações anteriores do plantel mantidos.
- Testes Node: 46/46. Corrigida expectativa antiga 47 para 63 nos perfis de equilíbrio.
- Teste de integração headless: 50 duelos 1v1 em motor real, lógica acelerada com passo fixo e sem renderização contínua (40 vitórias, 10 derrotas, 47 KO, máximo 4 combos); verificadas pausa, recuperação, energia, fila, supremo e esquiva/contra-ataque. Não representa uma medição de FPS.
- Teste visual 393×852: treino com Machamp, iframe incorporado e versão 39.0.0, sem erros JavaScript observados; navegador Chromium com renderização por software registou 12 FPS numa amostra. Não validado em Safari físico, nem todos os Pokémon ou cenários visualmente.
