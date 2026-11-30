import { Alert, ScrollView, Text, View, Pressable } from 'react-native';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DiaryCard from '../../components/DiaryCard';
import { clearAllFavorites } from '../../store/diarySlice';
import { updateDiary } from '../../services/diaryApi';

export default function FavoritesScreen() {
  const entries = useSelector((state: any) => state.diary.entries);
  const favorites = entries.filter((entry: any) => entry.favorite);
  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);
  const clearFavorites = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await Promise.all(favorites.map((entry: any) => updateDiary(entry.id, { liked: false })));
      dispatch(clearAllFavorites());
    } catch (error) {
      Alert.alert('Favorit gagal diperbarui', error instanceof Error ? error.message : 'Silakan coba lagi.');
    } finally { setSaving(false); }
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f7fb' }} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <View><Text style={{ fontSize: 28, fontWeight: '800', color: '#171725' }}>Favorit</Text><Text style={{ color: '#777487', marginTop: 4 }}>{favorites.length} catatan tersimpan</Text></View>
        {favorites.length > 0 && <Pressable disabled={saving} accessibilityRole="button" accessibilityState={{ disabled: saving }} onPress={clearFavorites}><Text style={{ color: '#9b3b54', fontWeight: '700' }}>{saving ? 'Menyimpan...' : 'Hapus semua'}</Text></Pressable>}
      </View>
      {favorites.length ? favorites.map((entry: any) => <DiaryCard key={entry.id} entry={entry} />) : (
        <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 18, alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontSize: 32 }}>♡</Text><Text style={{ fontWeight: '700', fontSize: 17, marginTop: 8 }}>Belum ada favorit</Text>
          <Text style={{ color: '#777487', textAlign: 'center', marginTop: 6 }}>Simpan catatan yang ingin kamu baca lagi dengan mengetuk ikon hati di Home.</Text>
        </View>
      )}
    </ScrollView>
  );
}
