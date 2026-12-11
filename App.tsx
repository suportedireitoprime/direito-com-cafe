import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import audioDurations from './src/audioDurations.json';
import { allEpisodes, cafeDoDia, checklist, glossary, quiz, sampleText, tracks } from './src/data';
import { colors, radius, serif } from './src/theme';
import type { Depth, Episode, TabId, Track } from './src/types';
import { Bubble, Chip, PrimaryButton, ProgressBar, SectionTitle } from './src/ui';

const tabs: { id: TabId; icon: string; label: string }[] = [
  { id: 'hoje', icon: '☕', label: 'Início' },
  { id: 'trilhas', icon: '🧭', label: 'Temas' },
  { id: 'ouvir', icon: '🎧', label: 'Ouvir' },
  { id: 'traduzir', icon: '🔎', label: 'Traduzir' },
  { id: 'xicara', icon: '⭐', label: 'Minha xícara' },
];

const durations = audioDurations as Record<string, number>;
const totalAudio = Object.keys(durations).length;

function hasAudio(episode: Episode): boolean {
  return episode.id in durations;
}

function audioUri(episode: Episode): string {
  if (Platform.OS === 'web') return `/direito-com-cafe/audio/${episode.id}.mp3`;
  return `https://suportedireitoprime.github.io/direito-com-cafe/audio/${episode.id}.mp3`;
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

function episodeMinutes(episode: Episode): string {
  const seconds = durations[episode.id];
  if (seconds) return `${formatTime(seconds)} de áudio`;
  return 'narração em produção';
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function trackOf(episode: Episode): Track {
  return tracks.find((track) => track.id === episode.trackId) ?? tracks[0];
}

function moduleOf(index: number): string {
  if (index < 2) return 'Módulo 1 · Começando do zero';
  if (index < 4) return 'Módulo 2 · Entendendo seus direitos';
  if (index < 6) return 'Módulo 3 · Situações que pegam de surpresa';
  return 'Módulo 4 · Aprofundando com segurança';
}

interface PersistedState {
  saved: string[];
  completed: string[];
  reminders: string[];
  lastEpisodeId: string;
}

export default function App() {
  const { width } = useWindowDimensions();
  const wide = width >= 1024;
  const medium = width >= 700;
  const [tab, setTab] = useState<TabId>('hoje');
  const [depth, setDepth] = useState<Depth>('simples');
  const [selected, setSelected] = useState<Episode | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState<string[]>(['arrependimento']);
  const [completed, setCompleted] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [quizChoice, setQuizChoice] = useState<number | null>(null);
  const [playing, setPlaying] = useState<Episode>(cafeDoDia);
  const [speed, setSpeed] = useState(1);
  const [autoNext, setAutoNext] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);
  const [listenFilter, setListenFilter] = useState<string>('todos');
  const [legalText, setLegalText] = useState(sampleText);
  const [analyzed, setAnalyzed] = useState(false);
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [reminder, setReminder] = useState('');
  const [reminders, setReminders] = useState<string[]>([
    'Guardar o protocolo da loja até o reembolso cair',
    'Conferir a fatura do cartão no dia 20',
  ]);
  const [loaded, setLoaded] = useState(false);
  const wantPlay = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  const player = useAudioPlayer(hasAudio(playing) ? { uri: audioUri(playing) } : null, {
    updateInterval: 500,
  });
  const status = useAudioPlayerStatus(player);

  useEffect(() => {
    AsyncStorage.getItem('direito-com-cafe-v2')
      .then((raw) => {
        if (!raw) return;
        const data = JSON.parse(raw) as PersistedState;
        if (Array.isArray(data.saved)) setSaved(data.saved);
        if (Array.isArray(data.completed)) setCompleted(data.completed);
        if (Array.isArray(data.reminders)) setReminders(data.reminders);
        const last = allEpisodes.find((episode) => episode.id === data.lastEpisodeId);
        if (last) setPlaying(last);
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const data: PersistedState = { saved, completed, reminders, lastEpisodeId: playing.id };
    AsyncStorage.setItem('direito-com-cafe-v2', JSON.stringify(data)).catch(() => undefined);
  }, [loaded, saved, completed, reminders, playing]);

  useEffect(() => {
    if (wantPlay.current && status.isLoaded && !status.playing) {
      player.play();
      wantPlay.current = false;
    }
  }, [player, status.isLoaded, status.playing]);

  useEffect(() => {
    if (!status.didJustFinish) return;
    setCompleted((done) => (done.includes(playing.id) ? done : [...done, playing.id]));
    if (!autoNext) return;
    const track = trackOf(playing);
    const index = track.episodes.findIndex((episode) => episode.id === playing.id);
    const next = track.episodes.slice(index + 1).find((episode) => hasAudio(episode));
    if (next) {
      wantPlay.current = true;
      setPlaying(next);
    }
  }, [status.didJustFinish, playing, autoNext]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [tab, selected, selectedTrack]);

  const results = useMemo(() => {
    const term = normalize(query.trim());
    if (term.length < 3) return [];
    return allEpisodes
      .filter((episode) =>
        normalize(`${episode.title} ${episode.question} ${trackOf(episode).title}`).includes(term),
      )
      .slice(0, 6);
  }, [query]);

  const foundTerms = useMemo(() => {
    const text = normalize(legalText);
    return glossary.filter((item) => text.includes(normalize(item.term)));
  }, [legalText]);

  const glossaryResults = useMemo(() => {
    const term = normalize(glossaryQuery.trim());
    if (!term) return glossary;
    return glossary.filter((item) => normalize(`${item.term} ${item.meaning}`).includes(term));
  }, [glossaryQuery]);

  const deadline = legalText.match(/prazo de\s+(\d+)\s+dias/i)?.[1];
  const amount = legalText.match(/R\$\s?[\d.]+,\d{2}/)?.[0];
  const checklistDone = checklist.every((item) => item.id in answers);
  const checklistYes = checklist.filter((item) => answers[item.id]).length;
  const overallProgress = Math.round((completed.length / allEpisodes.length) * 100);

  function go(nextTab: TabId) {
    setTab(nextTab);
    setSelected(null);
    setSelectedTrack(null);
  }

  function toggleSaved(id: string) {
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function playEpisode(episode: Episode) {
    setPlaying(episode);
    setSelected(null);
    setSelectedTrack(null);
    setTab('ouvir');
    if (hasAudio(episode)) {
      if (episode.id === playing.id && status.isLoaded) {
        player.play();
      } else {
        wantPlay.current = true;
      }
    }
  }

  function openEpisode(episode: Episode) {
    setSelected(episode);
    setSelectedTrack(null);
    setDepth('simples');
  }

  function openTrack(track: Track) {
    setSelectedTrack(track);
    setSelected(null);
    setTab('trilhas');
  }

  function togglePlay() {
    if (!hasAudio(playing)) return;
    if (status.playing) {
      player.pause();
    } else {
      if (status.didJustFinish) player.seekTo(0);
      player.play();
    }
  }

  function changeSpeed() {
    const next = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : speed === 1.5 ? 0.75 : 1;
    setSpeed(next);
    player.setPlaybackRate(next);
  }

  function neighborEpisode(episode: Episode, offset: number): Episode | null {
    const track = trackOf(episode);
    const index = track.episodes.findIndex((item) => item.id === episode.id);
    return track.episodes[index + offset] ?? null;
  }

  const listenEpisodes =
    listenFilter === 'todos'
      ? allEpisodes
      : allEpisodes.filter((episode) => episode.trackId === listenFilter);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <View style={styles.topBar}>
        <View style={[styles.topInner, wide && styles.wideInner]}>
          <Pressable onPress={() => go('hoje')} style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoIcon}>☕</Text>
            </View>
            <View>
              <Text style={styles.logoTitle}>Direito com Café</Text>
              <Text style={styles.logoTag}>Direito sem juridiquês, em doses diárias</Text>
            </View>
          </Pressable>
          {wide ? (
            <View style={styles.topNav}>
              {tabs.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => go(item.id)}
                  style={[styles.topNavItem, tab === item.id && !selected && !selectedTrack && styles.topNavActive]}
                >
                  <Text
                    style={[
                      styles.topNavText,
                      tab === item.id && !selected && !selectedTrack && styles.topNavTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              ))}
              <View style={styles.streak}>
                <Text style={styles.streakText}>🔥 {completed.length} concluídos</Text>
              </View>
            </View>
          ) : (
            <View style={styles.streak}>
              <Text style={styles.streakText}>🔥 {completed.length}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[styles.content, wide && styles.wideInner]}
      >
        {selected ? (
          <EpisodeDetail
            episode={selected}
            depth={depth}
            setDepth={setDepth}
            saved={saved.includes(selected.id)}
            completed={completed.includes(selected.id)}
            previous={neighborEpisode(selected, -1)}
            next={neighborEpisode(selected, 1)}
            onBack={() => openTrack(trackOf(selected))}
            onOpenTrack={() => openTrack(trackOf(selected))}
            onSave={() => toggleSaved(selected.id)}
            onPlay={() => playEpisode(selected)}
            onComplete={() =>
              setCompleted((done) => (done.includes(selected.id) ? done : [...done, selected.id]))
            }
            onOpen={openEpisode}
          />
        ) : selectedTrack ? (
          <ThemePage
            track={selectedTrack}
            wide={wide}
            completed={completed}
            saved={saved}
            onBack={() => go('trilhas')}
            onOpen={openEpisode}
            onPlay={playEpisode}
          />
        ) : tab === 'hoje' ? (
          <>
            <View style={[styles.hero, wide && styles.heroWide]}>
              <View style={styles.heroText}>
                <Text style={styles.eyebrow}>ESCOLA DE DIREITO PARA A VIDA REAL</Text>
                <Text style={styles.heroTitle}>Entenda seus direitos tomando café.</Text>
                <Text style={styles.heroBody}>
                  Conversas curtas do Professor com a Luna, do zero ao aprofundamento, sobre compras,
                  trabalho, casa, família, dinheiro e internet. Sem juridiquês, com a base legal citada
                  em cada episódio.
                </Text>
                <View style={styles.rowWrap}>
                  <PrimaryButton label="▶ Ouvir o Café do Dia" onPress={() => playEpisode(cafeDoDia)} />
                  <PrimaryButton label="Ver os temas" light onPress={() => go('trilhas')} />
                </View>
                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>6</Text>
                    <Text style={styles.statLabel}>temas da vida</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{allEpisodes.length}</Text>
                    <Text style={styles.statLabel}>episódios em ordem</Text>
                  </View>
                  <View style={styles.stat}>
                    <Text style={styles.statValue}>{totalAudio}</Text>
                    <Text style={styles.statLabel}>narrações gravadas</Text>
                  </View>
                </View>
              </View>
              <View style={styles.heroCard}>
                <Text style={styles.heroCardEyebrow}>CAFÉ DO DIA · {episodeMinutes(cafeDoDia).toUpperCase()}</Text>
                <Text style={styles.heroCardTitle}>{cafeDoDia.title}</Text>
                <Text style={styles.heroCardQuestion}>{cafeDoDia.question}</Text>
                <Bubble name="Luna" tone="luna">
                  {cafeDoDia.lunaAsks}
                </Bubble>
                <Bubble name="Professor" tone="professor">
                  {cafeDoDia.professorAnswers}
                </Bubble>
                <View style={styles.rowWrap}>
                  <PrimaryButton label="▶ Ouvir a narração" onPress={() => playEpisode(cafeDoDia)} />
                  <Chip label="Ler a aula" onPress={() => openEpisode(cafeDoDia)} />
                </View>
              </View>
            </View>

            <SectionTitle
              title="Como funciona"
              subtitle="Um método simples, feito para quem nunca estudou Direito e para quem quer levar a sério."
            />
            <View style={[styles.grid, medium && styles.gridMedium]}>
              {[
                {
                  icon: '☕',
                  title: '1. Uma dose por dia',
                  text: 'Um episódio curto por vez, em conversa de podcast. Você ouve no carro, na caminhada ou lavando louça.',
                },
                {
                  icon: '🧭',
                  title: '2. Temas em ordem',
                  text: 'Cada tema começa do zero e aprofunda aos poucos, em quatro módulos, sem pular etapa e sem assustar.',
                },
                {
                  icon: '⚖',
                  title: '3. Base quando quiser',
                  text: 'O botão Quero a base abre o artigo da lei citado e explicado, para você conferir e usar com segurança.',
                },
              ].map((step) => (
                <View key={step.title} style={[styles.stepCard, medium && styles.thirdCard]}>
                  <Text style={styles.stepIcon}>{step.icon}</Text>
                  <Text style={styles.stepTitle}>{step.title}</Text>
                  <Text style={styles.cardText}>{step.text}</Text>
                </View>
              ))}
            </View>

            <SectionTitle
              title="Escolha um tema para começar"
              subtitle="Toque em um tema para ver a página dele, com a trilha completa de episódios do início ao aprofundamento."
            />
            <View style={[styles.grid, medium && styles.gridMedium]}>
              {tracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  medium={medium}
                  completed={completed}
                  onPress={() => openTrack(track)}
                />
              ))}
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
              {['compra online', 'demitido', 'aluguel', 'Pix', 'multa', 'pensão', 'geladeira'].map((term) => (
                <Chip key={term} label={term} active={query === term} onPress={() => setQuery(term)} />
              ))}
            </View>
            {results.map((episode) => (
              <EpisodeRow
                key={episode.id}
                episode={episode}
                done={completed.includes(episode.id)}
                saved={saved.includes(episode.id)}
                onPress={() => openEpisode(episode)}
              />
            ))}
            {query.trim().length >= 3 && results.length === 0 ? (
              <Text style={styles.empty}>
                Ainda não temos esse café pronto. Tente uma palavra mais curta, como aluguel, cartão ou guarda.
              </Text>
            ) : null}

            <SectionTitle
              title="A aula de hoje, no seu ritmo"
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
                      : 'Algum ponto pode enfraquecer o pedido. Confira o prazo e junte os comprovantes antes de falar com a loja. Se o prazo já passou, veja o episódio sobre produto com defeito.'}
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
          </>
        ) : tab === 'trilhas' ? (
          <>
            <SectionTitle
              title="Temas"
              subtitle="Seis temas da vida real, cada um com oito episódios em ordem, do começo absoluto ao aprofundamento. Toque em um tema para abrir a página dele."
            />
            <View style={[styles.grid, medium && styles.gridMedium]}>
              {tracks.map((track) => (
                <TrackCard
                  key={track.id}
                  track={track}
                  medium={medium}
                  completed={completed}
                  onPress={() => openTrack(track)}
                />
              ))}
            </View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Seu progresso geral</Text>
              <Text style={styles.cardText}>
                Você concluiu {completed.length} de {allEpisodes.length} episódios ({overallProgress}%).
                Continue de onde parou, um café por vez.
              </Text>
              <View style={styles.spacer} />
              <ProgressBar value={overallProgress} color={colors.green} />
            </View>
          </>
        ) : tab === 'ouvir' ? (
          <>
            <SectionTitle
              title="Ouvir tomando café"
              subtitle="Narrações verdadeiras do Professor com a Luna, gravadas episódio por episódio."
            />
            <View style={styles.player}>
              <Text style={styles.eyebrow}>
                {trackOf(playing).icon} {trackOf(playing).title.toUpperCase()} · EPISÓDIO{' '}
                {trackOf(playing).episodes.findIndex((episode) => episode.id === playing.id) + 1} DE 8
              </Text>
              <Text style={styles.playerTitle}>{playing.title}</Text>
              <Text style={styles.playerQuestion}>{playing.question}</Text>
              {hasAudio(playing) ? (
                <>
                  <Pressable
                    style={styles.progressTouch}
                    onPress={(event) => {
                      const duration = status.duration || durations[playing.id] || 0;
                      const widthPx = event.nativeEvent.locationX;
                      const target = Math.min(duration, Math.max(0, (widthPx / 320) * duration));
                      player.seekTo(target);
                    }}
                  >
                    <ProgressBar
                      value={
                        ((status.currentTime || 0) / (status.duration || durations[playing.id] || 1)) * 100
                      }
                    />
                  </Pressable>
                  <View style={styles.playerTimes}>
                    <Text style={styles.playerTime}>{formatTime(status.currentTime)}</Text>
                    <Text style={styles.playerTime}>
                      {status.isBuffering ? 'carregando...' : formatTime(status.duration || durations[playing.id])}
                    </Text>
                  </View>
                  <View style={styles.playerControls}>
                    <Pressable
                      style={styles.roundButton}
                      onPress={() => player.seekTo(Math.max(0, status.currentTime - 15))}
                    >
                      <Text style={styles.roundButtonText}>−15s</Text>
                    </Pressable>
                    <Pressable style={styles.playButton} onPress={togglePlay}>
                      <Text style={styles.playButtonText}>{status.playing ? '⏸' : '▶'}</Text>
                    </Pressable>
                    <Pressable
                      style={styles.roundButton}
                      onPress={() =>
                        player.seekTo(
                          Math.min(status.duration || durations[playing.id], status.currentTime + 15),
                        )
                      }
                    >
                      <Text style={styles.roundButtonText}>+15s</Text>
                    </Pressable>
                  </View>
                  <View style={styles.rowWrapCenter}>
                    <Chip label={`Velocidade ${speed}x`} onPress={changeSpeed} />
                    <Chip
                      label={autoNext ? 'Tocar o próximo: ligado' : 'Tocar o próximo: desligado'}
                      active={autoNext}
                      onPress={() => setAutoNext((current) => !current)}
                    />
                    <Chip
                      label={showTranscript ? 'Esconder a transcrição' : 'Ver a transcrição'}
                      active={showTranscript}
                      onPress={() => setShowTranscript((current) => !current)}
                    />
                    <Chip label="Abrir a aula" onPress={() => openEpisode(playing)} />
                  </View>
                </>
              ) : (
                <View style={styles.audioPending}>
                  <Text style={styles.audioPendingTitle}>Narração em produção 🎙</Text>
                  <Text style={styles.cardText}>
                    Este episódio já tem aula completa e transcrição. A gravação do Professor com a Luna
                    entra na próxima fornada de áudios.
                  </Text>
                  <View style={styles.rowWrap}>
                    <PrimaryButton label="Ler a aula agora" onPress={() => openEpisode(playing)} />
                  </View>
                </View>
              )}
              {showTranscript || !hasAudio(playing) ? (
                <Transcript episode={playing} />
              ) : (
                <>
                  <Bubble name="Luna" tone="luna">
                    {playing.lunaAsks}
                  </Bubble>
                  <Bubble name="Professor" tone="professor">
                    {playing.professorAnswers}
                  </Bubble>
                </>
              )}
            </View>

            <SectionTitle title="Fila de episódios" subtitle="Filtre por tema e toque para ouvir na ordem da trilha." />
            <View style={styles.rowWrap}>
              <Chip label="Todos os temas" active={listenFilter === 'todos'} onPress={() => setListenFilter('todos')} />
              {tracks.map((track) => (
                <Chip
                  key={track.id}
                  label={`${track.icon} ${track.title}`}
                  active={listenFilter === track.id}
                  onPress={() => setListenFilter(track.id)}
                />
              ))}
            </View>
            <View style={styles.spacer} />
            {listenEpisodes.map((episode) => (
              <EpisodeRow
                key={episode.id}
                episode={episode}
                done={completed.includes(episode.id)}
                saved={saved.includes(episode.id)}
                active={episode.id === playing.id}
                onPress={() => playEpisode(episode)}
                action={hasAudio(episode) ? '▶' : '🎙'}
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
                <Chip
                  label="Limpar"
                  onPress={() => {
                    setLegalText('');
                    setAnalyzed(false);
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
                  O tradutor é orientação informativa para você entender o texto. Ele não substitui a análise
                  de um advogado no seu caso concreto, principalmente quando há prazo correndo.
                </Text>
              </>
            ) : null}
            <SectionTitle
              title="Glossário do café"
              subtitle="Os termos que mais assustam, traduzidos. Busque uma palavra."
            />
            <TextInput
              value={glossaryQuery}
              onChangeText={setGlossaryQuery}
              placeholder="Ex.: revelia, liminar, prescrição"
              placeholderTextColor={colors.muted}
              style={styles.search}
            />
            {glossaryResults.map((item) => (
              <View key={item.term} style={styles.termRow}>
                <Text style={styles.termName}>{item.term}</Text>
                <Text style={styles.termMeaning}>{item.meaning}</Text>
              </View>
            ))}
          </>
        ) : (
          <>
            <SectionTitle
              title="Minha xícara"
              subtitle="Seu ritmo, seus episódios salvos e os prazos que você marcou. Tudo fica guardado neste aparelho."
            />
            <View style={[styles.grid, medium && styles.gridMedium]}>
              <View style={[styles.statCard, medium && styles.thirdCard]}>
                <Text style={styles.statBig}>{completed.length}</Text>
                <Text style={styles.statLabelDark}>episódios concluídos</Text>
              </View>
              <View style={[styles.statCard, medium && styles.thirdCard]}>
                <Text style={styles.statBig}>{overallProgress}%</Text>
                <Text style={styles.statLabelDark}>da escola do café</Text>
              </View>
              <View style={[styles.statCard, medium && styles.thirdCard]}>
                <Text style={styles.statBig}>{saved.length}</Text>
                <Text style={styles.statLabelDark}>episódios salvos</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Continue de onde parou</Text>
              <Text style={styles.cardText}>
                {playing.title} · {trackOf(playing).title} · {episodeMinutes(playing)}
              </Text>
              <View style={styles.rowWrap}>
                <PrimaryButton label="▶ Continuar ouvindo" onPress={() => playEpisode(playing)} />
                <Chip label="Abrir a aula" onPress={() => openEpisode(playing)} />
              </View>
            </View>

            <SectionTitle title="Progresso por tema" />
            {tracks.map((track) => {
              const done = track.episodes.filter((episode) => completed.includes(episode.id)).length;
              return (
                <Pressable key={track.id} style={styles.card} onPress={() => openTrack(track)}>
                  <View style={styles.spaceRow}>
                    <Text style={styles.bold}>
                      {track.icon} {track.title}
                    </Text>
                    <Text style={styles.mutedText}>
                      {done} de {track.episodes.length} episódios
                    </Text>
                  </View>
                  <View style={styles.spacer} />
                  <ProgressBar value={(done / track.episodes.length) * 100} color={track.color} />
                </Pressable>
              );
            })}

            <SectionTitle title="Salvos para depois" />
            {allEpisodes
              .filter((episode) => saved.includes(episode.id))
              .map((episode) => (
                <EpisodeRow
                  key={episode.id}
                  episode={episode}
                  saved
                  done={completed.includes(episode.id)}
                  onPress={() => openEpisode(episode)}
                />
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
                Trilhas completas com narração em todos os episódios, modo Quero a base aprofundado,
                tradutor sem limite, áudio offline e lembretes de prazo. O Café do Dia continua gratuito,
                todos os dias.
              </Text>
            </View>
          </>
        )}

        <View style={[styles.footer, wide && styles.footerWide]}>
          <View style={styles.footerCol}>
            <Text style={styles.footerLogo}>☕ Direito com Café</Text>
            <Text style={styles.footerText}>
              Direito sem juridiquês, em doses diárias, para pessoas leigas que levam o Direito a sério.
            </Text>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerHead}>Temas</Text>
            {tracks.map((track) => (
              <Pressable key={track.id} onPress={() => openTrack(track)}>
                <Text style={styles.footerLink}>
                  {track.icon} {track.title}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerHead}>Ferramentas</Text>
            <Pressable onPress={() => go('ouvir')}>
              <Text style={styles.footerLink}>🎧 Ouvir episódios</Text>
            </Pressable>
            <Pressable onPress={() => go('traduzir')}>
              <Text style={styles.footerLink}>🔎 Tradutor de juridiquês</Text>
            </Pressable>
            <Pressable onPress={() => go('xicara')}>
              <Text style={styles.footerLink}>⭐ Minha xícara</Text>
            </Pressable>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerHead}>Aviso importante</Text>
            <Text style={styles.footerText}>
              Conteúdo informativo, com base legal citada em cada episódio. Caso concreto, principalmente
              com prazo correndo, pede análise de um advogado.
            </Text>
          </View>
        </View>
      </ScrollView>

      {!wide ? (
        <View style={styles.tabBar}>
          <View style={styles.tabInner}>
            {tabs.map((item) => {
              const active = tab === item.id && !selected && !selectedTrack;
              return (
                <Pressable key={item.id} onPress={() => go(item.id)} style={[styles.tabItem, active && styles.tabActive]}>
                  <Text style={styles.tabIcon}>{item.icon}</Text>
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function Transcript({ episode }: { episode: Episode }) {
  const track = trackOf(episode);
  const index = track.episodes.findIndex((item) => item.id === episode.id);
  return (
    <View style={styles.transcript}>
      <Text style={styles.transcriptTitle}>Transcrição da narração</Text>
      <Bubble name="Professor" tone="professor">
        Bem-vindo ao Direito com Café. Tema {track.title}, episódio {index + 1}. Na aula de hoje,{' '}
        {episode.title}. {episode.question}
      </Bubble>
      <Bubble name="Luna" tone="luna">
        Professor, explica para quem está começando do zero, sem juridiquês?
      </Bubble>
      <Bubble name="Professor" tone="professor">
        {episode.simple}
      </Bubble>
      <Bubble name="Luna" tone="luna">
        {episode.lunaAsks}
      </Bubble>
      <Bubble name="Professor" tone="professor">
        {episode.professorAnswers}
      </Bubble>
      <Bubble name="Professor" tone="professor">
        E para quem quer levar a sério, anota a base. {episode.base} A base legal é {episode.law}.
      </Bubble>
    </View>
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
  medium,
  completed,
  onPress,
}: {
  track: Track;
  medium: boolean;
  completed: string[];
  onPress: () => void;
}) {
  const done = track.episodes.filter((episode) => completed.includes(episode.id)).length;
  const audioCount = track.episodes.filter((episode) => hasAudio(episode)).length;
  return (
    <Pressable onPress={onPress} style={[styles.trackCard, medium && styles.thirdCard, { backgroundColor: track.soft }]}>
      <Text style={styles.trackIcon}>{track.icon}</Text>
      <Text style={styles.trackTitle}>{track.title}</Text>
      <Text style={styles.trackSubtitle}>{track.subtitle}</Text>
      <Text style={[styles.trackMeta, { color: track.color }]}>
        {track.episodes.length} episódios · {audioCount} com narração · {done} concluídos
      </Text>
      <ProgressBar value={(done / track.episodes.length) * 100} color={track.color} />
      <Text style={[styles.trackOpen, { color: track.color }]}>Abrir o tema ›</Text>
    </Pressable>
  );
}

function EpisodeRow({
  episode,
  index,
  done,
  saved,
  active,
  action,
  onPress,
}: {
  episode: Episode;
  index?: number;
  done?: boolean;
  saved?: boolean;
  active?: boolean;
  action?: string;
  onPress: () => void;
}) {
  const track = trackOf(episode);
  const position = index ?? track.episodes.findIndex((item) => item.id === episode.id) + 1;
  return (
    <Pressable onPress={onPress} style={[styles.episodeRow, active && styles.episodeActive]}>
      <View style={[styles.episodeBadge, { backgroundColor: track.soft }]}>
        <Text style={styles.episodeBadgeText}>{done ? '✓' : position}</Text>
      </View>
      <View style={styles.episodeText}>
        <Text style={styles.episodeTitle}>{episode.title}</Text>
        <Text style={styles.episodeMeta}>
          {track.title} · {episode.level} · {episodeMinutes(episode)}
          {saved ? ' · ⭐ salvo' : ''}
        </Text>
      </View>
      <Text style={styles.episodeAction}>{action ?? '›'}</Text>
    </Pressable>
  );
}

function ThemePage({
  track,
  wide,
  completed,
  saved,
  onBack,
  onOpen,
  onPlay,
}: {
  track: Track;
  wide: boolean;
  completed: string[];
  saved: string[];
  onBack: () => void;
  onOpen: (episode: Episode) => void;
  onPlay: (episode: Episode) => void;
}) {
  const done = track.episodes.filter((episode) => completed.includes(episode.id)).length;
  const next = track.episodes.find((episode) => !completed.includes(episode.id)) ?? track.episodes[0];
  const audioCount = track.episodes.filter((episode) => hasAudio(episode)).length;
  return (
    <>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>‹ Todos os temas</Text>
      </Pressable>
      <View style={[styles.themeHero, { backgroundColor: track.soft }, wide && styles.themeHeroWide]}>
        <View style={styles.themeHeroText}>
          <Text style={styles.themeIcon}>{track.icon}</Text>
          <Text style={styles.themeTitle}>{track.title}</Text>
          <Text style={styles.themeSubtitle}>{track.subtitle}</Text>
          <Text style={styles.themeDescription}>{track.description}</Text>
          <View style={styles.rowWrap}>
            <PrimaryButton
              label={done === 0 ? '▶ Começar pelo episódio 1' : `▶ Continuar no episódio ${track.episodes.indexOf(next) + 1}`}
              onPress={() => onPlay(next)}
            />
            <Chip label="Abrir a próxima aula" onPress={() => onOpen(next)} />
          </View>
        </View>
        <View style={styles.themePanel}>
          <Text style={styles.themePanelTitle}>O que você vai aprender</Text>
          {track.learn.map((item) => (
            <Text key={item} style={styles.learnItem}>
              ✓ {item}
            </Text>
          ))}
          <View style={styles.spacer} />
          <Text style={styles.mutedText}>
            {track.episodes.length} episódios · {audioCount} narrações gravadas · {done} concluídos
          </Text>
          <View style={styles.spacer} />
          <ProgressBar value={(done / track.episodes.length) * 100} color={track.color} />
        </View>
      </View>

      <SectionTitle
        title="A trilha completa, em ordem"
        subtitle="Do primeiro café ao aprofundamento. Siga a ordem para construir a base sem buraco, ou pule direto para o episódio do seu problema."
      />
      {[0, 2, 4, 6].map((start) => (
        <View key={start}>
          <Text style={[styles.moduleTitle, { color: track.color }]}>{moduleOf(start)}</Text>
          {track.episodes.slice(start, start + 2).map((episode, offset) => (
            <View key={episode.id} style={styles.themeEpisode}>
              <View style={styles.themeEpisodeMain}>
                <EpisodeRow
                  episode={episode}
                  index={start + offset + 1}
                  done={completed.includes(episode.id)}
                  saved={saved.includes(episode.id)}
                  onPress={() => onOpen(episode)}
                />
              </View>
              <Pressable style={styles.listenButton} onPress={() => onPlay(episode)}>
                <Text style={styles.listenButtonText}>{hasAudio(episode) ? '▶ Ouvir' : '🎙 Em produção'}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ))}
    </>
  );
}

function EpisodeDetail({
  episode,
  depth,
  setDepth,
  saved,
  completed,
  previous,
  next,
  onBack,
  onOpenTrack,
  onSave,
  onPlay,
  onComplete,
  onOpen,
}: {
  episode: Episode;
  depth: Depth;
  setDepth: (depth: Depth) => void;
  saved: boolean;
  completed: boolean;
  previous: Episode | null;
  next: Episode | null;
  onBack: () => void;
  onOpenTrack: () => void;
  onSave: () => void;
  onPlay: () => void;
  onComplete: () => void;
  onOpen: (episode: Episode) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const track = trackOf(episode);
  const index = track.episodes.findIndex((item) => item.id === episode.id);
  return (
    <>
      <Pressable onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>‹ Voltar para {track.title}</Text>
      </Pressable>
      <Text style={styles.eyebrowDark}>
        {track.icon} {track.title.toUpperCase()} · EPISÓDIO {index + 1} DE {track.episodes.length} ·{' '}
        {moduleOf(index).toUpperCase()}
      </Text>
      <Text style={styles.detailTitle}>{episode.title}</Text>
      <Text style={styles.detailQuestion}>{episode.question}</Text>
      <View style={styles.rowWrap}>
        <PrimaryButton
          label={hasAudio(episode) ? `▶ Ouvir a narração · ${formatTime(durations[episode.id])}` : '🎙 Narração em produção'}
          onPress={onPlay}
        />
        <Chip label={saved ? '⭐ Salvo na minha xícara' : '☆ Salvar na minha xícara'} active={saved} onPress={onSave} />
        <Chip label={completed ? '✓ Concluído' : 'Marcar como concluído'} active={completed} onPress={onComplete} />
        <Chip label={`Ver o tema ${track.title}`} onPress={onOpenTrack} />
      </View>

      <SectionTitle title="Nesta aula você vai entender" />
      <View style={styles.card}>
        <Text style={styles.summaryLine}>☕ A regra em linguagem simples, sem juridiquês.</Text>
        <Text style={styles.summaryLine}>⚖ A base legal citada: {episode.law}.</Text>
        <Text style={styles.summaryLine}>📌 O que guardar de prova e qual prazo observar.</Text>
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

      <SectionTitle title="Pergunta de fixação" subtitle="Tente responder antes de revelar." />
      <View style={styles.card}>
        <Text style={styles.quizQuestion}>{episode.lunaAsks}</Text>
        {revealed ? (
          <Text style={styles.cardText}>{episode.professorAnswers}</Text>
        ) : (
          <View style={styles.rowWrap}>
            <PrimaryButton label="Revelar a resposta do Professor" onPress={() => setRevealed(true)} />
          </View>
        )}
      </View>

      <SectionTitle title="Antes de agir, guarde isto" />
      <View style={styles.card}>
        <Text style={styles.summaryLine}>📌 Documentos, notas, prints e protocolos, sempre com data.</Text>
        <Text style={styles.summaryLine}>📌 O prazo que a lei ou o contrato indica para o seu caso.</Text>
        <Text style={styles.summaryLine}>
          📌 A resposta por escrito da outra parte. Conversa registrada vale mais que memória.
        </Text>
      </View>

      <Transcript episode={episode} />

      <View style={styles.prevNext}>
        {previous ? (
          <Pressable style={styles.prevNextCard} onPress={() => onOpen(previous)}>
            <Text style={styles.prevNextLabel}>‹ Episódio anterior</Text>
            <Text style={styles.prevNextTitle}>{previous.title}</Text>
          </Pressable>
        ) : (
          <View style={styles.prevNextCard}>
            <Text style={styles.prevNextLabel}>Você está no começo da trilha ☕</Text>
          </View>
        )}
        {next ? (
          <Pressable style={styles.prevNextCard} onPress={() => onOpen(next)}>
            <Text style={styles.prevNextLabel}>Próximo episódio ›</Text>
            <Text style={styles.prevNextTitle}>{next.title}</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.prevNextCard} onPress={onOpenTrack}>
            <Text style={styles.prevNextLabel}>Trilha concluída 🎉</Text>
            <Text style={styles.prevNextTitle}>Voltar para o tema e escolher outro café</Text>
          </Pressable>
        )}
      </View>
      <Text style={styles.disclaimer}>
        Conteúdo informativo para você entender a regra geral. Se o seu caso tem prazo correndo ou valor alto
        em jogo, procure um advogado para analisar os documentos.
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    backgroundColor: 'rgba(255,247,236,0.97)',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  topInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 13,
    width: '100%',
    alignSelf: 'center',
    gap: 18,
  },
  wideInner: { maxWidth: 1180, alignSelf: 'center', width: '100%' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoMark: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.coffeeDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  logoIcon: { fontSize: 24 },
  logoTitle: { fontFamily: serif, fontSize: 23, fontWeight: '700', color: colors.ink },
  logoTag: { fontSize: 12.5, color: colors.muted, marginTop: 1 },
  topNav: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  topNavItem: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: radius.pill },
  topNavActive: { backgroundColor: colors.coffeeDark },
  topNavText: { fontSize: 15, fontWeight: '700', color: colors.coffee },
  topNavTextActive: { color: '#FFF7EC' },
  streak: { backgroundColor: colors.goldSoft, borderRadius: radius.pill, paddingHorizontal: 13, paddingVertical: 8 },
  streakText: { fontWeight: '800', color: colors.coffee, fontSize: 13.5 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 20, width: '100%', alignSelf: 'center' },
  hero: { backgroundColor: colors.coffeeDark, borderRadius: 30, padding: 28, gap: 24 },
  heroWide: { flexDirection: 'row', alignItems: 'stretch', padding: 40 },
  heroText: { flex: 1.1, justifyContent: 'center' },
  eyebrow: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.4 },
  eyebrowDark: { color: colors.coffee, fontSize: 12, fontWeight: '800', letterSpacing: 1.1, marginTop: 10 },
  heroTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 46, lineHeight: 52, fontWeight: '700', marginTop: 14 },
  heroBody: { color: '#EAD9C2', fontSize: 16.5, lineHeight: 25, marginTop: 14, maxWidth: 560 },
  heroCard: { flex: 1, backgroundColor: '#FFF7EC', borderRadius: radius.lg, padding: 22 },
  heroCardEyebrow: { color: colors.coffee, fontSize: 11.5, fontWeight: '800', letterSpacing: 1.2 },
  heroCardTitle: { fontFamily: serif, fontSize: 29, lineHeight: 35, fontWeight: '700', color: colors.ink, marginTop: 8 },
  heroCardQuestion: { fontSize: 16, lineHeight: 23, color: colors.muted, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 28, marginTop: 28, flexWrap: 'wrap' },
  stat: {},
  statValue: { fontFamily: serif, color: colors.gold, fontSize: 34, fontWeight: '700' },
  statLabel: { color: '#EAD9C2', fontSize: 13, marginTop: 2 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16, alignItems: 'center' },
  rowWrapCenter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  gridMedium: { gap: 16 },
  thirdCard: { width: '31.8%' },
  stepCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 22,
    gap: 8,
  },
  stepIcon: { fontSize: 30 },
  stepTitle: { fontFamily: serif, fontSize: 22, fontWeight: '700', color: colors.ink },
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
    borderRadius: radius.lg,
    padding: 20,
    marginBottom: 12,
  },
  cardTitle: { fontFamily: serif, fontSize: 22, fontWeight: '700', color: colors.ink, marginBottom: 8 },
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
  depthToggle: { flexDirection: 'row', backgroundColor: colors.goldSoft, borderRadius: radius.pill, padding: 4, marginBottom: 12 },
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
  option: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 14, marginBottom: 10, backgroundColor: colors.bg },
  optionCorrect: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  optionWrong: { borderColor: colors.rose, backgroundColor: colors.roseSoft },
  optionText: { fontSize: 15.5, lineHeight: 22, color: colors.ink },
  explanation: { fontSize: 15, lineHeight: 22, color: colors.coffee, marginTop: 6 },
  trackCard: { width: '100%', borderRadius: radius.lg, padding: 22, borderWidth: 1, borderColor: colors.line, gap: 8 },
  trackIcon: { fontSize: 34 },
  trackTitle: { fontFamily: serif, fontSize: 25, fontWeight: '700', color: colors.ink },
  trackSubtitle: { fontSize: 15, lineHeight: 21, color: colors.muted },
  trackMeta: { fontSize: 13, fontWeight: '800', marginTop: 5 },
  trackOpen: { fontSize: 14.5, fontWeight: '800', marginTop: 6 },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: 15,
    marginBottom: 10,
  },
  episodeActive: { borderColor: colors.gold, borderWidth: 2, backgroundColor: '#FFFBF2' },
  episodeBadge: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  episodeBadgeText: { fontSize: 19, fontWeight: '800', color: colors.coffeeDark },
  episodeText: { flex: 1 },
  episodeTitle: { fontSize: 16.5, fontWeight: '700', color: colors.ink, lineHeight: 22 },
  episodeMeta: { fontSize: 13.5, color: colors.muted, marginTop: 3, lineHeight: 18 },
  episodeAction: { fontSize: 24, color: colors.gold, fontWeight: '700', paddingHorizontal: 4 },
  player: { backgroundColor: colors.coffeeDark, borderRadius: 30, padding: 28 },
  playerTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 36, lineHeight: 42, fontWeight: '700', marginTop: 12 },
  playerQuestion: { color: colors.goldSoft, fontSize: 17, lineHeight: 24, marginVertical: 16 },
  progressTouch: { paddingVertical: 8 },
  playerTimes: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  playerTime: { color: '#EAD9C2', fontWeight: '700', fontSize: 13.5 },
  playerControls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22, marginTop: 18 },
  roundButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 1,
    borderColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundButtonText: { color: '#FFF7EC', fontWeight: '800', fontSize: 14 },
  playButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: { color: colors.coffeeDark, fontSize: 34, fontWeight: '800' },
  audioPending: { backgroundColor: '#FFF7EC', borderRadius: radius.lg, padding: 20 },
  audioPendingTitle: { fontFamily: serif, fontSize: 23, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  transcript: { marginTop: 22 },
  transcriptTitle: { fontFamily: serif, fontSize: 23, fontWeight: '700', color: colors.gold, marginBottom: 4 },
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
  termRow: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 15, marginBottom: 10 },
  termName: { fontFamily: serif, fontSize: 19, fontWeight: '700', color: colors.coffee },
  termMeaning: { fontSize: 15, lineHeight: 22, color: colors.ink, marginTop: 4 },
  disclaimer: { color: colors.muted, fontSize: 13.5, lineHeight: 20, marginTop: 14 },
  statCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 22,
    alignItems: 'center',
  },
  statBig: { fontFamily: serif, fontSize: 38, fontWeight: '700', color: colors.coffee },
  statLabelDark: { color: colors.muted, fontSize: 14.5, marginTop: 4 },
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
  premium: { backgroundColor: colors.coffeeDark, borderRadius: 30, padding: 28, marginTop: 24 },
  premiumTitle: { fontFamily: serif, color: '#FFF7EC', fontSize: 31, fontWeight: '700', marginVertical: 9 },
  premiumText: { color: '#EAD9C2', fontSize: 15.5, lineHeight: 23 },
  footer: {
    marginTop: 44,
    backgroundColor: colors.coffeeDark,
    borderRadius: 30,
    padding: 28,
    gap: 24,
  },
  footerWide: { flexDirection: 'row' },
  footerCol: { flex: 1, gap: 9 },
  footerLogo: { fontFamily: serif, color: '#FFF7EC', fontSize: 22, fontWeight: '700' },
  footerHead: { color: colors.gold, fontSize: 12.5, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase' },
  footerText: { color: '#EAD9C2', fontSize: 14, lineHeight: 20 },
  footerLink: { color: '#FFF7EC', fontSize: 14.5, lineHeight: 21 },
  tabBar: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.line },
  tabInner: { flexDirection: 'row', width: '100%', alignSelf: 'center', paddingHorizontal: 8, paddingVertical: 8 },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: radius.md },
  tabActive: { backgroundColor: colors.goldSoft },
  tabIcon: { fontSize: 21 },
  tabLabel: { fontSize: 11.5, fontWeight: '700', color: colors.muted, marginTop: 3 },
  tabLabelActive: { color: colors.coffeeDark },
  backButton: { alignSelf: 'flex-start', paddingVertical: 6, paddingRight: 16 },
  backText: { color: colors.coffee, fontWeight: '800', fontSize: 16 },
  detailTitle: { fontFamily: serif, fontSize: 42, lineHeight: 48, fontWeight: '700', color: colors.ink, marginTop: 10 },
  detailQuestion: { fontSize: 19, lineHeight: 26, color: colors.muted, marginTop: 10 },
  themeHero: { borderRadius: 30, padding: 28, gap: 24, marginTop: 10 },
  themeHeroWide: { flexDirection: 'row', alignItems: 'stretch', padding: 38 },
  themeHeroText: { flex: 1.2 },
  themeIcon: { fontSize: 52 },
  themeTitle: { fontFamily: serif, fontSize: 46, lineHeight: 52, fontWeight: '700', color: colors.ink, marginTop: 12 },
  themeSubtitle: { fontSize: 18, lineHeight: 25, fontWeight: '700', color: colors.coffee, marginTop: 8 },
  themeDescription: { fontSize: 16.5, lineHeight: 25, color: colors.ink, marginTop: 12, maxWidth: 620 },
  themePanel: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: 22, borderWidth: 1, borderColor: colors.line },
  themePanelTitle: { fontFamily: serif, fontSize: 22, fontWeight: '700', color: colors.ink, marginBottom: 12 },
  learnItem: { fontSize: 15.5, lineHeight: 23, color: colors.ink, marginBottom: 7 },
  moduleTitle: { fontFamily: serif, fontSize: 21, fontWeight: '700', marginTop: 22, marginBottom: 12 },
  themeEpisode: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  themeEpisodeMain: { flex: 1 },
  listenButton: {
    backgroundColor: colors.coffeeDark,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 13,
    marginTop: 8,
  },
  listenButtonText: { color: '#FFF7EC', fontWeight: '800', fontSize: 13.5 },
  prevNext: { flexDirection: 'row', gap: 12, marginTop: 28, flexWrap: 'wrap' },
  prevNextCard: {
    flex: 1,
    minWidth: 240,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: 18,
  },
  prevNextLabel: { color: colors.coffee, fontWeight: '800', fontSize: 13.5 },
  prevNextTitle: { fontFamily: serif, fontSize: 20, lineHeight: 26, fontWeight: '700', color: colors.ink, marginTop: 7 },
});
