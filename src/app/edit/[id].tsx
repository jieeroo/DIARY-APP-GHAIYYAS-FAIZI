import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { editDiary } from '../../store/diarySlice';
import { updateDiary } from '../../services/diaryApi';

const moods = ['happy', 'focus', 'calm', 'excited', 'sad'];
export default function EditDiaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = useSelector((state: any) => state.diary.entries.find((item: any) => String(item.id) === String(id)));
  const dispatch = useDispatch();
  const [title, setTitle] = useState(entry?.title ?? '');
  const [body, setBody] = useState(entry?.body ?? entry?.preview ?? '');
  const [mood, setMood] = useState(entry?.mood ?? moods[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const isDirty = !!entry && (title !== entry.title || body !== (entry.body ?? entry.preview ?? '') || mood !== entry.mood);

  usePreventRemove(isDirty && !saving, ({ repeat }) => {
    Alert.alert('Perubahan belum disimpan', 'Keluar dan buang perubahan yang dibuat?', [
      { text: 'Lanjut edit', style: 'cancel' },
      { text: 'Buang perubahan', style: 'destructive', onPress: repeat },
    ]);
  });
  const goBack = () => router.back();

  const save = async () => {
    if (saving) return;
    if (title.trim().length < 3) { setError('Judul harus terdiri dari minimal 3 karakter.'); return; }
    if (!entry) { Alert.alert('Catatan tidak ditemukan', 'Diary ini mungkin sudah tidak tersedia.'); router.back(); return; }
    setSaving(true);
    try {
      const saved = await updateDiary(id, { title: title.trim(), body, mood });
      dispatch(editDiary({ id, title: saved.title, body: saved.body, mood: saved.mood }));
      router.back();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Gagal menyimpan diary.');
      setSaving(false);
    }
  };

  if (!entry) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#f5f7fb' }}><Text style={{ fontSize: 18, fontWeight: '700' }}>Diary tidak ditemukan</Text><Pressable onPress={() => router.back()} style={{ marginTop: 14 }}><Text style={{ color: '#6750a4' }}>Kembali</Text></Pressable></View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f7fb' }} contentContainerStyle={{ padding: 20, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
      <Pressable onPress={goBack}><Text style={{ color: '#6750a4', fontWeight: '700', marginBottom: 18 }}>‹ Kembali</Text></Pressable>
      {!!entry.createdAt && <Text style={{ color: '#777487', marginBottom: 12 }}>Dibuat: {new Date(entry.createdAt).toLocaleString()}</Text>}
      <Text style={{ fontSize: 27, fontWeight: '800', color: '#171725' }}>Edit diary</Text>
      <Text style={{ color: '#777487', marginTop: 5, marginBottom: 22 }}>Perbarui catatan harianmu.</Text>
      <Text style={{ fontWeight: '700', marginBottom: 8 }}>Judul</Text>
      <TextInput value={title} onChangeText={(value) => { setTitle(value); setError(''); }} placeholder="Judul diary" maxLength={80} style={{ backgroundColor: 'white', borderRadius: 12, padding: 14, fontSize: 16, marginBottom: 5 }} />
      <Text style={{ color: '#777487', fontSize: 12, marginBottom: 10 }}>Minimal 3 karakter.</Text>
      {!!error && <Text accessibilityRole="alert" style={{ color: '#b3261e', marginBottom: 10 }}>{error}</Text>}
      <Text style={{ fontWeight: '700', marginBottom: 8 }}>Cerita</Text>
      <TextInput value={body} onChangeText={setBody} placeholder="Ceritakan harimu..." multiline textAlignVertical="top" style={{ minHeight: 160, backgroundColor: 'white', borderRadius: 12, padding: 14, fontSize: 16, lineHeight: 23, marginBottom: 20 }} />
      <Text style={{ fontWeight: '700', marginBottom: 10 }}>Suasana hati</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>{moods.map((option) => (
        <Pressable key={option} accessibilityRole="button" accessibilityState={{ selected: mood === option }} onPress={() => setMood(option)} style={{ borderRadius: 20, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: mood === option ? '#6750a4' : 'white' }}>
          <Text style={{ color: mood === option ? 'white' : '#484658', fontWeight: '600' }}>{option[0].toUpperCase() + option.slice(1)}</Text>
        </Pressable>
      ))}</View>
      <Pressable disabled={saving} onPress={save} style={{ backgroundColor: saving ? '#9d91bf' : '#6750a4', padding: 16, borderRadius: 14, alignItems: 'center' }}><Text style={{ color: 'white', fontWeight: '700', fontSize: 16 }}>{saving ? 'Menyimpan...' : 'Simpan perubahan'}</Text></Pressable>
    </ScrollView>
  );
}
