import { Link } from 'expo-router';
import { Alert, Image, Pressable, Text, View } from 'react-native';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { removeDiary, setDiaryFavorite } from '../store/diarySlice';
import { deleteDiary, updateDiary } from '../services/diaryApi';

type DiaryEntry = { id: number | string; title: string; date: string; body: string; preview?: string; mood: string; moodUri?: string; favorite: boolean };

export default function DiaryCard({ entry }: { entry: DiaryEntry }) {
  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const changeFavorite = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await updateDiary(entry.id, { liked: !entry.favorite });
      dispatch(setDiaryFavorite({ id: entry.id, favorite: !entry.favorite }));
    } catch (error) {
      Alert.alert('Favorit gagal disimpan', error instanceof Error ? error.message : 'Silakan coba lagi.');
    } finally { setSaving(false); }
  };
  const confirmDelete = () => Alert.alert('Hapus diary?', `"${entry.title}" akan dihapus permanen.`, [
    { text: 'Batal', style: 'cancel' },
    { text: 'Hapus', style: 'destructive', onPress: async () => {
      if (deleting) return;
      setDeleting(true);
      try { await deleteDiary(entry.id); dispatch(removeDiary(entry.id)); }
      catch (error) { Alert.alert('Gagal menghapus diary', error instanceof Error ? error.message : 'Silakan coba lagi.'); }
      finally { setDeleting(false); }
    } },
  ]);
  return (
    <View style={{ flexDirection: 'row', backgroundColor: 'white', borderRadius: 16, padding: 14, marginBottom: 12, gap: 12, alignItems: 'center', elevation: 2 }}>
      {entry.moodUri ? <Image source={{ uri: entry.moodUri }} style={{ width: 64, height: 64, borderRadius: 16 }} /> : <Text style={{ fontSize: 32 }}>😊</Text>}
      <View style={{ flex: 1 }}>
        <Link href={{ pathname: '/edit/[id]', params: { id: String(entry.id) } }} asChild>
          <Pressable accessibilityRole="button"><Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '700', color: '#171725' }}>{entry.title}</Text></Pressable>
        </Link>
        <Text style={{ color: '#777487', fontSize: 12, marginTop: 3 }}>{entry.date} · {entry.mood}</Text>
        <Text numberOfLines={2} style={{ color: '#484658', marginTop: 5, lineHeight: 19 }}>{entry.body || entry.preview}</Text>
      </View>
      <Pressable disabled={saving || deleting} accessibilityRole="button" accessibilityState={{ disabled: saving || deleting }} accessibilityLabel={entry.favorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'} onPress={changeFavorite} hitSlop={8}>
        <Text style={{ fontSize: 24, color: entry.favorite ? '#e05c72' : '#a8a5b3' }}>{entry.favorite ? '♥' : '♡'}</Text>
      </Pressable>
      <Pressable disabled={saving || deleting} accessibilityRole="button" accessibilityState={{ disabled: deleting }} accessibilityLabel="Hapus diary" onPress={confirmDelete} hitSlop={8}><Text style={{ color: '#9b3b54', fontSize: 18 }}>{deleting ? '…' : '⌫'}</Text></Pressable>
    </View>
  );
}
