// Quét products/shared/music -> manifest.json (chạy 1 lần khi thêm/xóa nhạc).
// Dùng: node scripts/gen-music-manifest.js  (chạy từ gốc repo)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..', 'products', 'shared', 'music');
const OUT = path.join(ROOT, 'manifest.json');

// Tên hiển thị theo thư mục
const GENRE_LABEL = {
  'wedding': 'Nhạc cưới',
  'romantic': 'Lãng mạn',
  'festive-holiday': 'Lễ hội / Sinh nhật',
  'sad-ballad': 'Ballad buồn',
  'traditional-vietnamese': 'Dân ca Việt',
  'upbeat-energy': 'Sôi động',
  'corporate-professional': 'Doanh nghiệp',
  'lofi-chill': 'Lo-fi / Chill',
  'jazz-cafe': 'Jazz / Cafe',
  'ambient-relax': 'Ambient / Thư giãn',
  'classical-elegant': 'Cổ điển',
};

function prettyName(file) {
  return file.replace(/\.mp3$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function duration(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1', file], { encoding: 'utf8' });
    return Math.round(parseFloat(out.trim()) * 10) / 10;
  } catch (e) { return null; }
}

const tracks = [];
const genres = fs.readdirSync(ROOT, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name).sort();

// --- Lớp playlist (Phương án A, 09/12/2026) ---
// products/shared/music/playlists.json: 8 playlist P1–P8 theo khoảnh khắc
// trong tiệc cưới. Gộp metadata (nghệ sĩ, playlist, link YouTube) vào track
// MP3 khi KHỚP ĐÚNG BẢN: khớp theo đường dẫn MP3, bỏ qua các bản biến tấu
// có tên trong ngoặc (vd "Perfect (Piano Instrumental)") — bản biến tấu chỉ
// sống trong playlists.json, không enrich nhầm sang file vocal.
let playlistMeta = [];
let playlistSummary = [];
try {
  const plPath = path.join(ROOT, 'playlists.json');
  if (fs.existsSync(plPath)) {
    const pl = JSON.parse(fs.readFileSync(plPath, 'utf8'));
    playlistMeta = pl.playlists || [];
    playlistSummary = playlistMeta.map(p => ({
      id: p.id, name: p.name, moment: p.moment, style: p.style,
      count: p.count, coMp3: p.co_mp3, youtubeOnly: p.youtube_only,
    }));
    // map: đường dẫn MP3 (chưa encode) -> entry đúng bản đầu tiên
    playlistMeta._byMp3 = {};
    for (const p of playlistMeta) {
      for (const e of (p.tracks || [])) {
        if (!e.mp3 || /\(/.test(e.title)) continue; // bỏ qua bản biến tấu
        const m = playlistMeta._byMp3[e.mp3] || (playlistMeta._byMp3[e.mp3] = {
          artist: e.artist, youtube: e.youtube, moment: e.moment, playlists: [],
        });
        if (!m.playlists.includes(p.id)) m.playlists.push(p.id);
      }
    }
  }
} catch (e) { console.warn('playlists.json: bỏ qua metadata playlist:', e.message); }

for (const genre of genres) {
  const dir = path.join(ROOT, genre);
  const files = fs.readdirSync(dir).filter(f => /\.mp3$/i.test(f)).sort();
  for (const file of files) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    const track = {
      id: genre + '/' + file,
      name: prettyName(file),
      file: file,
      genre: genre,
      genreLabel: GENRE_LABEL[genre] || genre,
      path: 'products/shared/music/' + genre + '/' + encodeURIComponent(file).replace(/%2F/g, '/'),
      duration: duration(full),
      size: stat.size,
    };
    const meta = playlistMeta._byMp3 && playlistMeta._byMp3['products/shared/music/' + genre + '/' + file];
    if (meta) {
      track.artist = meta.artist;
      track.playlists = meta.playlists;
      track.youtube = meta.youtube;
      track.moment = meta.moment;
    }
    tracks.push(track);
  }
}

const manifest = {
  generatedAt: new Date().toISOString(),
  count: tracks.length,
  genres: genres.filter(g => tracks.some(t => t.genre === g)),
  playlists: playlistSummary,
  tracks,
};
fs.writeFileSync(OUT, JSON.stringify(manifest, null, 2) + '\n');
console.log('manifest.json:', tracks.length, 'tracks,', genres.length, 'genres,',
  playlistSummary.length, 'playlists,', tracks.filter(t => t.playlists).length, 'tracks có playlist');
