(() => {
  'use strict';
  const URL_ = 'https://yjgejachdcfoperrxvhp.supabase.co', KEY = 'sb_publishable_RkJdx0ERpYDTMLacrmWXrw_Jz4Lpm5c';
  const $ = id => document.getElementById(id);
  const sb = window.supabase.createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true } });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
  let editingId = null, slugTouched = false;
  const form = $('adForm');

  const show = async () => {
    const { data } = await sb.auth.getSession(); const s = data.session;
    $('adLogin').hidden = !!s; $('adApp').hidden = !s;
    if (s) { $('adWho').textContent = 'Signed in as ' + s.user.email; load(); }
  };
  $('adLoginForm').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target, m = $('adLoginMsg'); m.textContent = 'Signing in...'; m.className = 'wf__msg';
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    if (error) { m.textContent = 'Wrong email or password.'; m.className = 'wf__msg wf__msg--err'; return; }
    f.password.value = ''; m.textContent = ''; show();
  });
  $('adOut').addEventListener('click', async () => { await sb.auth.signOut(); form.hidden = true; show(); });

  const openForm = p => {
    editingId = p ? p.id : null; slugTouched = !!p; form.reset(); $('adMsg').textContent = '';
    $('adFormTitle').textContent = p ? 'Edit post' : 'New post';
    if (p) for (const k of ['title', 'slug', 'description', 'tags', 'author', 'image', 'body']) form[k].value = p[k] || '';
    form.published.checked = p ? p.published : true; if (!p) form.author.value = 'The Autofy team';
    form.hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('adNew').addEventListener('click', () => openForm(null));
  $('adCancel').addEventListener('click', () => { form.hidden = true; });
  form.title.addEventListener('input', () => { if (!slugTouched) form.slug.value = slugify(form.title.value); });
  form.slug.addEventListener('input', () => { slugTouched = true; });

  form.addEventListener('submit', async e => {
    e.preventDefault(); const m = $('adMsg'), b = $('adSave');
    form.slug.value = slugify(form.slug.value);
    if (!form.reportValidity()) return;
    b.disabled = true; m.textContent = 'Saving...'; m.className = 'wf__msg';
    const row = { slug: form.slug.value, title: form.title.value.trim(), description: form.description.value.trim(), tags: form.tags.value.trim(),
      author: form.author.value.trim() || 'The Autofy team', image: form.image.value.trim() || null, body: form.body.value, published: form.published.checked };
    const q = editingId ? sb.from('blog_posts').update(row).eq('id', editingId) : sb.from('blog_posts').insert(row);
    const { error } = await q; b.disabled = false;
    if (error) { m.textContent = error.code === '23505' ? 'That web address is already used. Change it.' : 'Could not save: ' + error.message; m.className = 'wf__msg wf__msg--err'; return; }
    m.textContent = 'Saved.'; m.className = 'wf__msg wf__msg--ok'; form.hidden = true; load();
  });

  async function load() {
    const { data, error } = await sb.from('blog_posts').select('*').order('created_at', { ascending: false });
    const box = $('adList');
    if (error) { box.innerHTML = '<p class="wf__msg wf__msg--err">Could not load posts.</p>'; return; }
    if (!data.length) { box.innerHTML = '<p class="ad__sub">No posts yet. Press "New post".</p>'; return; }
    box.innerHTML = data.map(p => `<div class="ad__row" data-id="${p.id}"><div><b>${esc(p.title)}</b><span class="ad__tag ${p.published ? 'ad__tag--on' : ''}">${p.published ? 'Published' : 'Draft'}</span><small>/blog/p/${esc(p.slug)}</small></div><div class="ad__acts">${p.published ? `<a class="ad__btn ad__btn--ghost" href="/blog/p/${esc(p.slug)}" target="_blank" rel="noopener">View</a>` : ''}<button class="ad__btn ad__btn--ghost" data-a="edit" type="button">Edit</button><button class="ad__btn ad__btn--ghost" data-a="toggle" type="button">${p.published ? 'Unpublish' : 'Publish'}</button><button class="ad__btn ad__btn--del" data-a="del" type="button">Delete</button></div></div>`).join('');
    box.onclick = async e => {
      const t = e.target.closest('button[data-a]'); if (!t) return;
      const id = t.closest('.ad__row').dataset.id, p = data.find(x => x.id === id);
      if (t.dataset.a === 'edit') openForm(p);
      if (t.dataset.a === 'toggle') { await sb.from('blog_posts').update({ published: !p.published }).eq('id', id); load(); }
      if (t.dataset.a === 'del' && confirm('Delete "' + p.title + '" permanently?')) { await sb.from('blog_posts').delete().eq('id', id); load(); }
    };
  }
  sb.auth.onAuthStateChange(() => {});
  show();
})();
