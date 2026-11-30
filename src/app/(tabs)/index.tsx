import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, Pressable, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import DiaryCard from '../../components/DiaryCard';
import { searchDiaries, type ApiDiary } from '../../services/diaryApi';
import { replaceDiaries } from '../../store/diarySlice';

const moods = ['Semua', 'happy', 'focus', 'calm', 'excited', 'sad'];
export default function HomeScreen() {
  const entries = useSelector((state: any) => state.diary.entries);
  const dispatch = useDispatch();
  const [moodFilter, setMoodFilter] = useState('Semua');
  const [query, setQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [searchResults, setSearchResults] = useState<ApiDiary[] | null>(null);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const result = await searchDiaries(query.trim());
        if (active) {
          if (query.trim()) setSearchResults(result);
          else { dispatch(replaceDiaries(result)); setSearchResults(null); }
          setSearchError('');
        }
      } catch (error) {
        if (active) setSearchError(error instanceof Error ? error.message : 'Pencarian gagal.');
      }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [dispatch, query]);
  const filtered = useMemo(() => {
    const source = query.trim() && searchResults ? searchResults.map((item) => {
      const local = entries.find((entry: any) => String(entry.id) === String(item.id));
      return { ...local, ...item, favorite: item.liked, body: item.body, preview: item.body, date: String(item.created_at).slice(0, 10), createdAt: item.created_at };
    }) : entries;
    return source.filter((entry: any) => moodFilter === 'Semua' || entry.mood === moodFilter);
  }, [entries, moodFilter, query, searchResults]);
  const favoriteCount = entries.filter((entry: any) => entry.favorite).length;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f7fb' }} contentContainerStyle={{ padding: 18, paddingBottom: 32 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: '#171725' }}>Buku Harian</Text>
      <Text style={{ color: '#777487', marginTop: 5, marginBottom: 16 }}>Catatan kecil untuk memahami harimu.</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Cari diary..." accessibilityLabel="Cari diary" returnKeyType="search" style={{ backgroundColor: 'white', borderRadius: 12, padding: 14, marginBottom: 16 }} />
      {!!searchError && <Text accessibilityRole="alert" style={{ color: '#b3261e', marginBottom: 12 }}>{searchError}</Text>}
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
        {[['Total Diary', entries.length], ['Total Favorite', favoriteCount]].map(([label, value]) => (
          <View key={String(label)} style={{ flex: 1, padding: 16, backgroundColor: '#eeeafd', borderRadius: 16 }}>
            <Text style={{ color: '#62558d', fontSize: 13 }}>{label}</Text><Text style={{ fontSize: 24, fontWeight: '800', color: '#30264f', marginTop: 5 }}>{value}</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontSize: 17, fontWeight: '700', marginBottom: 10, color: '#171725' }}>Filter suasana hati</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>{moods.map((mood) => (
          <Pressable key={mood} onPress={() => setMoodFilter(mood)} style={{ paddingVertical: 9, paddingHorizontal: 14, borderRadius: 20, backgroundColor: moodFilter === mood ? '#6750a4' : 'white' }}>
            <Text style={{ color: moodFilter === mood ? 'white' : '#484658', fontWeight: '600' }}>{mood === 'Semua' ? mood : mood[0].toUpperCase() + mood.slice(1)}</Text>
          </Pressable>
        ))}</View>
      </ScrollView>
      {filtered.length ? filtered.map((entry: any) => <DiaryCard key={entry.id} entry={entry} />) : (
        <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 18, alignItems: 'center', marginTop: 8 }}>
          <Text style={{ fontSize: 32 }}>📖</Text><Text style={{ fontWeight: '700', fontSize: 17, marginTop: 8 }}>Belum ada diary</Text>
          <Text style={{ color: '#777487', textAlign: 'center', marginTop: 6 }}>Tidak ada catatan untuk suasana hati ini. Pilih filter lain untuk melihat catatanmu.</Text>
        </View>
      )}
    </ScrollView>
  );
}
