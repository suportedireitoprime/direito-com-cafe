# Direito com Café ☕

Direito sem juridiquês, em doses diárias, para pessoas leigas que levam o Direito a sério.

Aplicativo em **React Native + TypeScript** (Expo), com a mesma base de código rodando em Android, iOS e na web. A versão web é publicada no GitHub Pages a cada envio para a branch `main`.

## O conceito

Não é outro Vade Mecum nem outro banco de questões. É um hábito diário:

- **Café do Dia**: um tema por dia em conversa curta do Professor com a Luna, que faz a pergunta que o leigo teria vergonha de fazer.
- **Explica simples / Quero a base**: cada episódio tem duas profundidades. A primeira em linguagem comum, a segunda com o artigo da lei citado.
- **Trilhas da vida**: situações reais, não matérias da faculdade. Comprei e deu problema, Meu trabalho, Minha casa, Minha família, Meu dinheiro, Na rua e na internet.
- **Busca por problema**: a pessoa escreve do jeito dela, como "fui demitido" ou "Pix", e cai no episódio certo.
- **Isso vale para mim?**: checklist interativo que mostra se o caminho da pessoa está forte e o que guardar de prova.
- **Tradutor de juridiquês**: cola um trecho de contrato, notificação ou decisão e recebe explicação termo por termo, com prazo e valor destacados.
- **Minha xícara**: sequência de dias, episódios salvos e concluídos, progresso nas trilhas e lembretes de prazo.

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
App.tsx               telas e navegação por abas
index.ts              ponto de entrada do Expo
src/types.ts          tipos do domínio (Episode, Track, TabId, Depth)
src/data.ts           trilhas, episódios, glossário, quiz e checklist tipados
src/theme.ts          cores, tipografia e raios
src/ui.tsx            componentes reutilizáveis (Bubble, Chip, ProgressBar...)
assets/icon.png       ícone do aplicativo
.github/workflows/    publicação automática no GitHub Pages
```

## Conteúdo

O conteúdo é informativo e cita a base legal em cada episódio. Caso concreto, principalmente com prazo correndo, pede análise de um advogado.
