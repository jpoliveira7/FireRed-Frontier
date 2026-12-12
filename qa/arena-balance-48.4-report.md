# Arena 48.4.0 — Progressão e equilíbrio

Auditoria dos 65 perfis ativos (19 R, 19 SR, 22 SSR, 5 LEGEND). Os 195 registos de catálogo incluem espécies fora do plantel 3D. A raridade mantém-se na tabela efetiva; sincronização do roster externo: 5 registos.

## Antes / depois
- Sobrevivência: adversários na ordem do catálogo, reforços a partir da vaga 2, mínimo de espécie podia elevar abruptamente o nível. Agora vagas 1–3 R, 4–7 SR, 8–12 SSR, 13+ LEGEND; seleção por raridade e PC, reforços a partir de 4 e 8, níveis relativos ao jogador (-2 + 1,25 por vaga, arredondado para baixo, limite 60).
- Ranked: pool inteiro sem divisão, agora Bronze/Prata R, Ouro/Platina SR, Diamante/Mestre SSR, Lenda LEGEND, fallback exclusivamente a raridade inferior; níveis relativos e IA por divisão.
- Treino: R/SR/SSR desbloqueados por nível, sem lendários como alvo automático normal; mantém compatibilidade de tipos.
- História: confrontos narrativos preservados, níveis relativos e dificuldade por capítulo, HP relativo ao perfil de cada espécie.
- Não alterados: câmara, gravações, economia, desbloqueios e controlos.

## Ajustes de atributos
Formato: HP, ATK, velocidade, DEF, ATK especial, DEF especial, papel, raridade.
- #197: [205,21,155,1.38,20,1.48,"Tanque especial","SSR"] → [205,21,155,1.28,20,1.48,"Tanque especial","SSR"]
- #242: [248,13,137,0.8,25,1.45,"Tanque especial","SSR"] → [285,8,137,0.55,25,1.52,"Tanque especial","SSR"]
- #296: [160,24,128,0.94,16,0.91,"Defensivo","R"] → [160,24,128,0.94,16,0.91,"Ofensivo físico resistente","R"]
- #333: [141,17,161,1.03,20,1.04,"Equilibrado","R"] → [141,17,161,1.03,20,1.04,"Defensivo equilibrado","R"]
- #382: [255,40,190,1.28,46,1.47,"Lendário especial","LEGEND"] → [255,40,185,1.28,46,1.47,"Lendário especial","LEGEND"]
- #478: [163,27,210,0.98,28,0.98,"Ofensivo veloz","SR"] → [163,27,210,0.98,28,0.98,"Especial veloz","SR"]
- #959: [195,26,183,1.08,23,1.35,"Tanque especial","SSR"] → [195,26,183,1.08,23,1.35,"Defensivo híbrido","SSR"]
- #999: [115,12,126,1.12,19,1.12,"Defensivo","R"] → [115,12,176,0.85,19,0.9,"Controlo veloz","R"]

## Verificação
601 casos de lógica de teto de raridade, progressão de nível e seleção por divisão executados; não substituem teste integrado no navegador/iPhone.