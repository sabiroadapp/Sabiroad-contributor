import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_900Black,
} from '@expo-google-fonts/inter';
import {
  getSummary,
  hasSession,
  joinWithInvite,
  saveConsent,
  saveNickname,
  signOut,
  uploadPending,
} from './src/api';
import { Tab } from './src/components/TabBar';
import { ActiveTrip, clearActiveTrip, getActiveTrip } from './src/db';
import { storage } from './src/storage';
import WelcomeScreen from './src/screens/WelcomeScreen';
import JoinScreen from './src/screens/JoinScreen';
import ConsentScreen from './src/screens/ConsentScreen';
import TutorialScreen from './src/screens/TutorialScreen';
import NicknameScreen from './src/screens/NicknameScreen';
import MainTabs from './src/screens/MainTabs';
import LocationExplainerScreen from './src/screens/LocationExplainerScreen';
import RecordScreen from './src/screens/RecordScreen';
import ManualRouteScreen from './src/screens/ManualRouteScreen';
import RedeemScreen from './src/screens/RedeemScreen';
import MyTripsScreen from './src/screens/MyTripsScreen';
import HelpScreen from './src/screens/HelpScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import BadgesScreen from './src/screens/BadgesScreen';

type Page =
  | 'welcome'
  | 'join'
  | 'consent'
  | 'tutorial'
  | 'nickname'
  | 'editNickname'
  | 'main'
  | 'explainer'
  | 'record'
  | 'manual'
  | 'redeem'
  | 'trips'
  | 'help'
  | 'privacy'
  | 'badges';

export default function App() {
  const [loaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_900Black,
  });
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState<Page>('welcome');
  const [tab, setTab] = useState<Tab>('home');
  const [nickname, setNickname] = useState('');
  const [resumeTrip, setResumeTrip] = useState<ActiveTrip | null>(null);

  useEffect(() => {
    (async () => {
      const [done, nick, signedIn] = await Promise.all([
        storage.isOnboarded(),
        storage.getNickname(),
        hasSession(),
      ]);
      if (done && nick && signedIn) {
        setNickname(nick);
        setPage('main');
        uploadPending();
        // A trip that was still recording when the app closed
        const unfinished = await getActiveTrip();
        if (unfinished) {
          Alert.alert(
            'Unfinished trip',
            `Your trip from ${unfinished.form.startName} was still recording. Do you want to finish it?`,
            [
              {
                text: 'Discard',
                style: 'destructive',
                onPress: () => {
                  clearActiveTrip(unfinished.tripId);
                },
              },
              {
                text: 'Finish trip',
                onPress: () => {
                  setResumeTrip(unfinished);
                  setPage('record');
                },
              },
            ],
            { cancelable: false },
          );
        }
      }
      setReady(true);
    })();
  }, []);

  // Send saved trips whenever the phone gets internet
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) uploadPending();
    });
    return unsubscribe;
  }, []);

  if (!loaded || !ready) return null;

  const goMain = (t: Tab) => {
    setResumeTrip(null);
    setTab(t);
    setPage('main');
  };

  const startRecord = async () => {
    setResumeTrip(null);
    const seen = await storage.hasSeenExplainer();
    setPage(seen ? 'record' : 'explainer');
  };

  const logout = async () => {
    await signOut();
    await storage.clear();
    setNickname('');
    setTab('home');
    setPage('welcome');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {page === 'welcome' && (
        <WelcomeScreen onStart={() => setPage('join')} onHaveCode={() => setPage('join')} />
      )}
      {page === 'join' && (
        <JoinScreen
          onBack={() => setPage('welcome')}
          onSubmit={async (phone, code, referral) => {
            const error = await joinWithInvite(phone, code, referral);
            if (error) return error;
            // Returning people who already picked a nickname skip the setup screens
            const s = await getSummary();
            if (s?.nickname) {
              await storage.setNickname(s.nickname);
              await storage.setOnboarded();
              setNickname(s.nickname);
              uploadPending();
              goMain('home');
              return null;
            }
            setPage('consent');
            return null;
          }}
        />
      )}
      {page === 'consent' && (
        <ConsentScreen
          onAgree={async () => {
            const saved = await saveConsent();
            if (!saved) {
              Alert.alert('Could not save your agreement', 'Check your internet connection and try again.');
              return;
            }
            setPage('tutorial');
          }}
          onDecline={() => setPage('welcome')}
        />
      )}
      {page === 'tutorial' && <TutorialScreen onDone={() => setPage('nickname')} />}
      {page === 'nickname' && (
        <NicknameScreen
          onSubmit={async (n) => {
            const error = await saveNickname(n);
            if (error) return error;
            await storage.setNickname(n);
            await storage.setOnboarded();
            setNickname(n);
            goMain('home');
            return null;
          }}
        />
      )}
      {page === 'editNickname' && (
        <NicknameScreen
          initial={nickname}
          onBack={() => goMain('profile')}
          onSubmit={async (n) => {
            if (n === nickname) {
              goMain('profile');
              return null;
            }
            const error = await saveNickname(n);
            if (error) return error;
            await storage.setNickname(n);
            setNickname(n);
            goMain('profile');
            return null;
          }}
        />
      )}
      {page === 'main' && (
        <MainTabs
          tab={tab}
          nickname={nickname}
          onTabChange={setTab}
          onRecord={startRecord}
          onManual={() => setPage('manual')}
          onRedeem={() => setPage('redeem')}
          onTrips={() => setPage('trips')}
          onLogout={logout}
          onEditNickname={() => setPage('editNickname')}
          onHelp={() => setPage('help')}
          onPrivacy={() => setPage('privacy')}
          onBadges={() => setPage('badges')}
        />
      )}
      {page === 'explainer' && (
        <LocationExplainerScreen
          onDone={async () => {
            await storage.setSeenExplainer();
            setPage('record');
          }}
          onCancel={() => goMain('home')}
        />
      )}
      {page === 'record' && (
        <RecordScreen
          resume={resumeTrip}
          onClose={() => goMain('home')}
          onFinish={() => {
            Alert.alert('Trip saved', 'Your trip is saved. It uploads when you have internet.');
            uploadPending();
            goMain('home');
          }}
        />
      )}
      {page === 'manual' && (
        <ManualRouteScreen
          onBack={() => goMain('home')}
          onSaved={() => {
            uploadPending();
            goMain('home');
          }}
        />
      )}
      {page === 'redeem' && <RedeemScreen onBack={() => goMain('rewards')} onDone={() => goMain('rewards')} />}
      {page === 'trips' && <MyTripsScreen onBack={() => setPage('main')} />}
      {page === 'help' && <HelpScreen onBack={() => goMain('profile')} />}
      {page === 'privacy' && <PrivacyScreen onBack={() => goMain('profile')} />}
      {page === 'badges' && <BadgesScreen onBack={() => setPage('main')} />}
    </SafeAreaProvider>
  );
}