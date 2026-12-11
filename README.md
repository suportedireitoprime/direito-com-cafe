# Direito com Café ☕

Direito sem juridiquês, em doses diárias, para pessoas leigas que levam o Direito a sério.

Site instrucional e aplicativo em **React Native + TypeScript** (Expo), com a mesma base de código rodando na web, no Android e no iOS. A versão web é publicada no GitHub Pages a cada envio para a branch `main`:

**https://suportedireitoprime.github.io/direito-com-cafe/**

## O conceito

Não é outro Vade Mecum nem outro banco de questões. É uma escola de Direito para a vida real, em formato de conversa de podcast entre o Professor e a Luna, que faz a pergunta que o leigo teria vergonha de fazer.

- **Temas da vida, em ordem**: Comprei e deu problema, Meu trabalho, Minha casa, Minha família, Meu dinheiro e Na rua e na internet. Cada tema tem página própria, com o que você vai aprender e a trilha completa.
- **48 episódios em 4 módulos por tema**: Começando do zero, Entendendo seus direitos, Situações que pegam de surpresa e Aprofundando com segurança.
- **Narrações verdadeiras**: episódios gravados com as vozes do Professor e da Luna, player com pausa, avanço e retrocesso de 15 segundos, velocidade, tocar o próximo e transcrição completa.
- **Explica simples / Quero a base**: cada episódio tem duas profundidades. A primeira em linguagem comum, a segunda com o artigo da lei citado e explicado.
- **Café do Dia**: um tema por dia, com checklist "Isso vale para mim?" e pergunta de fixação.
- **Busca por problema**: a pessoa escreve do jeito dela, como "fui demitido" ou "Pix", e cai no episódio certo.
- **Tradutor de juridiquês**: cola um trecho de contrato, notificação ou decisão e recebe explicação termo por termo, com prazo e valor destacados, além de glossário pesquisável.
- **Minha xícara**: progresso por tema, episódios salvos e concluídos, continuar de onde parou e lembretes de prazo, guardados no aparelho.

## Rodando localmente

```bash
npm install
npm start          # Expo, para abrir no celular com o Expo Go
npm run web        # versão web local
npm run typecheck  # checagem de tipos TypeScript
npm run export:web # gera a pasta dist para publicação
```

## Estrutura

```
App.tsx                  site, páginas de tema, aulas e player
index.ts                 ponto de entrada do Expo
src/types.ts             tipos do domínio (Episode, Track, TabId, Depth)
src/data.ts              temas, primeiros episódios, glossário, quiz e checklist
src/extraEpisodes.ts     episódios de aprofundamento de cada tema
src/audioDurations.json  duração real de cada narração gravada
src/theme.ts             cores, tipografia e raios
src/ui.tsx               componentes reutilizáveis (Bubble, Chip, ProgressBar...)
public/audio/            narrações em MP3, publicadas junto com o site
scripts/roteiros/        roteiro de narração de cada episódio
scripts/generate-audio.cjs  gera os roteiros a partir dos dados dos episódios
assets/icon.png          ícone do aplicativo
.github/workflows/       publicação automática no GitHub Pages
```

## Conteúdo

O conteúdo é informativo e cita a base legal em cada episódio. Caso concreto, principalmente com prazo correndo, pede análise de um advogado.
