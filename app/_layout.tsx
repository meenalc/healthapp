import { useEffect } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useUserStore } from '../src/store/userStore';
import { initDb, getPreferenceProfile } from '../src/db';

export default function RootLayout() {
  const router = useRouter();
  const { isOnboarded, loadPreferences } = useUserStore();

  useEffect(() => {
    const initializeApp = async () => {
      await initDb();
      const profile = await getPreferenceProfile();
      loadPreferences(profile);

      if (!profile) {
        router.replace('/onboarding');
      }
    };
    initializeApp();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Chat' }} />
      <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
    </Stack>
  );
}
