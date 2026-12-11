# V31.19.0 — Otimização dos modelos locais

- 11 GLBs de referência: 85 082 556 → 54 593 452 bytes; 570 → 300 animações.
- 10 modelos reduzidos; Pikachu mantém o original. Ditto indisponível.
- SHA-256 fixo para cada variante compactada. A versão original continua aceite. O instalador original continua compatível.
- Compactação no dispositivo através de Atualizações > GitHub Sync; opção para futuras importações compatíveis.
- O ZIP original deve ser conservado fora do jogo. Desativar a opção automática e reimportar originais para recuperar.
- Exportação de modelos calcula SHA-256 dos bytes reais. Nenhum GLB enviado ao GitHub.
- Testes locais: 11 GLBs validados; comparação dos dados de malha, texturas, esqueletos e amostras de animação mantidas; 14 suites Node passaram. Safari/iPhone ainda não testado.
