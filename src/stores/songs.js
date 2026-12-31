import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'music-playlist-songs'

const defaultSongs = [
  { id: 1, title: '晴天', artist: '周杰伦', album: '叶惠美', duration: 269, favorite: true, rating: 5 },
  { id: 2, title: '海阔天空', artist: 'Beyond', album: '乐与怒', duration: 326, favorite: false, rating: 4 },
  { id: 3, title: '稻香', artist: '周杰伦', album: '魔杰座', duration: 223, favorite: false, rating: 3 },
  { id: 4, title: '起风了', artist: '买辣椒也用券', album: '起风了', duration: 311, favorite: true, rating: 4 },
  { id: 5, title: '夜曲', artist: '周杰伦', album: '十一月的萧邦', duration: 226, favorite: false, rating: 5 },
  { id: 6, title: '光年之外', artist: '邓紫棋', album: '光年之外', duration: 235, favorite: false, rating: 3 }
]

function loadSongs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch (e) {
    console.warn('读取本地缓存失败，使用默认歌单', e)
  }
  return defaultSongs
}

export const useSongsStore = defineStore('songs', () => {
  const songs = ref(loadSongs())

  watch(
    songs,
    (val) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    },
    { deep: true }
  )

  const total = computed(() => songs.value.length)
  const favoriteCount = computed(() => songs.value.filter((s) => s.favorite).length)
  const favoriteSongs = computed(() => songs.value.filter((s) => s.favorite))

  function addSong(data) {
    songs.value.push({
      id: Date.now(),
      title: data.title,
      artist: data.artist,
      album: data.album || '未知专辑',
      duration: Number(data.duration) || 0,
      favorite: Boolean(data.favorite),
      rating: Number(data.rating) || 3
    })
  }

  function updateSong(id, data) {
    const target = songs.value.find((s) => s.id === id)
    if (target) Object.assign(target, data)
  }

  function removeSong(id) {
    songs.value = songs.value.filter((s) => s.id !== id)
  }

  function removeMany(ids) {
    songs.value = songs.value.filter((s) => !ids.includes(s.id))
  }

  function toggleFavorite(id) {
    const target = songs.value.find((s) => s.id === id)
    if (target) target.favorite = !target.favorite
  }

  function resetSongs() {
    songs.value = JSON.parse(JSON.stringify(defaultSongs))
  }

  return {
    songs,
    total,
    favoriteCount,
    favoriteSongs,
    addSong,
    updateSong,
    removeSong,
    removeMany,
    toggleFavorite,
    resetSongs
  }
})
