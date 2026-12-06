import { StyleSheet, TextInput } from 'react-native';

import { colors, LIMITS, noWebOutline } from '@/constants/theme';

type TitleProps = {
  value: string;
  onChangeText: (text: string) => void;
  projector?: boolean; // bigger text on wide screens
  autoFocus?: boolean;
};

// Title field, used by text notes and checklists
export function TitleInput({ value, onChangeText, projector, autoFocus }: TitleProps) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Title"
      placeholderTextColor={colors.text2}
      maxLength={LIMITS.title}
      autoFocus={autoFocus}
      style={[styles.title, projector && styles.titleBig, noWebOutline]}
      accessibilityLabel="Title"
    />
  );
}

type Props = {
  title: string;
  body: string;
  onChangeTitle: (text: string) => void;
  onChangeBody: (text: string) => void;
  projector?: boolean;
  autoFocusBody?: boolean; // new note: cursor starts in the text
};

// P7 · Text note: title + text
export function TextEditor({ title, body, onChangeTitle, onChangeBody, projector, autoFocusBody }: Props) {
  return (
    <>
      <TitleInput value={title} onChangeText={onChangeTitle} projector={projector} />
      <TextInput
        value={body}
        onChangeText={onChangeBody}
        placeholder="Start typing…"
        placeholderTextColor={colors.text2}
        multiline
        maxLength={LIMITS.body}
        autoFocus={autoFocusBody}
        textAlignVertical="top"
        scrollEnabled={false}
        style={[styles.body, projector && styles.bodyBig, noWebOutline]}
        accessibilityLabel="Note text"
      />
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '700', color: colors.text, paddingVertical: 6, marginBottom: 6 },
  titleBig: { fontSize: 30 },
  body: { fontSize: 16, lineHeight: 26, color: colors.text, minHeight: 300, paddingVertical: 4 },
  bodyBig: { fontSize: 20, lineHeight: 32 },
});
