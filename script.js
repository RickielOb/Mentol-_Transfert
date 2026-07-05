/* ============================================================
   MENTOLÉ TRANSFERT — script.js
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ===== THEME TOGGLE ===== */
  const html = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const STORAGE_KEY = 'mentole-theme';

  const savedTheme = localStorage.getItem(STORAGE_KEY);
  const initialTheme = savedTheme || 'light';
  html.setAttribute('data-theme', initialTheme);

  themeToggle?.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEY, next);
  });


  /* ===== NAVBAR SCROLL ===== */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });


  /* ===== CALCULATOR ===== */
  function getRate(xafAmount) {
    if (xafAmount <= 250000) return 0.0144;
    return 0.01472;
  }
  let direction = 'GAB_MAR';

  const sendInput    = document.getElementById('sendAmount');
  const recvInput    = document.getElementById('receiveAmount');
  const swapBtn      = document.getElementById('swapBtn');
  const sendFlagImg  = document.getElementById('sendFlagImg');
  const recvFlagImg  = document.getElementById('recvFlagImg');
  const sendCurr     = document.getElementById('sendCurr');
  const recvCurr     = document.getElementById('recvCurr');
  const sendLabel    = document.getElementById('sendLabel');
  const recvLabel    = document.getElementById('receiveLabel');
  const dirFrom      = document.getElementById('dirFrom');
  const dirTo        = document.getElementById('dirTo');
  const rateText     = document.getElementById('rateText');
  const sumTo        = document.getElementById('sumTo');
  const calcSummary  = document.getElementById('calcSummary');
  const waBtn        = document.getElementById('waBtn');

  const FLAGS = {
    GAB: 'https://flagcdn.com/w40/ga.png',
    MAR: 'https://flagcdn.com/w40/ma.png',
  };

  function setDirection(dir) {
    direction = dir;
    if (dir === 'GAB_MAR') {
      sendFlagImg.src = FLAGS.GAB; sendFlagImg.alt = 'Gabon';
      recvFlagImg.src = FLAGS.MAR; recvFlagImg.alt = 'Maroc';
      sendCurr.textContent  = 'XAF';
      recvCurr.textContent  = 'MAD';
      sendLabel.textContent = 'Vous envoyez';
      recvLabel.textContent = 'Votre destinataire reçoit';
      dirFrom.textContent   = 'Gabon (XAF)';
      dirTo.textContent     = 'Maroc (MAD)';
    } else {
      sendFlagImg.src = FLAGS.MAR; sendFlagImg.alt = 'Maroc';
      recvFlagImg.src = FLAGS.GAB; recvFlagImg.alt = 'Gabon';
      sendCurr.textContent  = 'MAD';
      recvCurr.textContent  = 'XAF';
      sendLabel.textContent = 'Vous envoyez';
      recvLabel.textContent = 'Votre destinataire reçoit';
      dirFrom.textContent   = 'Maroc (MAD)';
      dirTo.textContent     = 'Gabon (XAF)';
    }
    rateText.textContent = 'Taux variable selon le montant';
    sendInput.value = '';
    recvInput.value = '';
    if (calcSummary) calcSummary.style.display = 'none';
    updateWA(0, 0, 0);
  }

  function fmt(n, curr) {
    if (!n || isNaN(n)) return '—';
    const decimals = curr === 'MAD' ? 2 : 0;
    return n.toLocaleString('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + ' ' + curr;
  }

  function updateWA(send, recv, appliedRate) {
    const fromC = direction === 'GAB_MAR' ? 'XAF' : 'MAD';
    const toC   = direction === 'GAB_MAR' ? 'MAD' : 'XAF';
    const fromP = direction === 'GAB_MAR' ? 'Gabon' : 'Maroc';
    const toP   = direction === 'GAB_MAR' ? 'Maroc' : 'Gabon';
    let msg;
    if (send && recv) {
      let rateStr = direction === 'GAB_MAR'
        ? `1 XAF = ${appliedRate.toString().replace('.', ',')} MAD`
        : `1 MAD = ${(1/appliedRate).toFixed(2).replace('.', ',')} XAF`;
      msg = `Bonjour Mentolé Transfert !\n\nJe souhaite effectuer un transfert :\n📍 ${fromP} → ${toP}\n💰 Envoi : ${fmt(send, fromC)}\n✅ Réception : ${fmt(recv, toC)}\n📊 Taux appliqué : ${rateStr}\n\nMerci de me confirmer les détails.`;
    } else {
      msg = `Bonjour Mentolé Transfert ! Je souhaite faire un transfert. Pouvez-vous m'aider ?`;
    }
    if (waBtn) waBtn.href = `https://wa.me/212779337227?text=${encodeURIComponent(msg)}`;
  }

  function calcFromSend() {
    const val = parseFloat(sendInput.value);
    if (isNaN(val) || val <= 0) {
      recvInput.value = '';
      if (calcSummary) calcSummary.style.display = 'none';
      rateText.textContent = 'Taux variable selon le montant';
      updateWA(0, 0, 0);
      return;
    }
    let recv, appliedRate;
    if (direction === 'GAB_MAR') {
      appliedRate = getRate(val);
      recv = val * appliedRate;
      recvInput.value = recv.toFixed(2);
      rateText.textContent = `1 XAF = ${appliedRate.toString().replace('.', ',')} MAD`;
    } else {
      if (val <= 3600) {
        recv = val / 0.0144;
        appliedRate = 0.0144;
      } else {
        recv = val / 0.01472;
        appliedRate = 0.01472;
      }
      recvInput.value = Math.round(recv);
      rateText.textContent = `1 MAD = ${(1/appliedRate).toFixed(2).replace('.', ',')} XAF`;
    }
    showSummary(val, recv);
    updateWA(val, recv, appliedRate);
  }

  function calcFromRecv() {
    const val = parseFloat(recvInput.value);
    if (isNaN(val) || val <= 0) {
      sendInput.value = '';
      if (calcSummary) calcSummary.style.display = 'none';
      rateText.textContent = 'Taux variable selon le montant';
      updateWA(0, 0, 0);
      return;
    }
    let send, appliedRate;
    if (direction === 'GAB_MAR') {
      if (val <= 3600) {
        send = val / 0.0144;
        appliedRate = 0.0144;
      } else {
        send = val / 0.01472;
        appliedRate = 0.01472;
      }
      sendInput.value = Math.round(send);
      rateText.textContent = `1 XAF = ${appliedRate.toString().replace('.', ',')} MAD`;
    } else {
      appliedRate = getRate(val);
      send = val * appliedRate;
      sendInput.value = send.toFixed(2);
      rateText.textContent = `1 MAD = ${(1/appliedRate).toFixed(2).replace('.', ',')} XAF`;
    }
    showSummary(send, val);
    updateWA(send, val, appliedRate);
  }

  function showSummary(send, recv) {
    if (!calcSummary) return;
    const toC = direction === 'GAB_MAR' ? 'MAD' : 'XAF';
    if (sumTo) sumTo.textContent = fmt(recv, toC);
    calcSummary.style.display = 'block';
  }

  sendInput?.addEventListener('input', calcFromSend);
  recvInput?.addEventListener('input', calcFromRecv);
  swapBtn?.addEventListener('click', () => {
    setDirection(direction === 'GAB_MAR' ? 'MAR_GAB' : 'GAB_MAR');
  });

  setDirection('GAB_MAR');


  /* ===== REVIEWS SCROLLER DOTS ===== */
  const scroller = document.getElementById('reviewsScroller');
  const dotsWrap = document.getElementById('reviewsDots');

  if (scroller && dotsWrap) {
    const cards = scroller.querySelectorAll('.review');
    cards.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'rdot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', `Avis ${i + 1}`);
      d.addEventListener('click', () => {
        scroller.scrollTo({ left: cards[i].offsetLeft - 20, behavior: 'smooth' });
      });
      dotsWrap.appendChild(d);
    });

    const dots = dotsWrap.querySelectorAll('.rdot');
    scroller.addEventListener('scroll', () => {
      let closest = 0;
      let minDist = Infinity;
      cards.forEach((c, i) => {
        const dist = Math.abs(c.getBoundingClientRect().left - scroller.getBoundingClientRect().left);
        if (dist < minDist) { minDist = dist; closest = i; }
      });
      dots.forEach((d, i) => d.classList.toggle('active', i === closest));
    }, { passive: true });
  }


  /* ===== SMOOTH SCROLL ===== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ===== SCROLL REVEAL ANIMATIONS ===== */
  const revealEls = document.querySelectorAll(
    '.calc, .step, .network-card, .network-group, .bank-chip, .review, .contact-card, .section-head, .footer-top'
  );
  revealEls.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 5) * 0.1}s`;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));

});
