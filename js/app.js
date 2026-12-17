// Apresentação interativa · navegação, índice, contadores, linha do tempo, filtros e galeria
(() => {
  const palco = document.getElementById('palco');
  const slides = [...palco.querySelectorAll('.slide')];
  const total = slides.length;
  const pad = n => String(n).padStart(2, '0');
  let atual = 0;

  // Escala o palco 1920×1080 para caber na janela
  const escalar = () => {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    palco.style.setProperty('--escala', s);
  };
  addEventListener('resize', escalar);
  escalar();

  document.getElementById('total').textContent = pad(total);

  const ir = (i, empurrarHistorico = true) => {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === atual && slides[i].classList.contains('ativo')) return;
    const anterior = slides[atual];
    slides.forEach(s => s.classList.remove('saindo'));
    if (anterior !== slides[i]) {
      anterior.classList.remove('ativo');
      anterior.classList.add('saindo');
      setTimeout(() => anterior.classList.remove('saindo'), 600);
    }
    atual = i;
    slides[i].classList.add('ativo');
    document.getElementById('atual').textContent = pad(i + 1);
    document.getElementById('barra').style.width = ((i + 1) / total * 100) + '%';
    if (empurrarHistorico) history.replaceState(null, '', '#' + (i + 1));
    aoEntrar(slides[i]);
  };

  // Teclado, botões e toque
  addEventListener('keydown', e => {
    if (!document.getElementById('indice').hidden || !document.getElementById('lightbox').hidden) {
      if (e.key === 'Escape') fecharTudo();
      return;
    }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); ir(atual + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ir(atual - 1); }
    if (e.key === 'Home') ir(0);
    if (e.key === 'End') ir(total - 1);
    if (e.key.toLowerCase() === 'i') abrirIndice();
  });
  document.getElementById('prox').onclick = () => ir(atual + 1);
  document.getElementById('ant').onclick = () => ir(atual - 1);
  let x0 = null;
  addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) ir(atual + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  document.querySelectorAll('[data-ir]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); ir(Number(a.dataset.ir) - 1);
  }));

  // Índice
  const indice = document.getElementById('indice');
  const lista = document.getElementById('lista-indice');
  slides.forEach((s, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.innerHTML = `<i>${pad(i + 1)}</i>${s.dataset.titulo}`;
    b.onclick = () => { fecharTudo(); ir(i); };
    li.appendChild(b); lista.appendChild(li);
  });
  const abrirIndice = () => { indice.hidden = false; lista.querySelector('button').focus(); };
  document.getElementById('abrir-indice').onclick = abrirIndice;
  document.getElementById('fechar-indice').onclick = () => fecharTudo();

  // Lightbox da galeria
  const lb = document.getElementById('lightbox');
  const lbFoto = document.getElementById('lb-foto');
  document.querySelectorAll('.grade-fotos .foto').forEach(f => f.addEventListener('click', () => {
    lbFoto.className = 'foto lb-foto ' + [...f.classList].filter(c => c.startsWith('foto-')).join(' ');
    lbFoto.style.setProperty('--rot', getComputedStyle(f).getPropertyValue('--rot'));
    document.getElementById('lb-legenda').textContent = f.dataset.legenda;
    lb.hidden = false;
    document.getElementById('fechar-lb').focus();
  }));
  document.getElementById('fechar-lb').onclick = () => fecharTudo();
  lb.addEventListener('click', e => { if (e.target === lb) fecharTudo(); });

  function fecharTudo() { indice.hidden = true; lb.hidden = true; }

  // Linha do tempo
  const abas = [...document.querySelectorAll('.etapas button')];
  const etapas = [...document.querySelectorAll('.etapa')];
  abas.forEach((b, i) => b.addEventListener('click', () => {
    abas.forEach(a => a.setAttribute('aria-selected', 'false'));
    b.setAttribute('aria-selected', 'true');
    etapas.forEach((e, j) => e.classList.toggle('ativa', i === j));
  }));

  // Filtro da programação
  const filtros = [...document.querySelectorAll('.filtro')];
  filtros.forEach(f => f.addEventListener('click', () => {
    filtros.forEach(x => x.classList.toggle('ativo', x === f));
    document.querySelectorAll('.tabela tbody tr').forEach(tr => {
      tr.classList.toggle('oculta', f.dataset.palco !== 'todos' && tr.dataset.palco !== f.dataset.palco);
    });
  }));

  // Contadores: animam ao entrar na página
  const fmt = new Intl.NumberFormat('pt-BR');
  function aoEntrar(slide) {
    slide.querySelectorAll('[data-conta]').forEach(el => {
      const fim = Number(el.dataset.conta);
      const t0 = performance.now();
      const dur = 1200;
      const passo = t => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = fmt.format(Math.round(fim * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    });
  }

  // Abre na página do endereço (#3 etc.)
  const inicial = parseInt(location.hash.slice(1), 10);
  atual = Number.isFinite(inicial) ? Math.max(0, Math.min(total - 1, inicial - 1)) : 0;
  ir(atual, false);
})();
