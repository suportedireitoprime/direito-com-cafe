export type TabId = 'hoje' | 'trilhas' | 'ouvir' | 'traduzir' | 'xicara';

export type Depth = 'simples' | 'base';

export interface Episode {
  id: string;
  trackId: string;
  title: string;
  question: string;
  minutes: number;
  level: 'Para começar' | 'Para aprofundar';
  simple: string;
  base: string;
  law: string;
  lunaAsks: string;
  professorAnswers: string;
}

export interface Track {
  id: string;
  icon: string;
  title: string;
  subtitle: string;
  description: string;
  learn: string[];
  color: string;
  soft: string;
  episodes: Episode[];
}

export interface GlossaryTerm {
  term: string;
  meaning: string;
}
