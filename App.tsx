import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { allEpisodes, cafeDoDia, checklist, glossary, quiz, sampleText, tracks } from './src/data';
import { colors, radius, serif } from './src/theme';
import type { Depth, Episode, TabId, Track } from './src/types';
import { Bubble, Chip, PrimaryButton, ProgressBar, SectionTitle } from './src/ui';

const tabs: { id: TabId; icon: string; label: string }[] = [
  { id: 'hoje', icon: '☕', label: 'Hoje' },
  { id: 'trilhas', icon: '🧭', label: 'Trilhas' },
  { id: 'ouvir', icon: '🎧', label: 'Ouvir' },
  { id: 'traduzir', icon: '🔎', label: 'Traduzir' },
  { id: 'xicara', icon: '⭐', label: 'Minha xícara' },
];

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export default function App() {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [tab, setTab] = useState<TabId>('hoje');
  const [depth, setDepth] = useState<Depth>('simples');
  const [selected, setSelected] = useState<Episode | null>(null);
  const [openTrack, setOpenTrack] = useState<string>(tracks[0].id);
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<string[]>(['arrependimento']);
  const [completed, setCompleted] = useState<string[]>(['preco', 'ferias']);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [playing, setPlaying] = useState<Episode>(cafeDoDia);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [legalText, setLegalText] = useState(sampleText);
  const [analyzed, setAnalyzed] = useState(false);
  const [reminder, setReminder] = useState('');
  const [reminders, setReminders] = useState<string[]>([
    'Guardar o protocolo da loja até o reembolso cair',
    'Conferir a fatura do cartão no dia 20',
  ]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setProgress((current) => {
        const next = current + speed;
        if (next >= playing.minutes * 60) {
          setIsPlaying(false);
          setCompleted((done) => (done.includes(playing.id) ? done : [...done, playing.id]));
          return playing.minutes * 60;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, playing, speed]);

  const results = useMemo(() => {
    const term = normalize(query.trim());
    if (term.length < 3) return [];
    return allEpisodes
      .filter((episode) => {
        const track = tracks.find((item) => item.id === episode.trackId);
        return normalize(`${episode.title} ${episode.question} ${track?.title ?? ''}`).includes(term);
      })
      .slice(0, 5);
  }, [query]);

  const foundTerms = useMemo(() => {
    const text = normalize(legalText);
    return glossary.filter((item) => text.includes(normalize(item.term)));
  }, [legalText]);

  const deadline = legalText.match(/prazo de\s+(\d+)\s+dias/i)?.[1];
  const amount = legalText.match(/R\$\s?[\d.]+,\d{2}/)?.[0];

  function toggleSaved(id: string) {
    setSaved((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function playEpisode(episode: Episode) {
    setPlaying(episode);
    setProgress(0);
    setIsPlaying(true);
    setSelected(null);
    setTab('ouvir');
  }

  function openEpisode(episode: Episode) {
    setSelected(episode);
    setDepth('simples');
  }

  const checklistDone = checklist.every((item) => item.id in answers);
  const checklistYes = checklist.filter((item) => answers[item.id]).length;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View style={[styles.headerInner, wide && styles.wideInner]}>
          <Pressable
            onPress={() => {
              setTab('hoje');
              setSelected(null);
            }}
            style={styles.logoRow}
          >
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>☕</Text>
            </View>
            <View>
              <Text style={styles.logoTitle}>Direito com Café</Text>
              <Text style={styles.logoTag}>Direito sem juridiquês, em doses diárias</Text>
            </View>
          </Pressable>
          <View style={styles.streak}>
            <Text style={styles.streakText}>🔥 6 dias</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, wide && styles.wideInner]}>
        {selected ? (
          <EpisodeDetail
            episode={selected}
            depth={depth}
            setDepth={setDepth}
            saved={saved.includes(selected.id)}
            onBack={() => setSelected(null)}
            onSave={() => toggleSaved(selected.id)}
            onPlay={() => playEpisode(selected)}
            onComplete={() =>
              setCompleted((done) => (done.includes(selected.id) ? done : [...done, selected.id]))
            }
            completed={completed.includes(selected.id)}
          />
        ) : tab === 'hoje' ? (
          <>
            <View style={[styles.hero, wide && styles.heroWide]}>
              <View style={styles.heroText}>
                <Text style={styles.eyebrow}>CAFÉ DO DIA · {cafeDoDia.minutes} MINUTOS</Text>
                <Text style={styles.heroTitle}>{cafeDoDia.title}</Text>
                <Text style={styles.heroQuestion}>{cafeDoDia.question}</Text>
                <Text style={styles.heroBody}>
                  Uma conversa curta com o Professor e a Luna para você entender o seu direito antes de
                  responder qualquer mensagem da loja.
                </Text>
                <View style={styles.rowWrap}>
                  <PrimaryButton label="▶ Ouvir agora" onPress={() => playEpisode(cafeDoDia)} />
                  <PrimaryButton label="Ler a dose rápida" light onPress={() => openEpisode(cafeDoDia)} />
                </View>
              </View>
              <View style={styles.heroCard}>
                <Text style={styles.heroCardTitle}>Na mesa de hoje</Text>
                <Bubble name="Luna" tone="luna">
                  {cafeDoDia.lunaAsks}
                </Bubble>
                <Bubble name="Professor" tone="professor">
                  {cafeDoDia.professorAnswers}
                </Bubble>
              </View>
            </View>

            <SectionTitle
              title="Qual é o seu problema?"
              subtitle="Busque do seu jeito. Nada de nome de artigo, nada de juridiquês."
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Ex.: comprei online, fui demitido, vizinho, Pix"
              placeholderTextColor={colors.muted}
              style={styles.search}
            />
            <View style={styles.rowWrap}>
              {['compra online', 'demitido', 'aluguel', 'Pix', 'multa', 'pensão'].map((term) => (
                <Chip key={term} label={term} active={query === term} onPress={() => setQuery(term)} />
              ))}
            </View>
            {results.map((episode) => (
              <EpisodeRow key={episode.id} episode={episode} onPress={() => openEpisode(episode)} />
            ))}
            {query.trim().length >= 3 && results.length === 0 ? (
              <Text style={styles.empty}>
                Ainda não temos esse café pronto. Tente uma palavra mais curta, como aluguel, cartão ou guarda.
              </Text>
            ) : null}

            <SectionTitle
              title="Entenda no seu ritmo"
              subtitle="Comece simples. Quando quiser levar a sério, abra a base legal."
            />
            <DepthToggle depth={depth} setDepth={setDepth} />
            <View style={styles.card}>
              <Text style={styles.cardText}>{depth === 'simples' ? cafeDoDia.simple : cafeDoDia.base}</Text>
              <View style={styles.lawChip}>
                <Text style={styles.lawText}>⚖ {cafeDoDia.law}</Text>
              </View>
            </View>

            <SectionTitle title="Isso vale para mim?" subtitle="Responda com sinceridade. Leva menos de um minuto." />
            <View style={styles.card}>
              {checklist.map((item) => (
                <View key={item.id} style={styles.checkRow}>
                  <Text style={styles.checkLabel}>{item.label}</Text>
                  <View style={styles.yesNo}>
                    <Chip
                      label="Sim"
                      active={answers[item.id] === true}
                      onPress={() => setAnswers((current) => ({ ...current, [item.id]: true }))}
                    />
                    <Chip
                      label="Não"
                      active={answers[item.id] === false}
                      onPress={() => setAnswers((current) => ({ ...current, [item.id]: false }))}
                    />
                  </View>
                </View>
              ))}
              {checklistDone ? (
                <View style={[styles.resultBox, checklistYes >= 3 && styles.resultGood]}>
                  <Text style={styles.resultTitle}>
                    {checklistYes >= 3 ? 'Seu caminho está forte ☕' : 'Atenção antes de desistir'}
                  </Text>
                  <Text style={styles.cardText}>
                    {checklistYes >= 3
                      ? 'Você parece estar dentro do direito de arrependimento. Avise a loja por escrito, guarde o protocolo e acompanhe a devolução do valor pago.'
                      : 'Algum ponto pode enfraquecer o pedido. Confira o prazo e junte os comprovantes antes de falar com a loja. Se o prazo já passou, veja a trilha de defeito do produto.'}
                  </Text>
                </View>
              ) : null}
            </View>

            <SectionTitle title="Uma pergunta para fixar" subtitle="Sem cara de prova. É só para o café fazer efeito." />
            <View style={styles.card}>
              <Text style={styles.quizQuestion}>{quiz.question}</Text>
              {quiz.options.map((option, index) => {
                const chosen = quizChoice === index;
                const correct = index === quiz.correctIndex;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setQuizChoice(index)}
                    style={[
                      styles.option,
                      chosen && correct && styles.optionCorrect,
                      chosen && !correct && styles.optionWrong,
                    ]}
                  >
                    <Text style={styles.optionText}>
                      {String.fromCharCode(65 + index)}. {option}
                    </Text>
                  </Pressable>
                );
              })}
              {quizChoice !== null ? (
                <Text style={styles.explanation}>
                  {quizChoice === quiz.correctIndex ? 'Isso mesmo. ' : 'Quase. '}
                  {quiz.explanation}
                </Text>
              ) : null}
            </View>

            <SectionTitle title="Trilhas da vida" subtitle="Não são matérias da faculdade. São situações da sua semana." />
            <View style={[styles.grid, wide && styles.gridWide]}>
              {tracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  wide={wide}
                  completed={completed}
                  onPress={() => {
                    setOpenTrack(track.id);
                    setTab('trilhas');
                  }}
                />
              ))}
            </View>

            <View style={styles.newsCard}>
              <Text style={styles.eyebrowDark}>DIREITO NA NOTÍCIA · TODA SEXTA</Text>
              <Text style={styles.newsTitle}>Preso não é o mesmo que condenado</Text>
              <Text style={styles.cardText}>
                O caso que todo mundo está comentando, explicado sem sensacionalismo: o que a lei diz, o que é
                boato e o que ainda falta decidir.
              </Text>
              <View style={styles.rowWrap}>
                <PrimaryButton
                  label="Ouvir o episódio"
                  onPress={() => playEpisode(allEpisodes.find((item) => item.id === 'noticia') ?? cafeDoDia)}
                />
              </View>
            </View>
          </>
        ) : tab === 'trilhas' ? (
          <>
            <SectionTitle
              title="Trilhas da vida"
              subtitle="Escolha a situação. Cada episódio é uma conversa curta, com a base legal quando você quiser aprofundar."
            />
            <View style={[styles.grid, wide && styles.gridWide]}>
              {tracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  wide={wide}
                  completed={completed}
                  active={openTrack === track.id}
                  onPress={() => setOpenTrack(track.id)}
                />
              ))}
            </View>
            {tracks
              .filter((track) => track.id === openTrack)
              .map((track) => (
                <View key={track.id}>
                  <SectionTitle title={`${track.icon} ${track.title}`} subtitle={track.subtitle} />
                  {track.episodes.map((episode, index) => (
                    <EpisodeRow
                      key={episode.id}
                      episode={episode}
                      index={index + 1}
                      done={completed.includes(episode.id)}
                      saved={saved.includes(episode.id)}
                      onPress={() => openEpisode(episode)}
                    />
                  ))}
                </View>
              ))}
          </>
        ) : tab === 'ouvir' ? (
          <>
            <SectionTitle
              title="Ouvir tomando café"
              subtitle="Conversas do Professor com a Luna, feitas para o carro, a caminhada e a louça."
            />
            <View style={styles.player}>
              <Text style={styles.eyebrow}>TOCANDO AGORA</Text>
              <Text style={styles.playerTitle}>{playing.title}</Text>
              <Text style={styles.playerQuestion}>{playing.question}</Text>
              <ProgressBar value={(progress / (playing.minutes * 60)) * 100} />
              <View style={styles.playerTimes}>
                <Text style={styles.playerTime}>{formatTime(progress)}</Text>
                <Text style={styles.playerTime}>{formatTime(playing.minutes * 60)}</Text>
              </View>
              <View style={styles.rowWrap}>
                <PrimaryButton
                  label={isPlaying ? '⏸ Pausar' : '▶ Continuar'}
                  onPress={() => setIsPlaying((current) => !current)}
                />
                <PrimaryButton
                  label={`Velocidade ${speed}x`}
                  light
                  onPress={() => setSpeed((current) => (current === 1 ? 1.25 : current === 1.25 ? 1.5 : 1))}
                />
                <PrimaryButton label="Ler o resumo" light onPress={() => openEpisode(playing)} />
              </View>
              <Bubble name="Luna" tone="luna">
                {playing.lunaAsks}
              </Bubble>
              <Bubble name="Professor" tone="professor">
                {playing.professorAnswers}
              </Bubble>
            </View>
            <SectionTitle title="Para ouvir depois" subtitle="Todos os episódios das trilhas, em ordem de conversa." />
            {allEpisodes.map((episode) => (
              <EpisodeRow
                key={episode.id}
                episode={episode}
                done={completed.includes(episode.id)}
                saved={saved.includes(episode.id)}
                onPress={() => playEpisode(episode)}
                action="▶"
              />
            ))}
          </>
        ) : tab === 'traduzir' ? (
          <>
            <SectionTitle
              title="Tradutor de juridiquês"
              subtitle="Cole um trecho de contrato, notificação ou decisão. A gente explica termo por termo e destaca prazo e valor."
            />
            <View style={styles.card}>
              <TextInput
                value={legalText}
                onChangeText={(text) => {
                  setLegalText(text);
                  setAnalyzed(false);
                }}
                multiline
                placeholder="Cole aqui o texto que você recebeu"
                placeholderTextColor={colors.muted}
                style={styles.textArea}
              />
              <View style={styles.rowWrap}>
                <PrimaryButton label="Traduzir para mim" onPress={() => setAnalyzed(true)} />
                <Chip
                  label="Usar texto de exemplo"
                  onPress={() => {
                    setLegalText(sampleText);
                    setAnalyzed(true);
                  }}
                />
              </View>
            </View>
            {analyzed ? (
              <>
                <SectionTitle title="Em português claro" />
                <View style={styles.card}>
                  <Text style={styles.summaryLine}>
                    <Text style={styles.bold}>O que aconteceu: </Text>
                    {amount
                      ? `existe uma cobrança de ${amount} sendo exigida de você neste texto.`
                      : 'o texto traz uma ordem ou cobrança que precisa da sua atenção.'}
                  </Text>
                  <Text style={styles.summaryLine}>
                    <Text style={styles.bold}>O que fazer: </Text>
                    {deadline
                      ? `você tem prazo de ${deadline} dias indicado no texto. Não deixe passar sem agir ou pedir orientação.`
                      : 'procure no documento a data limite e o que é pedido. Se não estiver claro, peça explicação por escrito.'}
                  </Text>
                  <Text style={styles.summaryLine}>
                    <Text style={styles.bold}>Cuidado: </Text>
                    guarde o documento inteiro, com data de recebimento. Prazo em Direito costuma decidir o caso.
                  </Text>
                </View>
                <SectionTitle
                  title="Termos traduzidos"
                  subtitle={
                    foundTerms.length
                      ? `${foundTerms.length} termos encontrados no seu texto.`
                      : 'Nenhum termo do nosso glossário apareceu neste trecho.'
                  }
                />
                {foundTerms.map((item) => (
                  <View key={item.term} style={styles.termRow}>
                    <Text style={styles.termName}>{item.term}</Text>
                    <Text style={styles.termMeaning}>{item.meaning}</Text>
                  </View>
                ))}
                <Text style={styles.disclaimer}>
                  O tradutor é orientação informativa para você entender o texto. Ele não substitui a análise de um
                  advogado no seu caso concreto, principalmente quando há prazo correndo.
                </Text>
              </>
            ) : null}
          </>
        ) : (
          <>
            <SectionTitle title="Minha xícara" subtitle="Seu ritmo, seus episódios salvos e os prazos que você marcou." />
            <View style={[styles.grid, wide && styles.gridWide]}>
              <View style={[styles.statCard, wide && styles.statWide]}>
                <Text style={styles.statValue}>6 dias</Text>
                <Text style={styles.statLabel}>de café seguido 🔥</Text>
              </View>
              <View style={[styles.statCard, wide && styles.statWide]}>
                <Text style={styles.statValue}>{completed.length}</Text>
                <Text style={styles.statLabel}>episódios concluídos</Text>
              </View>
              <View style={[styles.statCard, wide && styles.statWide]}>
                <Text style={styles.statValue}>{saved.length}</Text>
                <Text style={styles.statLabel}>episódios salvos</Text>
              </View>
            </View>

            <SectionTitle title="Progresso nas trilhas" />
            {tracks.map((track) => {
              const done = track.episodes.filter((episode) => completed.includes(episode.id)).length;
              return (
                <View key={track.id} style={styles.card}>
                  <View style={styles.spaceRow}>
                    <Text style={styles.bold}>
                      {track.icon} {track.title}
                    </Text>
                    <Text style={styles.mutedText}>
                      {done} de {track.episodes.length}
                    </Text>
                  </View>
                  <View style={styles.spacer} />
                  <ProgressBar value={(done / track.episodes.length) * 100} color={track.color} />
                </View>
              );
            })}

            <SectionTitle title="Salvos para depois" />
            {allEpisodes
              .filter((episode) => saved.includes(episode.id))
              .map((episode) => (
                <EpisodeRow key={episode.id} episode={episode} saved onPress={() => openEpisode(episode)} />
              ))}
            {saved.length === 0 ? (
              <Text style={styles.empty}>Nada salvo ainda. Abra um episódio e toque em Salvar na minha xícara.</Text>
            ) : null}

            <SectionTitle title="Meus lembretes" subtitle="Prazos e documentos que você não quer esquecer." />
            <View style={styles.card}>
              {reminders.map((item) => (
                <View key={item} style={styles.reminderRow}>
                  <Text style={styles.reminderText}>📌 {item}</Text>
                  <Pressable onPress={() => setReminders((current) => current.filter((entry) => entry !== item))}>
                    <Text style={styles.removeText}>remover</Text>
                  </Pressable>
                </View>
              ))}
              <TextInput
                value={reminder}
                onChangeText={setReminder}
                placeholder="Ex.: responder a loja até sexta"
                placeholderTextColor={colors.muted}
                style={styles.search}
              />
              <View style={styles.rowWrap}>
                <PrimaryButton
                  label="Adicionar lembrete"
                  onPress={() => {
                    const text = reminder.trim();
                    if (!text) return;
                    setReminders((current) => [...current, text]);
                    setReminder('');
                  }}
                />
              </View>
            </View>

            <View style={styles.premium}>
              <Text style={styles.eyebrow}>DIREITO COM CAFÉ PREMIUM</Text>
              <Text style={styles.premiumTitle}>Para quem quer a xícara cheia</Text>
              <Text style={styles.premiumText}>
                Trilhas completas, modo Quero a base em todos os episódios, tradutor sem limite, áudio offline e
                lembretes de prazo. O Café do Dia continua gratuito, todos os dias.
              </Text>
            </View>
          </>
        )}

        <Text style={styles.footer}>
          Direito com Café · Conteúdo informativo, com base legal citada em cada episódio. Caso concreto pede
          análise de um advogado.
        </Text>
      </ScrollView>

      <View style={styles.tabBar}>
        <View style={[styles.tabInner, wide && styles.wideInner]}>
          {tabs.map((item) => {
            const active = tab === item.id && !selected;
            return (
              <Pressable
                key={item.id}
                onPress={() => {
                  setTab(item.id);
                  setSelected(null);
                }}
                style={[styles.tabItem, active && styles.tabActive]}
              >
                <Text style={styles.tabIcon}>{item.icon}</Text>
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

function DepthToggle({ depth, setDepth }: { depth: Depth; setDepth: (depth: Depth) => void }) {
  return (
    <View style={styles.depthToggle}>
      <Pressable
        onPress={() => setDepth('simples')}
        style={[styles.depthOption, depth === 'simples' && styles.depthActive]}
      >
        <Text style={[styles.depthText, depth === 'simples' && styles.depthTextActive]}>Explica simples</Text>
      </Pressable>
      <Pressable
        onPress={() => setDepth('base')}
        style={[styles.depthOption, depth === 'base' && styles.depthActive]}
      >
        <Text style={[styles.depthText, depth === 'base' && styles.depthTextActive]}>Quero a base ⚖</Text>
      </Pressable>
    </View>
  );
}

function TrackCard({
  track,
  wide,
  completed,
  active,
  onPress,
}: {
  track: Track;
  wide: boolean;
  completed: string[];
  active?: boolean;
  onPress: () => void;
}) {
  const done = track.episodes.filter((episode) => completed.includes(episode.id)).length;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.trackCard,
        wide && styles.trackWide,
        { backgroundColor: track.soft },
        active && { borderColor: track.color, borderWidth: 2 },
      ]}
    >
      <Text style={styles.trackIcon}>{track.icon}</Text>
      <Text style={styles.trackTitle}>{track.title}</Text>
      <Text style={styles.trackSubtitle}>{track.subtitle}</Text>
      <Text style={[styles.trackMeta, { color: track.color }]}>
        {track.episodes.length} episódios · {done} concluídos
      </Text>
      <ProgressBar value={(done / track.episodes.length) * 100} color={track.color} />
    </Pressable>
  );
}

function EpisodeRow({
  episode,
  index,
  done,
  saved,
  action,
  onPress,
}: {
  episode: Episode;
  index?: number;
  done?: boolean;
  saved?: boolean;
  action?: string;
  onPress: () => void;
}) {
  const track = tracks.find((item) => item.id === episode.trackId);
  return (
    <Pressable onPress={onPress} style={styles.episodeRow}>
      <View style={[styles.episodeBadge, { backgroundColor: track?.soft ?? colors.goldSoft }]}>
        <Text style={styles.episodeBadgeText}>{done ? '✓' : (index ?? track?.icon ?? '☕')}</Text>
      </View>
      <View style={styles.episodeText}>
        <Text style={styles.episodeTitle}>{episode.title}</Text>
        <Text style={styles.episodeMeta}>
          {track?.title} · {episode.minutes} min · {episode.level}
          {saved ? ' · ⭐ salvo' : ''}
        </Text>
      </View>
      <Text style={styles.episodeAction}>{action ?? '›'}</Text>
    </Pressable>
  );
}

function EpisodeDetail({
  episode,
  depth,
  setDepth,
  saved,
  completed,
  onBack,
  onSave,
  onPlay,
  onComplete,
}: {
  episode: Episode;
  depth: Depth;
  setDepth: (depth: Depth) => void;
  saved: boolean;
  completed: boolean;
  onBack: () => void;
  onSave: () => void;
  onPlay: () => void;
  onComplete: () => void;
}) {
  const track = tracks.find((item) => item.id === episode.trackId);
  return (
    <>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>‹ Voltar</Text>
      </Pressable>
      <Text style={styles.eyebrowDark}>
        {track?.icon} {track?.title.toUpperCase()} · {episode.minutes} MINUTOS · {episode.level.toUpperCase()}
      </Text>
      <Text style={styles.detailTitle}>{episode.title}</Text>
      <Text style={styles.detailQuestion}>{episode.question}</Text>
      <View style={styles.rowWrap}>
        <PrimaryButton label="▶ Ouvir a conversa" onPress={onPlay} />
        <Chip label={saved ? '⭐ Salvo na minha xícara' : '☆ Salvar na minha xícara'} active={saved} onPress={onSave} />
        <Chip label={completed ? '✓ Concluído' : 'Marcar como concluído'} active={completed} onPress={onComplete} />
      </View>

      <SectionTitle title="A conversa" subtitle="A Luna pergunta o que todo mundo quer perguntar." />
      <Bubble name="Luna" tone="luna">
        {episode.lunaAsks}
      </Bubble>
      <Bubble name="Professor" tone="professor">
        {episode.professorAnswers}
      </Bubble>

      <SectionTitle title="Entenda no seu ritmo" />
      <DepthToggle depth={depth} setDepth={setDepth} />
      <View style={styles.card}>
        <Text style={styles.cardText}>{depth === 'simples' ? episode.simple : episode.base}</Text>
        <View style={styles.lawChip}>
          <Text style={styles.lawText}>⚖ {episode.law}</Text>
        </View>
      </View>

      <SectionTitle title="Antes de agir, guarde isto" />
      <View style={styles.card}>
        <Text style={styles.summaryLine}>📌 Documentos, notas, prints e protocolos, sempre com data.</Text>
        <Text style={styles.summaryLine}>📌 O prazo que a lei ou o contrato indica para o seu caso.</Text>
        <Text style={styles.summaryLine}>
          📌 A resposta por escrito da outra parte. Conversa registrada vale mais que memória.
        </Text>
      </View>
      <Text style={styles.disclaimer}>
        Conteúdo informativo para você entender a regra geral. Se o seu caso tem prazo correndo ou valor alto em
        jogo, procure um advogado para analisar os documentos.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { backgroundColor: colors.bg, borderBottomWidth: 1, borderBottomColor: colors.line },
  headerInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    width: '100%',
    alignSelf: 'center',
  },
  wideInner: { maxWidth: 1080, alignSelf: 'center', width: '100%' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  logoMark: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.coffeeDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  logoIcon: { fontSize: 23 },
  logoTitle: { fontFamily: serif, fontSize: 22, fontWeight: '700', color: colors.ink },
  logoTag: { fontSize: 12.5, color: colors.muted, marginTop: 1 },
  streak: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  streakText: { fontWeight: '800', color: colors.coffee, fontSize: 14 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 36, width: '100%', alignSelf: 'center' },
  hero: { backgroundColor: colors.coffeeDark, borderRadius: radius.lg, padding: 24, gap: 20 },
  heroWide: { flexDirection: 'row', alignItems: 'stretch' },
  heroText: { flex: 1.15, justifyContent: 'center' },
  eyebrow: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  eyebrowDark: { color: colors.coffee, fontSize: 12, fontWeight: '800', letterSpacing: 1.1, marginTop: 8 },
  heroTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 38, lineHeight: 44, fontWeight: '700', marginTop: 10 },
  heroQuestion: { color: colors.goldSoft, fontSize: 18, lineHeight: 25, marginTop: 10, fontWeight: '600' },
  heroBody: { color: '#EAD9C2', fontSize: 15.5, lineHeight: 23, marginTop: 12 },
  heroCard: { flex: 1, backgroundColor: '#FFF7EC', borderRadius: radius.md, padding: 16 },
  heroCardTitle: { fontFamily: serif, fontSize: 19, fontWeight: '700', color: colors.ink },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, alignItems: 'center' },
  search: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.ink,
    marginBottom: 12,
  },
  empty: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 14 },
  card: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 18,
    marginBottom: 12,
  },
  cardText: { fontSize: 16, lineHeight: 24, color: colors.ink },
  lawChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.greenSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginTop: 14,
  },
  lawText: { color: colors.green, fontWeight: '700', fontSize: 13.5 },
  depthToggle: {
    flexDirection: 'row',
    backgroundColor: colors.goldSoft,
    borderRadius: radius.pill,
    padding: 4,
    marginBottom: 12,
  },
  depthOption: { flex: 1, borderRadius: radius.pill, paddingVertical: 11, alignItems: 'center' },
  depthActive: { backgroundColor: colors.coffeeDark },
  depthText: { fontWeight: '700', color: colors.coffee, fontSize: 15 },
  depthTextActive: { color: '#FFF7EC' },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  checkLabel: { flex: 1, fontSize: 15.5, lineHeight: 22, color: colors.ink },
  yesNo: { flexDirection: 'row', gap: 8 },
  resultBox: { backgroundColor: '#FFF1E4', borderRadius: radius.md, padding: 16, marginTop: 16 },
  resultGood: { backgroundColor: colors.greenSoft },
  resultTitle: { fontFamily: serif, fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 6 },
  quizQuestion: { fontSize: 17, lineHeight: 24, fontWeight: '700', color: colors.ink, marginBottom: 14 },
  option: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
    backgroundColor: colors.bg,
  },
  optionCorrect: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  optionWrong: { borderColor: colors.rose, backgroundColor: colors.roseSoft },
  optionText: { fontSize: 15.5, lineHeight: 22, color: colors.ink },
  explanation: { fontSize: 15, lineHeight: 22, color: colors.coffee, marginTop: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridWide: { gap: 14 },
  trackCard: {
    width: '100%',
    borderRadius: radius.md,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 7,
  },
  trackWide: { width: '32%' },
  trackIcon: { fontSize: 30 },
  trackTitle: { fontFamily: serif, fontSize: 21, fontWeight: '700', color: colors.ink },
  trackSubtitle: { fontSize: 14.5, lineHeight: 20, color: colors.muted },
  trackMeta: { fontSize: 13, fontWeight: '800', marginTop: 4 },
  newsCard: {
    backgroundColor: colors.goldSoft,
    borderRadius: radius.lg,
    padding: 22,
    marginTop: 28,
  },
  newsTitle: { fontFamily: serif, fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.ink, marginVertical: 8 },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  episodeBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  episodeBadgeText: { fontSize: 19, fontWeight: '800', color: colors.coffeeDark },
  episodeText: { flex: 1 },
  episodeTitle: { fontSize: 16.5, fontWeight: '700', color: colors.ink, lineHeight: 22 },
  episodeMeta: { fontSize: 13.5, color: colors.muted, marginTop: 3, lineHeight: 18 },
  episodeAction: { fontSize: 26, color: colors.gold, fontWeight: '700', paddingHorizontal: 4 },
  player: { backgroundColor: colors.coffeeDark, borderRadius: radius.lg, padding: 24 },
  playerTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 32, lineHeight: 38, fontWeight: '700', marginTop: 10 },
  playerQuestion: { color: colors.goldSoft, fontSize: 16.5, lineHeight: 23, marginVertical: 16 },
  playerTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  playerTime: { color: '#EAD9C2', fontWeight: '700', fontSize: 13.5 },
  textArea: {
    minHeight: 150,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 16,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  summaryLine: { fontSize: 16, lineHeight: 24, color: colors.ink, marginBottom: 10 },
  bold: { fontWeight: '800', color: colors.ink },
  mutedText: { color: colors.muted, fontSize: 14 },
  termRow: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 15,
    marginBottom: 10,
  },
  termName: { fontFamily: serif, fontSize: 19, fontWeight: '700', color: colors.coffee },
  termMeaning: { fontSize: 15, lineHeight: 22, color: colors.ink, marginTop: 4 },
  disclaimer: { color: colors.muted, fontSize: 13.5, lineHeight: 20, marginTop: 14 },
  statCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 20,
    alignItems: 'center',
  },
  statWide: { width: '32%' },
  statValue: { fontFamily: serif, fontSize: 34, fontWeight: '700', color: colors.coffee },
  statLabel: { color: colors.muted, fontSize: 14.5, marginTop: 4 },
  spaceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  spacer: { height: 12 },
  reminderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginBottom: 8,
  },
  reminderText: { flex: 1, fontSize: 15.5, lineHeight: 22, color: colors.ink },
  removeText: { color: colors.rose, fontWeight: '700', fontSize: 13.5 },
  premium: { backgroundColor: colors.coffeeDark, borderRadius: radius.lg, padding: 24, marginTop: 24 },
  premiumTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 29, fontWeight: '700', marginVertical: 9 },
  premiumText: { color: '#EAD9C2', fontSize: 15.5, lineHeight: 23 },
  footer: { textAlign: 'center', color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 34 },
  tabBar: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.line },
  tabInner: { flexDirection: 'row', width: '100%', alignSelf: 'center', paddingHorizontal: 8, paddingVertical: 8 },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: radius.md },
  tabActive: { backgroundColor: colors.goldSoft },
  tabIcon: { fontSize: 21 },
  tabLabel: { fontSize: 11.5, fontWeight: '700', color: colors.muted, marginTop: 3 },
  tabLabelActive: { color: colors.coffeeDark },
  backButton: { alignSelf: 'flex-start', paddingVertical: 6, paddingRight: 16 },
  backText: { color: colors.coffee, fontWeight: '800', fontSize: 16 },
  detailTitle: { fontFamily: serif, fontSize: 38, lineHeight: 44, fontWeight: '700', color: colors.ink, marginTop: 8 },
  detailQuestion: { fontSize: 18, lineHeight: 25, color: colors.muted, marginTop: 10 },
});
