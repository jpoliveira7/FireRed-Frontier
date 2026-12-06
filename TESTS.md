# Testes
- Node: verificação sintática do launcher e do script do jogo; lógica com DOM simulado: movimentação, laboratório, inicial, dano, captura, cura, mudanças de mapa. PASS.
- Python: ZIP_STORED, CRC, SHA-256, presença da função nova. PASS.
- Chromium/Playwright: tentativa de teste integral bloqueada pela política de navegação do ambiente (ERR_BLOCKED_BY_ADMINISTRATOR). Não foi possível validar a instalação real no navegador, a persistência após reload, a reversão no navegador, o Service Worker offline ou a apresentação no iPhone. Safari físico não testado.
- Limitações: gráficos iniciais, sem música/evoluções, IA básica, sem gestão interativa da reserva, sem migrações de esquema, sem exportação integral dentro da app (exporta módulo + gravação), rollback manual, mapas e espécies limitados.
