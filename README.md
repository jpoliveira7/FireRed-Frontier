# FireRed Frontier 1.0.0 — Foundation
Projeto de fãs independente, não oficial. Não contém ROM, sprites ou áudio extraídos. Os desenhos vetoriais e mapas são experimentais; os nomes Pokémon são referências à franquia. Não é um jogo oficial nem uma licença de distribuição dos personagens ou marcas.

## Instalação
1. Extrair o ZIP inicial. Publicar o conteúdo da pasta (index.html, launcher.js, game.html, sw.js, manifest.webmanifest e ícones) num alojamento estático HTTPS. Não publicar apenas o ZIP. Não abrir index.html através de file://; IndexedDB e a leitura do módulo dependem de uma origem web.
2. Abrir o endereço HTTPS em Safari. Partilhar > Adicionar ao ecrã principal. A instalação offline depende do primeiro carregamento bem-sucedido e do Service Worker.
3. Nova aventura > nome > laboratório no sudeste. No laboratório segue para cima, fala com Oak e escolhe o parceiro. Norte da cidade: Route 1; norte da rota: bosque. Setas ou D-pad; A para interagir.
4. Atualizações > Importar atualização ZIP > selecionar Frontier-Update-1.0.1.zip. Fechar a janela e continuar a aventura. O guia novo encontra-se na mochila.
5. Exportar a gravação antes de atualizar. Manter a mesma origem (domínio/protocolo) e não limpar os dados do site. A recuperação manual do módulo não repõe a gravação anterior; a cópia pré-atualização pode ser exportada e importada separadamente.

## Continuação no ChatGPT
Guardar este projeto inicial e todos os ZIP seguintes. Ao mudar de conversa, anexar o projeto inicial e a última atualização (ou exportar o módulo instalado no menu Atualizações). Pedir alteração ao game.html e gerar pacote através de pack_update.py. O ZIP de atualização é cumulativo (módulo completo), não exige Work. O launcher é a base estável; alterações ao próprio launcher exigem republicação no mesmo endereço.

## Testes locais
`python -m http.server 8000` e abrir http://localhost:8000. `node test_logic.cjs` testa lógica com DOM simulado. Ver TESTS.md.
