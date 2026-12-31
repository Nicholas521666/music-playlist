<script setup>
import { ref, reactive, computed } from 'vue'
import { useSongsStore } from './stores/songs.js'

const store = useSongsStore()

/* ---------- 搜索 + 收藏筛选 ---------- */
const keyword = ref('')
const onlyFavorite = ref(false)

const filteredSongs = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return store.songs.filter((s) => {
    const matchKeyword =
      !k ||
      s.title.toLowerCase().includes(k) ||
      s.artist.toLowerCase().includes(k) ||
      s.album.toLowerCase().includes(k)
    const matchFavorite = !onlyFavorite.value || s.favorite
    return matchKeyword && matchFavorite
  })
})

/* ---------- 批量选择 ---------- */
const selectedIds = ref([])

const isAllSelected = computed({
  get: () =>
    filteredSongs.value.length > 0 &&
    filteredSongs.value.every((s) => selectedIds.value.includes(s.id)),
  set: (val) => {
    const visibleIds = filteredSongs.value.map((s) => s.id)
    if (val) {
      selectedIds.value = Array.from(new Set([...selectedIds.value, ...visibleIds]))
    } else {
      selectedIds.value = selectedIds.value.filter((id) => !visibleIds.includes(id))
    }
  }
})

function toggleSelect(id) {
  const i = selectedIds.value.indexOf(id)
  if (i > -1) selectedIds.value.splice(i, 1)
  else selectedIds.value.push(id)
}

function batchDelete() {
  const count = selectedIds.value.length
  if (!count) return
  if (confirm(`确定删除选中的 ${count} 首歌吗？删除后无法恢复。`)) {
    store.removeMany(selectedIds.value)
    selectedIds.value = []
  }
}

/* ---------- 添加 / 编辑表单 ---------- */
const showForm = ref(false)
const form = reactive({
  id: null,
  title: '',
  artist: '',
  album: '',
  duration: 180,
  favorite: false,
  rating: 3
})

function openAdd() {
  Object.assign(form, {
    id: null,
    title: '',
    artist: '',
    album: '',
    duration: 180,
    favorite: false,
    rating: 3
  })
  showForm.value = true
}

function openEdit(song) {
  Object.assign(form, { ...song })
  showForm.value = true
}

function saveForm() {
  if (!form.title.trim() || !form.artist.trim()) {
    alert('歌名和歌手不能为空')
    return
  }
  const data = {
    title: form.title.trim(),
    artist: form.artist.trim(),
    album: form.album.trim() || '未知专辑',
    duration: Math.max(0, Number(form.duration) || 0),
    favorite: Boolean(form.favorite),
    rating: Number(form.rating)
  }
  if (form.id) {
    store.updateSong(form.id, data)
  } else {
    store.addSong(data)
  }
  showForm.value = false
}

/* ---------- 单个删除 / 收藏 / 评分 ---------- */
function deleteOne(song) {
  if (confirm(`确定删除《${song.title}》吗？`)) {
    store.removeSong(song.id)
    selectedIds.value = selectedIds.value.filter((id) => id !== song.id)
  }
}

function setRating(song, n) {
  store.updateSong(song.id, { rating: n })
}

function resetAll() {
  if (confirm('确定恢复为默认歌单吗？当前所有修改将被清空。')) {
    store.resetSongs()
    selectedIds.value = []
  }
}

/* ---------- 时长格式化：秒 -> 分:秒 ---------- */
function fmtDuration(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
</script>

<template>
  <div class="app">
    <!-- 顶部横幅 -->
    <header class="hero">
      <div class="hero-text">
        <h1>🎵 我的音乐歌单</h1>
        <p>记录每一首喜欢的歌 · Pinia 状态管理 · 本地缓存持久化</p>
      </div>
      <div class="stats">
        <div class="stat">
          <span class="num">{{ store.total }}</span>
          <span class="label">歌曲总数</span>
        </div>
        <div class="stat">
          <span class="num pink">{{ store.favoriteCount }}</span>
          <span class="label">已收藏</span>
        </div>
        <div class="stat">
          <span class="num">{{ filteredSongs.length }}</span>
          <span class="label">当前筛选</span>
        </div>
      </div>
    </header>

    <!-- 工具栏 -->
    <section class="toolbar">
      <input v-model="keyword" class="search" placeholder="🔍 搜索歌名 / 歌手 / 专辑" />
      <button
        class="btn chip"
        :class="{ active: onlyFavorite }"
        @click="onlyFavorite = !onlyFavorite"
      >
        ♥ 只看收藏
      </button>
      <label class="check-all">
        <input type="checkbox" v-model="isAllSelected" /> 全选（已选 {{ selectedIds.length }}）
      </label>
      <button class="btn danger" :disabled="!selectedIds.length" @click="batchDelete">
        🗑 批量删除
      </button>
      <button class="btn primary" @click="openAdd">＋ 添加歌曲</button>
    </section>

    <!-- 空状态 -->
    <p v-if="!filteredSongs.length" class="empty">没有找到符合条件的歌曲</p>

    <!-- 歌曲卡片 -->
    <section class="grid">
      <article
        v-for="song in filteredSongs"
        :key="song.id"
        class="card"
        :class="{ selected: selectedIds.includes(song.id), faved: song.favorite }"
      >
        <div class="card-head">
          <input
            type="checkbox"
            :checked="selectedIds.includes(song.id)"
            @change="toggleSelect(song.id)"
          />
          <span class="duration">{{ fmtDuration(song.duration) }}</span>
        </div>

        <div class="cover">🎧</div>

        <h3 class="title" :title="song.title">{{ song.title }}</h3>
        <p class="meta">{{ song.artist }} · {{ song.album }}</p>

        <div class="stars" :title="`评分 ${song.rating} 星`">
          <span
            v-for="n in 5"
            :key="n"
            :class="{ on: n <= song.rating }"
            @click="setRating(song, n)"
            >★</span
          >
          <em>{{ song.rating }}.0</em>
        </div>

        <div class="actions">
          <button
            class="icon"
            :class="{ fav: song.favorite }"
            @click="store.toggleFavorite(song.id)"
          >
            {{ song.favorite ? '♥ 已收藏' : '♡ 收藏' }}
          </button>
          <button class="icon" @click="openEdit(song)">编辑</button>
          <button class="icon del" @click="deleteOne(song)">删除</button>
        </div>
      </article>
    </section>

    <footer class="foot">
      <span>数据保存在浏览器本地缓存（localStorage），刷新页面不会丢失</span>
      <button class="link" @click="resetAll">恢复默认歌单</button>
    </footer>

    <!-- 添加/编辑弹窗 -->
    <div v-if="showForm" class="mask" @click.self="showForm = false">
      <form class="dialog" @submit.prevent="saveForm">
        <h2>{{ form.id ? '编辑歌曲' : '添加歌曲' }}</h2>

        <label>
          歌名
          <input v-model="form.title" maxlength="40" placeholder="例如：晴天" />
        </label>
        <label>
          歌手
          <input v-model="form.artist" maxlength="30" placeholder="例如：周杰伦" />
        </label>
        <label>
          专辑
          <input v-model="form.album" maxlength="40" placeholder="例如：叶惠美" />
        </label>
        <label>
          时长（秒）
          <input v-model.number="form.duration" type="number" min="0" max="3600" />
          <small>提示：1 分钟 = 60 秒，例如 4 分 29 秒填 269</small>
        </label>
        <label>
          评分
          <select v-model.number="form.rating">
            <option v-for="n in 5" :key="n" :value="n">{{ '★'.repeat(n) }}（{{ n }} 星）</option>
          </select>
        </label>
        <label class="row">
          <input type="checkbox" v-model="form.favorite" /> 标记为收藏
        </label>

        <div class="dialog-actions">
          <button type="button" class="btn" @click="showForm = false">取消</button>
          <button type="submit" class="btn primary">保存</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.app {
  max-width: 1120px;
  margin: 0 auto;
  padding: 28px 22px 70px;
  font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
}

/* 横幅 */
.hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  padding: 26px 28px;
  border-radius: 22px;
  background: linear-gradient(120deg, rgba(124, 92, 255, 0.28), rgba(255, 92, 138, 0.18)),
    rgba(28, 28, 40, 0.85);
  border: 1px solid rgba(124, 92, 255, 0.35);
  margin-bottom: 22px;
}
.hero h1 {
  font-size: 30px;
  letter-spacing: 1px;
}
.hero p {
  margin-top: 8px;
  color: #b9b4d4;
  font-size: 14px;
}
.stats {
  display: flex;
  gap: 26px;
}
.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.stat .num {
  font-size: 28px;
  font-weight: 700;
  color: #b7a6ff;
}
.stat .num.pink {
  color: #ff6b98;
}
.stat .label {
  margin-top: 4px;
  font-size: 12px;
  color: #a7a3bc;
}

/* 工具栏 */
.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 22px;
}
.search {
  flex: 1;
  min-width: 240px;
  padding: 11px 16px;
  border-radius: 12px;
  border: 1px solid #2f2f45;
  background: #181823;
  color: #eee;
  outline: none;
  font-size: 14px;
  transition: 0.2s;
}
.search:focus {
  border-color: #7c5cff;
  box-shadow: 0 0 0 3px rgba(124, 92, 255, 0.15);
}
.check-all {
  color: #c3c0d8;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.btn {
  padding: 10px 18px;
  border-radius: 12px;
  border: 1px solid #34344e;
  background: #232330;
  color: #eee;
  font-size: 14px;
  transition: 0.2s;
}
.btn:hover:not(:disabled) {
  border-color: #7c5cff;
}
.btn.primary {
  background: linear-gradient(135deg, #7c5cff, #ff5c8a);
  border: none;
  font-weight: 600;
  box-shadow: 0 6px 18px rgba(124, 92, 255, 0.35);
}
.btn.primary:hover {
  filter: brightness(1.08);
}
.btn.danger {
  background: #3a1d26;
  border-color: #7a2b3d;
  color: #ff8aa0;
}
.btn.chip.active {
  background: #40212f;
  border-color: #ff5c8a;
  color: #ff8aa0;
}
.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* 卡片网格 */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 18px;
}
.card {
  position: relative;
  background: #1b1b27;
  border: 1px solid #2b2b3e;
  border-radius: 18px;
  padding: 16px;
  transition: 0.25s;
}
.card:hover {
  transform: translateY(-5px);
  border-color: #7c5cff;
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.45);
}
.card.selected {
  border-color: #ff5c8a;
  box-shadow: 0 0 0 2px rgba(255, 92, 138, 0.25);
}
.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.card-head input {
  width: 16px;
  height: 16px;
  accent-color: #ff5c8a;
}
.duration {
  font-size: 12px;
  color: #a9a7c4;
  background: #26263a;
  padding: 3px 10px;
  border-radius: 999px;
}
.cover {
  height: 96px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  background: linear-gradient(135deg, #2c2350, #3d2140);
  margin-bottom: 14px;
}
.card.faved .cover {
  background: linear-gradient(135deg, #4b2148, #6a2b52);
}
.title {
  font-size: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta {
  margin: 6px 0 10px;
  color: #9fa0bb;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.stars {
  display: flex;
  align-items: center;
  gap: 2px;
}
.stars span {
  font-size: 19px;
  color: #3b3b54;
  cursor: pointer;
  transition: 0.15s;
}
.stars span:hover {
  transform: scale(1.15);
}
.stars span.on {
  color: #ffc53d;
}
.stars em {
  margin-left: 6px;
  font-style: normal;
  font-size: 12px;
  color: #8f8ca8;
}
.actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
.icon {
  flex: 1;
  padding: 8px 0;
  border-radius: 9px;
  border: 1px solid #34344e;
  background: #232330;
  color: #ddd;
  font-size: 13px;
  transition: 0.2s;
}
.icon:hover {
  border-color: #7c5cff;
}
.icon.fav {
  color: #ff6b98;
  border-color: #ff5c8a;
  background: #3a1f2d;
}
.icon.del:hover {
  color: #ff8aa0;
  border-color: #ff5c8a;
}
.empty {
  text-align: center;
  color: #8a88a3;
  padding: 70px 0;
  font-size: 15px;
}
.foot {
  margin-top: 34px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  color: #8a88a3;
  font-size: 13px;
}
.link {
  background: none;
  border: none;
  color: #9d8bff;
  text-decoration: underline;
  font-size: 13px;
}

/* 弹窗 */
.mask {
  position: fixed;
  inset: 0;
  background: rgba(8, 8, 14, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}
.dialog {
  width: 400px;
  max-width: 100%;
  background: #222230;
  border: 1px solid #34344e;
  border-radius: 18px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 13px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
}
.dialog h2 {
  font-size: 20px;
  margin-bottom: 4px;
}
.dialog label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: #c3c0d8;
}
.dialog label.row {
  flex-direction: row;
  align-items: center;
  gap: 8px;
}
.dialog small {
  color: #8a88a3;
  font-size: 12px;
}
.dialog input:not([type='checkbox']),
.dialog select {
  padding: 10px 12px;
  border-radius: 9px;
  border: 1px solid #34344e;
  background: #181823;
  color: #eee;
  outline: none;
  font-size: 14px;
}
.dialog input:focus,
.dialog select:focus {
  border-color: #7c5cff;
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;
}

@media (max-width: 640px) {
  .hero {
    padding: 20px;
  }
  .hero h1 {
    font-size: 24px;
  }
  .stats {
    gap: 18px;
  }
}
</style>
