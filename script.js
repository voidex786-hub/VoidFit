

let fitFile = null, faceFile = null;
let fitBase64 = null, faceBase64 = null;
let selectedContext = 'casual';
let currentMode = 'fit';

// ---- MODE SWITCH ----
function switchMode(mode) {
  currentMode = mode;
  document.getElementById('fit-page').style.display = mode === 'fit' ? 'block' : 'none';
  document.getElementById('face-page').style.display = mode === 'face' ? 'block' : 'none';
  document.getElementById('shop-page').style.display = mode === 'shop' ? 'block' : 'none';
  document.getElementById('nav-fit').classList.toggle('active', mode === 'fit');
  document.getElementById('nav-face').classList.toggle('active', mode === 'face');
  document.getElementById('nav-shop').classList.toggle('active', mode === 'shop');
  if (mode === 'shop') renderProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
// ---- SHOP ----
const WA_NUMBER = '919622980200';

const PRODUCTS = [
  { id: 1, category: 'fashion', emoji: '🧥', name: 'Oversized Cargo Jacket', desc: 'Streetwear staple. Heavyweight cotton, drop shoulder.', price: 2499 },
  { id: 2, category: 'fashion', emoji: '👖', name: 'Baggy Denim Pants', desc: 'Wide-leg fit, stone wash, cold fit approved.', price: 1899 },
  { id: 3, category: 'fashion', emoji: '👟', name: 'Chunky Sole Sneakers', desc: 'Grail-tier kicks that lift any fit instantly.', price: 3499 },
  { id: 4, category: 'fashion', emoji: '🧢', name: 'Distressed Trucker Cap', desc: 'Low-key drip booster. One size fits most.', price: 799 },
  { id: 5, category: 'face', emoji: '🧴', name: 'Glow Serum', desc: 'Vitamin C + niacinamide for camera-ready skin.', price: 899 },
  { id: 6, category: 'face', emoji: '🧼', name: 'Charcoal Face Wash', desc: 'Deep clean, oil control, no dryness.', price: 449 },
  { id: 7, category: 'face', emoji: '🧊', name: 'Ice Roller', desc: 'De-puff and tighten in 60 seconds.', price: 599 },
  { id: 8, category: 'face', emoji: '💊', name: 'Jawline Gum Kit', desc: 'Daily companion for a chiseled look.', price: 349 },
];

let currentShopFilter = 'all';

function renderProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;
  const items = currentShopFilter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === currentShopFilter);

  grid.innerHTML = items.map(p => `
    <div class="product-card ${p.category === 'face' ? 'face-cat' : ''}">
      <div class="product-img" style="background:linear-gradient(160deg,${p.category === 'face' ? '#1a0a2e,#2a1a3e' : '#1a1a1a,#2a2a2a'})">${p.emoji}</div>
      <div class="product-info">
        <div class="product-cat">${p.category === 'face' ? 'Face & Skincare' : 'Fashion'}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-price">₹${p.price}</div>
        <button class="product-buy-btn" onclick="orderProduct(${p.id})">
          <i class="ti ti-brand-whatsapp"></i> Order on WhatsApp
        </button>
      </div>
    </div>
  `).join('');
}

function filterShop(category) {
  currentShopFilter = category;
  document.querySelectorAll('.shop-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === category));
  renderProducts();
}

function orderProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const msg = `Hi VOIDFIT! I want to order:\n\n${p.name} - ₹${p.price}\n\nPlease confirm availability.`;
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
}
// ---- CONTEXT CHIPS ----
document.querySelectorAll('.ctx-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.ctx-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    selectedContext = chip.dataset.ctx;
  });
});

// ---- FILE HANDLING ----
function handleFile(event, type) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxSize = 800;
      let w = img.width, h = img.height;
      if (w > maxSize || h > maxSize) {
        if (w > h) { h = (h / w) * maxSize; w = maxSize; }
        else { w = (w / h) * maxSize; h = maxSize; }
      }
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const compressed = canvas.toDataURL('image/jpeg', 0.7);
      const b64 = compressed.split(',')[1];

      if (type === 'fit') {
        fitBase64 = b64;
        document.getElementById('fit-preview-img').src = e.target.result;
        document.getElementById('fit-upload-idle').style.display = 'none';
        document.getElementById('fit-upload-preview').style.display = 'block';
        document.getElementById('fit-upload-box').classList.add('has-file');
        document.getElementById('fit-judge-btn').disabled = false;
      } else {
        faceBase64 = b64;
        document.getElementById('face-preview-img').src = e.target.result;
        document.getElementById('face-upload-idle').style.display = 'none';
        document.getElementById('face-upload-preview').style.display = 'block';
        document.getElementById('face-upload-box').classList.add('has-file');
        document.getElementById('face-judge-btn').disabled = false;
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// Drag and drop
['fit', 'face'].forEach(type => {
  const box = document.getElementById(`${type}-upload-box`);
  box.addEventListener('dragover', e => { e.preventDefault(); box.style.borderColor = type === 'fit' ? 'var(--accent)' : 'var(--face)'; });
  box.addEventListener('dragleave', () => { box.style.borderColor = ''; });
  box.addEventListener('drop', e => {
    e.preventDefault();
    box.style.borderColor = '';
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile({ target: { files: [file] } }, type);
  });
});

function scrollToUpload(id) {
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// ---- JUDGE FIT ----
async function judgeOutfit() {
  if (!fitBase64) return;
  setLoading('fit', true);
  try {
    const prompt = `You are VOIDFIT — a fashion AI that gives honest, balanced outfit ratings. You roast when needed but also give genuine praise and real advice.
The person's outfit context: "${selectedContext}"
Analyze this outfit photo and respond ONLY with a JSON object (no markdown, no backticks):
{
  "overall": <number 1-10, one decimal>,
  "headline": "<punchy verdict max 8 words ALL CAPS>",
  "breakdown": { "drip": <1-10>, "colorGame": <1-10>, "fit": <1-10>, "cohesion": <1-10> },
  "review": "<2-3 sentences honest roast + compliments, reference specific items>",
  "suggestions": ["<tip 1>", "<tip 2>", "<tip 3>"]
}`;

    const data = await callGemini(fitBase64, prompt);
    showResults(data, 'fit');
  } catch(err) {
    console.error(err);
    alert('Something went wrong. Check your API key or try again.');
  } finally {
    setLoading('fit', false);
  }
}

// ---- JUDGE FACE ----
async function judgeFace() {
  if (!faceBase64) return;
  setLoading('face', true);
  try {
    const prompt = `You are VOIDFIT PSL — an AI that rates facial attractiveness scientifically and humorously. Be honest but not mean.
Analyze this face photo and respond ONLY with a JSON object (no markdown, no backticks):
{
  "overall": <PSL score 1-10, one decimal>,
  "headline": "<punchy verdict max 8 words ALL CAPS>",
  "breakdown": { "symmetry": <1-10>, "jawline": <1-10>, "eyes": <1-10>, "skin": <1-10>, "hair": <1-10> },
  "review": "<2-3 sentences mix of scientific analysis and funny roast. Be specific about what you see.>",
  "lookalike": "<name of ONE famous celebrity or public figure they resemble most>",
  "lookalikeEmoji": "<one emoji that fits the lookalike>",
  "suggestions": ["<glow up tip 1>", "<glow up tip 2>", "<glow up tip 3>"]
}
Score guide: 1-3=rough, 4-5=average, 6-7=above average, 8-9=very attractive, 10=model tier.`;

    const data = await callGemini(faceBase64, prompt);
    showFaceResults(data);
  } catch(err) {
    console.error(err);
    alert('Something went wrong. Try again.');
  } finally {
    setLoading('face', false);
  }
}

// ---- GEMINI CALL ----
async function callGemini(base64, prompt) {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: 'image/jpeg', data: base64 } }
        ]
      }],
      generationConfig: { temperature: 0.8, maxOutputTokens: 2000 }
    })
  });
  const data = await response.json();
  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ---- LOADING ----
function setLoading(type, on) {
  const btn = document.getElementById(`${type}-judge-btn`);
  const text = document.getElementById(`${type}-judge-btn-text`);
  const loader = document.getElementById(`${type}-btn-loader`);
  btn.disabled = on;
  text.style.display = on ? 'none' : 'flex';
  loader.style.display = on ? 'flex' : 'none';
}

// ---- SHOW FIT RESULTS ----
function showResults(data, type) {
  document.getElementById(`${type}-result-img`).src = document.getElementById(`${type}-preview-img`).src;

  animateScore(`${type}-score-num`, data.overall);

  const badge = document.getElementById(`${type}-score-badge`);
  badge.style.borderColor = data.overall >= 8 ? '#4ade80' : data.overall >= 6 ? 'var(--accent)' : data.overall >= 4 ? '#fb923c' : '#e94560';

  document.getElementById(`${type}-verdict-headline`).textContent = data.headline;

  const fitLabels = { drip: 'Drip', colorGame: 'Color Game', fit: 'Fit & Shape', cohesion: 'Cohesion' };
  document.getElementById(`${type}-breakdown-grid`).innerHTML =
    Object.entries(data.breakdown).map(([k, v]) => breakdownItem(fitLabels[k] || k, v)).join('');

  setTimeout(() => animateBars(`${type}-breakdown-grid`), 100);

  document.getElementById(`${type}-review-box`).textContent = data.review;
  document.getElementById(`${type}-suggestions-box`).innerHTML =
    `<div class="sug-title">// Glow Up Suggestions</div>` +
    data.suggestions.map(s => `<div class="sug-item">${s}</div>`).join('');

  document.getElementById(`${type}-results-section`).style.display = 'block';
  setTimeout(() => document.getElementById(`${type}-results-section`).scrollIntoView({ behavior: 'smooth' }), 100);
}

// ---- SHOW FACE RESULTS ----
function showFaceResults(data) {
  document.getElementById('face-result-img').src = document.getElementById('face-preview-img').src;

  animateScore('face-score-num', data.overall);

  const badge = document.getElementById('face-score-badge');
  badge.style.borderColor = data.overall >= 8 ? '#4ade80' : data.overall >= 6 ? '#a855f7' : data.overall >= 4 ? '#fb923c' : '#e94560';

  document.getElementById('face-verdict-headline').textContent = data.headline;

  // Lookalike
  document.getElementById('lookalike-box').innerHTML = `
    <div class="lk-icon">${data.lookalikeEmoji || '🌟'}</div>
    <div><div class="lk-label">Celeb Lookalike</div><div class="lk-name">${data.lookalike}</div></div>
  `;

  const faceLabels = { symmetry: 'Symmetry', jawline: 'Jawline', eyes: 'Eyes', skin: 'Skin', hair: 'Hair' };
  document.getElementById('face-breakdown-grid').innerHTML =
    Object.entries(data.breakdown).map(([k, v]) => breakdownItem(faceLabels[k] || k, v)).join('');

  setTimeout(() => animateBars('face-breakdown-grid'), 100);

  document.getElementById('face-review-box').textContent = data.review;
  document.getElementById('face-suggestions-box').innerHTML =
    `<div class="sug-title">// Glow Up Tips</div>` +
    data.suggestions.map(s => `<div class="sug-item">${s}</div>`).join('');

  document.getElementById('face-results-section').style.display = 'block';
  setTimeout(() => document.getElementById('face-results-section').scrollIntoView({ behavior: 'smooth' }), 100);
}

// ---- HELPERS ----
function breakdownItem(label, val) {
  return `<div class="breakdown-item">
    <div class="bi-label">${label}</div>
    <div class="bi-score">${val.toFixed(1)}</div>
    <div class="bi-bar"><div class="bi-fill" style="--target:${val * 10}%"></div></div>
  </div>`;
}

function animateScore(id, target) {
  const el = document.getElementById(id);
  let current = 0;
  const interval = setInterval(() => {
    current = Math.min(current + 0.2, target);
    el.textContent = current.toFixed(1);
    if (current >= target) clearInterval(interval);
  }, 30);
}

function animateBars(gridId) {
  document.querySelectorAll(`#${gridId} .bi-fill`).forEach(el => {
    el.style.width = el.style.getPropertyValue('--target') || '0%';
  });
}

function resetApp(type) {
  if (type === 'fit') {
    fitBase64 = null;
    document.getElementById('fit-preview-img').src = '';
    document.getElementById('fit-upload-idle').style.display = 'block';
    document.getElementById('fit-upload-preview').style.display = 'none';
    document.getElementById('fit-upload-box').classList.remove('has-file');
    document.getElementById('fit-judge-btn').disabled = true;
    document.getElementById('fit-file-input').value = '';
    document.getElementById('fit-results-section').style.display = 'none';
  } else {
    faceBase64 = null;
    document.getElementById('face-preview-img').src = '';
    document.getElementById('face-upload-idle').style.display = 'block';
    document.getElementById('face-upload-preview').style.display = 'none';
    document.getElementById('face-upload-box').classList.remove('has-file');
    document.getElementById('face-judge-btn').disabled = true;
    document.getElementById('face-file-input').value = '';
    document.getElementById('face-results-section').style.display = 'none';
  }
  scrollToUpload(`${type}-upload`);
}