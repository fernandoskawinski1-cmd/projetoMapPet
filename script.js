// ===== ELEMENTOS =====
const menuBtn = document.getElementById('menu-btn');
const menu = document.getElementById('menu');
const menuFundo = document.getElementById('menu-fundo');
const header = document.querySelector('.header');

// ===== MENU LATERAL =====
function abrirMenu() {
  menu.hidden = false;
  menuFundo.hidden = false;
  menuBtn.classList.add('aberto');
  menuBtn.setAttribute('aria-expanded', 'true');
  menuBtn.setAttribute('aria-label', 'Fechar menu');
}

function fecharMenu() {
  menu.hidden = true;
  menuFundo.hidden = true;
  menuBtn.classList.remove('aberto');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Abrir menu');
}

function alternarMenu() {
  if (menu.hidden) {
    abrirMenu();
  } else {
    fecharMenu();
  }
}

menuBtn.addEventListener('click', alternarMenu);
menuFundo.addEventListener('click', fecharMenu);

// Fecha o menu ao clicar em qualquer link dele
menu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', fecharMenu);
});

// Fecha o menu com a tecla Esc
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && !menu.hidden) {
    fecharMenu();
  }
});

// ===== SOMBRA NO CABEÇALHO AO ROLAR =====
function atualizarSombra() {
  header.classList.toggle('rolou', window.scrollY > 10);
}

window.addEventListener('scroll', atualizarSombra);
atualizarSombra();

// ===== CARROSSEL (só existe na index) =====
// Sem a verificação do .carrossel, a página de animais mostra o erro "Swiper is not defined".
const rodaCarrossel = document.querySelector('.carrossel .swiper-wrapper');
let carrossel = null;

function iniciarCarrossel() {
  if (!rodaCarrossel || typeof Swiper === 'undefined') return;

  carrossel = new Swiper('.carrossel', {
    slidesPerView: 1,     // celular: 1 cartão
    slidesPerGroup: 1,
    spaceBetween: 15,
    speed: 500,
    loop: true,

    // Indicadores circulares
    pagination: { el: '.paginacao', clickable: true },

    // Setas de navegação
    navigation: { nextEl: '.proximo', prevEl: '.anterior' },

    breakpoints: {
      600: { slidesPerView: 2, slidesPerGroup: 2 },   // tablet: 2 cartões
      900: { slidesPerView: 3, slidesPerGroup: 3 }    // desktop: 3 cartões
    }
  });
}

// Desmonta o carrossel (usado antes de colocar um cartão novo)
function pararCarrossel() {
  if (!carrossel) return;
  if (carrossel.params.loop) carrossel.loopDestroy();   // remove os cartões duplicados do modo loop
  carrossel.destroy(true, true);
  carrossel = null;
}

// ----- anúncios cadastrados (localStorage) aparecem primeiro no carrossel -----
// Lê os mesmos anúncios que o anuncio.js salva em "mapapet:anuncios".
const CHAVE_ANUNCIOS = 'mapapet:anuncios';
const LIMITE_NO_CARROSSEL = 12;      // quantos anúncios novos ficam no carrossel (os mais recentes)

function lerAnuncios() {
  try { return JSON.parse(localStorage.getItem(CHAVE_ANUNCIOS)) || []; }
  catch (erro) { return []; }
}

function criarElemento(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;   // textContent: nunca interpreta HTML digitado pelo usuário
  return el;
}

function tempoAtras(dataISO) {
  const minutos = Math.max(0, Math.floor((Date.now() - new Date(dataISO)) / 60000));
  if (minutos < 1) return 'agora mesmo';
  if (minutos < 60) return minutos === 1 ? '1 minuto atrás' : `${minutos} minutos atrás`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? '1 hora atrás' : `${horas} horas atrás`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? '1 dia atrás' : `${dias} dias atrás`;
}

// "Procurando pet" aparece como "Desaparecido/Desaparecida", como nos outros cartões
function textoStatus(anuncio) {
  if (anuncio.situacao === 'Procurando pet') {
    return anuncio.genero === 'Fêmea' ? 'Desaparecida' : 'Desaparecido';
  }
  return anuncio.situacao || 'Desaparecido';
}

// Monta um cartão com a mesma estrutura dos cartões do HTML
function criarSlide(anuncio) {
  const slide = criarElemento('article', 'swiper-slide card-pet card-novo');
  slide.dataset.id = anuncio.id;

  slide.appendChild(criarElemento('strong', 'card-status', textoStatus(anuncio)));

  if (typeof anuncio.foto === 'string' && anuncio.foto.startsWith('data:image/')) {
    const foto = criarElemento('img');
    foto.src = anuncio.foto;
    foto.alt = `Foto de ${anuncio.nomePet || 'um pet'}`;
    slide.appendChild(foto);
  } else {
    slide.appendChild(criarElemento('div', 'card-sem-foto', 'Sem foto'));
  }

  const info = criarElemento('div', 'card-info');

  const nome = criarElemento('div', 'card-nome');
  nome.appendChild(criarElemento('h3', '', anuncio.nomePet || 'Sem nome'));
  const simbolo = criarElemento('img', 'card-genero');
  const femea = anuncio.genero === 'Fêmea';
  simbolo.src = femea ? 'img/simb female.png' : 'img/simb male.png';
  simbolo.alt = femea ? 'Fêmea' : 'Macho';
  nome.appendChild(simbolo);
  info.appendChild(nome);

  const linhas = [];
  if (anuncio.raca)  linhas.push(`Raça: ${anuncio.raca}`);
  if (anuncio.cor)   linhas.push(`Cor: ${anuncio.cor}`);
  if (anuncio.local) linhas.push(`Visto por último em: ${anuncio.local}`);
  if (!linhas.length) linhas.push(`Espécie: ${anuncio.especie || '-'}`);
  linhas.forEach((texto) => info.appendChild(criarElemento('p', '', texto)));

  info.appendChild(criarElemento('span', 'card-tempo', tempoAtras(anuncio.criadoEm)));
  slide.appendChild(info);
  return slide;
}

if (rodaCarrossel) {
  // 1) Ao abrir a página: anúncios salvos entram no INÍCIO (antes de o Swiper ser iniciado)
  const grupo = document.createDocumentFragment();
  lerAnuncios().slice(-LIMITE_NO_CARROSSEL).reverse()        // o mais novo primeiro
    .forEach((anuncio) => grupo.appendChild(criarSlide(anuncio)));
  rodaCarrossel.prepend(grupo);

  // 2) Se alguém cadastrar com a página aberta: entra na hora, em primeiro
  document.addEventListener('mapapet:anuncio-salvo', (evento) => {
    pararCarrossel();   // em modo "loop" o Swiper duplica cartões; remove as cópias antes de mexer

    const repetido = rodaCarrossel.querySelector(`[data-id="${CSS.escape(evento.detail.id)}"]`);
    if (repetido) repetido.remove();
    rodaCarrossel.prepend(criarSlide(evento.detail));

    rodaCarrossel.querySelectorAll('.card-novo').forEach((slide, i) => {   // só os mais recentes
      if (i >= LIMITE_NO_CARROSSEL) slide.remove();
    });

    iniciarCarrossel();
    document.getElementById('divulgados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

iniciarCarrossel();

// ===== FRASE DE APOIO DO RODAPÉ EM UMA LINHA SÓ =====
// Diminui a fonte, só o necessário, até a frase caber na largura da tela.
function ajustarApoio() {
  const texto = document.querySelector('.apoio p');
  if (!texto) return;

  texto.style.fontSize = '';                         // volta ao tamanho do CSS
  texto.style.whiteSpace = '';
  let tamanho = parseFloat(getComputedStyle(texto).fontSize);
  const largura = texto.parentElement.clientWidth;

  while (texto.scrollWidth > largura && tamanho > 8) {
    tamanho -= 0.5;
    texto.style.fontSize = tamanho + 'px';
  }

  // tela pequena demais até para 8px: deixa quebrar a linha em vez de criar rolagem lateral
  if (texto.scrollWidth > largura) texto.style.whiteSpace = 'normal';
}

ajustarApoio();
window.addEventListener('resize', ajustarApoio);
if (document.fonts) document.fonts.ready.then(ajustarApoio);   // refaz quando a fonte Fredoka carregar