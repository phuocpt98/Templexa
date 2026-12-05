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

for (const genre of genres) {
  const dir = path.join(ROOT, genre);
  const files = fs.readdirSync(dir).filter(f => /\.mp3$/i.test(f)).sort();
  for (const file of files) {
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    tracks.push({
      id: genre + '/' + file,
      name: prettyName(file),
      file: file,
      genre: genre,
      genreLabel: GENRE_LABEL[genre] || genre,
      path: 'products/shared/music/' + genre + '/' + encodeURIComponent(file).replace(/%2F/g, '/'),
      duration: duration(full),
      size: stat.size,
    });
  }
}

const manifest = {
  generatedAt: new Date().toISOString(),
  count: tracks.length,
  genres: genres.filter(g => tracks.some(t => t.genre === g)),
  tracks,
};
fs.writeFileSync(OUT, JSON.stringify(manifest, null, 2) + '\n');
console.log('manifest.json:', tracks.length, 'tracks,', genres.length, 'genres');
