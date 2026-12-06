import { Redirect, Stack } from 'expo-router';

import { FullScreenSpinner } from '@/components/common/FullScreenSpinner';
import { useSession } from '@/hooks/useSession';

// Owner screens. Not signed in, or only a guest? Go to log in.
export default function MainLayout() {
  const { loading, isOwner } = useSession();
  if (loading) return <FullScreenSpinner />;
  if (!isOwner) return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}