# Especificação ZIP v1
ZIP_STORED, sem compressão, encriptação ou data descriptors. Máximo 12 MiB. Quatro entradas na raiz, sem diretórios: manifest.json, checksums.json, changelog.md, game.html. O último é o módulo completo HTML autocontido; começa por <!doctype html> e contém FRONTIER_GAME_MODULE. Manifesto: app=firered-frontier, format=1, version=semver numérico superior à instalada, minLauncher=1.0.0, saveSchema=1, kind=full-module. checksums.json: SHA-256 hexadecimal dos outros três ficheiros. Integridade não autentica o autor; usar apenas pacotes de confiança. A validação usa os cabeçalhos locais ZIP e não verifica todos os metadados do diretório central.

`python pack_update.py 1.0.2 game.html 'Descrição da alteração' Frontier-Update-1.0.2.zip`

A cada versão, atualizar ROADMAP, PROJECT_STATE e CHANGELOG no código-fonte entregue. Para alterar a infraestrutura do launcher, publicar os ficheiros estáticos revisados na mesma origem, com estratégia de migração e cache; o ZIP v1 apenas altera o game.html. A gravação é separada do módulo.
