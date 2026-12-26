import { StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import TabBar, { Tab } from '../components/TabBar';
import HomeScreen from './HomeScreen';
import RewardsScreen from './RewardsScreen';
import RanksScreen from './RanksScreen';
import ProfileScreen from './ProfileScreen';
import { colors } from '../theme';

type Props = {
  tab: Tab;
  nickname: string;
  onTabChange: (tab: Tab) => void;
  onRecord: () => void;
  onManual: () => void;
  onRedeem: () => void;
  onTrips: () => void;
  onLogout: () => void;
  onEditNickname: () => void;
  onHelp: () => void;
  onPrivacy: () => void;
  onBadges: () => void;
};

export default function MainTabs({
  tab,
  nickname,
  onTabChange,
  onRecord,
  onManual,
  onRedeem,
  onTrips,
  onLogout,
  onEditNickname,
  onHelp,
  onPrivacy,
  onBadges,
}: Props) {
  return (
    <Screen style={styles.root}>
      <View style={styles.flex}>
        {tab === 'home' && (
          <HomeScreen name={nickname} onRecord={onRecord} onManual={onManual} onTrips={onTrips} onBadges={onBadges} />
        )}
        {tab === 'rewards' && <RewardsScreen onRedeem={onRedeem} />}
        {tab === 'ranks' && <RanksScreen />}
        {tab === 'profile' && (
          <ProfileScreen
            nickname={nickname}
            onMyTrips={onTrips}
            onLogout={onLogout}
            onEditNickname={onEditNickname}
            onHelp={onHelp}
            onPrivacy={onPrivacy}
            onBadges={onBadges}
          />
        )}
      </View>
      <TabBar active={tab} onChange={onTabChange} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
});