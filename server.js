require('dotenv').config();

const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROYALE_API_KEY = process.env.ROYALE_API_KEY;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

function normalizeTag(tag) {
  if (!tag) return '';
  return tag.trim().replace(/^#/, '');
}

async function fetchFromRoyaleApi(endpoint, tag) {
  if (!ROYALE_API_KEY) {
    throw new Error('ROYALE_API_KEY bulunamadı. .env dosyanı kontrol et.');
  }

  const normalizedTag = normalizeTag(tag);
  const url = `https://api.clashroyale.com/v1/${endpoint}/${encodeURIComponent(normalizedTag)}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${ROYALE_API_KEY}`,
      Accept: 'application/json',
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.message || 'Royal API hatası';
    throw new Error(message);
  }

  return payload;
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Sunucu çalışıyor',
    apiConfigured: Boolean(ROYALE_API_KEY),
  });
});

app.get('/api/player/:tag', async (req, res) => {
  try {
    const tag = req.params.tag;
    const data = await fetchFromRoyaleApi('players', tag);
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: error.message || 'Oyuncu bilgisi alınamadı',
    });
  }
});

app.get('/api/clan/:tag', async (req, res) => {
  try {
    const tag = req.params.tag;
    const data = await fetchFromRoyaleApi('clans', tag);
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: error.message || 'Klan bilgisi alınamadı',
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});
