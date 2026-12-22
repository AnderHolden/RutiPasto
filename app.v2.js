/**
 * RutiPasto v2.0 — Controlador Principal (Experiencia Estilo Uber + SETPasto Offline)
 * Planeador semántico Origen -> Destino para las 23 rutas (Estratégicas y Complementarias),
 * mapa minimalista estilo Uber (Daylight & Obsidian Night), fijado de pin en mapa,
 * catálogo completo IDA/RETORNO, alertas comunitarias en Supabase y PWA 100% offline.
 */

const AppState = {
    rutas: [],
    lugares: [],
    rutaSeleccionada: null,
    sentidoActivo: 'IDA',
    filtroCatalogo: 'TODAS',
    filtroCatalogoTexto: '',

    // Estado del Planeador de Viajes estilo Uber
    modoPanel: 'TRIP',         // 'TRIP' | 'CATALOG'
    tripOrigen: null,          // { nombre, subtitulo, lat, lng }
    tripDestino: null,         // { nombre, subtitulo, lat, lng }
    planActual: null,          // Resultado de RutiRouter.planificarViaje
    filtroViaje: 'TODAS',      // 'TODAS' | 'ESTRATEGICA' | 'COMPLEMENTARIA' | 'TRANSBORDO'
    opcionViajeActiva: null,   // Opción de bus seleccionada en el selector estilo Uber
    vistaViaje: 'IDLE',        // 'IDLE' | 'NEARBY' | 'RESULTS' | 'STEPS'
    campoActivoAC: null,       // 'ORIGEN' | 'DESTINO' | null
    pickerActivo: null,        // 'ORIGEN' | 'DESTINO' | null
    pickerCoordActual: null,   // Punto resuelto en tiempo real bajo el pin central

    // Capas de Leaflet
    mapa: null,
    tileLayerActual: null,
    tileFallbackUsado: false,
    capaRutasTodas: null,
    capaViajeFondo: null,
    capaViajeActivo: null,
    capaParadas: null,
    capaAlertas: null,
    marcadorUsuario: null,
    circuloUsuario: null,
    marcadoresParadasMap: new Map(),
    boundsActuales: null,

    // UI y PWA
    sheetState: 'half',        // 'compact' | 'half' | 'full'
    deferredPrompt: null,
    isOnline: navigator.onLine
};

// Paleta de colores para vista general de las 23 rutas
const COLORES_RUTAS = {
    'C1': '#E11D48', 'C2': '#2563EB', 'C3': '#059669', 'C4': '#D97706',
    'C5': '#7C3AED', 'C6': '#0891B2', 'C7': '#EA580C', 'C8': '#4F46E5',
    'C9': '#16A34A', 'C10': '#C026D3', 'C11': '#0D9488', 'C12': '#9333EA',
    'C13': '#DC2626', 'C14': '#475569', 'C15': '#CA8A04', 'C16': '#0284C7',
    'E1': '#EA580C', 'E2': '#D9480F', 'E3': '#C2410C', 'E4': '#B45309',
    'E5': '#DC2626', 'E6': '#E11D48', 'E7': '#9A3412'
};

// Destinos icónicos de Pasto para acceso rápido estilo Uber
const DESTINOS_POPULARES = [
    { query: 'Plaza de Nariño', icon: '🏛️', label: 'Parque Nariño (Centro)', sub: 'Centro Histórico · Plaza Principal' },
    { query: 'Hospital Departamental', icon: '🏥', label: 'Hospital Departamental (HUDN)', sub: 'Calle 22 Cra 7 · Parque Bolívar' },
    { query: 'Avenida de los Estudiantes', icon: '🛣️', label: 'Avenida de los Estudiantes', sub: 'Carrera 32 · Hospital Infantil / Castilla' },
    { query: 'UDENAR Torobajo', icon: '🎓', label: 'Universidad de Nariño (UDENAR)', sub: 'Sede Torobajo · Norte' },
    { query: 'Unicentro Pasto', icon: '🛍️', label: 'Centro Comercial Unicentro', sub: 'Calle 11 Cra 34 · Panamericana' },
    { query: 'Terminal de Transportes', icon: '🚌', label: 'Terminal de Transportes', sub: 'Carrera 6 · Salida Sur' },
    { query: 'Universidad CESMAG', icon: '🎓', label: 'Universidad CESMAG', sub: 'Carrera 20A Calle 14 · Centro' },
    { query: 'Centro Comercial Único', icon: '🛍️', label: 'Centro Comercial Único', sub: 'Avenida Idema · Calle 22' }
];

const CENTRO_PASTO = [1.2136, -77.2811];
const ZOOM_INICIAL = 13;
const STORAGE_RECENTS_KEY = 'rutipasto_recent_trips_v2';

/* ==========================================================================
   INICIALIZACIÓN PRINCIPAL
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    cargarDatosYMotor();
    inicializarTema();
    inicializarMapa();
    inicializarEventos();
    inicializarGestosSheet();
    renderizarDestinosPopulares();
    renderizarViajesRecientes();
    renderizarCatalogo();
    mostrarVistaInicialMapa();
    registrarPWA();
    actualizarEstadoConexion();
    inicializarAlertasSupabase();
});

function cargarDatosYMotor() {
    AppState.rutas = typeof RUTAS_PASTO !== 'undefined' && Array.isArray(RUTAS_PASTO) ? RUTAS_PASTO : [];
    AppState.lugares = typeof LUGARES_PASTO !== 'undefined' && Array.isArray(LUGARES_PASTO) ? LUGARES_PASTO : [];

    if (typeof RutiRouter !== 'undefined') {
        const stats = RutiRouter.init(AppState.rutas, AppState.lugares);
        console.log(`✓ RutiRouter v2 listo: ${stats.itinerarios} itinerarios direccionales, ${stats.lugaresIndexados} lugares indexados.`);
    } else {
        console.error('Error: router.js no está cargado.');
    }
}

/* ==========================================================================
   MAPA LEAFLET ESTILO UBER (CARTO VOYAGER / DARK MATTER + FALLBACK OSM)
   ========================================================================== */

function inicializarMapa() {
    try {
        AppState.mapa = L.map('map', {
            center: CENTRO_PASTO,
            zoom: ZOOM_INICIAL,
            zoomControl: false,
            preferCanvas: true
        });

        // Control de zoom en esquina inferior derecha estilo minimalista
        L.control.zoom({ position: 'bottomright' }).addTo(AppState.mapa);

        aplicarCapaMapaSegunTema();

        // Capas ordenadas de fondo a frente
        AppState.capaRutasTodas = L.featureGroup().addTo(AppState.mapa);
        AppState.capaViajeFondo = L.featureGroup().addTo(AppState.mapa);
        AppState.capaViajeActivo = L.featureGroup().addTo(AppState.mapa);
        AppState.capaParadas = L.featureGroup().addTo(AppState.mapa);
        AppState.capaAlertas = L.featureGroup().addTo(AppState.mapa);

        // Eventos del mapa para el modo "Fijar pin en el mapa"
        AppState.mapa.on('movestart', () => {
            if (AppState.pickerActivo) {
                const pin = document.querySelector('.picker-center-pin');
                if (pin) pin.classList.add('dragging');
            }
        });

        AppState.mapa.on('moveend', () => {
            if (AppState.pickerActivo) {
                const pin = document.querySelector('.picker-center-pin');
                if (pin) pin.classList.remove('dragging');
                actualizarLugarBajoPin();
            }
        });

        // Al tocar el mapa libremente fuera de autocompletado, cerrar sugerencias
        AppState.mapa.on('click', () => {
            cerrarAutocompletado();
        });
    } catch (e) {
        console.error('Error al inicializar Leaflet:', e);
    }
}

function aplicarCapaMapaSegunTema() {
    if (!AppState.mapa) return;

    if (AppState.tileLayerActual) {
        AppState.mapa.removeLayer(AppState.tileLayerActual);
    }

    // OpenStreetMap sin marcas de agua ni API keys, estilizado como mapa Uber
    // (Daylight limpio y Obsidian Night) mediante filtros CSS en .leaflet-tile-pane
    const tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | SETPasto',
        maxZoom: 19,
        minZoom: 11
    });

    tileLayer.addTo(AppState.mapa);
    AppState.tileLayerActual = tileLayer;
}

/**
 * Calcula el padding inteligente de Leaflet para que el viaje y sus etiquetas
 * queden centrados en el área visible sin recortarse ni ocultarse detrás del panel.
 */
function obtenerPaddingMapa() {
    const isDesktop = window.innerWidth >= 900;
    if (isDesktop) {
        return {
            paddingTopLeft: [480, 96],
            paddingBottomRight: [100, 96]
        };
    }
    const sheetEl = document.getElementById('uberPanel');
    const sheetH = sheetEl && AppState.sheetState !== 'full' ? sheetEl.offsetHeight : Math.round(window.innerHeight * 0.56);
    return {
        paddingTopLeft: [72, 92],
        paddingBottomRight: [72, Math.min(sheetH + 44, Math.round(window.innerHeight * 0.65))]
    };
}

function ajustarVistaABounds(bounds) {
    if (!AppState.mapa || !bounds || !bounds.isValid()) return;
    AppState.boundsActuales = bounds;
    const pad = obtenerPaddingMapa();
    AppState.mapa.fitBounds(bounds, {
        ...pad,
        maxZoom: 16,
        animate: true
    });
    const btnRecenter = document.getElementById('btnRecenterTrip');
    if (btnRecenter) btnRecenter.style.display = 'flex';
}

function limpiarCapasRutasYViaje() {
    if (AppState.capaRutasTodas) AppState.capaRutasTodas.clearLayers();
    if (AppState.capaViajeFondo) AppState.capaViajeFondo.clearLayers();
    if (AppState.capaViajeActivo) AppState.capaViajeActivo.clearLayers();
    if (AppState.capaParadas) AppState.capaParadas.clearLayers();
    AppState.marcadoresParadasMap.clear();
    AppState.boundsActuales = null;
    const btnRecenter = document.getElementById('btnRecenterTrip');
    if (btnRecenter) btnRecenter.style.display = 'none';
}

/**
 * Vista inicial limpia estilo Uber: mapa limpio enfocado en Pasto con las 7 rutas
 * Estratégicas dibujadas de forma sutil en el fondo para invitar a planear un viaje.
 */
function mostrarVistaInicialMapa() {
    if (!AppState.mapa) return;
    limpiarCapasRutasYViaje();
    AppState.rutaSeleccionada = null;

    AppState.rutas.forEach((ruta) => {
        const coords = ruta.coordenadasIda || [];
        if (!coords.length) return;
        const esEst = ruta.tipo === 'Estratégica';
        const line = L.polyline(coords, {
            color: esEst ? '#EA580C' : '#0284C7',
            weight: esEst ? 3 : 2,
            opacity: esEst ? 0.34 : 0.16,
            interactive: true
        });

        line.on('click', () => {
            cambiarModoPanel('CATALOG');
            seleccionarRutaCatalogo(ruta.id, 'IDA');
        });

        AppState.capaRutasTodas.addLayer(line);
    });

    const isDesktop = window.innerWidth >= 900;
    const center = isDesktop ? [1.2136, -77.291] : [1.201, -77.2811];
    AppState.mapa.setView(center, isDesktop ? ZOOM_INICIAL : 12, { animate: true });
}

/**
 * Dibuja todas las 23 rutas con colores distintivos y popups interactivos
 */
function mostrarTodasLasRutas() {
    if (!AppState.mapa) return;
    limpiarCapasRutasYViaje();
    AppState.rutaSeleccionada = null;

    const routePanel = document.getElementById('routePanel');
    const catalogList = document.getElementById('catalogListState');
    if (routePanel) routePanel.style.display = 'none';
    if (catalogList) catalogList.style.display = 'flex';

    AppState.rutas.forEach((ruta) => {
        const coords = ruta.coordenadasIda && ruta.coordenadasIda.length > 0
            ? ruta.coordenadasIda
            : ruta.coordenadasRetorno;

        if (!coords || coords.length === 0) return;

        const color = COLORES_RUTAS[ruta.id] || '#EA580C';
        const polyline = L.polyline(coords, {
            color,
            weight: ruta.tipo === 'Estratégica' ? 4.5 : 3.2,
            opacity: 0.82,
            smoothFactor: 1
        });

        polyline.bindPopup(`
            <div style="text-align: center; min-width: 155px; padding: 4px 2px;">
                <div style="display:flex; align-items:center; justify-content:center; gap:6px; margin-bottom:4px;">
                    <span style="background:${color}; color:#fff; font-weight:900; font-size:0.85rem; padding:2px 8px; border-radius:6px;">${ruta.id}</span>
                    <span style="font-size:0.74rem; font-weight:700; opacity:0.75;">${ruta.tipo}</span>
                </div>
                <div style="font-size:0.82rem; font-weight:700; margin-bottom:8px;">${ruta.origen} ↔ ${ruta.destino}</div>
                <button onclick="abrirRutaDesdeMapa('${ruta.id}')" style="background:#000; color:#fff; border:none; padding:6px 12px; border-radius:8px; cursor:pointer; font-weight:800; font-size:0.78rem;">Ver paradas</button>
            </div>
        `);

        AppState.capaRutasTodas.addLayer(polyline);
    });

    if (window.innerWidth < 900) {
        establecerEstadoSheet('compact');
    }

    const isDesktop = window.innerWidth >= 900;
    AppState.mapa.setView(isDesktop ? [1.2136, -77.291] : CENTRO_PASTO, 13, { animate: true });
    mostrarToast('Mostrando las 23 rutas SETPasto en el mapa');
}

window.abrirRutaDesdeMapa = function (rutaId) {
    cambiarModoPanel('CATALOG');
    seleccionarRutaCatalogo(rutaId, 'IDA');
};

/* ==========================================================================
   PLANEADOR DE VIAJES ESTILO UBER (ORIGEN -> DESTINO)
   ========================================================================== */

function cambiarModoPanel(modo) {
    AppState.modoPanel = modo;
    const tabTrip = document.getElementById('tabTripPlanner');
    const tabCat = document.getElementById('tabCatalog');
    const viewTrip = document.getElementById('viewTripPlanner');
    const viewCat = document.getElementById('viewCatalog');

    const esViaje = modo === 'TRIP';
    if (tabTrip) {
        tabTrip.classList.toggle('active', esViaje);
        tabTrip.setAttribute('aria-selected', String(esViaje));
    }
    if (tabCat) {
        tabCat.classList.toggle('active', !esViaje);
        tabCat.setAttribute('aria-selected', String(!esViaje));
    }
    if (viewTrip) viewTrip.classList.toggle('active', esViaje);
    if (viewCat) viewCat.classList.toggle('active', !esViaje);

    cerrarAutocompletado();

    if (esViaje && AppState.opcionViajeActiva) {
        dibujarViajeEnMapa(AppState.opcionViajeActiva);
    }
}

function mostrarSubvistaViaje(vista) {
    AppState.vistaViaje = vista;
    const ids = {
        IDLE: 'plannerIdleState',
        NEARBY: 'plannerNearbyState',
        RESULTS: 'plannerResultsState',
        STEPS: 'plannerStepDetailState'
    };

    Object.entries(ids).forEach(([key, elId]) => {
        const el = document.getElementById(elId);
        if (el) el.style.display = key === vista ? 'block' : 'none';
    });

    const ctaBar = document.getElementById('uberCtaBar');
    if (ctaBar) {
        ctaBar.style.display = vista === 'RESULTS' && AppState.opcionViajeActiva ? 'block' : 'none';
    }

    const btnClearTrip = document.getElementById('btnClearTrip');
    if (btnClearTrip) {
        btnClearTrip.style.display = AppState.tripOrigen || AppState.tripDestino ? 'inline-flex' : 'none';
    }

    const body = document.getElementById('plannerBody');
    if (body) body.scrollTop = 0;
}

function establecerPuntoViaje(tipo, lugar, autoPlanear = true) {
    const input = document.getElementById(tipo === 'ORIGEN' ? 'inputOrigen' : 'inputDestino');
    const clearBtn = document.getElementById(tipo === 'ORIGEN' ? 'btnClearOrigen' : 'btnClearDestino');
    const row = document.getElementById(tipo === 'ORIGEN' ? 'rowInputOrigen' : 'rowInputDestino');

    if (tipo === 'ORIGEN') {
        AppState.tripOrigen = lugar;
    } else {
        AppState.tripDestino = lugar;
    }

    if (input) input.value = lugar ? lugar.nombre : '';
    if (clearBtn) clearBtn.style.display = lugar ? 'inline-flex' : 'none';
    if (row) row.classList.toggle('has-value', Boolean(lugar));

    const btnClearTrip = document.getElementById('btnClearTrip');
    if (btnClearTrip) {
        btnClearTrip.style.display = AppState.tripOrigen || AppState.tripDestino ? 'inline-flex' : 'none';
    }

    cerrarAutocompletado();

    if (autoPlanear && AppState.tripOrigen && AppState.tripDestino) {
        ejecutarPlaneacionViaje();
    } else if (lugar && AppState.mapa) {
        // Mostrar pin temporal del punto elegido y enfocar
        dibujarPinUnicoTemporal(tipo, lugar);
    }
}

function dibujarPinUnicoTemporal(tipo, lugar) {
    limpiarCapasRutasYViaje();
    const isOrig = tipo === 'ORIGEN';
    const icon = L.divIcon({
        className: 'leaflet-uber-pin',
        html: `<div class="${isOrig ? 'uber-pin-origin' : 'uber-pin-dest'}"></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
    const marker = L.marker([lugar.lat, lugar.lng], { icon });
    marker.bindPopup(`<strong>${isOrig ? 'Origen' : 'Destino'}:</strong> ${escaparHtml(lugar.nombre)}`);
    AppState.capaViajeActivo.addLayer(marker);

    const callout = L.divIcon({
        className: 'leaflet-uber-callout-centered',
        html: `<div class="uber-map-callout">${isOrig ? 'Origen' : 'Destino'} · ${escaparHtml(recortarTexto(lugar.nombre, 22))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
    });
    AppState.capaViajeActivo.addLayer(L.marker([lugar.lat, lugar.lng], { icon: callout, interactive: false }));

    AppState.mapa.setView([lugar.lat, lugar.lng], 15, { animate: true });
}

function limpiarViajeCompleto() {
    AppState.tripOrigen = null;
    AppState.tripDestino = null;
    AppState.planActual = null;
    AppState.opcionViajeActiva = null;
    AppState.filtroViaje = 'TODAS';

    ['inputOrigen', 'inputDestino'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    ['btnClearOrigen', 'btnClearDestino'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    ['rowInputOrigen', 'rowInputDestino'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('has-value');
    });

    cerrarAutocompletado();
    mostrarSubvistaViaje('IDLE');
    mostrarVistaInicialMapa();
}

function invertirOrigenDestino() {
    const temp = AppState.tripOrigen;
    AppState.tripOrigen = AppState.tripDestino;
    AppState.tripDestino = temp;

    establecerPuntoViaje('ORIGEN', AppState.tripOrigen, false);
    establecerPuntoViaje('DESTINO', AppState.tripDestino, false);

    if (AppState.tripOrigen && AppState.tripDestino) {
        ejecutarPlaneacionViaje();
        mostrarToast('Sentido invertido: recalculando rutas reales');
    }
}

/**
 * Ejecuta el motor semántico RutiRouter y muestra el selector de buses estilo Uber
 */
function ejecutarPlaneacionViaje() {
    if (!AppState.tripOrigen || !AppState.tripDestino || typeof RutiRouter === 'undefined') return;

    const plan = RutiRouter.planificarViaje(AppState.tripOrigen, AppState.tripDestino);
    AppState.planActual = plan;
    AppState.filtroViaje = 'TODAS';

    guardarViajeReciente(AppState.tripOrigen, AppState.tripDestino);
    renderizarViajesRecientes();

    // Configurar encabezados y contadores semánticos de filtros
    const titleEl = document.getElementById('tripSummaryTitle');
    const metaEl = document.getElementById('tripSummaryMeta');

    const distKm = plan.distanciaLineaRectaM >= 1000
        ? `${(plan.distanciaLineaRectaM / 1000).toFixed(1)} km`
        : `${plan.distanciaLineaRectaM} m`;

    if (plan.demasiadoCerca) {
        if (titleEl) titleEl.textContent = 'Destino a pocos pasos';
        if (metaEl) metaEl.textContent = `${distKm} en línea recta · ~${plan.tiempoCaminandoDirectoMin} min caminando`;
    } else {
        const totalOpts = plan.todasOpciones.length;
        if (titleEl) titleEl.textContent = totalOpts > 0 ? 'Elige tu bus SETPasto' : 'Sin ruta directa encontrada';
        if (metaEl) {
            metaEl.textContent = `${distKm} · ${plan.resumen.estrategicas} Estratégica${plan.resumen.estrategicas === 1 ? '' : 's'} · ${plan.resumen.complementarias} Complementaria${plan.resumen.complementarias === 1 ? '' : 's'}`;
        }
    }

    actualizarBotonesFiltroViaje(plan);

    // Seleccionar automáticamente la mejor opción semántica y dibujarla en el mapa
    AppState.opcionViajeActiva = plan.todasOpciones.length > 0 ? plan.todasOpciones[0] : null;
    mostrarSubvistaViaje('RESULTS');
    renderizarOpcionesViaje();

    if (AppState.opcionViajeActiva) {
        dibujarViajeEnMapa(AppState.opcionViajeActiva);
    } else {
        dibujarSoloCaminataDirecta(plan);
    }

    if (window.innerWidth < 900) {
        establecerEstadoSheet('half');
    }
}

function actualizarBotonesFiltroViaje(plan) {
    const filterBar = document.getElementById('tripFilterBar');
    if (!filterBar) return;

    if (plan.demasiadoCerca || plan.todasOpciones.length === 0) {
        filterBar.style.display = 'none';
        return;
    }

    filterBar.style.display = 'flex';
    const counts = {
        TODAS: plan.todasOpciones.length,
        ESTRATEGICA: plan.resumen.estrategicas,
        COMPLEMENTARIA: plan.resumen.complementarias,
        TRANSBORDO: plan.resumen.transbordos
    };

    filterBar.querySelectorAll('.trip-filter-pill').forEach((btn) => {
        const f = btn.getAttribute('data-trip-filter');
        btn.classList.toggle('active', f === AppState.filtroViaje);

        if (f === 'TODAS') {
            btn.textContent = `Todas (${counts.TODAS})`;
            btn.style.display = 'inline-flex';
        } else if (f === 'ESTRATEGICA') {
            btn.textContent = `Estratégicas (${counts.ESTRATEGICA})`;
            btn.style.display = counts.ESTRATEGICA > 0 ? 'inline-flex' : 'none';
        } else if (f === 'COMPLEMENTARIA') {
            btn.textContent = `Complementarias (${counts.COMPLEMENTARIA})`;
            btn.style.display = counts.COMPLEMENTARIA > 0 ? 'inline-flex' : 'none';
        } else if (f === 'TRANSBORDO') {
            btn.textContent = `Transbordo (${counts.TRANSBORDO})`;
            btn.style.display = counts.TRANSBORDO > 0 ? 'inline-flex' : 'none';
        }
    });
}

function obtenerOpcionesFiltradas() {
    const plan = AppState.planActual;
    if (!plan) return [];
    if (AppState.filtroViaje === 'ESTRATEGICA') return plan.estrategicas;
    if (AppState.filtroViaje === 'COMPLEMENTARIA') return plan.complementarias;
    if (AppState.filtroViaje === 'TRANSBORDO') return plan.transbordos;
    return plan.todasOpciones;
}

function renderizarOpcionesViaje() {
    const listEl = document.getElementById('rideOptionsList');
    const ctaBar = document.getElementById('uberCtaBar');
    const ctaBtn = document.getElementById('btnOpenTripSteps');
    const plan = AppState.planActual;
    if (!listEl || !plan) return;

    listEl.innerHTML = '';

    // Caso 1: Origen y Destino a < 280 m (mejor caminar)
    if (plan.demasiadoCerca) {
        if (ctaBar) ctaBar.style.display = 'none';
        listEl.innerHTML = `
            <div class="info-state-card">
                <div class="info-state-icon">🚶</div>
                <h3>¡Puedes llegar caminando!</h3>
                <p>Tu destino está a solo <strong>${plan.distanciaLineaRectaM} metros</strong> (~${plan.tiempoCaminandoDirectoMin} min a pie). No necesitas tomar bus para este trayecto.</p>
            </div>
        `;
        return;
    }

    const opciones = obtenerOpcionesFiltradas();

    // Caso 2: Sin rutas en el filtro o fuera de cobertura
    if (opciones.length === 0) {
        if (ctaBar) ctaBar.style.display = 'none';
        listEl.innerHTML = `
            <div class="info-state-card">
                <div class="info-state-icon">🗺️</div>
                <h3>No hay rutas disponibles aquí</h3>
                <p>No encontramos paradas del SETPasto cerca de uno de estos puntos. Intenta fijar tu origen o destino más cerca de una vía principal de Pasto.</p>
            </div>
        `;
        return;
    }

    // Asegurar que la opción activa pertenezca al filtro actual
    if (!opciones.includes(AppState.opcionViajeActiva)) {
        AppState.opcionViajeActiva = opciones[0];
        dibujarViajeEnMapa(AppState.opcionViajeActiva);
    }

    opciones.forEach((opt) => {
        const isSelected = opt === AppState.opcionViajeActiva;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `ride-card ${isSelected ? 'selected' : ''}`;

        if (opt.tipoViaje === 'DIRECTO') {
            const pillClass = opt.esEstrategica ? 'pill-estrategica' : 'pill-complementaria';
            const catClass = opt.esEstrategica ? 'est' : 'comp';
            const tagHtml = opt.etiquetas.length > 0
                ? `<span class="ride-semantic-tag">${opt.etiquetas[0]}</span>`
                : '';
            const serviceHtml = opt.estadoServicio.enServicio
                ? `<span class="service-pill">En servicio</span>`
                : `<span class="service-pill off-hours">Horario: ${opt.estadoServicio.horarioHoy}</span>`;

            card.innerHTML = `
                <div class="ride-card-top">
                    <div class="ride-card-left">
                        <div class="ride-badges-row">
                            <span class="route-pill ${pillClass}">${opt.rutaId}</span>
                            <span class="ride-cat-chip ${catClass}">${opt.categoria}</span>
                            ${tagHtml}
                        </div>
                        <div class="ride-direction">
                            <span class="dir-chip">${opt.sentido}</span>Hacia ${escaparHtml(opt.hacia)}
                        </div>
                    </div>
                    <div class="ride-card-right">
                        <span class="ride-eta">${opt.tiempoTotalMin} min</span>
                        <span class="ride-fare">${opt.tarifaTexto}</span>
                    </div>
                </div>
                <div class="ride-stops-preview">
                    <div class="ride-stop-line">🟢 Sube: <strong>${escaparHtml(opt.paradaSubida.nombre)}</strong> (${opt.caminataOrigenM} m)</div>
                    <div class="ride-stop-line">🔴 Baja: <strong>${escaparHtml(opt.paradaBajada.nombre)}</strong> (${opt.caminataDestinoM} m)</div>
                </div>
                <div class="ride-meta-footer">
                    <span>🚶 ${opt.caminataOrigenMin + opt.caminataDestinoMin} min · 🚌 ${opt.numParadas} parada${opt.numParadas === 1 ? '' : 's'}</span>
                    ${serviceHtml}
                </div>
            `;
        } else {
            // Opción con 1 transbordo (2 buses)
            const t1 = opt.tramo1;
            const t2 = opt.tramo2;
            const p1Class = t1.esEstrategica ? 'pill-estrategica' : 'pill-complementaria';
            const p2Class = t2.esEstrategica ? 'pill-estrategica' : 'pill-complementaria';

            card.innerHTML = `
                <div class="ride-card-top">
                    <div class="ride-card-left">
                        <div class="ride-badges-row">
                            <span class="route-pill ${p1Class}">${t1.rutaId}</span>
                            <span style="font-weight:900; color:var(--ink-muted);">→</span>
                            <span class="route-pill ${p2Class}">${t2.rutaId}</span>
                            <span class="ride-cat-chip transfer">1 Transbordo</span>
                        </div>
                        <div class="ride-direction">
                            Cambia en ${escaparHtml(t1.paradaBajada.nombre)}
                        </div>
                    </div>
                    <div class="ride-card-right">
                        <span class="ride-eta">${opt.tiempoTotalMin} min</span>
                        <span class="ride-fare">${opt.tarifaTexto}</span>
                    </div>
                </div>
                <div class="ride-stops-preview">
                    <div class="ride-stop-line">1️⃣ <strong>${t1.rutaId}</strong> (${t1.sentido} hacia ${escaparHtml(t1.hacia)}) · ${t1.numParadas} paradas</div>
                    <div class="ride-stop-line">2️⃣ <strong>${t2.rutaId}</strong> (${t2.sentido} hacia ${escaparHtml(t2.hacia)}) · ${t2.numParadas} paradas</div>
                </div>
                <div class="ride-meta-footer">
                    <span>🚶 ${opt.caminataOrigenMin + opt.caminataTransbordoMin + opt.caminataDestinoMin} min total · 2 pasajes</span>
                    <span class="service-pill">Conexión válida</span>
                </div>
            `;
        }

        card.addEventListener('click', () => {
            const yaEstabaSeleccionada = AppState.opcionViajeActiva === opt;
            AppState.opcionViajeActiva = opt;
            renderizarOpcionesViaje();
            dibujarViajeEnMapa(opt);
            if (yaEstabaSeleccionada) {
                abrirGuiaPasoAPaso(opt);
            }
        });

        listEl.appendChild(card);
    });

    // Actualizar CTA fijo estilo Uber
    if (ctaBar && ctaBtn && AppState.opcionViajeActiva) {
        ctaBar.style.display = 'block';
        const act = AppState.opcionViajeActiva;
        ctaBtn.textContent = act.tipoViaje === 'DIRECTO'
            ? `Ver guía paso a paso · Ruta ${act.rutaId} (${act.tiempoTotalMin} min)`
            : `Ver guía de transbordo · ${act.tramo1.rutaId} → ${act.tramo2.rutaId}`;
    }
}

/* ==========================================================================
   RENDERIZADO DE VIAJE EN EL MAPA (ESTILO UBER: CAMINATA + TRAMO ACTIVO + ETA)
   ========================================================================== */

function calcularBearing(p1, p2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const lat1 = toRad(p1[0]);
    const lat2 = toRad(p2[0]);
    const dLng = toRad(p2[1] - p1[1]);
    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function agregarFlechasDireccion(coords, color) {
    if (!coords || coords.length < 6) return;
    const fracciones = coords.length > 40 ? [0.24, 0.5, 0.76] : [0.35, 0.7];
    fracciones.forEach((f) => {
        const idx = Math.min(coords.length - 2, Math.max(1, Math.floor(coords.length * f)));
        const angle = calcularBearing(coords[idx], coords[idx + 1]);
        const arrowIcon = L.divIcon({
            className: 'leaflet-dir-arrow',
            html: `
                <div class="route-direction-arrow" style="transform: rotate(${angle}deg);">
                    <svg viewBox="0 0 24 24" fill="${color}" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round">
                        <polygon points="12 3 21 20 12 16 3 20"></polygon>
                    </svg>
                </div>
            `,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        });
        AppState.capaViajeActivo.addLayer(L.marker(coords[idx], { icon: arrowIcon, interactive: false }));
    });
}

function dibujarTramoBusEnMapa(tramo, colorLinea, etiquetaSubida, etiquetaBajada, mostrarPillSubida = true, mostrarPillBajada = true) {
    // 1. Fondo tenue de toda la ruta en ese sentido (contexto completo)
    if (tramo.rutaCompletaCoords && tramo.rutaCompletaCoords.length > 1) {
        AppState.capaViajeFondo.addLayer(
            L.polyline(tramo.rutaCompletaCoords, {
                color: colorLinea,
                weight: 3,
                opacity: 0.2,
                interactive: false
            })
        );
    }

    // 2. Segmento exacto donde viaja el pasajero (casing blanco + línea principal vibrante)
    if (tramo.segmentoCoords && tramo.segmentoCoords.length > 1) {
        AppState.capaViajeActivo.addLayer(
            L.polyline(tramo.segmentoCoords, {
                color: '#FFFFFF',
                weight: 10,
                opacity: 0.92,
                lineCap: 'round',
                lineJoin: 'round',
                interactive: false
            })
        );
        AppState.capaViajeActivo.addLayer(
            L.polyline(tramo.segmentoCoords, {
                color: colorLinea,
                weight: 6,
                opacity: 0.98,
                lineCap: 'round',
                lineJoin: 'round'
            }).bindPopup(`<strong>Ruta ${tramo.rutaId} (${tramo.categoria})</strong><br>Sentido ${tramo.sentido} hacia ${escaparHtml(tramo.hacia)}<br>${tramo.numParadas} paradas · ~${tramo.tiempoBusMin} min`)
        );

        agregarFlechasDireccion(tramo.segmentoCoords, colorLinea);
    }

    // 3. Puntos intermedios sutiles clicables
    const intermedias = tramo.paradasIntermedias || [];
    intermedias.forEach((p, idx) => {
        if (idx === 0 || idx === intermedias.length - 1) return;
        if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
        const dotIcon = L.divIcon({
            className: 'leaflet-mid-stop',
            html: `<div class="uber-mid-stop-dot" style="border-color:${colorLinea};"></div>`,
            iconSize: [10, 10],
            iconAnchor: [5, 5]
        });
        const m = L.marker([p.lat, p.lng], { icon: dotIcon });
        m.bindPopup(`<strong>${tramo.rutaId} · Parada intermedia</strong><br>${escaparHtml(p.nombre)}`);
        AppState.capaParadas.addLayer(m);
    });

    // 4. Parada de subida (pill completa si hay espacio, o marcador circular verde si está muy pegada al origen)
    const pSub = tramo.paradaSubida;
    const subIcon = mostrarPillSubida
        ? L.divIcon({
            className: 'leaflet-uber-callout-centered',
            html: `<div class="uber-stop-pill-marker is-board">🟢 ${etiquetaSubida} · ${tramo.rutaId}</div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
        })
        : L.divIcon({
            className: 'leaflet-mid-stop',
            html: '<div class="uber-stop-dot-board"></div>',
            iconSize: [14, 14],
            iconAnchor: [7, 7]
        });
    const mSub = L.marker([pSub.lat, pSub.lng], { icon: subIcon });
    mSub.bindPopup(`
        <div style="min-width:170px;">
            <div style="font-size:0.72rem; font-weight:800; color:#059669; text-transform:uppercase;">${etiquetaSubida}</div>
            <div style="font-weight:800; font-size:0.92rem; margin:3px 0;">${escaparHtml(pSub.nombre)}</div>
            <div style="font-size:0.76rem; opacity:0.8;">Toma <strong>${tramo.rutaId}</strong> (${tramo.sentido}) hacia ${escaparHtml(tramo.hacia)}</div>
        </div>
    `);
    AppState.capaParadas.addLayer(mSub);

    // 5. Parada de bajada
    const pBaj = tramo.paradaBajada;
    const isTransfer = etiquetaBajada.includes('Transbordo');
    const bajIcon = (mostrarPillBajada || isTransfer)
        ? L.divIcon({
            className: 'leaflet-uber-callout-centered',
            html: `<div class="uber-stop-pill-marker ${isTransfer ? 'is-transfer' : 'is-alight'}">${isTransfer ? '⇄' : '🔴'} ${etiquetaBajada}</div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
        })
        : L.divIcon({
            className: 'leaflet-mid-stop',
            html: '<div class="uber-stop-dot-alight"></div>',
            iconSize: [14, 14],
            iconAnchor: [7, 7]
        });
    const mBaj = L.marker([pBaj.lat, pBaj.lng], { icon: bajIcon });
    mBaj.bindPopup(`
        <div style="min-width:170px;">
            <div style="font-size:0.72rem; font-weight:800; color:#DC2626; text-transform:uppercase;">${etiquetaBajada}</div>
            <div style="font-weight:800; font-size:0.92rem; margin:3px 0;">${escaparHtml(pBaj.nombre)}</div>
            <div style="font-size:0.76rem; opacity:0.8;">Ruta ${tramo.rutaId} · Parada #${pBaj.index + 1}</div>
        </div>
    `);
    AppState.capaParadas.addLayer(mBaj);
}

function dibujarLineaCaminata(pA, pB, etiqueta) {
    const line = L.polyline([pA, pB], {
        color: '#2563EB',
        weight: 4.5,
        opacity: 0.9,
        dashArray: '2, 9',
        lineCap: 'round'
    });
    if (etiqueta) line.bindPopup(etiqueta);
    AppState.capaViajeActivo.addLayer(line);
}

function dibujarViajeEnMapa(opcion) {
    if (!AppState.mapa || !AppState.planActual || !opcion) return;
    limpiarCapasRutasYViaje();

    const { origen, destino } = AppState.planActual;

    if (opcion.tipoViaje === 'DIRECTO') {
        const colorBus = opcion.esEstrategica ? '#EA580C' : '#0284C7';
        // Usar marcadores circulares nítidos verde/rojo en subida y bajada (con popup al tocar)
        // para que las burbujas flotantes de Origen y ETA Destino nunca se superpongan
        dibujarTramoBusEnMapa(opcion, colorBus, 'Sube aquí', 'Baja aquí', false, false);

        // Caminata Origen -> Subida y Bajada -> Destino
        dibujarLineaCaminata(
            [origen.lat, origen.lng],
            [opcion.paradaSubida.lat, opcion.paradaSubida.lng],
            `🚶 Camina ${opcion.caminataOrigenM} m (~${opcion.caminataOrigenMin} min) hasta ${escaparHtml(opcion.paradaSubida.nombre)}`
        );
        dibujarLineaCaminata(
            [opcion.paradaBajada.lat, opcion.paradaBajada.lng],
            [destino.lat, destino.lng],
            `🚶 Camina ${opcion.caminataDestinoM} m (~${opcion.caminataDestinoMin} min) hasta tu destino`
        );
    } else {
        // 1 Transbordo: dos tramos claramente diferenciados + pill en punto de transbordo
        const c1 = opcion.tramo1.esEstrategica ? '#EA580C' : '#0284C7';
        const c2 = c1 === '#EA580C' ? '#0284C7' : '#0F766E';

        dibujarTramoBusEnMapa(opcion.tramo1, c1, 'Sube 1er bus', 'Transbordo', false, true);
        dibujarTramoBusEnMapa(opcion.tramo2, c2, 'Sube 2do bus', 'Baja aquí', false, false);

        dibujarLineaCaminata(
            [origen.lat, origen.lng],
            [opcion.tramo1.paradaSubida.lat, opcion.tramo1.paradaSubida.lng],
            `🚶 Camina ${opcion.caminataOrigenM} m hasta ${escaparHtml(opcion.tramo1.paradaSubida.nombre)}`
        );
        if (opcion.caminataTransbordoM > 15) {
            dibujarLineaCaminata(
                [opcion.tramo1.paradaBajada.lat, opcion.tramo1.paradaBajada.lng],
                [opcion.tramo2.paradaSubida.lat, opcion.tramo2.paradaSubida.lng],
                `⇄ Camina ${opcion.caminataTransbordoM} m para cambiar a ruta ${opcion.tramo2.rutaId}`
            );
        }
        dibujarLineaCaminata(
            [opcion.tramo2.paradaBajada.lat, opcion.tramo2.paradaBajada.lng],
            [destino.lat, destino.lng],
            `🚶 Camina ${opcion.caminataDestinoM} m hasta tu destino`
        );
    }

    // Pines icónicos de Uber: Origen (●) y Destino (■) + burbujas centradas encima sin recorte lateral
    const origPin = L.divIcon({
        className: 'leaflet-uber-pin',
        html: '<div class="uber-pin-origin"></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
    AppState.capaViajeActivo.addLayer(
        L.marker([origen.lat, origen.lng], { icon: origPin })
            .bindPopup(`<strong>Origen:</strong> ${escaparHtml(origen.nombre)}`)
    );

    const origCallout = L.divIcon({
        className: 'leaflet-uber-callout-centered',
        html: `<div class="uber-map-callout callout-light">Origen · ${escaparHtml(recortarTexto(origen.nombre, 18))}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
    });
    AppState.capaViajeActivo.addLayer(L.marker([origen.lat, origen.lng], { icon: origCallout, interactive: false }));

    const destPin = L.divIcon({
        className: 'leaflet-uber-pin',
        html: '<div class="uber-pin-dest"></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
    AppState.capaViajeActivo.addLayer(
        L.marker([destino.lat, destino.lng], { icon: destPin })
            .bindPopup(`<strong>Destino:</strong> ${escaparHtml(destino.nombre)}`)
    );

    const badgeColor = opcion.esEstrategica ? '#EA580C' : '#0284C7';
    const routeTag = opcion.tipoViaje === 'DIRECTO' ? opcion.rutaId : `${opcion.tramo1.rutaId}→${opcion.tramo2.rutaId}`;
    const destCallout = L.divIcon({
        className: 'leaflet-uber-callout-centered',
        html: `
            <div class="uber-map-callout">
                <span class="callout-eta">${opcion.tiempoTotalMin} min</span>
                <span class="callout-route" style="background:${badgeColor};">${routeTag}</span>
                <span>${escaparHtml(recortarTexto(destino.nombre, 16))}</span>
            </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0]
    });
    AppState.capaViajeActivo.addLayer(L.marker([destino.lat, destino.lng], { icon: destCallout, interactive: false }));

    // Ajustar encuadre para mostrar todo el viaje perfectamente
    const bounds = AppState.capaViajeActivo.getBounds();
    if (bounds.isValid()) {
        ajustarVistaABounds(bounds);
    }
}

function dibujarSoloCaminataDirecta(plan) {
    limpiarCapasRutasYViaje();
    const { origen, destino } = plan;
    dibujarLineaCaminata(
        [origen.lat, origen.lng],
        [destino.lat, destino.lng],
        `🚶 Distancia directa: ${plan.distanciaLineaRectaM} m (~${plan.tiempoCaminandoDirectoMin} min)`
    );

    const origPin = L.divIcon({ className: 'leaflet-uber-pin', html: '<div class="uber-pin-origin"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
    const destPin = L.divIcon({ className: 'leaflet-uber-pin', html: '<div class="uber-pin-dest"></div>', iconSize: [20, 20], iconAnchor: [10, 10] });
    AppState.capaViajeActivo.addLayer(L.marker([origen.lat, origen.lng], { icon: origPin }));
    AppState.capaViajeActivo.addLayer(L.marker([destino.lat, destino.lng], { icon: destPin }));

    const bounds = AppState.capaViajeActivo.getBounds();
    if (bounds.isValid()) ajustarVistaABounds(bounds);
}

/* ==========================================================================
   GUÍA PASO A PASO DEL VIAJE (TIMELINE INTERACTIVO)
   ========================================================================== */

function abrirGuiaPasoAPaso(opt) {
    if (!opt || !AppState.planActual) return;
    mostrarSubvistaViaje('STEPS');

    const badgesEl = document.getElementById('stepDetailBadges');
    const summaryEl = document.getElementById('stepDetailSummary');
    const timelineEl = document.getElementById('stepTimelineContainer');
    const footerEl = document.getElementById('stepFooterActions');

    const { origen, destino } = AppState.planActual;

    if (opt.tipoViaje === 'DIRECTO') {
        const pillClass = opt.esEstrategica ? 'pill-estrategica' : 'pill-complementaria';
        badgesEl.innerHTML = `
            <span class="route-pill ${pillClass}">${opt.rutaId}</span>
            <span class="ride-cat-chip ${opt.esEstrategica ? 'est' : 'comp'}">${opt.categoria}</span>
            <span class="service-pill ${opt.estadoServicio.enServicio ? '' : 'off-hours'}">${opt.estadoServicio.enServicio ? 'En servicio' : opt.estadoServicio.horarioHoy}</span>
        `;
        summaryEl.textContent = `~${opt.tiempoTotalMin} min · ${opt.tarifaTexto} · Frecuencia ${opt.ruta.frecuencia}`;

        // Alertas activas de Supabase para esta ruta
        renderizarAlertasEnContenedor('tripStepAlertsArea', [opt.rutaId]);

        timelineEl.innerHTML = construirTimelineTramoDirecto(origen, destino, opt);
        footerEl.innerHTML = `
            <button type="button" class="btn-uber-ghost btn-uber-block" id="btnInspectFullRoute">
                Ver ruta ${opt.rutaId} completa (IDA y RETORNO)
            </button>
        `;
        const btnInspect = document.getElementById('btnInspectFullRoute');
        if (btnInspect) {
            btnInspect.addEventListener('click', () => {
                cambiarModoPanel('CATALOG');
                seleccionarRutaCatalogo(opt.rutaId, opt.sentido);
            });
        }
    } else {
        const t1 = opt.tramo1;
        const t2 = opt.tramo2;
        badgesEl.innerHTML = `
            <span class="route-pill ${t1.esEstrategica ? 'pill-estrategica' : 'pill-complementaria'}">${t1.rutaId}</span>
            <span style="font-weight:900;">→</span>
            <span class="route-pill ${t2.esEstrategica ? 'pill-estrategica' : 'pill-complementaria'}">${t2.rutaId}</span>
            <span class="ride-cat-chip transfer">1 Transbordo</span>
        `;
        summaryEl.textContent = `~${opt.tiempoTotalMin} min · ${opt.tarifaTexto} (2 pasajes)`;

        renderizarAlertasEnContenedor('tripStepAlertsArea', [t1.rutaId, t2.rutaId]);
        timelineEl.innerHTML = construirTimelineTransbordo(origen, destino, opt);
        footerEl.innerHTML = '';
    }

    // Activar botones interactivos dentro del timeline (enfocar parada / expandir paradas)
    vincularEventosTimeline(timelineEl);
}

function construirListaParadasIntermediasHtml(tramo, toggleId) {
    const inter = tramo.paradasIntermedias || [];
    const interSoloMedio = inter.slice(1, -1);
    if (interSoloMedio.length === 0) return '';

    const itemsHtml = interSoloMedio
        .map((p, idx) => `
            <button type="button" class="mini-stop-btn" data-zoom-lat="${p.lat}" data-zoom-lng="${p.lng}" data-zoom-name="${escaparHtml(p.nombre)}">
                <span class="mini-stop-idx">#${tramo.paradaSubida.index + idx + 2}</span>
                <span>${escaparHtml(p.nombre)}</span>
            </button>
        `)
        .join('');

    return `
        <button type="button" class="timeline-action-link" data-toggle-stops="${toggleId}">
            Ver ${interSoloMedio.length} parada${interSoloMedio.length === 1 ? '' : 's'} intermedia${interSoloMedio.length === 1 ? '' : 's'} ▾
        </button>
        <div id="${toggleId}" class="intermediate-stops-box" style="display: none;">
            ${itemsHtml}
        </div>
    `;
}

function construirTimelineTramoDirecto(origen, destino, opt) {
    const busNode = opt.esEstrategica ? 'node-bus-est' : 'node-bus-comp';
    const busLine = opt.esEstrategica ? 'line-est' : 'line-comp';

    return `
        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-origin">●</span>
                <span class="timeline-line line-walk"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">${escaparHtml(origen.nombre)}</div>
                <div class="timeline-desc">Camina <strong>${opt.caminataOrigenM} m</strong> (~${opt.caminataOrigenMin} min) hasta la parada de abordaje.</div>
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node ${busNode}">🚌</span>
                <span class="timeline-line ${busLine}"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Sube en ${escaparHtml(opt.paradaSubida.nombre)}</div>
                <div class="timeline-desc">
                    Toma la ruta <strong>${opt.rutaId} (${opt.categoria})</strong> en sentido <strong>${opt.sentido} hacia ${escaparHtml(opt.hacia)}</strong>.<br>
                    Recorres ${opt.numParadas} parada${opt.numParadas === 1 ? '' : 's'} (~${opt.tiempoBusMin} min · ${(opt.distanciaBusM / 1000).toFixed(1)} km).
                </div>
                <button type="button" class="timeline-action-link" data-zoom-lat="${opt.paradaSubida.lat}" data-zoom-lng="${opt.paradaSubida.lng}" data-zoom-name="${escaparHtml(opt.paradaSubida.nombre)}">
                    📍 Ver parada de subida
                </button>
                ${construirListaParadasIntermediasHtml(opt, 'stops-direct')}
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-walk">↓</span>
                <span class="timeline-line line-walk"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Baja en ${escaparHtml(opt.paradaBajada.nombre)}</div>
                <div class="timeline-desc">Camina <strong>${opt.caminataDestinoM} m</strong> (~${opt.caminataDestinoMin} min) hasta tu destino final.</div>
                <button type="button" class="timeline-action-link" data-zoom-lat="${opt.paradaBajada.lat}" data-zoom-lng="${opt.paradaBajada.lng}" data-zoom-name="${escaparHtml(opt.paradaBajada.nombre)}">
                    📍 Ver parada de bajada
                </button>
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-dest">■</span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">${escaparHtml(destino.nombre)}</div>
                <div class="timeline-desc">Llegada estimada en ~${opt.tiempoTotalMin} min · Tarifa ${opt.tarifaTexto} COP.</div>
            </div>
        </div>
    `;
}

function construirTimelineTransbordo(origen, destino, opt) {
    const t1 = opt.tramo1;
    const t2 = opt.tramo2;

    return `
        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-origin">●</span>
                <span class="timeline-line line-walk"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">${escaparHtml(origen.nombre)}</div>
                <div class="timeline-desc">Camina <strong>${opt.caminataOrigenM} m</strong> (~${opt.caminataOrigenMin} min) a la primera parada.</div>
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node ${t1.esEstrategica ? 'node-bus-est' : 'node-bus-comp'}">1</span>
                <span class="timeline-line ${t1.esEstrategica ? 'line-est' : 'line-comp'}"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Sube a ${t1.rutaId} en ${escaparHtml(t1.paradaSubida.nombre)}</div>
                <div class="timeline-desc">
                    Ruta <strong>${t1.categoria}</strong> · Sentido <strong>${t1.sentido} hacia ${escaparHtml(t1.hacia)}</strong> (${t1.numParadas} paradas · ~${t1.tiempoBusMin} min).
                </div>
                ${construirListaParadasIntermediasHtml(t1, 'stops-leg1')}
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-walk">⇄</span>
                <span class="timeline-line line-walk"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Transbordo en ${escaparHtml(t1.paradaBajada.nombre)}</div>
                <div class="timeline-desc">
                    Baja de <strong>${t1.rutaId}</strong>${opt.caminataTransbordoM > 20 ? ` y camina <strong>${opt.caminataTransbordoM} m</strong> hasta <strong>${escaparHtml(t2.paradaSubida.nombre)}</strong>` : ' y espera en el mismo sector'}.
                </div>
                <button type="button" class="timeline-action-link" data-zoom-lat="${t1.paradaBajada.lat}" data-zoom-lng="${t1.paradaBajada.lng}" data-zoom-name="${escaparHtml(t1.paradaBajada.nombre)}">
                    📍 Ver punto de transbordo
                </button>
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node ${t2.esEstrategica ? 'node-bus-est' : 'node-bus-comp'}">2</span>
                <span class="timeline-line ${t2.esEstrategica ? 'line-est' : 'line-comp'}"></span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Toma ${t2.rutaId} en ${escaparHtml(t2.paradaSubida.nombre)}</div>
                <div class="timeline-desc">
                    Ruta <strong>${t2.categoria}</strong> · Sentido <strong>${t2.sentido} hacia ${escaparHtml(t2.hacia)}</strong> (${t2.numParadas} paradas · ~${t2.tiempoBusMin} min).
                </div>
                ${construirListaParadasIntermediasHtml(t2, 'stops-leg2')}
            </div>
        </div>

        <div class="timeline-step">
            <div class="timeline-rail">
                <span class="timeline-node node-dest">■</span>
            </div>
            <div class="timeline-content">
                <div class="timeline-title">Baja en ${escaparHtml(t2.paradaBajada.nombre)} → ${escaparHtml(destino.nombre)}</div>
                <div class="timeline-desc">Camina <strong>${opt.caminataDestinoM} m</strong> (~${opt.caminataDestinoMin} min) hasta tu destino · Total estimado ~${opt.tiempoTotalMin} min.</div>
            </div>
        </div>
    `;
}

function vincularEventosTimeline(container) {
    if (!container) return;
    container.querySelectorAll('[data-toggle-stops]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = document.getElementById(btn.getAttribute('data-toggle-stops'));
            if (!target) return;
            const visible = target.style.display !== 'none';
            target.style.display = visible ? 'none' : 'flex';
        });
    });

    container.querySelectorAll('[data-zoom-lat]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const lat = parseFloat(btn.getAttribute('data-zoom-lat'));
            const lng = parseFloat(btn.getAttribute('data-zoom-lng'));
            const nombre = btn.getAttribute('data-zoom-name');
            if (!isNaN(lat) && !isNaN(lng) && AppState.mapa) {
                if (window.innerWidth < 900) establecerEstadoSheet('compact');
                AppState.mapa.setView([lat, lng], 17, { animate: true });
                mostrarToast(`📍 ${nombre}`);
            }
        });
    });
}

/* ==========================================================================
   AUTOCOMPLETADO SEMÁNTICO + FIJADOR DE PIN EN MAPA (UBER PIN PICKER)
   ========================================================================== */

function abrirAutocompletado(campo, texto) {
    AppState.campoActivoAC = campo;
    const panel = document.getElementById('autocompletePanel');
    const list = document.getElementById('autocompleteList');
    if (!panel || !list) return;

    list.innerHTML = '';

    // 1. Acciones rápidas universales estilo Uber (GPS + Elegir en mapa)
    const gpsBtn = document.createElement('button');
    gpsBtn.type = 'button';
    gpsBtn.className = 'autocomplete-item';
    gpsBtn.innerHTML = `
        <span class="ac-icon is-gps">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path>
            </svg>
        </span>
        <span class="ac-text">
            <span class="ac-title">Usar mi ubicación actual</span>
            <span class="ac-sub">Detectar automáticamente con GPS</span>
        </span>
    `;
    gpsBtn.addEventListener('click', () => usarGpsParaCampo(campo));
    list.appendChild(gpsBtn);

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = 'autocomplete-item';
    pinBtn.innerHTML = `
        <span class="ac-icon is-pin">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
            </svg>
        </span>
        <span class="ac-text">
            <span class="ac-title">Fijar ${campo === 'ORIGEN' ? 'origen' : 'destino'} en el mapa</span>
            <span class="ac-sub">Mueve el pin exactamente sobre la calle o barrio</span>
        </span>
    `;
    pinBtn.addEventListener('click', () => iniciarModoPinMapa(campo));
    list.appendChild(pinBtn);

    const divider = document.createElement('div');
    divider.className = 'ac-divider';
    list.appendChild(divider);

    // 2. Coincidencias semánticas locales (149 POIs verificados + 430+ paradas oficiales 100% offline)
    const q = (texto || '').trim();
    const matches = q.length >= 1 && typeof RutiRouter !== 'undefined'
        ? RutiRouter.buscarLugares(q, 10)
        : [];

    if (q.length === 0) {
        // Mostrar destinos frecuentes mientras no escribe
        DESTINOS_POPULARES.slice(0, 5).forEach((d) => {
            const found = RutiRouter.buscarLugares(d.query, 1)[0];
            if (!found) return;
            list.appendChild(crearItemAutocompletado(campo, {
                nombre: d.label,
                subtitulo: d.sub,
                lat: found.lat,
                lng: found.lng,
                tipoFuente: 'POI',
                icono: d.icon,
                rutas: found.rutas
            }));
        });
    } else if (matches.length > 0) {
        matches.forEach((m) => {
            list.appendChild(crearItemAutocompletado(campo, m));
        });
    } else {
        const empty = document.createElement('div');
        empty.style.cssText = 'padding: 12px; font-size: 0.8rem; color: var(--ink-muted); text-align: center;';
        empty.textContent = `Sin coincidencias exactas en el directorio local para "${q}".`;
        list.appendChild(empty);
    }

    // 3. Búsqueda opcional en línea (Nominatim acotado a San Juan de Pasto) si hay pocas coincidencias
    if (navigator.onLine && q.length >= 4 && matches.length < 3) {
        const onlineBtn = document.createElement('button');
        onlineBtn.type = 'button';
        onlineBtn.className = 'autocomplete-item';
        onlineBtn.innerHTML = `
            <span class="ac-icon">🌐</span>
            <span class="ac-text">
                <span class="ac-title">Buscar dirección "${escaparHtml(q)}" en Pasto</span>
                <span class="ac-sub">Consulta abierta de calles y direcciones (requiere internet)</span>
            </span>
        `;
        onlineBtn.addEventListener('click', () => buscarDireccionOnlinePasto(campo, q, onlineBtn));
        list.appendChild(onlineBtn);
    }

    panel.style.display = 'block';
    if (window.innerWidth < 900 && AppState.sheetState === 'compact') {
        establecerEstadoSheet('full');
    }
}

function crearItemAutocompletado(campo, lugar) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'autocomplete-item';
    const icono = lugar.icono || (lugar.tipoFuente === 'POI' ? '📍' : '🚏');
    const tag = lugar.rutas && lugar.rutas.length > 0
        ? `${lugar.rutas.length} ruta${lugar.rutas.length > 1 ? 's' : ''}`
        : '';

    btn.innerHTML = `
        <span class="ac-icon">${icono}</span>
        <span class="ac-text">
            <span class="ac-title">${escaparHtml(lugar.nombre)}</span>
            <span class="ac-sub">${escaparHtml(lugar.subtitulo || 'San Juan de Pasto')}</span>
        </span>
        ${tag ? `<span class="ac-tag">${tag}</span>` : ''}
    `;

    btn.addEventListener('click', () => {
        establecerPuntoViaje(campo, {
            nombre: lugar.nombre,
            subtitulo: lugar.subtitulo,
            lat: lugar.lat,
            lng: lugar.lng
        });

        // Si acaba de elegir Origen y falta Destino, llevar el foco a Destino como en Uber
        if (campo === 'ORIGEN' && !AppState.tripDestino) {
            const destInput = document.getElementById('inputDestino');
            if (destInput) destInput.focus();
        }
    });

    return btn;
}

async function buscarDireccionOnlinePasto(campo, query, btnEl) {
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.querySelector('.ac-title').textContent = 'Buscando dirección en Pasto...';
    }
    try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=4&countrycodes=co&viewbox=-77.36,1.27,-77.21,1.14&bounded=1&q=${encodeURIComponent(query + ', Pasto, Nariño')}`;
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('Error de red');
        const data = await res.json();

        const list = document.getElementById('autocompleteList');
        if (btnEl) btnEl.remove();

        if (!data || data.length === 0) {
            mostrarToast('No encontramos esa dirección en Pasto. Prueba fijando el pin en el mapa.');
            return;
        }

        data.forEach((item) => {
            const nombreCorto = (item.display_name || query).split(',').slice(0, 2).join(', ');
            list.appendChild(crearItemAutocompletado(campo, {
                nombre: nombreCorto,
                subtitulo: 'Dirección en San Juan de Pasto',
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
                tipoFuente: 'OSM',
                icono: '🗺️',
                rutas: []
            }));
        });
    } catch (err) {
        mostrarToast('No se pudo consultar direcciones en línea. Usa el pin en el mapa.');
        if (btnEl) btnEl.remove();
    }
}

function cerrarAutocompletado() {
    AppState.campoActivoAC = null;
    const panel = document.getElementById('autocompletePanel');
    if (panel) panel.style.display = 'none';
}

/* --- Modo Pin Central en el Mapa (Igual a Uber) --- */

function iniciarModoPinMapa(campoDestino) {
    const campo = campoDestino || (!AppState.tripOrigen ? 'ORIGEN' : 'DESTINO');
    AppState.pickerActivo = campo;
    cerrarAutocompletado();

    const overlay = document.getElementById('mapPickerOverlay');
    const panel = document.getElementById('uberPanel');
    const instr = document.getElementById('pickerInstruction');
    const modeDot = document.getElementById('pickerModeBadge');
    const pinHead = document.getElementById('pickerPinHead');
    const kicker = document.getElementById('pickerKicker');
    const confirmBtn = document.getElementById('btnConfirmPicker');

    const esOrigen = campo === 'ORIGEN';
    if (instr) instr.textContent = esOrigen ? 'Mueve el mapa para fijar tu origen' : 'Mueve el mapa para fijar tu destino';
    if (modeDot) modeDot.classList.toggle('dest-mode', !esOrigen);
    if (pinHead) pinHead.classList.toggle('dest-mode', !esOrigen);
    if (kicker) kicker.textContent = esOrigen ? 'PUNTO DE ORIGEN' : 'PUNTO DE DESTINO';
    if (confirmBtn) confirmBtn.textContent = esOrigen ? 'Confirmar origen' : 'Confirmar destino';

    if (overlay) {
        overlay.style.display = 'flex';
        overlay.setAttribute('aria-hidden', 'false');
    }

    // En móvil ocultar temporalmente el sheet para vista libre 100%
    if (window.innerWidth < 900 && panel) {
        panel.style.transform = 'translateY(110%)';
    }

    // Si ya tenía una coordenada previa, centrar ahí
    const puntoPrevio = esOrigen ? AppState.tripOrigen : AppState.tripDestino;
    if (puntoPrevio && AppState.mapa) {
        AppState.mapa.setView([puntoPrevio.lat, puntoPrevio.lng], 16, { animate: true });
    }

    setTimeout(actualizarLugarBajoPin, 120);
}

function actualizarLugarBajoPin() {
    if (!AppState.pickerActivo || !AppState.mapa || typeof RutiRouter === 'undefined') return;

    const pinHead = document.querySelector('.picker-pin-shadow');
    let latLng = AppState.mapa.getCenter();

    // Calcular con precisión milimétrica el punto exacto bajo la punta del pin visual
    if (pinHead) {
        const mapRect = AppState.mapa.getContainer().getBoundingClientRect();
        const pinRect = pinHead.getBoundingClientRect();
        const x = pinRect.left + pinRect.width / 2 - mapRect.left;
        const y = pinRect.top + pinRect.height / 2 - mapRect.top;
        latLng = AppState.mapa.containerPointToLatLng([x, y]);
    }

    const resuelto = RutiRouter.lugarMasCercano(latLng.lat, latLng.lng);
    AppState.pickerCoordActual = resuelto;

    const nameEl = document.getElementById('pickerPlaceName');
    const subEl = document.getElementById('pickerPlaceSub');
    if (nameEl) nameEl.textContent = resuelto.nombre;
    if (subEl) subEl.textContent = resuelto.subtitulo;
}

function cerrarModoPinMapa() {
    AppState.pickerActivo = null;
    AppState.pickerCoordActual = null;
    const overlay = document.getElementById('mapPickerOverlay');
    const panel = document.getElementById('uberPanel');
    if (overlay) {
        overlay.style.display = 'none';
        overlay.setAttribute('aria-hidden', 'true');
    }
    if (panel) {
        panel.style.transform = '';
    }
}

function confirmarPinMapa() {
    if (!AppState.pickerActivo) return;
    actualizarLugarBajoPin();
    const campo = AppState.pickerActivo;
    const punto = AppState.pickerCoordActual;
    cerrarModoPinMapa();

    if (punto) {
        establecerPuntoViaje(campo, {
            nombre: punto.nombre,
            subtitulo: punto.subtitulo,
            lat: punto.lat,
            lng: punto.lng
        });
    }
}

/* ==========================================================================
   DESTINOS POPULARES Y VIAJES RECIENTES
   ========================================================================== */

function renderizarDestinosPopulares() {
    const container = document.getElementById('popularDestinationsList');
    if (!container || typeof RutiRouter === 'undefined') return;

    container.innerHTML = '';

    DESTINOS_POPULARES.forEach((dest) => {
        const found = RutiRouter.buscarLugares(dest.query, 1)[0];
        if (!found) return;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'place-row-btn';
        btn.innerHTML = `
            <span class="place-row-icon">${dest.icon}</span>
            <span class="place-row-info">
                <span class="place-row-name">${escaparHtml(dest.label)}</span>
                <span class="place-row-sub">${escaparHtml(dest.sub)}</span>
            </span>
            <span class="place-row-chevron">›</span>
        `;

        btn.addEventListener('click', () => {
            const lugarObj = {
                nombre: dest.label,
                subtitulo: dest.sub,
                lat: found.lat,
                lng: found.lng
            };
            establecerPuntoViaje('DESTINO', lugarObj);
            if (!AppState.tripOrigen) {
                mostrarToast('Elige tu punto de origen, usa GPS o fíjalo en el mapa');
                const origInput = document.getElementById('inputOrigen');
                if (origInput) {
                    origInput.focus();
                    abrirAutocompletado('ORIGEN', '');
                }
            }
        });

        container.appendChild(btn);
    });
}

function guardarViajeReciente(origen, destino) {
    try {
        const raw = localStorage.getItem(STORAGE_RECENTS_KEY);
        let list = raw ? JSON.parse(raw) : [];
        list = list.filter((item) => !(item.origen.nombre === origen.nombre && item.destino.nombre === destino.nombre));
        list.unshift({
            origen: { nombre: origen.nombre, lat: origen.lat, lng: origen.lng },
            destino: { nombre: destino.nombre, lat: destino.lat, lng: destino.lng },
            ts: Date.now()
        });
        localStorage.setItem(STORAGE_RECENTS_KEY, JSON.stringify(list.slice(0, 4)));
    } catch (e) { /* Ignorar cuotas */ }
}

function renderizarViajesRecientes() {
    const block = document.getElementById('recentTripsBlock');
    const listEl = document.getElementById('recentTripsList');
    if (!block || !listEl) return;

    let recents = [];
    try {
        const raw = localStorage.getItem(STORAGE_RECENTS_KEY);
        recents = raw ? JSON.parse(raw) : [];
    } catch (e) { recents = []; }

    if (!recents.length) {
        block.style.display = 'none';
        return;
    }

    block.style.display = 'block';
    listEl.innerHTML = '';

    recents.forEach((trip) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'place-row-btn';
        btn.innerHTML = `
            <span class="place-row-icon">🕒</span>
            <span class="place-row-info">
                <span class="place-row-name">${escaparHtml(trip.destino.nombre)}</span>
                <span class="place-row-sub">Desde ${escaparHtml(trip.origen.nombre)}</span>
            </span>
            <span class="place-row-chevron">›</span>
        `;
        btn.addEventListener('click', () => {
            establecerPuntoViaje('ORIGEN', trip.origen, false);
            establecerPuntoViaje('DESTINO', trip.destino, true);
        });
        listEl.appendChild(btn);
    });
}

/* ==========================================================================
   GEOLOCALIZACIÓN Y "CERCA DE MÍ"
   ========================================================================== */

function usarGpsParaCampo(campo) {
    cerrarAutocompletado();
    if (!navigator.geolocation) {
        mostrarToast('Tu navegador no soporta GPS.');
        return;
    }

    mostrarToast('Obteniendo tu ubicación GPS...');
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;
            dibujarMarcadorUsuario(latitude, longitude, accuracy);
            const cercano = typeof RutiRouter !== 'undefined'
                ? RutiRouter.lugarMasCercano(latitude, longitude)
                : { nombre: 'Mi ubicación actual', subtitulo: 'GPS actual' };

            establecerPuntoViaje(campo, {
                nombre: `Mi ubicación (${cercano.referencia || cercano.nombre})`,
                subtitulo: `Precisión ±${Math.round(accuracy)} m`,
                lat: latitude,
                lng: longitude
            });

            if (campo === 'ORIGEN' && !AppState.tripDestino) {
                const destInput = document.getElementById('inputDestino');
                if (destInput) destInput.focus();
            }
        },
        () => {
            mostrarToast('No pudimos leer tu GPS. Puedes fijar tu punto en el mapa.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
}

function centrarEnUbicacion() {
    if (!navigator.geolocation) {
        mostrarToast('Tu navegador no soporta geolocalización.');
        return;
    }
    mostrarToast('Ubicando tu posición actual...');
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;
            dibujarMarcadorUsuario(latitude, longitude, accuracy);
            AppState.mapa.setView([latitude, longitude], 16, { animate: true });
            mostrarToast('Ubicación encontrada');
        },
        () => {
            mostrarToast('No fue posible acceder al GPS. Revisa los permisos.');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
}

function dibujarMarcadorUsuario(latitude, longitude, accuracy) {
    if (!AppState.mapa) return;
    if (AppState.marcadorUsuario) AppState.mapa.removeLayer(AppState.marcadorUsuario);
    if (AppState.circuloUsuario) AppState.mapa.removeLayer(AppState.circuloUsuario);

    const userIcon = L.divIcon({
        className: 'leaflet-user-icon',
        html: '<div class="user-location-marker"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
    });

    AppState.marcadorUsuario = L.marker([latitude, longitude], { icon: userIcon }).addTo(AppState.mapa);
    AppState.circuloUsuario = L.circle([latitude, longitude], {
        radius: Math.min(accuracy || 40, 150),
        color: '#2563EB',
        fillColor: '#2563EB',
        fillOpacity: 0.14,
        weight: 1
    }).addTo(AppState.mapa);
}

function buscarRutasCercaDeMi() {
    if (!navigator.geolocation) {
        mostrarToast('Tu navegador no soporta geolocalización.');
        return;
    }
    mostrarToast('Buscando rutas a menos de 700 m...');

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude, accuracy } = pos.coords;
            dibujarMarcadorUsuario(latitude, longitude, accuracy);
            AppState.mapa.setView([latitude, longitude], 15, { animate: true });

            const cercanas = [];
            AppState.rutas.forEach((ruta) => {
                let mejor = null;
                ['IDA', 'RETORNO'].forEach((sentido) => {
                    const paradas = sentido === 'IDA' ? ruta.paradasIda || [] : ruta.paradasRetorno || [];
                    paradas.forEach((p) => {
                        if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
                        const d = RutiRouter.calcularDistanciaMetros(latitude, longitude, p.lat, p.lng);
                        if (d <= 700 && (!mejor || d < mejor.distancia)) {
                            mejor = { ruta, parada: p, distancia: Math.round(d), sentido };
                        }
                    });
                });
                if (mejor) cercanas.push(mejor);
            });

            cercanas.sort((a, b) => a.distancia - b.distancia);
            renderizarRutasCercanas(cercanas);
        },
        () => {
            mostrarToast('Activa los permisos de ubicación para usar "Cerca de mí".');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
}

function renderizarRutasCercanas(cercanas) {
    const list = document.getElementById('nearbyResultsList');
    const sub = document.getElementById('nearbySubtitle');
    if (!list) return;

    list.innerHTML = '';
    if (sub) sub.textContent = `${cercanas.length} ruta${cercanas.length === 1 ? '' : 's'} a menos de 700 m`;

    if (cercanas.length === 0) {
        list.innerHTML = `
            <div class="info-state-card">
                <div class="info-state-icon">📡</div>
                <h3>Sin paradas a menos de 700 m</h3>
                <p>Si estás fuera del área urbana de San Juan de Pasto, planea tu viaje escribiendo origen y destino arriba.</p>
            </div>
        `;
    } else {
        cercanas.forEach(({ ruta, parada, distancia, sentido }) => {
            const esEst = ruta.tipo === 'Estratégica';
            const term = RutiRouter.obtenerTerminalesSentido(ruta, sentido);
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'ride-card';
            card.innerHTML = `
                <div class="ride-card-top">
                    <div class="ride-card-left">
                        <div class="ride-badges-row">
                            <span class="route-pill ${esEst ? 'pill-estrategica' : 'pill-complementaria'}">${ruta.id}</span>
                            <span class="ride-cat-chip ${esEst ? 'est' : 'comp'}">${ruta.tipo}</span>
                        </div>
                        <div class="ride-direction"><span class="dir-chip">${sentido}</span>Hacia ${escaparHtml(term.hacia)}</div>
                    </div>
                    <div class="ride-card-right">
                        <span class="ride-eta">${distancia} m</span>
                        <span class="ride-fare">~${Math.max(1, Math.round(distancia / 78))} min</span>
                    </div>
                </div>
                <div class="ride-stops-preview">
                    <div class="ride-stop-line">🚏 Parada más cercana: <strong>${escaparHtml(parada.nombre)}</strong></div>
                </div>
            `;
            card.addEventListener('click', () => {
                cambiarModoPanel('CATALOG');
                seleccionarRutaCatalogo(ruta.id, sentido);
                setTimeout(() => {
                    AppState.mapa.setView([parada.lat, parada.lng], 16, { animate: true });
                }, 260);
            });
            list.appendChild(card);
        });
    }

    mostrarSubvistaViaje('NEARBY');
    if (window.innerWidth < 900) establecerEstadoSheet('half');
}

/* ==========================================================================
   VISTA 2: CATÁLOGO DE 23 RUTAS Y FICHA TÉCNICA IDA / RETORNO
   ========================================================================== */

function renderizarCatalogo() {
    const gridEst = document.getElementById('gridEstrategicas');
    const gridComp = document.getElementById('gridComplementarias');
    const grpEst = document.getElementById('groupEstrategicas');
    const grpComp = document.getElementById('groupComplementarias');
    if (!gridEst || !gridComp) return;

    const q = RutiRouter.normalizarTexto(AppState.filtroCatalogoTexto);
    gridEst.innerHTML = '';
    gridComp.innerHTML = '';

    let countEst = 0;
    let countComp = 0;

    AppState.rutas.forEach((ruta) => {
        if (q) {
            const matchId = RutiRouter.normalizarTexto(ruta.id).includes(q);
            const matchPath = RutiRouter.normalizarTexto(`${ruta.origen} ${ruta.destino}`).includes(q);
            const matchStop = (ruta.paradasIda || []).some((p) => RutiRouter.normalizarTexto(p.nombre).includes(q));
            if (!matchId && !matchPath && !matchStop) return;
        }

        const esEst = ruta.tipo === 'Estratégica';
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'catalog-route-card';
        card.innerHTML = `
            <span class="route-pill ${esEst ? 'pill-estrategica' : 'pill-complementaria'}">${ruta.id}</span>
            <div class="catalog-route-info">
                <div class="catalog-route-path">${escaparHtml(ruta.origen)} ↔ ${escaparHtml(ruta.destino)}</div>
                <div class="catalog-route-meta">🕒 ${ruta.horarios?.lunesViernes || '5:50 a.m. - 7:30 p.m.'} · ${ruta.frecuencia}</div>
            </div>
            <span class="place-row-chevron">›</span>
        `;

        card.addEventListener('click', () => seleccionarRutaCatalogo(ruta.id, 'IDA'));

        if (esEst) {
            gridEst.appendChild(card);
            countEst++;
        } else {
            gridComp.appendChild(card);
            countComp++;
        }
    });

    if (grpEst) {
        grpEst.style.display =
            (AppState.filtroCatalogo === 'TODAS' || AppState.filtroCatalogo === 'ESTRATEGICA') && countEst > 0
                ? 'block'
                : 'none';
    }
    if (grpComp) {
        grpComp.style.display =
            (AppState.filtroCatalogo === 'TODAS' || AppState.filtroCatalogo === 'COMPLEMENTARIA') && countComp > 0
                ? 'block'
                : 'none';
    }
}

function seleccionarRutaCatalogo(rutaId, sentido = 'IDA') {
    const ruta = AppState.rutas.find((r) => r.id === rutaId);
    if (!ruta || !AppState.mapa) return;

    AppState.rutaSeleccionada = ruta;
    AppState.sentidoActivo = sentido;

    limpiarCapasRutasYViaje();

    const coords = (sentido === 'IDA' ? ruta.coordenadasIda : ruta.coordenadasRetorno) || [];
    const rawParadas = (sentido === 'IDA' ? ruta.paradasIda : ruta.paradasRetorno) || [];
    const paradas = typeof RutiRouter !== 'undefined' && typeof RutiRouter.limpiarNombreParada === 'function'
        ? rawParadas.map((p) => (p && p.nombre ? { ...p, nombre: RutiRouter.limpiarNombreParada(p.nombre, p.id) } : p))
        : rawParadas;
    const esEst = ruta.tipo === 'Estratégica';
    const color = esEst ? '#EA580C' : '#0284C7';
    const term = RutiRouter.obtenerTerminalesSentido(ruta, sentido);

    // Dibujar ruta en el mapa con casing blanco y flechas direccionales
    if (coords.length > 1) {
        AppState.capaViajeActivo.addLayer(
            L.polyline(coords, { color: '#FFFFFF', weight: 9, opacity: 0.9, lineCap: 'round', lineJoin: 'round', interactive: false })
        );
        const poly = L.polyline(coords, { color, weight: 5.5, opacity: 0.96, lineCap: 'round', lineJoin: 'round' });
        AppState.capaViajeActivo.addLayer(poly);
        agregarFlechasDireccion(coords, color);
        ajustarVistaABounds(poly.getBounds());
    }

    // Dibujar paradas numeradas
    paradas.forEach((p, idx) => {
        if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
        const isFirst = idx === 0;
        const isLast = idx === paradas.length - 1;
        const extra = isFirst ? 'first' : isLast ? 'last' : '';

        const icon = L.divIcon({
            className: 'leaflet-data-marker',
            html: `<div class="custom-stop-marker ${extra}" style="border-color:${color};">${idx + 1}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
            popupAnchor: [0, -12]
        });

        const marker = L.marker([p.lat, p.lng], { icon });
        marker.bindPopup(`
            <div style="min-width:170px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span style="background:${color}; color:#fff; font-weight:800; font-size:0.74rem; padding:2px 7px; border-radius:5px;">${ruta.id}</span>
                    <span style="font-size:0.72rem; opacity:0.7; font-weight:700;">Parada #${idx + 1}</span>
                </div>
                <div style="font-weight:800; font-size:0.9rem; margin:3px 0;">${escaparHtml(p.nombre)}</div>
                <div style="font-size:0.74rem; opacity:0.8;">${escaparHtml(term.desdeTerminal)} → ${escaparHtml(term.hacia)}</div>
            </div>
        `);
        AppState.capaParadas.addLayer(marker);
        AppState.marcadoresParadasMap.set(idx, marker);
    });

    // Actualizar UI de ficha técnica
    const catalogList = document.getElementById('catalogListState');
    const routePanel = document.getElementById('routePanel');
    if (catalogList) catalogList.style.display = 'none';
    if (routePanel) routePanel.style.display = 'flex';

    const codeEl = document.getElementById('panelRouteCode');
    if (codeEl) {
        codeEl.textContent = ruta.id;
        codeEl.className = `route-pill ${esEst ? 'pill-estrategica' : 'pill-complementaria'}`;
    }

    const srv = RutiRouter.evaluarEstadoServicio(ruta);
    const srvEl = document.getElementById('panelServiceStatus');
    if (srvEl) {
        srvEl.textContent = srv.enServicio ? 'En servicio ahora' : 'Fuera de horario';
        srvEl.className = `service-pill ${srv.enServicio ? '' : 'off-hours'}`;
    }

    setText('panelRouteType', ruta.tipo);
    setText('panelTrajOrigen', term.desdeTerminal);
    setText('panelTrajDestino', term.hacia);
    setText('directionSummary', `${term.desdeTerminal} → ${term.hacia}`);
    setText('infoHorario', ruta.horarios?.lunesViernes || '5:50 a.m. - 7:30 p.m.');
    setText('infoFrecuencia', ruta.frecuencia || '8 - 12 min');
    setText('infoHorarioFin', ruta.horarios?.sabado || '6:00 a.m. - 7:00 p.m.');
    setText('infoTarifa', ruta.tarifa || '$2.700 COP');
    setText('stopsCounter', `${paradas.length} paradas`);

    const btnIda = document.getElementById('btnSentidoIda');
    const btnRet = document.getElementById('btnSentidoRetorno');
    if (btnIda) btnIda.classList.toggle('active', sentido === 'IDA');
    if (btnRet) btnRet.classList.toggle('active', sentido === 'RETORNO');

    // Renderizar listado clicable de paradas
    const stopsContainer = document.getElementById('stopsListScroll');
    if (stopsContainer) {
        stopsContainer.innerHTML = '';
        paradas.forEach((p, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'stop-item-btn';
            btn.innerHTML = `
                <span class="stop-num">${idx + 1}</span>
                <span class="stop-name">${escaparHtml(p.nombre)}</span>
                <span class="stop-focus-hint">Ver ›</span>
            `;
            btn.addEventListener('click', () => {
                if (typeof p.lat === 'number' && typeof p.lng === 'number') {
                    if (window.innerWidth < 900) establecerEstadoSheet('compact');
                    AppState.mapa.setView([p.lat, p.lng], 17, { animate: true });
                    const m = AppState.marcadoresParadasMap.get(idx);
                    if (m) m.openPopup();
                }
            });
            stopsContainer.appendChild(btn);
        });
    }

    renderizarAlertasEnContenedor('routeAlertsArea', [ruta.id]);

    if (window.innerWidth < 900) {
        establecerEstadoSheet('half');
    }
}

/* ==========================================================================
   GESTOS Y ESTADOS DEL BOTTOM SHEET EN MÓVIL (ESTILO UBER)
   ========================================================================== */

function establecerEstadoSheet(nuevoEstado) {
    AppState.sheetState = nuevoEstado;
    const panel = document.getElementById('uberPanel');
    if (!panel) return;
    panel.classList.remove('sheet-compact', 'sheet-half', 'sheet-full');
    panel.classList.add(`sheet-${nuevoEstado}`);

    // Ajustar botones laterales flotantes del mapa para que nunca los tape el sheet
    const sideControls = document.querySelector('.map-side-controls');
    if (sideControls) {
        if (window.innerWidth >= 900) {
            sideControls.style.bottom = '';
            sideControls.style.opacity = '';
            sideControls.style.pointerEvents = '';
        } else if (nuevoEstado === 'compact') {
            sideControls.style.bottom = '230px';
            sideControls.style.opacity = '1';
            sideControls.style.pointerEvents = 'auto';
        } else if (nuevoEstado === 'half') {
            sideControls.style.bottom = 'calc(50dvh + 12px)';
            sideControls.style.opacity = '1';
            sideControls.style.pointerEvents = 'auto';
        } else {
            sideControls.style.bottom = '16px';
            sideControls.style.opacity = '0';
            sideControls.style.pointerEvents = 'none';
        }
    }
}

function inicializarGestosSheet() {
    const handle = document.getElementById('sheetHandle');
    if (!handle) return;

    let startY = 0;
    let moved = false;

    handle.addEventListener('touchstart', (e) => {
        startY = e.touches[0].clientY;
        moved = false;
    }, { passive: true });

    handle.addEventListener('touchmove', (e) => {
        if (Math.abs(e.touches[0].clientY - startY) > 16) {
            moved = true;
        }
    }, { passive: true });

    handle.addEventListener('touchend', (e) => {
        if (!moved) return;
        const deltaY = e.changedTouches[0].clientY - startY;
        if (deltaY < -30) {
            // Deslizó hacia arriba -> expandir
            establecerEstadoSheet(AppState.sheetState === 'compact' ? 'half' : 'full');
        } else if (deltaY > 30) {
            // Deslizó hacia abajo -> contraer
            establecerEstadoSheet(AppState.sheetState === 'full' ? 'half' : 'compact');
        }
    });

    handle.addEventListener('click', () => {
        const order = { compact: 'half', half: 'full', full: 'compact' };
        establecerEstadoSheet(order[AppState.sheetState] || 'half');
    });

    window.addEventListener('resize', () => {
        establecerEstadoSheet(AppState.sheetState);
        if (AppState.mapa) AppState.mapa.invalidateSize();
    });

    // Posición inicial en móvil
    if (window.innerWidth < 900) {
        establecerEstadoSheet('half');
    }
}

/* ==========================================================================
   TEMA CLARO / OSCURO (SINCRONIZADO CON EL MAPA ESTILO UBER)
   ========================================================================== */

function inicializarTema() {
    const saved = localStorage.getItem('rutas_pasto_theme');
    const esOscuro = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', esOscuro ? 'dark' : 'light');
    actualizarIconoTema(esOscuro);
}

function alternarTema() {
    const esOscuro = document.documentElement.getAttribute('data-theme') === 'dark';
    const nuevo = esOscuro ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nuevo);
    localStorage.setItem('rutas_pasto_theme', nuevo);
    actualizarIconoTema(!esOscuro);
}

function actualizarIconoTema(esOscuro) {
    const iconSpan = document.getElementById('themeIcon');
    if (!iconSpan) return;
    iconSpan.innerHTML = esOscuro
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
}

/* ==========================================================================
   EVENTOS DE INTERFAZ
   ========================================================================== */

function inicializarEventos() {
    // Tabs de modo principal
    const tabTrip = document.getElementById('tabTripPlanner');
    const tabCat = document.getElementById('tabCatalog');
    if (tabTrip) tabTrip.addEventListener('click', () => cambiarModoPanel('TRIP'));
    if (tabCat) tabCat.addEventListener('click', () => cambiarModoPanel('CATALOG'));

    // Marca -> volver a vista inicial
    ['btnBrandMobile', 'btnBrandDesktop'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                cambiarModoPanel('TRIP');
                limpiarViajeCompleto();
            });
        }
    });

    // Inputs Origen y Destino
    const inputOrig = document.getElementById('inputOrigen');
    const inputDest = document.getElementById('inputDestino');

    if (inputOrig) {
        inputOrig.addEventListener('focus', () => abrirAutocompletado('ORIGEN', inputOrig.value));
        inputOrig.addEventListener('input', (e) => {
            const val = e.target.value;
            const clearBtn = document.getElementById('btnClearOrigen');
            if (clearBtn) clearBtn.style.display = val ? 'inline-flex' : 'none';
            if (!val) AppState.tripOrigen = null;
            abrirAutocompletado('ORIGEN', val);
        });
        inputOrig.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const top = RutiRouter.buscarLugares(inputOrig.value, 1)[0];
                if (top) {
                    establecerPuntoViaje('ORIGEN', top);
                    if (!AppState.tripDestino && inputDest) inputDest.focus();
                }
            }
        });
    }

    if (inputDest) {
        inputDest.addEventListener('focus', () => abrirAutocompletado('DESTINO', inputDest.value));
        inputDest.addEventListener('input', (e) => {
            const val = e.target.value;
            const clearBtn = document.getElementById('btnClearDestino');
            if (clearBtn) clearBtn.style.display = val ? 'inline-flex' : 'none';
            if (!val) AppState.tripDestino = null;
            abrirAutocompletado('DESTINO', val);
        });
        inputDest.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const top = RutiRouter.buscarLugares(inputDest.value, 1)[0];
                if (top) establecerPuntoViaje('DESTINO', top);
            }
        });
    }

    // Botones inline de los inputs
    const btnOrigGps = document.getElementById('btnOrigenGps');
    if (btnOrigGps) btnOrigGps.addEventListener('click', () => usarGpsParaCampo('ORIGEN'));

    const btnClearOrig = document.getElementById('btnClearOrigen');
    if (btnClearOrig) {
        btnClearOrig.addEventListener('click', () => {
            establecerPuntoViaje('ORIGEN', null, false);
            if (inputOrig) inputOrig.focus();
            if (AppState.vistaViaje !== 'IDLE') mostrarSubvistaViaje('IDLE');
        });
    }

    const btnClearDest = document.getElementById('btnClearDestino');
    if (btnClearDest) {
        btnClearDest.addEventListener('click', () => {
            establecerPuntoViaje('DESTINO', null, false);
            if (inputDest) inputDest.focus();
            if (AppState.vistaViaje !== 'IDLE') mostrarSubvistaViaje('IDLE');
        });
    }

    const btnSwap = document.getElementById('btnSwapPoints');
    if (btnSwap) btnSwap.addEventListener('click', invertirOrigenDestino);

    // Acciones rápidas
    const btnPickOnMap = document.getElementById('btnPickOnMap');
    if (btnPickOnMap) btnPickOnMap.addEventListener('click', () => iniciarModoPinMapa(null));

    const btnCercaDeMi = document.getElementById('btnRutasCercaDeMi');
    if (btnCercaDeMi) btnCercaDeMi.addEventListener('click', buscarRutasCercaDeMi);

    const btnClearTrip = document.getElementById('btnClearTrip');
    if (btnClearTrip) btnClearTrip.addEventListener('click', limpiarViajeCompleto);

    const btnClearRecents = document.getElementById('btnClearRecents');
    if (btnClearRecents) {
        btnClearRecents.addEventListener('click', () => {
            localStorage.removeItem(STORAGE_RECENTS_KEY);
            renderizarViajesRecientes();
        });
    }

    // Botones del Pin Picker
    const btnCancelPicker = document.getElementById('btnCancelPicker');
    const btnConfirmPicker = document.getElementById('btnConfirmPicker');
    if (btnCancelPicker) btnCancelPicker.addEventListener('click', cerrarModoPinMapa);
    if (btnConfirmPicker) btnConfirmPicker.addEventListener('click', confirmarPinMapa);

    // Filtros semánticos en resultados de viaje
    document.querySelectorAll('.trip-filter-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
            AppState.filtroViaje = btn.getAttribute('data-trip-filter');
            if (AppState.planActual) actualizarBotonesFiltroViaje(AppState.planActual);
            renderizarOpcionesViaje();
        });
    });

    // CTA Paso a paso y botones Volver
    const btnOpenSteps = document.getElementById('btnOpenTripSteps');
    if (btnOpenSteps) {
        btnOpenSteps.addEventListener('click', () => {
            if (AppState.opcionViajeActiva) abrirGuiaPasoAPaso(AppState.opcionViajeActiva);
        });
    }

    const btnBackOpts = document.getElementById('btnBackToOptions');
    if (btnBackOpts) btnBackOpts.addEventListener('click', () => mostrarSubvistaViaje('RESULTS'));

    const btnBackNearby = document.getElementById('btnBackFromNearby');
    if (btnBackNearby) btnBackNearby.addEventListener('click', () => mostrarSubvistaViaje('IDLE'));

    // Controles del mapa y barra superior
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', alternarTema);

    const btnLocation = document.getElementById('btnLocation');
    if (btnLocation) btnLocation.addEventListener('click', centrarEnUbicacion);

    const btnShowAll = document.getElementById('btnShowAll');
    if (btnShowAll) btnShowAll.addEventListener('click', mostrarTodasLasRutas);

    const btnRecenter = document.getElementById('btnRecenterTrip');
    if (btnRecenter) {
        btnRecenter.addEventListener('click', () => {
            if (AppState.boundsActuales) ajustarVistaABounds(AppState.boundsActuales);
        });
    }

    // Catálogo de 23 rutas
    const catSearch = document.getElementById('catalogSearchInput');
    if (catSearch) {
        catSearch.addEventListener('input', (e) => {
            AppState.filtroCatalogoTexto = e.target.value;
            renderizarCatalogo();
        });
    }

    document.querySelectorAll('.filter-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
            tab.classList.add('active');
            AppState.filtroCatalogo = tab.getAttribute('data-filter');
            renderizarCatalogo();
        });
    });

    const btnIda = document.getElementById('btnSentidoIda');
    const btnRet = document.getElementById('btnSentidoRetorno');
    if (btnIda) btnIda.addEventListener('click', () => AppState.rutaSeleccionada && seleccionarRutaCatalogo(AppState.rutaSeleccionada.id, 'IDA'));
    if (btnRet) btnRet.addEventListener('click', () => AppState.rutaSeleccionada && seleccionarRutaCatalogo(AppState.rutaSeleccionada.id, 'RETORNO'));

    const btnClosePanel = document.getElementById('btnClosePanel');
    if (btnClosePanel) {
        btnClosePanel.addEventListener('click', () => {
            const routePanel = document.getElementById('routePanel');
            const catalogList = document.getElementById('catalogListState');
            if (routePanel) routePanel.style.display = 'none';
            if (catalogList) catalogList.style.display = 'flex';
            AppState.rutaSeleccionada = null;
            mostrarVistaInicialMapa();
        });
    }

    // Cerrar autocompletado con tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarAutocompletado();
            if (AppState.pickerActivo) cerrarModoPinMapa();
        }
    });
}

/* ==========================================================================
   ALERTAS COMUNITARIAS EN TIEMPO REAL (SUPABASE)
   ========================================================================== */

function inicializarAlertasSupabase() {
    if (typeof SupabaseService === 'undefined') return;

    SupabaseService.iniciar();
    SupabaseService.suscribir((alertas) => {
        renderizarAlertasEnMapa(alertas);
        actualizarResumenAlertasUI(alertas);
        if (AppState.rutaSeleccionada) {
            renderizarAlertasEnContenedor('routeAlertsArea', [AppState.rutaSeleccionada.id]);
        }
        if (AppState.vistaViaje === 'STEPS' && AppState.opcionViajeActiva) {
            const ids = AppState.opcionViajeActiva.tipoViaje === 'DIRECTO'
                ? [AppState.opcionViajeActiva.rutaId]
                : [AppState.opcionViajeActiva.tramo1.rutaId, AppState.opcionViajeActiva.tramo2.rutaId];
            renderizarAlertasEnContenedor('tripStepAlertsArea', ids);
        }
    });

    const btnNewAlert = document.getElementById('btnNewAlert');
    const modal = document.getElementById('modalAlerta');
    const btnClose = document.getElementById('btnCloseModalAlerta');
    const btnCancel = document.getElementById('btnCancelModalAlerta');
    const form = document.getElementById('formNuevaAlerta');

    function abrirModal() {
        if (!navigator.onLine) {
            mostrarToast('Para reportar novedades necesitas conexión a internet.');
            return;
        }
        if (!modal) return;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');

        const selRuta = document.getElementById('alertaRuta');
        if (selRuta) {
            if (AppState.rutaSeleccionada) {
                selRuta.value = AppState.rutaSeleccionada.id;
            } else if (AppState.opcionViajeActiva && AppState.opcionViajeActiva.tipoViaje === 'DIRECTO') {
                selRuta.value = AppState.opcionViajeActiva.rutaId;
            }
        }
    }

    function cerrarModal() {
        if (!modal) return;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        if (form) form.reset();
    }

    if (btnNewAlert) btnNewAlert.addEventListener('click', abrirModal);
    if (btnClose) btnClose.addEventListener('click', cerrarModal);
    if (btnCancel) btnCancel.addEventListener('click', cerrarModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) cerrarModal();
        });
    }

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const tipo = document.getElementById('alertaTipo').value;
            const titulo = document.getElementById('alertaTitulo').value.trim();
            const ruta_afectada = document.getElementById('alertaRuta').value;
            const descripcion = document.getElementById('alertaDesc').value.trim();
            if (!titulo) return;

            let lat = CENTRO_PASTO[0];
            let lng = CENTRO_PASTO[1];
            if (AppState.marcadorUsuario) {
                const pos = AppState.marcadorUsuario.getLatLng();
                lat = pos.lat;
                lng = pos.lng;
            } else if (AppState.mapa) {
                const c = AppState.mapa.getCenter();
                lat = c.lat;
                lng = c.lng;
            }

            const btnSubmit = document.getElementById('btnSubmitAlerta');
            if (btnSubmit) {
                btnSubmit.disabled = true;
                btnSubmit.textContent = 'Publicando...';
            }

            try {
                await SupabaseService.crearAlerta({ tipo, titulo, descripcion, ruta_afectada, lat, lng });
                cerrarModal();
                mostrarToast('✓ Novedad publicada en tiempo real');
            } catch (err) {
                mostrarToast(err.message || 'No se pudo publicar la alerta.');
            } finally {
                if (btnSubmit) {
                    btnSubmit.disabled = false;
                    btnSubmit.innerHTML = '<span>Publicar alerta</span>';
                }
            }
        });
    }
}

function actualizarResumenAlertasUI(alertas) {
    const count = (alertas || []).length;
    const badge = document.getElementById('alertsCountBadge');
    const strip = document.getElementById('liveAlertsSummaryCard');

    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-flex' : 'none';
    }

    if (strip) {
        if (count > 0) {
            strip.style.display = 'flex';
            strip.innerHTML = `
                <span>⚠️ ${count} novedad${count === 1 ? '' : 'es'} vial${count === 1 ? '' : 'es'} activa${count === 1 ? '' : 's'} en Pasto</span>
                <span>Ver mapa ›</span>
            `;
            strip.onclick = () => {
                const first = alertas[0];
                if (first && first.lat && first.lng && AppState.mapa) {
                    if (window.innerWidth < 900) establecerEstadoSheet('compact');
                    AppState.mapa.setView([first.lat, first.lng], 15, { animate: true });
                }
            };
        } else {
            strip.style.display = 'none';
        }
    }
}

function renderizarAlertasEnMapa(alertas) {
    if (!AppState.capaAlertas || !AppState.mapa) return;
    AppState.capaAlertas.clearLayers();

    const iconos = { desvio: '🔀', congestion: '🚗', obra: '🚧', accidente: '⚠️', retraso: '⏱️', otro: '📢' };

    (alertas || []).forEach((alerta) => {
        if (!alerta.lat || !alerta.lng) return;
        const emoji = iconos[alerta.tipo] || '📢';
        const icon = L.divIcon({
            className: 'leaflet-alert-icon',
            html: `<div class="custom-alert-marker" title="${escaparHtml(alerta.titulo)}">${emoji}</div>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -16]
        });

        const marker = L.marker([alerta.lat, alerta.lng], { icon });
        const rutaTag = alerta.ruta_afectada
            ? `<div style="font-size:0.74rem; background:#FEE2E2; color:#DC2626; padding:2px 7px; border-radius:5px; font-weight:800; display:inline-block; margin-top:4px;">Ruta ${escaparHtml(alerta.ruta_afectada)}</div>`
            : '<div style="font-size:0.72rem; opacity:0.7; margin-top:4px;">Aviso general en la vía</div>';

        marker.bindPopup(`
            <div style="min-width:180px; line-height:1.4;">
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                    <span>${emoji}</span>
                    <strong style="font-size:0.9rem;">${escaparHtml(alerta.titulo)}</strong>
                </div>
                ${alerta.descripcion ? `<div style="font-size:0.78rem; opacity:0.85; margin-bottom:4px;">${escaparHtml(alerta.descripcion)}</div>` : ''}
                ${rutaTag}
            </div>
        `);

        AppState.capaAlertas.addLayer(marker);
    });
}

function renderizarAlertasEnContenedor(containerId, rutaIds) {
    const area = document.getElementById(containerId);
    if (!area) return;

    if (typeof SupabaseService === 'undefined' || !SupabaseService.alertasActivas) {
        area.style.display = 'none';
        return;
    }

    const activas = SupabaseService.alertasActivas.filter((a) => rutaIds.includes(a.ruta_afectada));
    if (activas.length === 0) {
        area.style.display = 'none';
        area.innerHTML = '';
        return;
    }

    const alerta = activas[0];
    area.innerHTML = `
        <div class="route-alert-banner">
            <span>⚠️</span>
            <div>
                <strong>Novedad en ruta ${escaparHtml(alerta.ruta_afectada)}:</strong> ${escaparHtml(alerta.titulo)}
                ${alerta.descripcion ? `<div style="font-size:0.75rem; opacity:0.9; margin-top:2px;">${escaparHtml(alerta.descripcion)}</div>` : ''}
            </div>
        </div>
    `;
    area.style.display = 'block';
}

/* ==========================================================================
   PWA SERVICE WORKER, CONECTIVIDAD Y ACTUALIZACIÓN AUTOMÁTICA
   ========================================================================== */

function registrarPWA() {
    if ('serviceWorker' in navigator) {
        let refreshing = false;
        const hadController = Boolean(navigator.serviceWorker.controller);

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (hadController && !refreshing) {
                refreshing = true;
                window.location.reload();
            }
        });

        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
                .then((reg) => {
                    if (reg.waiting) mostrarBannerActualizacion(reg.waiting);

                    reg.addEventListener('updatefound', () => {
                        const newWorker = reg.installing;
                        if (!newWorker) return;
                        newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                mostrarBannerActualizacion(newWorker);
                            }
                        });
                    });

                    document.addEventListener('visibilitychange', () => {
                        if (document.visibilityState === 'visible') reg.update().catch(() => {});
                    });
                    window.addEventListener('online', () => reg.update().catch(() => {}));
                    setInterval(() => reg.update().catch(() => {}), 15 * 60 * 1000);
                })
                .catch((err) => console.warn('SW warning:', err));
        });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        AppState.deferredPrompt = e;
        const btnInstall = document.getElementById('btnInstallApp');
        if (btnInstall) btnInstall.style.display = 'inline-flex';
    });

    const btnInstall = document.getElementById('btnInstallApp');
    if (btnInstall) {
        btnInstall.addEventListener('click', async () => {
            if (!AppState.deferredPrompt) return;
            AppState.deferredPrompt.prompt();
            const { outcome } = await AppState.deferredPrompt.userChoice;
            if (outcome === 'accepted') btnInstall.style.display = 'none';
            AppState.deferredPrompt = null;
        });
    }
}

function mostrarBannerActualizacion(worker) {
    const banner = document.getElementById('updateBanner');
    const btnApply = document.getElementById('btnApplyUpdate');
    const btnDismiss = document.getElementById('btnDismissUpdate');
    if (!banner) return;

    banner.style.display = 'flex';
    if (btnApply) {
        btnApply.onclick = () => {
            btnApply.disabled = true;
            btnApply.textContent = 'Actualizando...';
            if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
            else window.location.reload();
        };
    }
    if (btnDismiss) {
        btnDismiss.onclick = () => { banner.style.display = 'none'; };
    }
}

function actualizarEstadoConexion() {
    const badge = document.getElementById('connectionStatus');
    const label = document.getElementById('connectionLabel');
    const dotMobile = document.getElementById('connectionDotMobile');
    const banner = document.getElementById('offlineBanner');

    function check() {
        const online = navigator.onLine;
        AppState.isOnline = online;
        if (badge) badge.classList.toggle('offline', !online);
        if (label) label.textContent = online ? 'Online' : 'Offline';
        if (dotMobile) {
            dotMobile.classList.toggle('offline', !online);
            dotMobile.title = online ? 'Online' : 'Offline';
        }
        if (banner) banner.style.display = online ? 'none' : 'flex';
    }

    window.addEventListener('online', check);
    window.addEventListener('offline', check);
    check();
}

/* ==========================================================================
   UTILIDADES UI
   ========================================================================== */

function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
}

function recortarTexto(str, max) {
    if (!str) return '';
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
}

function escaparHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

let toastTimer = null;
function mostrarToast(mensaje) {
    let toast = document.getElementById('appToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'appToast';
        toast.className = 'toast-msg';
        document.body.appendChild(toast);
    }
    toast.textContent = mensaje;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}
