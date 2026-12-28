{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const zap = t => `https://wa.me/${CASA.whatsapp}?text=${encodeURIComponent(t)}`;
const comodos = CASA.comodos;
// "g" é a foto grande, "p" a versão leve usada no celular
const img = (n, alt, extra = '') => `<img src="img/${n}-g.webp" srcset="img/${n}-p.webp 1000w, img/${n}-g.webp 2000w" sizes="(max-width:760px) 60vw, 100vw" alt="${alt}" ${extra}>`;

$$('.preco,.barra b').forEach(e => e.textContent = CASA.preco);
$('#tel').textContent = CASA.telefone;

// Todo botão com data-zap abre a conversa com a Dani já identificando quem chama
const recado = o => o === 'corretor'
  ? `Olá, ${CASA.contato}! Sou CORRETOR(A) e vi a página do sobrado à venda na Rua Ivoti, em Nova Petrópolis. Quero conversar sobre parceria na venda.\nNome:\nImobiliária:\nCRECI:`
  : `Olá, ${CASA.contato}! Vi a página do sobrado à venda na Rua Ivoti, em Nova Petrópolis. Tenho interesse em COMPRAR e quero ${o === 'visita' ? 'agendar uma visita' : `falar sobre ${o}`}.`;
$$('[data-zap]').forEach(b => b.href = zap(recado(b.dataset.zap)));

// Menu por cômodos
const menu = $('#menu');
menu.innerHTML = [...comodos.map(c => [c.id, c.menu]), ['plantas', 'Plantas'], ['local', 'Localização'], ['corretor', 'Sou corretor']]
  .map(([id, t]) => `<a href="#${id}">${t}</a>`).join('');

// Um capítulo por cômodo: tarja, fotos de tela cheia e destaques
const pontos = c => c.pontos.map(([k, t]) => `<li>${ico(k)}${t}</li>`).join('');
const medidas = c => c.medidas.map(([v, t]) => `<li><b>${v}</b>${t}</li>`).join('');
const retrato = ([n, l]) => `<figure>${img(n, l, 'loading="lazy"')}<figcaption>${l}</figcaption></figure>`;
$('#capitulos').innerHTML = comodos.map((c, i) => `<section class="capitulo" id="${c.id}" aria-label="${c.nome}">
  <div class="tarja"><h2>${c.nome}</h2><p>${c.andar}</p></div>
  ${c.cenas.length ? `<div class="cenas" style="--n:${c.cenas.length}"><div class="palco">${c.cenas.map(([n, l, x], k) => `<figure${k ? '' : ' class="on"'}>${img(n, l, `style="--x:${x}" loading="lazy"`)}<figcaption>${l}</figcaption></figure>`).join('')}</div></div>` : ''}
  <div class="ficha${c.dupla ? ' com-dupla' : c.detalhe ? ' com-detalhe' : ''}${i % 2 ? ' vira' : ''}">
    ${c.dupla ? `<div class="dupla">${c.dupla.map(retrato).join('')}</div>` : c.detalhe ? `<div class="detalhe">${retrato(c.detalhe)}</div>` : ''}
    <div class="texto">
      <p class="frase">${c.chamada}</p>
      <p>${c.texto}</p>
      <ul class="medidas">${medidas(c)}</ul>
      <ul class="pontos">${pontos(c)}</ul>
      <div class="acoes"><a class="link" href="#fotos-${c.id}">Ver ${c.fotos.length} fotos${ico('arrow-right')}</a><a class="link" target="_blank" rel="noopener" href="${zap(recado(`este ambiente: ${c.nome}`))}">Perguntar para a Dani${ico('message-circle')}</a></div>
    </div>
  </div></section>`).join('');

// Mapa: o Google só carrega no site publicado. Na prévia fica o link.
const busca = encodeURIComponent(CASA.endereco);
$('#rota').href = `https://www.google.com/maps/search/?api=1&query=${busca}`;
$('#mapa').innerHTML = /(^|\.)github\.io$|^localhost$/.test(location.hostname)
  ? `<iframe title="Mapa com a localização da casa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${busca}&z=17&hl=pt-BR&output=embed"></iframe>`
  : `<a target="_blank" rel="noopener" href="${$('#rota').href}">${img('vista', 'Vista do bairro a partir da casa', 'loading="lazy"')}<span>${ico('map-pin')}Rua Ivoti, 337</span></a>`;

// Rolagem: cabeçalho, item ativo do menu e troca das cenas
const topo = $('#topo'), casa = $('#casa'), pag = $('#comodo');
const blocos = $$('.cenas').map(e => ({ e, f: $$('figure', e), n: 0 }));
const alvos = $$('a', menu).map(a => [a, document.getElementById(a.hash.slice(1))]);
let ativo;
const rolar = () => {
  topo.classList.toggle('claro', !pag.hidden || scrollY > innerHeight * .6);
  if (casa.hidden) return;
  const linha = innerHeight * .4;
  const a = alvos.findLast(([, s]) => s.getBoundingClientRect().top < linha)?.[0];
  if (a !== ativo) {
    ativo?.removeAttribute('aria-current'); a?.setAttribute('aria-current', 'true'); ativo = a;
    if (a) menu.scrollTo({ left: a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' });
  }
  blocos.forEach(b => {
    const r = b.e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const n = Math.max(0, Math.min(b.f.length - 1, Math.floor(-r.top / (r.height - innerHeight + 1) * b.f.length)));
    if (n !== b.n) { b.n = n; b.f.forEach((f, i) => f.classList.toggle('on', i === n)); }
  });
};
addEventListener('scroll', rolar, { passive: true });
addEventListener('resize', rolar);

// Quarto com e sem móveis
const quadro = $('#quadro');
$$('.chaves button').forEach(b => b.onclick = () => {
  $$('button', b.parentNode).forEach(o => o.setAttribute('aria-pressed', o === b));
  if (b.dataset.m) return quadro.classList.toggle('so', b.dataset.m === '0');
  [['vazia', 'sem móveis'], ['cheia', 'mobiliada']].forEach(([k, t]) => {
    const i = $('.' + k, quadro);
    i.src = `img/${b.dataset.q}-${k === 'cheia' ? 'mobiliada' : 'vazia'}-g.webp`;
    i.alt = `${b.textContent} ${t}`;
  });
});

// Visita pelo WhatsApp
const fichas = (id, nome, op) => $(id).innerHTML = op.map((o, i) => `<label for="${nome}-${i}"><input type="radio" id="${nome}-${i}" name="${nome}" value="${o}">${o}</label>`).join('');
fichas('#dias', 'dia', ['Durante a semana', 'Sábado', 'Domingo']);
fichas('#periodos', 'periodo', ['Manhã', 'Tarde']);
const form = $('#form');
const mensagem = () => {
  const d = new FormData(form);
  let t = recado('visita');
  if (d.get('dia')) t += `\nMelhor dia: ${d.get('dia')}`;
  if (d.get('periodo')) t += `\nPeríodo: ${d.get('periodo')}`;
  $('.compra .bt').href = zap(t);
};
form.addEventListener('input', mensagem);
mensagem();

// Página de fotos de cada cômodo (#fotos-sala, #fotos-cozinha...)
const titulo = document.title;
let atual = null;
const desenhar = c => {
  const i = comodos.indexOf(c), n = comodos.length, viz = [comodos[(i + n - 1) % n], comodos[(i + 1) % n]];
  pag.innerHTML = `
  <div class="ctopo"><div><a class="link" href="#${c.id}">${ico('arrow-left')}Voltar para a casa</a><h1 tabindex="-1">${c.nome}</h1></div>
    <div class="setas"><button id="ant" aria-label="Foto anterior">${ico('arrow-left')}</button><button id="pro" aria-label="Próxima foto">${ico('arrow-right')}</button></div></div>
  <div class="galeria" tabindex="0" aria-label="Fotos de ${c.nome}">${c.fotos.map(([f, l], k) => `<figure>${img(f, l, k > 1 ? 'loading="lazy"' : '')}<figcaption>${l}</figcaption></figure>`).join('')}</div>
  <div class="ficha sub"><div class="texto"><p class="frase">${c.chamada}</p><p>${c.texto}</p>
    <a class="bt" target="_blank" rel="noopener" href="${zap(recado(`este ambiente: ${c.nome}`))}">${ico('message-circle')}Perguntar para a Dani</a></div>
    <div><ul class="medidas">${medidas(c)}</ul><ul class="pontos">${pontos(c)}</ul></div></div>
  <div class="vizinhos">${viz.map(v => `<a href="#fotos-${v.id}">${img(v.fotos[0][0], '', 'loading="lazy"')}<span>${v.nome}${ico('arrow-right')}</span></a>`).join('')}</div>`;
  const g = $('.galeria', pag), figs = $$('figure', g);
  const ir = d => {
    const base = parseFloat(getComputedStyle(g).paddingLeft), x = figs.map(f => f.offsetLeft - g.offsetLeft - base);
    const alvo = d > 0 ? x.find(v => v > g.scrollLeft + 8) : x.findLast(v => v < g.scrollLeft - 8);
    const fim = g.scrollLeft + g.clientWidth >= g.scrollWidth - 8;
    g.scrollTo({ left: d > 0 ? (fim || alvo === undefined ? 0 : alvo) : alvo ?? g.scrollWidth, behavior: calmo ? 'auto' : 'smooth' });
  };
  $('#ant').onclick = () => ir(-1); $('#pro').onclick = () => ir(1);
  g.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); ir(d); } };
};
const rota = inicial => {
  const h = location.hash.slice(1), c = comodos.find(x => 'fotos-' + x.id === h) || null;
  if (c === atual) { if (inicial && h) document.getElementById(h)?.scrollIntoView({ behavior: 'instant' }); return; }
  const mudar = () => {
    atual = c;
    casa.hidden = !!c; pag.hidden = !c;
    if (c) {
      desenhar(c); document.title = `${c.nome} | ${titulo}`; scrollTo({ top: 0, behavior: 'instant' });
      if (!inicial) $('h1', pag).focus({ preventScroll: true });
    } else {
      document.title = titulo;
      (document.getElementById(h) || casa).scrollIntoView({ behavior: 'instant' });
    }
    rolar();
  };
  if (document.startViewTransition && !calmo && !inicial) document.startViewTransition(mudar); else mudar();
};
addEventListener('hashchange', () => rota(false));
rolar();
rota(true);
}
