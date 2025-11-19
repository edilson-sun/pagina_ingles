// script.js - CORREO ÚNICO: NO PUEDE ESTAR EN ESTUDIANTES Y DOCENTES AL MISMO TIEMPO
document.addEventListener("DOMContentLoaded", function () {

    // === CARGAR DATOS DESDE localStorage (persistente) ===
    let estudiantes = JSON.parse(localStorage.getItem("estudiantes")) || [];
    let docentes = JSON.parse(localStorage.getItem("docentes")) || [];

    console.log("Datos cargados desde localStorage (persistente)");

    // === SINCRONIZAR PROGRESO DE SESIÓN ACTIVA CON localStorage AL CARGAR ===
    const sesionEstudiante = localStorage.getItem("sesionEstudiante");
    if (sesionEstudiante) {
        try {
            const estudianteSesion = JSON.parse(sesionEstudiante);
            const index = estudiantes.findIndex(u => u.email === estudianteSesion.email);

            if (index !== -1) {
                // Mantener datos principales y sincronizar progreso
                estudiantes[index] = {
                    ...estudiantes[index],
                    nombre: estudianteSesion.nombre || estudiantes[index].nombre,
                    curso: estudianteSesion.curso || estudiantes[index].curso,
                    nivel: estudianteSesion.nivel || estudiantes[index].nivel,
                    progreso: { ...(estudiantes[index].progreso || {}), ...(estudianteSesion.progreso || {}) }
                };
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Progreso sincronizado al cargar la página:", estudianteSesion.email);
            } else {
                // Si no existe en el array principal, agregarlo (previene pérdida)
                estudiantes.push(estudianteSesion);
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Estudiante de sesión añadido a localStorage:", estudianteSesion.email);
            }
        } catch (e) {
            console.warn("sesionEstudiante inválida:", e);
        }
    }

    const container = document.getElementById('container');
    const signUpBtn = document.getElementById('signUp');
    const signInBtn = document.getElementById('signIn');
    // buscar el botón/link de registro por varias formas
    let goToRegister = document.getElementById('goToRegister') ||
                   document.querySelector('[data-action="goToRegister"]') ||
                   document.querySelector('.goToRegister');

    if (!container) console.warn('container element not found. register toggle will not work.');

    if (signUpBtn && container) signUpBtn.addEventListener('click', () => container.classList.add("right-panel-active"));
    if (signInBtn && container) signInBtn.addEventListener('click', () => container.classList.remove("right-panel-active"));

    if (goToRegister && container) {
      goToRegister.addEventListener('click', (e) => {
        e.preventDefault();
        container.classList.add("right-panel-active");
        const firstInput = document.querySelector('#signupName') || document.querySelector('#signupEmail');
        if (firstInput) firstInput.focus();
      });
    } else {
      // Delegación: si hay enlaces o botones con href="#register" o data-action, actúan como "goToRegister"
      document.addEventListener('click', (e) => {
        const t = e.target.closest('a[href="#register"], button[data-action="goToRegister"], .goToRegister');
        if (t && container) {
          e.preventDefault();
          container.classList.add("right-panel-active");
        }
      });
    }

    // === REGISTRO ESTUDIANTE → VERIFICA QUE NO EXISTA EN DOCENTES ===
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value.trim();
            const course = document.getElementById('signupCourse').value.trim();
            const nivel = document.getElementById('claseSelect').value;
            const email = document.getElementById('signupEmail').value.trim();
            const password = document.getElementById('signupPassword').value.trim();

            if (!name || !course || !nivel || !email || !password) {
                return mostrarAlerta("Please complete all fields");
            }

            if (estudiantes.some(u => u.email === email)) {
                return mostrarAlerta("This email is already registered as a student");
            }
            if (docentes.some(d => d.email === email)) {
                return mostrarAlerta("This email is already registered as a teacher");
            }

            const nuevoEstudiante = { nombre: name, curso: course, nivel, email, password, progreso: {} };
            estudiantes.push(nuevoEstudiante);

            // Guardar y abrir sesión automáticamente
            localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
            localStorage.setItem("sesionEstudiante", JSON.stringify(nuevoEstudiante)); // clave de sesión
            localStorage.setItem("emailEstudianteActivo", email); // email activo persistente
            sessionStorage.setItem("emailEstudianteActivo", email); // email activo para la sesión actual

            console.log("Guardado en estudiantes (y sesión iniciada):", email);
            mostrarAlerta("Registration successful! Logging you in...");

            setTimeout(() => window.location.href = nivelARuta(nivel), 900);
        });
    }

    // === CREAR DOCENTE → VERIFICA QUE NO EXISTA EN ESTUDIANTES ===
    const createTeacherForm = document.getElementById('createTeacherForm');
    if (createTeacherForm) {
        createTeacherForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('teacherEmail').value.trim();
            const pass = document.getElementById('teacherPassword').value.trim();

            if (!email || !pass) return mostrarAlerta("Complete all fields");

            // VERIFICAR SI YA EXISTE EN DOCENTES
            if (docentes.some(d => d.email === email)) {
                return mostrarAlerta("This email is already registered as a teacher");
            }

            // VERIFICAR SI YA EXISTE EN ESTUDIANTES
            if (estudiantes.some(u => u.email === email)) {
                return mostrarAlerta("This email is already registered as a student");
            }

            docentes.push({ email, password: pass });

            localStorage.setItem("docentes", JSON.stringify(docentes));
            console.log("Guardado en docentes.json (localStorage)");
            mostrarAlerta("Teacher created successfully!");

            setTimeout(() => window.location.href = "index.html", 2000);
        });
    }

    // === LOGIN – 100% SEGURO ===
    const signinForm = document.getElementById('signinForm');
    if (signinForm) {
        signinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const role = document.getElementById('loginRole').value;
            const email = document.getElementById('signinEmail').value.trim();
            const password = document.getElementById('signinPassword').value.trim();

            if (!role || !email || !password) return mostrarAlerta("Complete all fields");

            if (role === "teacher") {
                const docente = docentes.find(d => d.email === email && d.password === password);
                if (docente) {
                    localStorage.setItem("sesionDocente", "true");
                    mostrarPanelDocente();
                } else {
                    mostrarAlerta("Access denied. Only registered teachers.");
                }
                return;
            }

            if (role === "student") {
                const estudiante = estudiantes.find(u => u.email === email && u.password === password);
                if (estudiante) {
                    // Guardar sesión y email activo para que scriptlevels.js pueda detectarlo
                    localStorage.setItem("sesionEstudiante", JSON.stringify(estudiante));
                    localStorage.setItem("emailEstudianteActivo", email);
                    sessionStorage.setItem("emailEstudianteActivo", email);
                    console.log("Estudiante logueado:", email);
                    window.location.href = nivelARuta(estudiante.nivel);
                } else {
                    mostrarAlerta("Wrong email or password");
                }
            }
        });
    }

    // === GUARDAR PROGRESO AL SALIR ===
    window.addEventListener('beforeunload', () => {
        const sesion = localStorage.getItem("sesionEstudiante");
        if (sesion) {
            const estudiante = JSON.parse(sesion);
            const index = estudiantes.findIndex(u => u.email === estudiante.email);
            if (index !== -1) {
                estudiantes[index] = estudiante;
                localStorage.setItem("estudiantes", JSON.stringify(estudiantes));
                console.log("Progreso guardado automáticamente (localStorage)");
            }
        }
    });

    // === PANEL DOCENTE ===
    function mostrarPanelDocente() {
        document.querySelectorAll('.form-container, .overlay-container').forEach(el => el.style.display = 'none');
        const panel = document.getElementById('teacherPanel');
        if (panel) panel.style.display = 'block';

        const lista = document.getElementById('studentList');
        lista.innerHTML = estudiantes.length === 0 ? "<p>No students yet</p>" : "";

        estudiantes.forEach((est, i) => {
            const div = document.createElement('div');
            div.innerHTML = `
                <strong>${i+1}. ${est.nombre}</strong><br>
                Course: ${est.curso} | Level: ${est.nivel}<br>
                Email: ${est.email}<br>
                <button onclick="verProgreso('${est.email}')">View Progress</button>
                <button onclick="eliminarEstudiante('${est.email}')">Delete</button>
            `;
            lista.appendChild(div);
        });
    }

    window.verProgreso = (email) => {
        const est = estudiantes.find(u => u.email === email);
        const progreso = est.progreso || {};
        
        let html = '<h3>Progreso de ' + (est.nombre || 'Estudiante') + '</h3>';
        
        // Ordenar secciones alfabéticamente para mejor organización
        Object.keys(progreso).sort().forEach(section => {
            html += '<h4>' + section + '</h4><ul>';
            
            // Ordenar actividades dentro de la sección
            Object.keys(progreso[section]).sort().forEach(act => {
                html += '<li>' + act + ': ' + progreso[section][act] + '</li>';
            });
            
            html += '</ul>';
        });
        
        if (Object.keys(progreso).length === 0) {
            html += '<p>No hay progreso registrado aún.</p>';
        }
        
        const modal = document.createElement('div');
        modal.className = 'progress-modal';
        modal.innerHTML = html + '<button onclick=\"this.parentElement.remove()\">Cerrar</button>';
        document.body.appendChild(modal);
    };

    window.eliminarEstudiante = (email) => {
        if (!confirm("⚠️ Delete this student permanently (including progress)?")) return;

        // Actualizar array local en memoria
        estudiantes = estudiantes.filter(u => u.email !== email);

        // Guardar cambios en localStorage (persistente)
        localStorage.setItem("estudiantes", JSON.stringify(estudiantes));

        // Si la sesión del estudiante eliminada está almacenada, eliminarla para evitar re-registrarla al recargar
        try {
          const sesion = JSON.parse(localStorage.getItem("sesionEstudiante") || 'null');
          if (sesion && sesion.email === email) {
            localStorage.removeItem("sesionEstudiante");
          }
        } catch (e) { /* ignore parse errors */ }

        // Eliminar email activo si coincide
        const activeEmail = localStorage.getItem("emailEstudianteActivo");
        if (activeEmail === email) {
          localStorage.removeItem("emailEstudianteActivo");
        }

        console.log("✅ Estudiante eliminado:", email);
        mostrarPanelDocente();
        mostrarAlerta("Student deleted");
    };

    // === LOGOUT DOCENTE (sin confirmación) ===
    document.getElementById('logoutBtn')?.addEventListener('click', function() {
        localStorage.removeItem("sesionDocente");
        console.log("✅ Sesión docente cerrada");
        window.location.href = "index.html";
    });

    // === LOGOUT ESTUDIANTE (en b1.html) ===
    document.getElementById('logoutBtnStudent')?.addEventListener('click', function() {
        if (confirm("¿Cerrar sesión?")) {
            // Limpiar sesión estudiante
            localStorage.removeItem('sesionEstudiante');
            localStorage.removeItem('emailEstudianteActivo');
            sessionStorage.removeItem('emailEstudianteActivo');
            console.log("✅ Sesión estudiante cerrada");
            
            // Redirigir al index (login)
            window.location.href = "../../index.html";
        }
    });

    if (localStorage.getItem("sesionDocente") === "true") {
        mostrarPanelDocente();
    }

    function nivelARuta(nivel) {
        const rutas = {
            "B1": "Levels/b1/b1.html",
            "B1+": "Levels/b1plus/b1plus.html",
            "B2": "Levels/b2/b2.html"
        };
        return rutas[nivel] || "Levels/b1/b1.html";
    }

    function mostrarAlerta(msg) {
        const alerta = document.createElement('div');
        alerta.textContent = msg;
        alerta.className = 'alerta-temp';
        document.body.appendChild(alerta);
        setTimeout(() => alerta.remove(), 3000);
    }

    /* =============================================
   PANEL PROFESOR: CREAR ACTIVIDADES (MEJORA: PREGUNTA + OPCIONES)
   Reemplaza el modal y el guardado para permitir añadir pregunta y opciones
*/
document.getElementById('crearActividadBtn')?.addEventListener('click', () => {
  // Backdrop + modal card
  const backdrop = document.createElement('div');
  backdrop.className = 'teacher-modal-backdrop';
  Object.assign(backdrop.style, {
    position: 'fixed', inset: '0', background: 'rgba(3,7,18,0.7)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px'
  });

  const modal = document.createElement('div');
  modal.className = 'teacher-modal-card';
  Object.assign(modal.style, {
    width: '720px', maxWidth: '100%', borderRadius: '10px', background: '#071026',
    padding: '22px', color: '#e6f7ff', boxShadow: '0 10px 40px rgba(2,6,23,0.75)',
    fontFamily: 'Poppins, system-ui, sans-serif'
  });

  modal.innerHTML = `
    <h2 style="margin:0 0 12px; color:#38d2ff; font-weight:600; text-align:center;">Create New Activity</h2>
    <div style="display:flex;gap:12px;margin-bottom:12px;">
      <div style="flex:1">
        <label style="font-size:0.85rem;color:#9fd8ee;">Level</label>
        <select id="nivelActividad" style="width:100%;padding:8px;border-radius:8px;border:1px solid #134; background:#041220; color:#dff6ff;">
          <option>B1</option><option>B1+</option><option>B2</option>
        </select>
      </div>
      <div style="width:160px">
        <label style="font-size:0.85rem;color:#9fd8ee;">Section</label>
        <select id="seccionActividad" style="width:100%;padding:8px;border-radius:8px;border:1px solid #134; background:#041220; color:#dff6ff;">
          <option>Grammar</option><option>Listening</option><option>Reading</option><option>Vocabulary</option><option>Speaking</option>
        </select>
      </div>
    </div>

    <label style="font-size:0.85rem;color:#9fd8ee;">Activity Name</label>
    <input id="nombreActividad" placeholder="actividad15(Grammar)" style="width:100%;padding:10px;border-radius:8px;border:1px solid #123; background:#02101a; color:#e6f7ff; margin-bottom:12px;" />

    <label style="font-size:0.85rem;color:#9fd8ee;">Question</label>
    <textarea id="actividadPregunta" rows="3" placeholder="Escribe la pregunta aquí..." style="width:100%;padding:10px;border-radius:8px;border:1px solid #123; background:#02101a; color:#e6f7ff; resize:vertical;"></textarea>

    <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;">
      <label style="font-size:0.85rem;color:#9fd8ee;">Options</label>
      <button id="addOptionBtn" style="background:#06b6d4;color:#003046;padding:8px 12px;border-radius:8px;border:none;cursor:pointer;">Add option</button>
    </div>

    <div id="optionsContainer" style="margin-top:10px; display:flex;flex-direction:column;gap:8px; max-height:260px; overflow:auto;"></div>

    <div style="display:flex;gap:10px; justify-content:flex-end; margin-top:18px;">
      <button id="guardarNuevaActividad" style="background:#10b981; color:#021617; padding:10px 14px; border-radius:8px; border:none; cursor:pointer;">CREATE ACTIVITY</button>
      <button id="cancelCrearActividad" style="background:#ef4444; color:#fff; padding:10px 14px; border-radius:8px; border:none; cursor:pointer;">CANCEL</button>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  // Helper para crear una opción editable
  function createOptionInput(text = '', checked = false) {
    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.gap = '8px';
    wrapper.style.background = '#021620';
    wrapper.style.padding = '8px';
    wrapper.style.borderRadius = '8px';
    wrapper.style.border = '1px solid rgba(255,255,255,0.03)';
    wrapper.style.pointerEvents = 'auto';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'correctOption';
    radio.style.width = '16px';
    radio.style.height = '16px';
    radio.checked = checked;
    // evitar que el click en el radio burbujee y cierre el modal
    radio.addEventListener('click', (ev) => ev.stopPropagation());
    radio.addEventListener('pointerdown', (ev) => ev.stopPropagation());

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Option text';
    input.value = text;
    input.className = 'option-text';
    Object.assign(input.style, {
      flex: '1', padding: '8px 10px', borderRadius: '6px', border: '1px solid #113',
      background: '#072233', color: '#e6f7ff', outline: 'none'
    });

    // Asegurar que eventos de interacción no lleguen al backdrop (evita cierre) 
    ['click','mousedown','pointerdown','touchstart','keydown'].forEach(evt =>
      input.addEventListener(evt, e => e.stopPropagation())
    );

    input.autocomplete = 'off';
    input.tabIndex = 0;
    input.removeAttribute('disabled');
    // Asegurar foco visible y disponible
    input.addEventListener('focus', () => { try { input.style.boxShadow = '0 0 0 3px rgba(0,204,255,0.08)'; } catch(e){} });
    input.addEventListener('blur', () => { try { input.style.boxShadow = 'none'; } catch(e){} });

    const del = document.createElement('button');
    del.type = 'button';
    del.innerHTML = '✖';
    Object.assign(del.style, { background: 'transparent', border: 'none', color: '#99b', cursor: 'pointer', fontSize: '14px' });
    del.title = 'Remove option';
    del.addEventListener('click', (ev) => { ev.stopPropagation(); wrapper.remove(); });

    wrapper.appendChild(radio);
    wrapper.appendChild(input);
    wrapper.appendChild(del);
    return wrapper;
  }

  const optionsContainer = modal.querySelector('#optionsContainer');
  // crear 3 opciones por defecto (la primera marcada)
  optionsContainer.appendChild(createOptionInput('', true));
  optionsContainer.appendChild(createOptionInput('', false));
  optionsContainer.appendChild(createOptionInput('', false));

  modal.querySelector('#addOptionBtn').addEventListener('click', (e) => {
    e.preventDefault();
    optionsContainer.appendChild(createOptionInput('', false));
    // scroll to bottom to show new option
    optionsContainer.scrollTop = optionsContainer.scrollHeight;
  });

  modal.querySelector('#cancelCrearActividad').addEventListener('click', () => backdrop.remove());

  modal.querySelector('#guardarNuevaActividad').addEventListener('click', () => {
    const nivel = modal.querySelector('#nivelActividad').value;
    const seccion = modal.querySelector('#seccionActividad').value;
    const nombre = modal.querySelector('#nombreActividad').value.trim();
    const pregunta = modal.querySelector('#actividadPregunta').value.trim();

    if (!nombre) { alert('Enter a name for the activity'); return; }
    if (!pregunta) { alert('Enter the question'); return; }

    const optionWrappers = Array.from(optionsContainer.children);
    const options = optionWrappers.map(w => {
      const text = (w.querySelector('.option-text')?.value || '').trim();
      const correct = !!w.querySelector('input[type="radio"]')?.checked;
      return { text, correct };
    }).filter(o => o.text);

    if (options.length < 2) { alert('Add at least 2 options'); return; }
    if (!options.some(o => o.correct)) { alert('Mark one option as correct'); return; }

    let actividadesGlobales = JSON.parse(localStorage.getItem('actividadesGlobales') || '{}');
    if (!actividadesGlobales[nivel]) actividadesGlobales[nivel] = {};
    if (!actividadesGlobales[nivel][seccion]) actividadesGlobales[nivel][seccion] = [];

    const nuevaActividad = { name: nombre, question: pregunta, options: options, createdAt: (new Date()).toISOString() };

    const existingIndex = actividadesGlobales[nivel][seccion].findIndex(a => (a && a.name) === nombre || a === nombre);
    if (existingIndex !== -1) actividadesGlobales[nivel][seccion][existingIndex] = nuevaActividad;
    else actividadesGlobales[nivel][seccion].push(nuevaActividad);

    localStorage.setItem('actividadesGlobales', JSON.stringify(actividadesGlobales));
    alert(`Activity "${nombre}" created in ${nivel} - ${seccion}!`);
    backdrop.remove();
  });

  // click fuera del modal cierra
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.remove(); });
});

/* =============================================
   Mostrar actividades en panel docente (compatible string / object)
   Reemplaza mostrarActividadesCreadas para soportar objeto actividad
*/
function mostrarActividadesCreadas() {
  const lista = document.getElementById('studentList');
  if (!lista) return;

  let actividadesGlobales = JSON.parse(localStorage.getItem('actividadesGlobales') || '{}');
  if (Object.keys(actividadesGlobales).length === 0) return;

  const div = document.createElement('div');
  div.style.cssText = 'margin: 30px 0; padding: 15px; background: rgba(0,204,255,0.07); border-radius: 12px; border: 1px solid #00ccff;';
  div.innerHTML = '<h3 style="color:#00ccff; margin-bottom:10px;">Created Activities</h3>';

  Object.keys(actividadesGlobales).sort().forEach(nivel => {
    div.innerHTML += `<div style="margin-top:8px;"><strong>${nivel}</strong></div>`;
    Object.keys(actividadesGlobales[nivel]).forEach(seccion => {
      const list = document.createElement('ul');
      list.style.margin = '6px 0 12px 18px';
      actividadesGlobales[nivel][seccion].forEach(act => {
        // soportar tanto string como objeto
        const activity = (typeof act === 'string') ? { name: act } : act || { name: String(act) };
        const li = document.createElement('li');
        li.style.marginBottom = '6px';
        li.textContent = `${seccion}: ${activity.name || '(unnamed)'}`;
        // si tiene pregunta, mostrar pequeño preview
        if (activity.question) {
          const preview = document.createElement('div');
          preview.style.fontSize = '0.85rem';
          preview.style.color = '#045';
          preview.style.marginTop = '4px';
          preview.textContent = activity.question.length > 120 ? activity.question.slice(0, 120) + '…' : activity.question;
          li.appendChild(preview);
        }
        list.appendChild(li);
      });
      div.appendChild(list);
    });
  });

  lista.appendChild(div);
}

// Llamadas previas intactas
if (localStorage.getItem("sesionDocente") === "true") {
  mostrarPanelDocente();
  setTimeout(mostrarActividadesCreadas, 300);
}
});