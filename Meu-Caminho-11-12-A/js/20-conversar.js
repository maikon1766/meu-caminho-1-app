/* Meu Caminho — 20-conversar.js · 💬 diário + conversar com IA (a chave fica só no aparelho)
   O pedido para a IA (como ela conversa) aparece e você pode mudar — nada escondido. */
(function () {
  'use strict';
  const PROMPT = 'Você é um apoio acolhedor em português do Brasil, para uma pessoa que está tratando depressão. Fale simples, curto e com carinho, sem julgar. Faça uma pergunta de cada vez. Ajude a pensar em passos pequenos e possíveis para hoje. Você NÃO é psicólogo nem médico: quando fizer sentido, incentive a consulta com profissional (UBS/SUS, CAPS, clínica-escola de psicologia) e não fale de remédio ou dose. Se a pessoa falar em se machucar, em morrer ou em não querer viver, responda com cuidado, peça para ela ligar para o CVV (188, grátis, 24h, ou cvv.org.br) e chamar alguém de confiança agora; nunca dê informação que possa ser usada para se machucar.';
  const PROV = {
    gemini: { nome: 'Gemini (Google)', re: /^AIza/, lista: (k) => fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + k).then((r) => r.json()).then((j) => (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => m.name.replace('models/', ''))) },
    groq: { nome: 'Groq', re: /^gsk_/, url: 'https://api.groq.com/openai/v1', lista: (k) => fetch('https://api.groq.com/openai/v1/models', { headers: { Authorization: 'Bearer ' + k } }).then((r) => r.json()).then((j) => (j.data || []).map((m) => m.id)) },
    openrouter: { nome: 'OpenRouter', re: /^sk-or-/, url: 'https://openrouter.ai/api/v1', lista: (k) => fetch('https://openrouter.ai/api/v1/models').then((r) => r.json()).then((j) => (j.data || []).map((m) => m.id).sort((a, b) => (b.includes(':free') ? 1 : 0) - (a.includes(':free') ? 1 : 0))) }
  };
  const cfg = () => (OF.D.cfg = OF.D.cfg || {});
  async function perguntar(historico) {
    const c = cfg(), sys = c.prompt || PROMPT; if (!c.chave || !c.modelo) throw new Error('Ponha a chave e escolha o modelo em ⚙️.');
    const msgs = historico.slice(-30);
    if (c.prov === 'gemini') {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(c.modelo) + ':generateContent?key=' + c.chave, { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: msgs.map((m) => ({ role: m.eu ? 'user' : 'model', parts: [{ text: m.t }] })) }) });
      const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'erro ' + r.status);
      return ((j.candidates || [])[0] || {}).content.parts.map((p) => p.text).join('');
    }
    const r = await fetch(PROV[c.prov].url + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + c.chave },
      body: JSON.stringify({ model: c.modelo, messages: [{ role: 'system', content: sys }].concat(msgs.map((m) => ({ role: m.eu ? 'user' : 'assistant', content: m.t }))) }) });
    const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || 'erro ' + r.status);
    return j.choices[0].message.content;
  }
  OF.ia = { perguntar, temChave: () => !!(cfg().chave && cfg().modelo) };

  OF.registrar({ id: 'conversar', icone: '💬', nome: 'Conversar', montar(el) {
    const c = cfg();
    el.innerHTML = '<div class="card"><h2>💬 Conversar e escrever</h2><p class="mu">Escreva o que estiver sentindo. ' + (OF.ia.temChave() ? 'A IA responde com o jeito que está em ⚙️.' : 'Sem chave de IA, vira o seu <b>diário</b> (fica guardado). Para a IA responder, ponha uma chave grátis em ⚙️.') + '</p>' +
      '<div class="chat" id="cChat"></div><div id="cAjuda"></div><textarea id="cTxt" placeholder="Escreva aqui (o microfone do teclado funciona)…" style="min-height:90px"></textarea>' +
      '<div class="lin"><button class="bt" id="cEnviar">' + (OF.ia.temChave() ? '💬 Enviar' : '📓 Guardar no diário') + '</button><button class="bt b2" id="cCopiar">📋 Copiar a conversa</button></div></div>' +
      '<details class="card"><summary><b>⚙️ IA (opcional) e como ela conversa</b></summary>' +
      '<p class="mu">A chave fica só neste aparelho. Grátis: Gemini (aistudio.google.com), Groq (console.groq.com) ou OpenRouter (modelos ":free"). <b>Nunca cole a chave em conversas.</b></p>' +
      '<input type="text" id="cChave" placeholder="Cole a chave aqui" value="' + OF.esc(c.chave ? '••••••••' + c.chave.slice(-4) : '') + '" autocomplete="off">' +
      '<div class="lin"><button class="bt b2" id="cListar">📋 Listar modelos</button></div><select id="cModelo" style="width:100%;padding:9px;border-radius:8px;background:var(--campo);color:var(--txt);border:1px solid var(--linha)">' + (c.modelo ? '<option>' + OF.esc(c.modelo) + '</option>' : '<option value="">— escolha depois de listar —</option>') + '</select>' +
      '<b style="display:block;margin-top:8px">Como a IA deve conversar (pode mudar):</b><textarea id="cPrompt" style="min-height:140px">' + OF.esc(c.prompt || PROMPT) + '</textarea>' +
      '<div class="lin"><button class="bt" id="cGuardar">💾 Guardar ⚙️</button><button class="bt b2" id="cApagarChat">🗑 Apagar a conversa</button></div></details>';
    const chat = OF.$('cChat');
    const pintar = () => { chat.innerHTML = OF.D.chat.slice(-60).map((m) => '<div class="msg ' + (m.eu ? 'eu' : 'ia') + '">' + OF.esc(m.t) + '<div style="font-size:11px;opacity:.7;margin-top:4px">' + new Date(m.q).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) + '</div></div>').join('') || '<p class="mu">Ainda vazio.</p>'; };
    pintar();
    OF.$('cEnviar').onclick = async () => {
      const t = OF.$('cTxt').value.trim(); if (!t) return;
      OF.D.chat.push({ eu: 1, t, q: Date.now() }); OF.D.diario.push({ q: Date.now(), t }); OF.salvar(); OF.$('cTxt').value = ''; pintar();
      OF.$('cAjuda').innerHTML = OF.RISCO.test(t) ? OF.cartaoAjuda() : '';
      if (!OF.ia.temChave()) { OF.toast('📓 Guardado no diário.'); return; }
      const b = OF.$('cEnviar'); b.disabled = true; b.textContent = '⏳ Pensando…';
      try { const r = await perguntar(OF.D.chat); OF.D.chat.push({ t: r, q: Date.now() }); OF.salvar(); pintar(); }
      catch (x) { OF.toast('🤖 ' + x.message, 6000); }
      b.disabled = false; b.textContent = '💬 Enviar'; chat.lastElementChild && chat.lastElementChild.scrollIntoView({ block: 'end' });
    };
    OF.$('cCopiar').onclick = () => OF.copiar(OF.D.chat.map((m) => (m.eu ? 'Eu: ' : 'IA: ') + m.t).join('\n\n'));
    OF.$('cListar').onclick = async () => {
      const v = OF.$('cChave').value.trim(), k = v.startsWith('••') ? c.chave : v; if (!k) return OF.toast('Cole a chave primeiro.');
      const prov = Object.keys(PROV).find((p) => PROV[p].re.test(k)); if (!prov) return OF.toast('Não reconheci a chave (Gemini começa com AIza, Groq com gsk_, OpenRouter com sk-or-).', 6000);
      try { const l = await PROV[prov].lista(k); if (!l.length) throw new Error('nenhum modelo'); OF.$('cModelo').innerHTML = l.slice(0, 80).map((m) => '<option>' + OF.esc(m) + '</option>').join(''); c.prov = prov; c.chave = k; OF.toast('✅ ' + PROV[prov].nome + ': ' + l.length + ' modelo(s). Escolha um e toque 💾.'); }
      catch (x) { OF.toast('❌ ' + x.message, 6000); }
    };
    OF.$('cGuardar').onclick = () => { const v = OF.$('cChave').value.trim(); if (v && !v.startsWith('••')) { c.chave = v; c.prov = Object.keys(PROV).find((p) => PROV[p].re.test(v)) || c.prov; } c.modelo = OF.$('cModelo').value; c.prompt = OF.$('cPrompt').value.trim() || PROMPT; OF.salvar(); OF.toast('💾 Guardado.'); OF.$('cEnviar').textContent = OF.ia.temChave() ? '💬 Enviar' : '📓 Guardar no diário'; };
    OF.$('cApagarChat').onclick = () => { if (confirm('Apagar a conversa da tela? (O diário continua guardado.)')) { OF.D.chat = []; OF.salvar(); pintar(); } };
  } });
})();
