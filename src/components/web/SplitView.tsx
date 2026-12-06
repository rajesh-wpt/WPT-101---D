import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

type Props = {
  top: ReactNode;
  list: ReactNode;
  footer: ReactNode;
  detail: ReactNode | null;
};

export function SplitView({ top, list, footer, detail }: Props) {
  return (
    <View style={styles.page}>
      {top}
      <View style={styles.row}>
        <View style={styles.left}>
          <View style={styles.listArea}>{list}</View>
          {footer}
        </View>
        <View style={styles.right}>
          {detail ?? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Select a note</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  row: { flex: 1, flexDirection: 'row' },
  left: { width: 380, borderRightWidth: 1, borderRightColor: colors.border },
  listArea: { flex: 1 },
  right: { flex: 1, backgroundColor: colors.surface },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  emptyText: { fontSize: 20, color: colors.text2 },
});
