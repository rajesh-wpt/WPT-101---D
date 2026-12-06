import { Redirect, Stack } from 'expo-router';

import { FullScreenSpinner } from '@/components/common/FullScreenSpinner';
import { useSession } from '@/hooks/useSession';

// Log in and sign up. Already signed in as an owner? Go to the notes list.
export default function AuthLayout() {
  const { loading, isOwner } = useSession();
  if (loading) return <FullScreenSpinner />;
  if (isOwner) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}