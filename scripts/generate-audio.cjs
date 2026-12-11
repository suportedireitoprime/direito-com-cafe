/**
 * Gera os roteiros de narração de todos os episódios a partir de src/data.ts.
 * A síntese em si é feita com a ferramenta de voz do ambiente, usando as
 * vozes do Professor e da Luna, e os MP3 finais ficam em public/audio.
 */
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const buildDir = path.join(root, '.audio-build');

execSync(
  'npx tsc src/data.ts src/extraEpisodes.ts src/types.ts --module commonjs --target es2020 --moduleResolution node --skipLibCheck --outDir .audio-build',
  { cwd: root, stdio: 'inherit' },
);

const { tracks } = require(path.join(buildDir, 'data.js'));

function spoken(text) {
  return text
    .replace(/\bart\./gi, 'artigo')
    .replace(/\barts\./gi, 'artigos')
    .replace(/§/g, 'parágrafo')
    .replace(/nº/g, 'número')
    .replace(/\bCLT\b/g, 'Consolidação das Leis do Trabalho')
    .replace(/\bSTJ\b/g, 'Superior Tribunal de Justiça')
    .replace(/\bCDC\b/g, 'Código de Defesa do Consumidor')
    .replace(/\bLGPD\b/g, 'Lei Geral de Proteção de Dados')
    .replace(/\bFGTS\b/g, 'Fundo de Garantia do Tempo de Serviço')
    .replace(/\bPix\b/g, 'Pix')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstSentence(text) {
  const sentences = text.match(/[^.!?]+[.!?]/g) || [text];
  const meaningful = sentences.find((sentence) => sentence.trim().length >= 45);
  return (meaningful || sentences[0]).trim();
}

const outDir = path.join(root, 'scripts', 'roteiros');
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
for (const track of tracks) {
  track.episodes.forEach((episode, index) => {
    const script = [
      `Professor: Bem-vindo ao Direito com Café. Tema ${track.title}, episódio ${index + 1}. Na aula de hoje, ${spoken(episode.title)}. ${spoken(episode.question)}`,
      '',
      'Luna: Professor, explica para quem está começando do zero, sem juridiquês?',
      '',
      `Professor: ${spoken(episode.simple)}`,
      '',
      `Luna: ${spoken(episode.lunaAsks)}`,
      '',
      `Professor: ${spoken(episode.professorAnswers)}`,
      '',
      `Professor: E para quem quer levar a sério, anota a base. ${spoken(episode.base)} A base legal é ${spoken(episode.law)}.`,
      '',
      'Luna: Então, resumindo para guardar na cabeça?',
      '',
      `Professor: Guarda isto. ${spoken(firstSentence(episode.simple))} E lembra sempre: guarde documentos, protocolos e prazos, porque prova organizada vale ouro. Na próxima xícara, a gente continua. Até lá.`,
      '',
    ].join('\n');
    fs.writeFileSync(path.join(outDir, `${episode.id}.txt`), script);
    count += 1;
  });
}

console.log(`Roteiros gerados: ${count}`);
