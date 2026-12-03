'use strict';
const $ = id => document.getElementById(id);
const fmt = (n, digits = 2) => typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('es-CR', {maximumFractionDigits: digits, minimumFractionDigits: digits}) : '—';
let data, history = [], busy = false;
function node(tag, text, cls) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; }
async function api(path, options) { const response = await fetch(path, options); const body = await response.json(); if (!response.ok) throw new Error(body.error || 'No se pudo completar la consulta.'); return body; }
function draw() {
  const m = data.months[Number($('period').value)];
  const metrics = m?.metrics || {};
  $('mae').textContent = fmt(metrics.mae_minutes);
  $('rows').textContent = fmt(metrics.rows, 0);
  $('coverage').textContent = `Cobertura de etiquetas ${typeof m?.coverage === 'number' ? fmt(m.coverage * 100, 1) + ' %' : '—'}`;
  $('champion').textContent = data.champion.version ? `v${data.champion.version}` : '—';
  const features = Object.entries(m?.drift?.features || {}).sort((a,b) => (b[1].psi ?? -1) - (a[1].psi ?? -1));
  $('alerts').textContent = m ? features.filter(([,v]) => v.status === 'ALERT').length : '—';
  for (const [id, key] of [['rmse','rmse_minutes'], ['medae','medae_minutes'], ['p90','p90_absolute_error_minutes']]) $(id).textContent = `${fmt(metrics[key])} min`;
  $('drift-status').textContent = m?.drift?.status || 'SIN EVIDENCIA';
  $('drift-status').className = 'tag' + (m?.drift?.status === 'ALERT' ? ' alert' : '');
  $('quality').textContent = `Calidad: ${m?.quality_status || 'sin evidencia'} · Desempeño: ${m?.performance_status || 'sin evidencia'}`;
  $('source').textContent = m ? `Fuente: ${m.source} · Modelo del replay: v${m.model.version || '?'}` : 'No hay publicaciones completas de monitoreo.';
  $('drift-rows').replaceChildren();
  for (const [name, value] of features) {
    const row = node('tr');
    row.append(node('td', name), node('td', fmt(value.psi, 4)), node('td', fmt(value.threshold, 2)));
    const status = node('td'); status.append(node('span', value.status, `tag ${value.status === 'ALERT' ? 'alert' : 'ok'}`)); row.append(status); $('drift-rows').append(row);
  }
  $('chart').replaceChildren();
  const maximum = Math.max(1, ...data.months.map(x => x.metrics.mae_minutes || 0));
  data.months.forEach((item, index) => {
    const col = node('div', undefined, 'bar-col' + (item === m ? ' selected' : ''));
    const bar = node('div', undefined, 'bar');
    bar.style.height = `${Math.max(2, (item.metrics.mae_minutes || 0) / maximum * 130)}px`;
    col.title = `${item.period} · ${item.run} · MAE ${fmt(item.metrics.mae_minutes)}`;
    col.append(node('strong', fmt(item.metrics.mae_minutes)), bar, node('span', item.period));
    col.tabIndex = 0; col.setAttribute('role','button'); col.setAttribute('aria-label',col.title);
    const choose = () => { $('period').value = index; draw(); };
    col.addEventListener('click', choose); col.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); choose();} });
    $('chart').append(col);
  });
  const gate = data.gate; $('gate').replaceChildren();
  if (!gate) { $('gate').append(node('p','Sin comparación publicada.','muted')); return; }
  $('gate').append(node('p',gate.decision,'gate-result'));
  const reason = gate.reasons?.find(r => r.metric === 'mae_minutes' && r.segment === 'all');
  if (reason && reason.champion > 0) {
    const stats = node('div', undefined, 'gate-stats');
    for (const [label, value] of [['Mejora de MAE', (1 - reason.challenger/reason.champion)*100], ['Mínimo requerido', gate.policy.minimum_mae_improvement*100]]) {
      const cell = node('div', label); cell.append(node('strong', `${fmt(value)} %`)); stats.append(cell);
    }
    $('gate').append(stats, node('p', `MAE champion: ${fmt(reason.champion,4)} min · challenger: ${fmt(reason.challenger,4)} min.`, 'muted'));
  }
  $('gate').append(node('p',`Alias modificado en esta comparación: ${gate.alias_updated ? 'sí' : 'no'}. La aprobación humana sigue vigente.`, 'muted'), node('p',`Fuente: ${gate.source}`, 'source'));
}
async function live() {
  try { const status = await api('/api/service');
    $('service-badge').textContent = status.health.status === 'AVAILABLE' ? 'API · disponible ahora' : 'API · no disponible';
    $('service-badge').className = 'tag ' + (status.health.status === 'AVAILABLE' ? 'ok' : 'alert');
    $('live-model').textContent = status.model.status === 'AVAILABLE' ? `${status.model.data.name} · v${status.model.data.version}` : 'No se pudo consultar /model-info en 127.0.0.1:8080. Esto no afecta la lectura de reportes.';
    $('live-time').textContent = `Consultado: ${new Date(status.checked_at).toLocaleString('es-CR')}`;
  } catch { $('service-badge').textContent = 'API · sin observación'; $('live-model').textContent = 'No se pudo consultar el estado actual.'; }
}
async function refresh() {
  $('refresh').disabled = true; $('error').hidden = true;
  try {
    const selected = data?.months[Number($('period').value)]?.source;
    data = await api('/api/dashboard'); $('period').replaceChildren();
    data.months.forEach((m,i) => { const option = node('option', `${m.period} · ${m.run.slice(0,6)}`); option.value = i; $('period').append(option); });
    const previous = data.months.findIndex(m => m.source === selected);
    $('period').value = Math.max(0, previous >= 0 ? previous : data.months.length - 1);
    $('updated').textContent = `Lectura: ${new Date(data.generated_at).toLocaleString('es-CR')}`;
    $('chat-status').textContent = data.chat_configured ? 'Configuración presente · conexión pendiente de consulta.' : 'Pendiente de conectar tu modelo. El panel ya funciona con evidencia local.';
    $('send').disabled = !data.chat_configured || busy;
    draw();
    if (data.warnings.length) { $('error').textContent = data.warnings.join('\n'); $('error').hidden = false; }
    await live();
  } catch (e) { $('error').textContent = e.message; $('error').hidden = false; }
  finally { $('refresh').disabled = false; }
}
function message(role, text, failure = false) { const el = node('div', text, `message ${role}${failure ? ' failure' : ''}`); $('messages').append(el); el.scrollIntoView({block:'nearest'}); return el; }
$('chat-form').addEventListener('submit', async e => {
  e.preventDefault(); const text = $('prompt').value.trim(); if (!text || busy) return;
  if (!data?.chat_configured) { message('assistant','Falta conectar el modelo de Foundry en el servidor.',true); return; }
  busy = true; $('send').disabled = true; $('prompt').value = '';
  message('user',text); const pending = message('assistant','Consultando el modelo y la evidencia…');
  const messages = [...history.slice(-10), {role:'user',content:text}];
  try { const reply = await api('/api/chat', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages})}); pending.textContent = reply.answer; history = [...messages, {role:'assistant',content:reply.answer}]; $('chat-status').textContent = 'Modelo conectado · respuesta recibida de Foundry.'; }
  catch (error) { pending.textContent = error.message; pending.classList.add('failure'); $('prompt').value = text; }
  finally { busy = false; $('send').disabled = !data?.chat_configured; }
});
document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => { $('prompt').value = button.dataset.question; $('prompt').focus(); }));
$('period').addEventListener('change',draw); $('refresh').addEventListener('click',refresh); refresh();
