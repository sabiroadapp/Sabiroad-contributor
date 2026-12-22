import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  nickname: 'sr_nickname',
  onboarded: 'sr_onboarded',
  explained: 'sr_location_explained',
  referral: 'sr_referral_code',
};

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeCode() {
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}

export const storage = {
  getNickname: () => AsyncStorage.getItem(KEYS.nickname),
  setNickname: (n: string) => AsyncStorage.setItem(KEYS.nickname, n),
  isOnboarded: async () => (await AsyncStorage.getItem(KEYS.onboarded)) === '1',
  setOnboarded: () => AsyncStorage.setItem(KEYS.onboarded, '1'),
  hasSeenExplainer: async () => (await AsyncStorage.getItem(KEYS.explained)) === '1',
  setSeenExplainer: () => AsyncStorage.setItem(KEYS.explained, '1'),
  // TODO: the referral code will come from the server once the backend is connected
  getReferralCode: async () => {
    const existing = await AsyncStorage.getItem(KEYS.referral);
    if (existing) return existing;
    const code = makeCode();
    await AsyncStorage.setItem(KEYS.referral, code);
    return code;
  },
};