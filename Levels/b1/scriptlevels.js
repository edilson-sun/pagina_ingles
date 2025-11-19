// ------------------------------
// TAB MANAGEMENT
// ------------------------------
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('collapsed');
}

const tabButtons = document.querySelectorAll('.subtab-button');
const tabContents = document.querySelectorAll('.subtab-content');

tabButtons.forEach(button => {
  button.addEventListener('click', (evt) => {
    const target = button.getAttribute('onclick').match(/'(b1-[a-z-]+)'/)[1];
    if (!target) return;

    tabButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
      btn.setAttribute('tabindex', '-1');
    });
    tabContents.forEach(content => {
      content.hidden = true;
      content.style.display = 'none';
    });

    button.classList.add('active');
    button.setAttribute('aria-selected', 'true');
    button.setAttribute('tabindex', '0');

    const content = document.getElementById(target);
    if (content) {
      content.hidden = false;
      content.style.display = 'block';
    }
  });
});

// LISTENING





// === LISTENING - AUDIO SIN ERRORES ===
const sharedAudio = new Audio();

document.querySelectorAll('.play-word').forEach(item => {
  item.addEventListener('click', () => {
    // Detener cualquier audio anterior de forma segura
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch (e) {
      // ignore
    }

    // Cambiar fuente solo si es diferente
    const newSrc = item.getAttribute('data-audio');
    if (sharedAudio.src !== newSrc) {
      sharedAudio.src = newSrc;
    }

    // Reproducir con manejo de la promesa para evitar errores en consola
    const playPromise = sharedAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        // Navegadores bloquean reproducción automática al inicio; informar silenciosamente
        console.warn("Audio bloqueado por navegador (normal al inicio). Haz clic en la página para activar.");
      });
    }
  });
});

function openSubTab(evt, subTabId) {
  const subtabs = document.querySelectorAll('.subtab-content');
  const buttons = document.querySelectorAll('.subtab-button');

  subtabs.forEach(tab => tab.style.display = 'none');
  buttons.forEach(btn => btn.classList.remove('active'));

  const targetSubtab = document.getElementById(subTabId);
  if (targetSubtab) targetSubtab.style.display = 'block';

  if (evt?.currentTarget) {
    evt.currentTarget.classList.add('active');
  }
}

//-------------------------------
// ACTIVITIES 
//-------------------------------
{ 
// ------------------------------
// checkAnswer (usar guardarProgreso de forma segura y genérica)
// ------------------------------
function checkAnswer(button, isCorrect) {
  const card = button.closest('.activity-card');
  const result = card.querySelector('.message-result');
  const retryBtn = card.querySelector('.retry-btn');
  const allButtons = card.querySelectorAll('button');

  // Desactivar todos los botones de respuesta
  allButtons.forEach(btn => {
    if (btn !== retryBtn) btn.disabled = true;
  });

  // Mostrar resultado
  if (isCorrect) {
    result.textContent = "✅ Correct! Well done.";
    result.classList.remove('error');
    result.classList.add('success');

    // Guardar progreso de forma segura usando el data-actividad-id de la tarjeta
    const actividadId = card.getAttribute('data-actividad-id');
    if (typeof guardarProgreso === 'function' && actividadId) {
      guardarProgreso("Grammar", actividadId);
      console.log("Guardado:", "Grammar", actividadId);
    }

  } else {
    result.textContent = "❌ Not quite right. Try again!";
    result.classList.remove('success');
    result.classList.add('error');
    retryBtn.style.display = 'inline-block';
  }
}
}

// ====================================
// ACTIVIDAD 10 - MATCHING (BOTÓN CHECK APARECE AL TENER 5 PARES)
// ====================================
const pairs = [
  { word: "Neighbor", image: "People/Neighbor.jpg" },
  { word: "To graduate", image: "Work/To graduate.jpg" },
  { word: "Ticket", image: "Travel/Ticket.jpg" },
  { word: "Friend", image: "People/Friend.jpg" },
  { word: "Luggage", image: "Travel/Luggage.jpg" }
];

let selectedWord = null;
let selectedImage = null;
let matchedPairs = [];

function setupMatchActivity() {
  const wordRow = document.getElementById("wordRow");
  const imageRow = document.getElementById("imageRow");
  const result = document.getElementById("matchResult");
  const checkBtn = document.getElementById("checkButton");     // ← ASEGURADO
  const retryBtn = document.getElementById("tryAgainButton");

  // Reiniciar todo
  wordRow.innerHTML = "";
  imageRow.innerHTML = "";
  result.textContent = "";
  result.className = "message-result";
  matchedPairs = [];
  selectedWord = null;
  selectedImage = null;

  // OCULTAR BOTONES AL INICIO
  if (checkBtn) checkBtn.style.display = 'none';
  if (retryBtn) retryBtn.style.display = 'none';

  // Barajar
  const shuffledWords = [...pairs].sort(() => Math.random() - 0.5);
  const shuffledImages = [...pairs].sort(() => Math.random() - 0.5);

  shuffledWords.forEach(p => {
    const div = document.createElement('div');
    div.textContent = p.word;
    div.className = 'match-item';
    div.dataset.word = p.word;
    div.onclick = () => selectItem(div, true);
    wordRow.appendChild(div);
  });

  shuffledImages.forEach(p => {
    const img = document.createElement('img');
    img.src = p.image;
    img.alt = p.word;
    img.className = 'match-image';
    img.dataset.word = p.word;
    img.onclick = () => selectItem(img, false);
    imageRow.appendChild(img);
  });
}

function selectItem(el, isWord) {
  if (isWord) selectedWord = el;
  else selectedImage = el;

  // Resaltar selección
  document.querySelectorAll('.match-item, .match-image').forEach(e => 
    e.style.border = '2px solid transparent'
  );
  el.style.border = '3px solid #2563eb';

  if (selectedWord && selectedImage) {
    tryMatch();
  }
}

function tryMatch() {
  if (!selectedWord || !selectedImage) return;

  const word = selectedWord.dataset.word;
  const imageWord = selectedImage.dataset.word;

  // Evitar duplicados
  if (matchedPairs.some(p => p.word === word || p.image === imageWord)) {
    selectedWord = selectedImage = null;
    return;
  }

  // Marcar como emparejado (aunque esté mal)
  const idx = matchedPairs.length;
  selectedWord.classList.add(`pair-color-${idx}`);
  selectedImage.classList.add(`pair-color-${idx}`);
  matchedPairs.push({ word, image: imageWord });

  // Contador
  document.getElementById("matchResult").textContent = `${matchedPairs.length}/5 matched`;
  document.getElementById("matchResult").className = "message-result";

  // MOSTRAR BOTÓN CHECK CUANDO HAY 5 PARES
  if (matchedPairs.length === 5) {
    const checkBtn = document.getElementById("checkButton");
    if (checkBtn) checkBtn.style.display = 'inline-block';
  }

  selectedWord = selectedImage = null;
}

// FUNCIÓN GLOBAL PARA EL BOTÓN CHECK (onclick="checkMatches()")
window.checkMatches = function() {
  const result = document.getElementById("matchResult");
  const allCorrect = matchedPairs.every(p => p.word === p.image);

  if (allCorrect) {
    result.textContent = "Correct! Well done.";
    result.className = "message-result success";
    // Guardar progreso usando el data-actividad-id de la actividad si está presente
    const matchCard = document.getElementById('match-activity') || document.querySelector('.activity-card[data-actividad-id*="actividad10"]');
    const actividadId = matchCard?.getAttribute('data-actividad-id') || 'actividad10(Grammar)';
    if (typeof guardarProgreso === 'function' && actividadId) {
      guardarProgreso('Grammar', actividadId);
    }
  } else {
    result.textContent = "Not quite right. Try again!";
    result.className = "message-result error";
    const retryBtn = document.getElementById("tryAgainButton");
    if (retryBtn) retryBtn.style.display = 'inline-block';
  }
};

// Try Again
document.getElementById("tryAgainButton")?.addEventListener('click', () => {
  setupMatchActivity();
});

// INICIALIZAR
document.addEventListener('DOMContentLoaded', () => {
  const checkBtn = document.getElementById("checkButton");
  if (checkBtn) checkBtn.style.display = 'none';
  setupMatchActivity();
});


// ====================================
// ACTIVIDAD 3 - ORDENAR FRASE (CORREGIDA PARA FUNCIONAR CON onclick="checkDragOrder()")
// ====================================
const correctOrder3 = ["I", "always", "have", "breakfast", "at", "7:30", "o'clock."];

function setupClickOrderActivity() {
  const card = document.querySelector('.activity-card[data-actividad-id*="actividad3"]');
  if (!card) return;

  const options = card.querySelector('#wordOptions') || card.querySelector('.drag-container');
  const sentence = card.querySelector('#sentenceBox') || card.querySelector('.sentence-box');
  const result = card.querySelector('.message-result');
  const retryBtn = card.querySelector('.retry-btn');

  // Limpiar mensaje
  result.textContent = '';
  result.className = 'message-result';
  if (retryBtn) retryBtn.style.display = 'none';

  // Barajar palabras
  const shuffled = [...correctOrder3].sort(() => Math.random() - 0.5);
  options.innerHTML = '';
  sentence.innerHTML = '';

  shuffled.forEach(word => {
    const btn = document.createElement('button');
    btn.textContent = word;
    btn.className = 'draggable';
    btn.type = 'button';
    btn.onclick = () => toggleWord(btn, sentence, options);
    options.appendChild(btn);
  });

  // Crear huecos
  for (let i = 0; i < 7; i++) {
    const slot = document.createElement('div');
    slot.className = 'drop-zone';
    slot.style.minHeight = '50px';
    slot.style.border = '2px dashed #ccc';
    slot.style.borderRadius = '8px';
    slot.style.margin = '5px';
    sentence.appendChild(slot);
  }

  // Función para mover palabras
  window.toggleWord = function(btn, sentenceBox = sentence, optionsBox = options) {
    if (btn.parentElement === sentenceBox) {
      optionsBox.appendChild(btn);
    } else {
      const empty = sentenceBox.querySelector('.drop-zone:not(:has(.draggable))');
      if (empty) empty.appendChild(btn);
    }
  };

  // FUNCIÓN GLOBAL QUE TU HTML ESTÁ LLAMANDO
  window.checkDragOrder = function() {
    const placed = Array.from(sentence.querySelectorAll('.draggable')).map(b => b.textContent.trim());

    if (placed.length !== 7) {
      result.textContent = "Missing words. Complete the sentence!";
      result.className = "message-result error";
      return;
    }

    const isCorrect = placed.every((word, i) => word === correctOrder3[i]);

    if (isCorrect) {
      result.textContent = "Correct! Well done.";
      result.className = "message-result success";
      // Guardar progreso usando el data-actividad-id de la tarjeta (si existe)
      const actividadId = card?.getAttribute('data-actividad-id') || 'actividad3(Grammar)';
      if (typeof guardarProgreso === 'function' && actividadId) {
        guardarProgreso('Grammar', actividadId);
      }
    } else {
      result.textContent = "Not quite right. Try again!";
      result.className = "message-result error";
      if (retryBtn) retryBtn.style.display = 'inline-block';
    }
  };

  // Retry
  if (retryBtn) {
    retryBtn.onclick = () => {
      setupClickOrderActivity();
    };
  }
}

document.addEventListener('DOMContentLoaded', setupClickOrderActivity);
document.addEventListener('DOMContentLoaded', () => {
  // Selección de botones Next (por clase/id o por atributo onclick existente)
  const nextButtons = Array.from(document.querySelectorAll('button.next-section, #nextSectionBtn, button[onclick*="mostrarSiguienteSubtab"]'));

  nextButtons.forEach(btn => {
    if (btn.__nextAttached) return;
    btn.__nextAttached = true;

    // Si el botón tiene un onclick inline que ya llama a mostrarSiguienteSubtab,
    // lo eliminamos para evitar doble ejecución (inline + listener).
    const onclickAttr = btn.getAttribute('onclick') || '';
    if (onclickAttr.includes('mostrarSiguienteSubtab')) {
      btn.removeAttribute('onclick');
    }

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (typeof window.mostrarSiguienteSubtab === 'function') {
        try {
          window.mostrarSiguienteSubtab();
        } catch (err) {
          console.error('mostrarSiguienteSubtab error:', err);
          // fallback: avanzar mediante clic en el siguiente .subtab-button
          const buttons = Array.from(document.querySelectorAll('.subtab-button'));
          let idx = buttons.findIndex(b => b.classList.contains('active') || b.getAttribute('aria-selected') === 'true');
          if (idx === -1) {
            const sections = Array.from(document.querySelectorAll('.subtab-content'));
            const visible = sections.find(s => getComputedStyle(s).display !== 'none');
            if (visible) idx = buttons.findIndex(b => (b.getAttribute('onclick') || '').includes(visible.id));
          }
          const next = buttons[idx + 1];
          if (next) { next.click(); try { next.focus({ preventScroll: true }); } catch (e) { next.focus(); } }
        }
      } else {
        // fallback idéntico al anterior
        const buttons = Array.from(document.querySelectorAll('.subtab-button'));
        let idx = buttons.findIndex(b => b.classList.contains('active') || b.getAttribute('aria-selected') === 'true');
        if (idx === -1) {
          const sections = Array.from(document.querySelectorAll('.subtab-content'));
          const visible = sections.find(s => getComputedStyle(s).display !== 'none');
          if (visible) idx = buttons.findIndex(b => (b.getAttribute('onclick') || '').includes(visible.id));
        }
        const next = buttons[idx + 1];
        if (next) { next.click(); try { next.focus({ preventScroll: true }); } catch (e) { next.focus(); } }
      }
    });
  });
});
(function () {
  // Selecciona una subtab por su id (muestra sección y actualiza botones)
  function selectSubtabById(id) {
    const buttons = Array.from(document.querySelectorAll('.subtabs .subtab-button'));
    const sections = Array.from(document.querySelectorAll('.subtab-content'));
    const targetSection = document.getElementById(id);
    if (!targetSection) return;

    // Mostrar/ocultar secciones
    sections.forEach(s => {
      s.style.display = s.id === id ? 'block' : 'none';
    });

    // Actualizar estado de botones (active / aria)
    buttons.forEach(btn => {
      // intentar identificar botón por atributo onclick que contiene el id
      const onclickAttr = btn.getAttribute('onclick') || '';
      const isMatch = onclickAttr.includes("'" + id + "'") || onclickAttr.includes('"' + id + '"');
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      btn.tabIndex = isMatch ? 0 : -1;
    });

    // Llevar foco al botón activo (mejora accesibilidad)
    const activeBtn = document.querySelector('.subtabs .subtab-button.active');
    if (activeBtn) activeBtn.focus({ preventScroll: true });

    // Actualizar navegación (mostrar/ocultar botones Prev/Next si los tienes)
    const sectionsArr = sections;
    const idx = sectionsArr.findIndex(s => s.id === id);
    const lastBtnWrap = document.getElementById('last-section-btn');
    const nextBtnWrap = document.getElementById('next-section-btn');
    if (lastBtnWrap) lastBtnWrap.style.display = idx > 0 ? 'block' : 'none';
    if (nextBtnWrap) nextBtnWrap.style.display = idx < sectionsArr.length - 1 ? 'block' : 'none';
  }

  // Exponer openSubTab para que los botones con onclick sigan funcionando
  window.openSubTab = function (event, id) {
    // si se llama desde un click, evitar comportamiento por defecto
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    selectSubtabById(id);
  };

  // Avanza a la siguiente subtab (usado por tu botón "Next")
  window.mostrarSiguienteSubtab = function () {
    const buttons = Array.from(document.querySelectorAll('.subtab-button'));
    if (!buttons.length) return;

    const sections = Array.from(document.querySelectorAll('.subtab-content'));
    // Encontrar la sección visible
    const visible = sections.find(s => getComputedStyle(s).display !== 'none');

    // Intentar deducir índice activo a partir de la sección visible
    let activeIndex = -1;
    if (visible) {
      activeIndex = buttons.findIndex(b => {
        const onclick = b.getAttribute('onclick') || '';
        return onclick.includes("'" + visible.id + "'") || onclick.includes('"' + visible.id + '"');
      });
    }

    // Si no se pudo deducir, buscar por clase 'active' o aria-selected
    if (activeIndex === -1) {
      activeIndex = buttons.findIndex(b => b.classList.contains('active') || b.getAttribute('aria-selected') === 'true');
    }

    const nextIndex = activeIndex + 1;
    if (nextIndex < buttons.length) {
      const nextBtn = buttons[nextIndex];

      // Intentar extraer el id objetivo del atributo onclick
      const onclickAttr = nextBtn.getAttribute('onclick') || '';
      const match = onclickAttr.match(/['"]([^'"]+)['"]/g);
      let targetId = null;
      if (match && match.length) {
        // tomar la última coincidencia (suele ser el id)
        const last = match[match.length - 1];
        targetId = last.replace(/^['"]|['"]$/g, '');
      }

      // Preferir openSubTab si está definida (preserva lógica existente)
      if (typeof window.openSubTab === 'function' && targetId) {
        window.openSubTab(null, targetId);
      } else {
        nextBtn.click();
      }

      try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }
    }

    // Actualizar UI si estas funciones existen en el archivo
    if (typeof actualizarBarraProgreso === 'function') actualizarBarraProgreso();
    if (typeof actualizarBotonesNavegacion === 'function') actualizarBotonesNavegacion();
  };

  // Va a la subtab anterior (si necesitas el botón "Last")
  window.mostrarSubtabAnterior = function () {
    const sections = Array.from(document.querySelectorAll('.subtab-content'));
    if (!sections.length) return;
    let currentIndex = sections.findIndex(s => getComputedStyle(s).display !== 'none');
    if (currentIndex === -1) currentIndex = 0;
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      selectSubtabById(sections[prevIndex].id);
    }
  };

  // Inicializar: si no hay ninguna visible, mostrar la primera
  document.addEventListener('DOMContentLoaded', () => {
    const anyVisible = Array.from(document.querySelectorAll('.subtab-content')).some(s => getComputedStyle(s).display !== 'none');
    if (!anyVisible) {
      const first = document.querySelector('.subtab-content');
      if (first) selectSubtabById(first.id);
    }
  });
})();

/* Utility: Fisher‑Yates shuffle */
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* Modificado: setupClickWords() ahora baraja las palabras al iniciar y asegura responsive */
function setupClickWords() {
  const options = document.getElementById('wordOptions');
  const dropZones = Array.from(document.querySelectorAll('#sentenceBox .drop-zone'));
  if (!options || !dropZones.length) return;

  // Limpiar drop zones y devolver palabras a options
  dropZones.forEach(z => {
    if (z.firstElementChild && z.firstElementChild.classList.contains('draggable')) {
      options.appendChild(z.firstElementChild);
    }
    // reset visual
    z.style.borderColor = ''; 
    z.style.background = '';
  });

  // Obtener nodos palabra actuales, barajarlos y reinsertar
  const words = Array.from(options.querySelectorAll('.draggable'));
  if (words.length) {
    const texts = words.map(w => w.textContent.trim());
    const shuffled = shuffleArray(texts.slice()); // shuffle copy of array

    // Vaciar contenedor y crear/mover elementos en nuevo orden
    options.innerHTML = '';
    shuffled.forEach(text => {
      // intentar reusar elemento existente con mismo texto, si no crear uno nuevo
      const existing = words.find(w => w.textContent.trim() === text && !w.__used);
      let el;
      if (existing) {
        el = existing;
        existing.__used = true; // marcar como usado para no duplicar
      } else {
        el = document.createElement('div');
        el.className = 'draggable';
        el.draggable = true;
        el.style.cssText = "background: #00ccff; color: white; padding: 10px 15px; border-radius: 8px; cursor: move; user-select: none; font-weight: bold;";
        el.textContent = text;
      }
      options.appendChild(el);
    });
    // limpiar marcas temporales
    words.forEach(w => delete w.__used);
  }

  // Asignar handlers a cada palabra (colocar con click / teclado)
  Array.from(options.querySelectorAll('.draggable')).forEach(el => {
    el.classList.remove('placed');
    el.tabIndex = 0;
    el.onclick = onWordOptionClick;
    el.onkeydown = function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onWordOptionClick.call(el, e);
      }
    };
    // accessible role
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'word option ' + el.textContent.trim());
  });

  // Ocultar mensaje/btn retry al iniciar
  const result = document.getElementById('dragResult');
  if (result) { result.textContent = ''; result.className = 'message-result'; }
  const retry = document.querySelector('.retry-btn');
  if (retry) retry.style.display = 'none';
}

/* Cuando se pulsa Try again, volver a inicializar y re-barajar */
window.setupClickWords = setupClickWords;
document.addEventListener('DOMContentLoaded', () => {
  try { setupClickWords(); } catch (e) { /* silencioso si no existe el bloque */ }
});
(function initB1SpeakingPhrases() {
  function setFraseObjetivo() {
    document.querySelectorAll('article.activity-card[data-dialogos]').forEach(article => {
      try {
        const raw = article.getAttribute('data-dialogos');
        if (!raw) return;
        const dialogs = JSON.parse(raw);
        if (!Array.isArray(dialogs) || !dialogs.length) return;
        const span = article.querySelector('.fraseObjetivo');
        if (!span) return;
        const first = dialogs[0];
        span.textContent = (first && (first.pregunta || first.respuesta)) ? (first.pregunta || first.respuesta) : '';
      } catch (err) {
        // silencioso: no romper otras funciones
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setFraseObjetivo);
  } else {
    setFraseObjetivo();
  }
})();

// === LOGOUT ESTUDIANTE (mejorado: busca index.html en varios niveles y redirige) ===
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtnStudent');
  if (!logoutBtn || logoutBtn.__logoutAttached) return;
  logoutBtn.__logoutAttached = true;

  async function findIndexAndRedirect() {
    // rutas candidatas (desde Levels/b1): primero las relativas más probables
    const candidates = [
      '../../index.html', // desde Levels/b1 -> Página inglés 2.0 root
      '../index.html',    // desde Levels -> (por si el script estuviera en Levels)
      '/index.html',      // raíz del servidor
      'index.html'        // misma carpeta (fallback)
    ];

    for (const path of candidates) {
      try {
        // HEAD puede fallar en file:// — usar GET silencioso si HEAD no permitido
        const res = await fetch(path, { method: 'HEAD', cache: 'no-store' });
        if (res && res.ok) {
          window.location.replace(path);
          return;
        }
      } catch (e) {
        // intentar con GET como fallback
        try {
          const res2 = await fetch(path, { method: 'GET', cache: 'no-store' });
          if (res2 && res2.ok) {
            window.location.replace(path);
            return;
          }
        } catch (e2) {
          // seguir a la siguiente candidata
        }
      }
    }

    // Si ninguna candidata existe, usar el fallback más probable
    window.location.replace('../../index.html');
  }

  logoutBtn.addEventListener('click', (ev) => {
    ev.preventDefault();
    // limpiar datos de sesión/local si corresponde
    try { localStorage.removeItem('sesionEstudiante'); } catch (e) {}
    try { localStorage.removeItem('emailEstudianteActivo'); } catch (e) {}
    try { sessionStorage.removeItem('emailEstudianteActivo'); } catch (e) {}

    // busca index.html y redirige
    findIndexAndRedirect();
  });
});

// =============================================
// SISTEMA DE PROGRESO POR EMAIL/GMAIL – VERSIÓN 100% FUNCIONAL Y SIN ERRORES
// =============================================

// 1. Detectar email del usuario logueado
function getCurrentUserEmail() {
  return localStorage.getItem('userEmail') ||
         localStorage.getItem('currentUser') ||
         sessionStorage.getItem('userEmail') ||
         null;
}

// 2. Guardar progreso (SE LLAMA DESDE TODAS LAS ACTIVIDADES)
function guardarProgreso(seccion, actividadId) {
  const email = getCurrentUserEmail();
  if (!email) return;  // Silencioso: no hay login → no guarda

  try {
    let progreso = JSON.parse(localStorage.getItem('progresoPorEmail') || '{}');

    // Crear usuario si no existe
    if (!progreso[email]) {
      progreso[email] = {};
    }

    // Solo guardar si aún no estaba completada
    if (!progreso[email][actividadId]) {
      progreso[email][actividadId] = {
        completada: true,
        fecha: new Date().toLocaleDateString('es-ES'),
        hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      };

      // Guardar en localStorage
      localStorage.setItem('progresoPorEmail', JSON.stringify(progreso));

      // Marcar visualmente con check verde
      marcarComoCompletada(actividadId);
    }
  } catch (e) {
    // Nunca rompe la página
    console.error("Error al guardar progreso:", e);
  }
}

// 3. Marcar actividad con check verde
function marcarComoCompletada(actividadId) {
  const selectores = [
    `[data-actividad-id="${actividadId}"]`,
    `[data-actividad-id*="${actividadId}"]`,
    `#${actividadId}`,
    `.activity-card`
  ];

  let card = null;
  for (const sel of selectores) {
    const found = document.querySelector(sel);
    if (found && (found.querySelector('button') || found.textContent.includes(actividadId))) {
      card = found;
      break;
    }
  }

  if (card && !card.querySelector('.check-completado')) {
    const check = document.createElement('div');
    check.className = 'check-completado';
    check.innerHTML = 'Checkmark';
    check.style.cssText = `
      position: absolute;
      top: 10px; right: 10px;
      width: 40px; height: 40px;
      background: #10b981;
      color: white;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: bold; font-size: 24px;
      box-shadow: 0 4px 15px rgba(16,185,129,0.5);
      z-index: 1000;
      animation: pop 0.5s ease-out;
    `;
    card.style.position = 'relative';
    card.appendChild(check);
  }
}

// 4. Cargar progreso al abrir la página
function cargarProgresoDelUsuario() {
  const email = getCurrentUserEmail();
  if (!email) return;

  try {
    const progreso = JSON.parse(localStorage.getItem('progresoPorEmail') || '{}');
    const datos = progreso[email];

    if (datos) {
      Object.keys(datos).forEach(id => {
        marcarComoCompletada(id);
      });
    }
  } catch (e) {
    console.error("Error cargando progreso:", e);
  }
}

// Animación del check
const styleCheck = document.createElement('style');
styleCheck.textContent = `
  @keyframes pop {
    0% { transform: scale(0) rotate(-180deg); opacity: 0; }
    60% { transform: scale(1.3); }
    100% { transform: scale(1); opacity: 1; }
  }
`;
document.head.appendChild(styleCheck);

// Ejecutar al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  cargarProgresoDelUsuario();
});

// === CARGAR ACTIVIDADES CREADAS POR EL PROFESOR AUTOMÁTICAMENTE ===
document.addEventListener('DOMContentLoaded', () => {
  const nivelActual = document.body.dataset.nivel || (location.pathname.includes('/b1plus') ? 'B1+' : location.pathname.includes('/b2') ? 'B2' : 'B1');
  const actividadesGlobales = JSON.parse(localStorage.getItem('actividadesGlobales') || '{}');
  const actividadesDelNivel = actividadesGlobales[nivelActual] || {};
  if (!Object.keys(actividadesDelNivel).length) return;

  // Mapa de secciones a IDs de subtab por nivel (ajusta si tus IDs difieren)
  const idMap = {
    'B1':     { 'Grammar':'b1-grammar', 'Listening':'b1-listening', 'Speaking':'b1-speaking', 'Reading':'b1-reading', 'Vocabulary':'b1-vocab' },
    'B1+':    { 'Grammar':'b1plus-grammar', 'Listening':'b1plus-listening', 'Speaking':'b1plus-speaking', 'Reading':'b1plus-reading', 'Vocabulary':'b1plus-vocab' },
    'B2':     { 'Grammar':'b2-grammar', 'Listening':'b2-listening', 'Speaking':'b2-speaking', 'Reading':'b2-reading', 'Vocabulary':'b2-vocab' }
  };
  const map = idMap[nivelActual] || idMap['B1'];

  Object.keys(actividadesDelNivel).forEach(seccion => {
    const sectionId = map[seccion] || (`${nivelActual.toLowerCase().replace('+','plus')}-${seccion.toLowerCase()}`);
    const sectionEl = document.getElementById(sectionId);
    if (!sectionEl) {
      // si no existe la sección, crear botón en la parte superior como fallback (no en la barra)
      let header = document.getElementById('createdActivitiesFallback');
      if (!header) {
        header = document.createElement('div');
        header.id = 'createdActivitiesFallback';
        header.style.padding = '10px';
        header.style.margin = '10px';
        header.style.borderRadius = '8px';
        header.style.background = 'rgba(0,204,255,0.04)';
        const container = document.querySelector('.container') || document.body;
        container.insertBefore(header, container.firstChild);
      }
      actividadesDelNivel[seccion].forEach(nombre => {
        if (!document.getElementById(`created-fallback-${nombre}`)) {
          const btn = document.createElement('button');
          btn.id = `created-fallback-${nombre}`;
          btn.textContent = `${seccion}: ${nombre}`;
          btn.style.margin = '6px';
          btn.style.padding = '6px 10px';
          btn.style.borderRadius = '6px';
          btn.style.border = '1px solid #cfefff';
          btn.style.background = '#fff';
          btn.onclick = () => { alert('Selecciona la sección correspondiente en el menú para ver la actividad.'); };
          header.appendChild(btn);
        }
      });
      return;
    }

    // Crear contenedor dentro de la sección (solo una vez)
    let createdWrap = sectionEl.querySelector('.created-activities-wrap');
    if (!createdWrap) {
      createdWrap = document.createElement('div');
      createdWrap.className = 'created-activities-wrap';
      createdWrap.style.margin = '12px 0 6px';
      createdWrap.style.padding = '10px';
      createdWrap.style.borderRadius = '8px';
      createdWrap.style.background = 'rgba(0,204,255,0.03)';
      createdWrap.innerHTML = `<strong style="color:#00aacc">Activities created by teacher</strong>`;
      sectionEl.appendChild(createdWrap);
    }

    actividadesDelNivel[seccion].forEach(nombre => {
      const safeId = `created-${sectionId}-${nombre}`.replace(/[^a-zA-Z0-9-_]/g,'-');
      if (createdWrap.querySelector(`#${safeId}`)) return; // evitar duplicados

      const item = document.createElement('div');
      item.id = safeId;
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';
      item.style.padding = '8px';
      item.style.marginTop = '8px';
      item.style.borderRadius = '6px';
      item.style.background = '#fff';
      item.style.border = '1px solid #eef9ff';
      item.style.boxShadow = '0 1px 2px rgba(0,0,0,0.03)';

      const title = document.createElement('div');
      title.textContent = nombre;
      title.style.fontSize = '0.95rem';
      title.style.color = '#0b2a3a';

      const openBtn = document.createElement('button');
      openBtn.textContent = 'Open';
      openBtn.style.background = '#00ccff';
      openBtn.style.border = 'none';
      openBtn.style.color = '#003046';
      openBtn.style.padding = '6px 10px';
      openBtn.style.borderRadius = '6px';
      openBtn.style.cursor = 'pointer';
      openBtn.onclick = () => {
        // abrir la subtab y añadir placeholder si no existe
        openSubTab(null, sectionId);
        // si no existe ya la actividad dentro de la sección, añadir placeholder article
        if (!sectionEl.querySelector(`.activity-card[data-actividad-id="${nombre}"]`)) {
          const art = document.createElement('article');
          art.className = 'activity-card';
          art.setAttribute('data-actividad-id', nombre);
          art.style.marginTop = '10px';
          art.innerHTML = `<p><strong>${nombre}</strong></p><p class="message-result">Activity created by the teacher. Implement the activity content.</p>`;
          sectionEl.appendChild(art);
        }
      };

      item.appendChild(title);
      item.appendChild(openBtn);
      createdWrap.appendChild(item);
    });
  });
});

// === RENDER MEJORADO DE ACTIVIDADES CREADAS (dentro de cada sección) ===
document.addEventListener('DOMContentLoaded', () => {
  const nivelActual = document.body.dataset.nivel || (location.pathname.includes('/b1plus') ? 'B1+' : location.pathname.includes('/b2') ? 'B2' : 'B1');
  const actividadesGlobales = JSON.parse(localStorage.getItem('actividadesGlobales') || '{}');
  const actividadesDelNivel = actividadesGlobales[nivelActual] || {};
  if (!Object.keys(actividadesDelNivel).length) return;

  const idMap = {
    'B1':     { 'Grammar':'b1-grammar', 'Listening':'b1-listening', 'Speaking':'b1-speaking', 'Reading':'b1-reading', 'Vocabulary':'b1-vocab' },
    'B1+':    { 'Grammar':'b1plus-grammar', 'Listening':'b1plus-listening', 'Speaking':'b1plus-speaking', 'Reading':'b1plus-reading', 'Vocabulary':'b1plus-vocab' },
    'B2':     { 'Grammar':'b2-grammar', 'Listening':'b2-listening', 'Speaking':'b2-speaking', 'Reading':'b2-reading', 'Vocabulary':'b2-vocab' }
  };
  const map = idMap[nivelActual] || idMap['B1'];

  Object.keys(actividadesDelNivel).forEach(seccion => {
    const sectionId = map[seccion] || (`${nivelActual.toLowerCase().replace('+','plus')}-${seccion.toLowerCase()}`);
    const sectionEl = document.getElementById(sectionId);

    actividadesDelNivel[seccion].forEach(act => {
      const activity = (typeof act === 'string') ? { name: act } : (act || { name: String(act) });
      const safeId = `created-${sectionId}-${(activity.name||'unnamed')}`.replace(/[^a-zA-Z0-9-_]/g,'-');

      // si no existe la sección, ignorar (u opcional fallback)
      if (!sectionEl) return;

      // crear wrapper donde agrupar las actividades si no existe
      let createdWrap = sectionEl.querySelector('.created-activities-wrap');
      if (!createdWrap) {
        createdWrap = document.createElement('div');
        createdWrap.className = 'created-activities-wrap';
        createdWrap.style.margin = '12px 0 6px';
        createdWrap.style.padding = '10px';
        createdWrap.style.borderRadius = '8px';
        createdWrap.style.background = 'rgba(0,204,255,0.03)';
        createdWrap.innerHTML = `<strong style="color:#00aacc">Activities created by teacher</strong>`;
        sectionEl.appendChild(createdWrap);
      }

      if (createdWrap.querySelector(`#${safeId}`)) return;

      const item = document.createElement('div');
      item.id = safeId;
      item.style.display = 'flex';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';
      item.style.padding = '8px';
      item.style.marginTop = '8px';
      item.style.borderRadius = '6px';
      item.style.background = '#fff';
      item.style.border = '1px solid #eef9ff';

      const title = document.createElement('div');
      title.style.display = 'flex';
      title.style.flexDirection = 'column';
      title.style.gap = '4px';

      const nameEl = document.createElement('div');
      nameEl.textContent = activity.name || '(unnamed)';
      nameEl.style.fontSize = '0.95rem';
      nameEl.style.color = '#0b2a3a';

      title.appendChild(nameEl);

      if (activity.question) {
        const qEl = document.createElement('div');
        qEl.textContent = activity.question.length > 120 ? activity.question.slice(0,120) + '…' : activity.question;
        qEl.style.fontSize = '0.85rem';
        qEl.style.color = '#3a5566';
        title.appendChild(qEl);
      }

      const openBtn = document.createElement('button');
      openBtn.textContent = 'Open';
      openBtn.style.background = '#00ccff';
      openBtn.style.border = 'none';
      openBtn.style.color = '#003046';
      openBtn.style.padding = '6px 10px';
      openBtn.style.borderRadius = '6px';
      openBtn.style.cursor = 'pointer';

      openBtn.onclick = () => {
        openSubTab(null, sectionId);
        // si ya existe la card, no duplicar
        if (!sectionEl.querySelector(`.activity-card[data-actividad-id="${activity.name}"]`)) {
          const art = document.createElement('article');
          art.className = 'activity-card';
          art.setAttribute('data-actividad-id', activity.name);
          art.style.marginTop = '10px';

          // si hay question/options, render básico de pregunta de opción múltiple
          if (activity.question && Array.isArray(activity.options)) {
            const optsHtml = activity.options.map((o, idx) => {
              const optId = `opt-${safeId}-${idx}`;
              return `<label style="display:flex;align-items:center;gap:8px;margin:6px 0;">
                        <input type="radio" name="${safeId}-rad" id="${optId}" ${o.correct ? 'data-correct="true"' : ''}>
                        <span>${o.text}</span>
                      </label>`;
            }).join('');
            art.innerHTML = `<h4>${activity.name}</h4>
              <p style="font-weight:600;">${activity.question}</p>
              <div class="created-activity-options">${optsHtml}</div>
              <div style="margin-top:8px;"><button class="check-created-activity" style="background:#10b981;color:#021617;padding:8px 10px;border-radius:6px;border:none;cursor:pointer;">Check</button></div>
              <div class="message-result" style="margin-top:8px;"></div>`;
            // attach check handler
            setTimeout(()=> {
              const checkBtn = art.querySelector('.check-created-activity');
              const msg = art.querySelector('.message-result');
              checkBtn?.addEventListener('click', () => {
                const chosen = art.querySelector('input[type="radio"]:checked');
                if (!chosen) { msg.textContent = 'Select an option'; msg.className = 'message-result error'; return; }
                const ok = chosen.dataset.correct === 'true';
                if (ok) { msg.textContent = 'Correct!'; msg.className = 'message-result success'; }
                else { msg.textContent = 'Not correct. Try again.'; msg.className = 'message-result error'; }
              });
            }, 50);
          } else {
            art.innerHTML = `<h4>${activity.name}</h4><p class="message-result">Activity created by the teacher. Implement the activity content.</p>`;
          }

          sectionEl.appendChild(art);
        }
      };

      item.appendChild(title);
      item.appendChild(openBtn);
      createdWrap.appendChild(item);
    });
  });
});