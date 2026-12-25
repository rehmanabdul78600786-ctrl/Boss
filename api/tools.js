// One small server for the Tools page. Public services only. Optional keys live in Vercel settings, never in this file.
const UA = { 'user-agent': 'boss-abdul-rehman.vercel.app tools' };
const enc = encodeURIComponent;
const hits = new Map();
const limited = ip => { const n = Date.now(), a = (hits.get(ip) || []).filter(t => n - t < 60000); a.push(n); hits.set(ip, a); if (hits.size > 4000) hits.clear(); return a.length > 30; };
const get = async (u, ms = 9000, o = {}) => { const r = await fetch(u, { ...o, headers: { ...UA, ...(o.headers || {}) }, signal: AbortSignal.timeout(ms) }); if (!r.ok) { const e = new Error('upstream ' + r.status); e.up = r.status; throw e; } return r; };
const json = async (...a) => (await get(...a)).json();
const bad = m => { const e = new Error(m); e.user = m; return e; };
const site = q => { let u; try { u = new URL(/^https?:\/\//i.test(q) ? q : 'https://' + q); } catch { throw bad('Type a website address, like example.com.'); } const h = u.hostname; if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(h) || /\.(local|internal|localhost|test)$/i.test(h) || u.username || u.port) throw bad('Type a public website address, like example.com.'); return u.origin + u.pathname; };
const vid = q => (q.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || q.match(/^([\w-]{11})$/) || [])[1];
const FACTS = 'You are the website assistant of Abdul Rehman, a web, WhatsApp bot and SEO developer at Barak Software in Gujrat, Pakistan. Facts: BOSS MD Mini bot $19 (27 plugins, 36 commands); BOSS MD Full $35 (142 plugins, 329 commands); bot setup and API service $29; SEO Outreach Templates Pack $24; Google and WhatsApp setup for local shops Rs 2,999; five short reels Rs 4,999; websites and monthly SEO are quoted per project. Contact: WhatsApp +92 307 6411099, bossmd9b@gmail.com. Reply in at most 55 words, plain text, in the language of the question (English or Roman Urdu). Only talk about these services and closely related questions. Never invent prices, clients, results or deadlines and never promise a Google rank. State only the facts above and add no other claim about fees, terms or quality. If unsure, say to message Abdul on WhatsApp.';
const T = {
  async yt(q) {
    let id = vid(q), more = [];
    if (!id) {
      const key = process.env.YOUTUBE_API_KEY; if (!key) throw bad('Paste a YouTube link. Search by words is not switched on yet.');
      const r = await json(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&safeSearch=strict&videoEmbeddable=true&maxResults=6&q=${enc(q)}&key=${key}`);
      more = (r.items || []).map(i => ({ id: i.id.videoId, title: i.snippet.title, by: i.snippet.channelTitle })); if (!more.length) throw bad('No video found for that.'); id = more[0].id;
    }
    const d = await json(`https://www.youtube.com/oembed?format=json&url=${enc('https://www.youtube.com/watch?v=' + id)}`);
    return { id, title: d.title, by: d.author_name, link: d.author_url, img: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, more };
  },
  async video(q) {
    if (/tiktok\.com/i.test(q)) {
      const u = (q.match(/https?:\/\/[^\s]*tiktok\.com\/[^\s]+/i) || ['https://' + q.replace(/^https?:\/\//, '')])[0];
      let d; try { d = await json(`https://www.tiktok.com/oembed?url=${enc(u)}`); } catch { throw bad('TikTok did not open that link. Use the full video link, with /video/ in it.'); }
      const id = d.embed_product_id || (String(d.html).match(/data-video-id="(\d+)"/) || [])[1]; if (!/^\d{8,24}$/.test(id || '')) throw bad('That TikTok link is not a video.');
      return { site: 'TikTok', id, title: d.title || 'TikTok video', by: d.author_name || '', img: d.thumbnail_url || '', src: `https://www.tiktok.com/player/v1/${id}?autoplay=1`, link: `https://www.tiktok.com/@${d.author_unique_id || 'user'}/video/${id}`, tall: true };
    }
    const g = q.match(/instagram\.com\/(?:[\w.]+\/)?(p|reel|reels|tv)\/([\w-]{5,40})/i);
    if (g) return { site: 'Instagram', id: g[2], title: 'Instagram ' + (g[1][0] === 'r' ? 'reel' : 'post'), by: '', img: '', src: `https://www.instagram.com/${g[1] === 'reels' ? 'reel' : g[1]}/${g[2]}/embed/`, link: `https://www.instagram.com/${g[1] === 'reels' ? 'reel' : g[1]}/${g[2]}/`, tall: true };
    const id = vid(q); if (!id) throw bad('Paste a YouTube, TikTok or Instagram video link.');
    let d; try { d = await json(`https://www.youtube.com/oembed?format=json&url=${enc('https://www.youtube.com/watch?v=' + id)}`); } catch { throw bad('YouTube did not open that link. The video may be private or removed.'); }
    return { site: 'YouTube', id, title: d.title, by: d.author_name, img: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, link: 'https://www.youtube.com/watch?v=' + id, tall: /shorts\//.test(q) };
  },
  async free(q, b) {
    const txt = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (b === 'photo' || b === 'music') {
      const d = await json(`https://api.openverse.org/v1/${b === 'photo' ? 'images' : 'audio'}/?q=${enc(q)}&license_type=commercial,modification&page_size=9`, 14000);
      const items = d.results.filter(x => x.url).map(x => ({ title: txt(x.title) || 'Untitled', by: txt(x.creator) || 'Unknown', lic: (x.license === 'cc0' || x.license === 'pdm' ? x.license : 'cc ' + x.license).toUpperCase() + (x.license_version && x.license !== 'pdm' ? ' ' + x.license_version : ''), licUrl: x.license_url, page: x.foreign_landing_url, file: x.url, img: x.thumbnail || '', type: (x.filetype || '').toUpperCase(), sec: x.duration ? Math.round(x.duration / 1000) : 0 }));
      if (!items.length) throw bad('Nothing free was found for that. Try a simpler English word.'); return { kind: b, q, items };
    }
    const d = await json(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=14&gsrsearch=${enc(q + ' filetype:video')}&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=640`, 14000);
    const items = Object.values(d.query?.pages || {}).sort((a, c) => a.index - c.index).map(x => { const i = x.imageinfo?.[0], m = i?.extmetadata || {}; return i && { title: x.title.replace(/^File:/, '').replace(/\.\w+$/, '').replace(/_/g, ' ').slice(0, 90), by: txt(m.Artist?.value) || 'Unknown', lic: txt(m.LicenseShortName?.value), licUrl: m.LicenseUrl?.value || '', page: i.descriptionurl, file: i.url, img: i.thumburl || '', type: (i.mime || '').split('/').pop().toUpperCase(), sec: Math.round(i.duration || 0), mb: +(i.size / 1048576).toFixed(1) }; }).filter(x => x && x.lic && x.file).slice(0, 9);
    if (!items.length) throw bad('No free video was found for that. Try a simpler English word.'); return { kind: 'video', q, items };
  },
  async speed(q) {
    const u = site(q), key = process.env.PAGESPEED_API_KEY;
    const d = await json(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${enc(u)}&strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices${key ? '&key=' + key : ''}`, 55000);
    const L = d.lighthouseResult, c = L.categories, a = L.audits, s = k => Math.round((c[k]?.score || 0) * 100);
    return { url: u, scores: [['Speed', s('performance')], ['SEO', s('seo')], ['Access', s('accessibility')], ['Practice', s('best-practices')]], facts: [['Main content shown', a['largest-contentful-paint']?.displayValue], ['Page weight', a['total-byte-weight']?.displayValue], ['Layout shift', a['cumulative-layout-shift']?.displayValue]].filter(x => x[1]) };
  },
  async check(q) {
    let u = site(q), r; const t0 = Date.now();
    for (let i = 0; ; i++) { if (i > 4) throw bad('That address redirects too many times.'); try { r = await fetch(u, { redirect: 'manual', headers: UA, signal: AbortSignal.timeout(9000) }); } catch { throw bad('That website did not open. Check the address.'); } const l = r.headers.get('location'); if (r.status >= 300 && r.status < 400 && l) { u = site(new URL(l, u).href); continue; } if (!r.ok) throw bad('That website answered with an error (' + r.status + ').'); break; }
    const ms = Date.now() - t0;
    if (!/html/i.test(r.headers.get('content-type') || '')) throw bad('That address is not a web page.');
    const h = (await r.text()).slice(0, 900000), m = x => (h.match(x) || [])[1]?.replace(/\s+/g, ' ').trim() || '';
    const title = m(/<title[^>]*>([\s\S]*?)<\/title>/i), tag = h.match(/<meta[^>]+name=["']description["'][^>]*>/i)?.[0] || '', desc = (tag.match(/content=("([^"]*)"|'([^']*)')/i) || []).slice(2).find(Boolean) || '';
    const h1 = (h.match(/<h1[\s>]/gi) || []).length, im = h.match(/<img\b[^>]*>/gi) || [], na = im.filter(i => !/\balt=/i.test(i)).length;
    return { url: u, ms, title, desc, checks: [['Secure address (https)', u.startsWith('https')], ['Title is 25 to 60 characters', title.length >= 25 && title.length <= 60, title.length + ' now'], ['Description is 70 to 155 characters', desc.length >= 70 && desc.length <= 155, desc.length + ' now'], ['One main heading', h1 === 1, h1 + ' found'], ['Set up for phones', /name=["']viewport/i.test(h)], ['Every image has a description', na === 0, na ? na + ' without' : im.length + ' images'], ['Share picture for WhatsApp', /property=["']og:image/i.test(h)], ['Business details for Google', /application\/ld\+json/i.test(h)]] };
  },
  async shot(q) { return { url: site(q), img: `https://image.thum.io/get/width/1200/crop/800/noanimate/${site(q)}` }; },
  async qr(q) { const n = q.replace(/\D/g, ''); if (n.length < 9 || n.length > 15) throw bad('Type a WhatsApp number with country code, like 923001234567.'); const l = 'https://wa.me/' + n.replace(/^0(3\d{9})$/, '92$1'); return { link: l, img: `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=16&data=${enc(l)}` }; },
  async trt(q, b) { const to = /^(ur|ar|hi|pa|es|fr|de|tr|zh|en)$/.test(b) ? b : 'ur', from = /[\u0600-\u06ff]/.test(q) ? 'ur' : /[\u0900-\u097f]/.test(q) ? 'hi' : 'en'; if (from === to) throw bad('That is already in this language. Pick another one.'); const d = await json(`https://api.mymemory.translated.net/get?q=${enc(q.slice(0, 450))}&langpair=${from}|${to}`); return { text: d.responseData.translatedText, to, from }; },
  async weather(q) {
    const g = (await json(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${enc(q)}`)).results?.[0]; if (!g) throw bad('City not found. Check the spelling.');
    const d = await json(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=4`), c = d.current;
    return { city: g.name, country: g.country, temp: Math.round(c.temperature_2m), feels: Math.round(c.apparent_temperature), hum: c.relative_humidity_2m, wind: Math.round(c.wind_speed_10m), code: c.weather_code, day: c.is_day, days: d.daily.time.map((t, i) => [t, Math.round(d.daily.temperature_2m_max[i]), Math.round(d.daily.temperature_2m_min[i]), d.daily.weather_code[i]]) };
  },
  async praytime(q) { const d = (await json(`https://api.aladhan.com/v1/timingsByAddress?address=${enc(q)}&method=1&school=1`)).data; return { city: q, date: d.date.readable, hijri: `${d.date.hijri.day} ${d.date.hijri.month.en} ${d.date.hijri.year}`, zone: d.meta.timezone, times: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map(k => [k, d.timings[k].slice(0, 5)]) }; },
  async wikipedia(q) { const s = (await json(`https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&srsearch=${enc(q)}`)).query.search[0]; if (!s) throw bad('No article found for that.'); const d = await json(`https://en.wikipedia.org/api/rest_v1/page/summary/${enc(s.title)}`); return { title: d.title, text: d.extract, img: d.thumbnail?.source || '', link: d.content_urls?.desktop?.page }; },
  async define(q) { const w = q.trim().split(/\s+/)[0]; let d; try { d = await json(`https://api.dictionaryapi.dev/api/v2/entries/en/${enc(w)}`); } catch (e) { if (e.up === 404) throw bad('That word is not in the dictionary.'); throw e; } return { word: d[0].word, say: d[0].phonetic || '', means: d[0].meanings.slice(0, 3).map(m => [m.partOfSpeech, m.definitions[0].definition]) }; },
  async github(q) { const u = q.replace(/^.*github\.com\//, '').split('/')[0].trim(); if (!/^[\w-]{1,39}$/.test(u)) throw bad('Type a GitHub username.'); let d; try { d = await json(`https://api.github.com/users/${u}`); } catch (e) { if (e.up === 404) throw bad('No GitHub user with that name.'); throw e; } const r = await json(`https://api.github.com/users/${u}/repos?sort=pushed&per_page=20`); return { user: d.login, name: d.name || d.login, img: d.avatar_url, repos: d.public_repos, since: d.created_at.slice(0, 4), link: d.html_url, list: r.filter(x => !x.fork).slice(0, 5).map(x => [x.name, x.language || '', x.pushed_at.slice(0, 10), x.html_url]) }; },
  async convert(q, b) { const n = parseFloat(q.replace(/,/g, '')) || 1, to = /^[A-Z]{3}$/.test(b) ? b : 'PKR', d = await json('https://open.er-api.com/v6/latest/USD'); if (!d.rates[to]) throw bad('That currency is not listed.'); return { from: n, to, value: +(n * d.rates[to]).toFixed(2), rate: d.rates[to], date: d.time_last_update_utc?.slice(5, 16) }; },
  async quote() { const d = await json('https://zenquotes.io/api/random'); return { text: d[0].q, by: d[0].a }; },
  async ai(q) {
    const g = process.env.GROQ_API_KEY, m = process.env.GEMINI_API_KEY;
    if (g) { const d = await json('https://api.groq.com/openai/v1/chat/completions', 15000, { method: 'POST', headers: { authorization: 'Bearer ' + g, 'content-type': 'application/json' }, body: JSON.stringify({ model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', max_tokens: 180, temperature: .3, messages: [{ role: 'system', content: FACTS }, { role: 'user', content: q }] }) }); return { text: d.choices[0].message.content.trim() }; }
    if (m) { const d = await json(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-flash-latest'}:generateContent`, 15000, { method: 'POST', headers: { 'x-goog-api-key': m, 'content-type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: FACTS }] }, contents: [{ role: 'user', parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 400, temperature: .3 } }) }); return { text: d.candidates[0].content.parts.map(p => p.text || '').join('').trim() }; }
    return { text: await (await get(`https://text.pollinations.ai/${enc(q)}?system=${enc(FACTS)}`, 25000)).text() };
  }
};
const CACHE = { quote: 60, weather: 900, praytime: 3600, convert: 3600, github: 900, speed: 3600, check: 120, ai: 0 };
module.exports = async (req, res) => {
  const p = new URL(req.url, 'http://x').searchParams, t = p.get('t') || '', q = (p.get('q') || '').trim().slice(0, 600), b = (p.get('b') || '').slice(0, 8);
  res.setHeader('x-content-type-options', 'nosniff');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  if (!Object.hasOwn(T, t)) return res.status(404).json({ error: 'No such tool.' });
  if (!q && t !== 'quote') return res.status(400).json({ error: 'Type something first.' });
  if (limited(String(req.headers['x-forwarded-for'] || '').split(',')[0])) return res.status(429).json({ error: 'That was a lot of requests. Wait a minute and try again.' });
  try { const d = await T[t](q, b), c = CACHE[t] ?? 86400; res.setHeader('cache-control', c ? `public, s-maxage=${c}, stale-while-revalidate=600` : 'no-store'); res.status(200).json(d); }
  catch (e) { res.setHeader('cache-control', 'no-store'); if (e.user) return res.status(422).json({ error: e.user }); console.error(t, e.message); res.status(502).json({ error: 'This service did not answer. Please try again in a moment.', ...(process.env.VERCEL_ENV === 'preview' ? { why: e.message } : {}) }); }
};
