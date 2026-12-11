import { Platform } from 'react-native';

export const colors = {
  bg: '#FFF7EC',
  card: '#FFFFFF',
  ink: '#2B1A12',
  muted: '#7A6656',
  coffee: '#6F3B1F',
  coffeeDark: '#3B2113',
  gold: '#C9973F',
  goldSoft: '#F3E2BC',
  green: '#1F6B4A',
  greenSoft: '#DDF0E5',
  rose: '#B44A3C',
  roseSoft: '#FBE3DD',
  line: '#EBDCC4',
};

export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };
