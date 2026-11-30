import { createSlice } from '@reduxjs/toolkit';
import { diaryEntries } from '../../assets/src/data/diaryEntries';

const initialState = {
  entries: diaryEntries.map((entry) => ({ ...entry, body: entry.preview, favorite: false, createdAt: new Date().toISOString() })),
};

const diarySlice = createSlice({
  name: 'diary',
  initialState,
  reducers: {
    editDiary(state, action) {
      const { id, title, body, mood } = action.payload;
      const entry = state.entries.find((item) => String(item.id) === String(id));
      if (entry) {
        entry.title = title.trim();
        entry.body = body;
        entry.preview = body;
        entry.mood = mood;
        entry.updatedAt = new Date().toISOString();
      }
    },
    setDiaryFavorite(state, action) {
      const entry = state.entries.find((item) => String(item.id) === String(action.payload.id));
      if (entry) entry.favorite = action.payload.favorite;
    },
    removeDiary(state, action) {
      state.entries = state.entries.filter((item) => String(item.id) !== String(action.payload));
    },
    replaceDiaries(state, action) {
      state.entries = action.payload.map((item) => {
        const local = state.entries.find((entry) => String(entry.id) === String(item.id));
        return { ...local, ...item, favorite: Boolean(item.liked ?? item.favorite), date: item.created_at ? String(item.created_at).slice(0, 10) : item.date, createdAt: item.created_at ?? item.createdAt, preview: item.body };
      });
    },
    toggleFavorite(state, action) {
      const entry = state.entries.find((item) => String(item.id) === String(action.payload));
      if (entry) entry.favorite = !entry.favorite;
    },
    clearAllFavorites(state) {
      state.entries.forEach((entry) => { entry.favorite = false; });
    },
  },
});

export const { editDiary, toggleFavorite, clearAllFavorites, setDiaryFavorite, replaceDiaries, removeDiary } = diarySlice.actions;
export default diarySlice.reducer;
