const API = 'https://ckwxhvqoqrvmnrmlttkr.supabase.co', KEY = 'sb_publishable_JREeUurRioh4CvUyERSX7w_9LPZznq5';
const $ = id => document.getElementById(id), say = t => { $('msg').textContent = t; };
let email = '';
async function post(path, body, token) {
  const h = { 'Content-Type': 'application/json', apikey: KEY };
  if (token) h.Authorization = 'Bearer ' + token;
  const r = await fetch(API + path, { method: 'POST', headers: h, body: JSON.stringify(body) });
  return { ok: r.ok, code: r.status, j: await r.json().catch(() => null) };
}
async function run(form, work) {
  const b = form.querySelector('button'); b.disabled = true; say('รอสักครู่');
  try { await work(); } catch { say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); } finally { b.disabled = false; }
}
$('f1').addEventListener('submit', e => { e.preventDefault(); run(e.target, async () => {
  email = $('email').value.trim().toLowerCase();
  const r = await post('/auth/v1/otp', { email, create_user: false });
  if (r.code === 429) return say('ขอรหัสถี่เกินไป รอสักครู่แล้วลองใหม่');
  if (r.code >= 500) return say('ระบบส่งอีเมลขัดข้อง ลองใหม่ภายหลัง');
  $('f2').hidden = false; $('code').focus();
  say('ถ้าอีเมลนี้มีบัญชี เราส่งรหัสไปให้แล้ว');   // ไม่บอกว่าอีเมลไหนมีบัญชี
}); });
$('f2').addEventListener('submit', e => { e.preventDefault(); run(e.target, async () => {
  const v = await post('/auth/v1/verify', { type: 'email', email, token: $('code').value.trim() });
  if (!v.ok || !v.j || !v.j.access_token) return say('รหัสไม่ถูกต้องหรือหมดอายุ');
  const d = await post('/rest/v1/rpc/ws_delete_me', {}, v.j.access_token);
  if (!d.ok || !d.j || d.j.ok !== true) return say('ลบไม่สำเร็จ บัญชียังอยู่ ลองใหม่อีกครั้ง');
  $('f1').hidden = $('f2').hidden = true; say('ลบบัญชีและข้อมูลออนไลน์เรียบร้อยแล้ว');
}); });
