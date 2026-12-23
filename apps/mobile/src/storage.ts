import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  nickname: 'sr_nickname',
  onboarded: 'sr_onboarded',
  explained: 'sr_location_explained',
};

export const storage = {
  getNickname: () => AsyncStorage.getItem(KEYS.nickname),
  setNickname: (n: string) => AsyncStorage.setItem(KEYS.nickname, n),
  isOnboarded: async () => (await AsyncStorage.getItem(KEYS.onboarded)) === '1',
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, '1'),
  hasSeenExplainer: async () => (await AsyncStorage.getItem(KEYS.explained)) === '1',
  setSeenExplainer: () => AsyncStorage.setItem(KEYS.explained, '1'),
  clear: () => AsyncStorage.multiRemove(Object.values(KEYS)),
};