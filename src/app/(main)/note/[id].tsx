import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NoteEditorPanel } from '@/components/notes/NoteEditorPanel';
import { colors } from '@/constants/theme';

// Phone note screen: /note/<id>  or  /note/new?type=text|checklist
export default function NoteScreen() {
  const { id, type } = useLocalSearchParams<{ id: string; type?: string }>();
  const noteType = type === 'checklist' ? 'checklist' : 'text';

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <NoteEditorPanel id={id ?? 'new'} type={noteType} wide={false} onClosed={goBack} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
});
