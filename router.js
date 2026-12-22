/**
 * RutiPasto - Motor Semántico de Planeación de Viajes (SETPasto)
 * Calcula viajes Origen -> Destino respetando el sentido real (IDA / RETORNO),
 * la secuencia ordenada de paradas, la polilínea GPS exacta entre parada de subida
 * y parada de bajada, la distinción entre Rutas Estratégicas (E1-E7) y
 * Complementarias (C1-C16), y transbordos inteligentes (1 transbordo).
 *
 * 100% Vanilla ES6+ y 100% Offline-First.
 */

(function (global) {
    'use strict';

    const TARIFA_PASAJE = 2700;
    const VELOCIDAD_CAMINATA_MPM = 78;     // ~4.7 km/h (78 metros por minuto)
    const VELOCIDAD_BUS_MPM = 305;         // ~18.3 km/h promedio comercial urbano en Pasto
    const SEGUNDOS_POR_PARADA = 10;        // Demora media incremental por parada en ruta
    const RADIO_CAMINATA_NORMAL = 680;     // Radio principal de búsqueda de parada (m)
    const RADIO_CAMINATA_EXTENDIDO = 1150; // Radio extendido para sectores periféricos (m)
    const RADIO_TRANSBORDO = 260;          // Distancia máxima de caminata en transbordo (m)
    const UMBRAL_CAMINABLE_DIRECTO = 280;  // Si origen y destino están a < 280m

    const state = {
        rutas: [],
        lugares: [],
        rutasIndexadas: [], // 46 itinerarios direccionales (23 rutas x IDA/RETORNO)
        lugaresIndex: [],   // Índice unificado de POIs + paradas agrupadas
        inicializado: false
    };

    /* ==========================================================================
       UTILIDADES GEOGRÁFICAS Y DE TEXTO
       ========================================================================== */

    const ABREVIATURAS_VIALES = {
        av: 'avenida',
        avda: 'avenida',
        avenidal: 'avenida',
        cra: 'carrera',
        kr: 'carrera',
        kra: 'carrera',
        cl: 'calle',
        cll: 'calle',
        dg: 'diagonal',
        diag: 'diagonal',
        tv: 'transversal',
        transv: 'transversal',
        mz: 'manzana',
        cc: 'centro comercial',
        hosp: 'hospital',
        univ: 'universidad',
        col: 'colegio',
        sta: 'santa',
        sto: 'santo',
        edif: 'edificio',
        instituo: 'instituto'
    };

    const STOPWORDS_ES = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'en', 'a', 'con', 'por', 'al', 'no', 'nro']);

    function normalizarTexto(texto) {
        if (!texto) return '';
        return texto
            .toString()
            .replace(/([a-zA-ZáéíóúñÁÉÍÓÚÑ])(\d)/g, '$1 $2')
            .replace(/([a-záéíóúñ])([A-ZÁÉÍÓÚÑ])/g, '$1 $2')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s-]/g, ' ')
            .replace(/-/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizarVial(texto) {
        const base = normalizarTexto(texto);
        if (!base) return '';
        return base
            .split(' ')
            .map((tok) => ABREVIATURAS_VIALES[tok] || tok)
            .join(' ');
    }

    function extraerTokensClave(texto) {
        const norm = normalizarVial(texto);
        if (!norm) return [];
        const tokens = norm.split(' ').filter((t) => t.length > 0 && !STOPWORDS_ES.has(t));
        return tokens.length > 0 ? tokens : norm.split(' ').filter((t) => t.length > 0);
    }

    function limpiarNombreParada(nombre, stopId = null) {
        if (stopId === '1715') return 'Hospital Infantil';
        if (stopId === '1880') return 'Hospital Civil';
        if (!nombre) return '';
        return nombre
            .replace(/^an\s+Mart[ií]n/i, 'San Martín')
            .replace(/Hospial/gi, 'Hospital')
            .replace(/Avenidal/gi, 'Avenida')
            .replace(/Instituo/gi, 'Instituto')
            .replace(/Coraz[oó]n de Jes[uú]s de Jes[uú]s/gi, 'Corazón de Jesús')
            .replace(/(Calle|Carrera|Manzana)(\d)/gi, '$1 $2')
            .replace(/ArandaCalle/gi, 'Aranda Calle')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
        const R = 6371e3;
        const toRad = (deg) => (deg * Math.PI) / 180;
        const phi1 = toRad(lat1);
        const phi2 = toRad(lat2);
        const dPhi = toRad(lat2 - lat1);
        const dLambda = toRad(lon2 - lon1);
        const a =
            Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function parsearFrecuenciaEspera(frecuenciaStr) {
        if (!frecuenciaStr) return 5;
        const nums = frecuenciaStr.match(/\d+/g);
        if (!nums || nums.length === 0) return 5;
        const vals = nums.map(Number);
        const promedio = vals.length >= 2 ? (vals[0] + vals[1]) / 2 : vals[0];
        // Tiempo promedio de espera = mitad de la frecuencia
        return Math.max(2.5, Math.min(10, promedio / 2));
    }

    function parsearHoraAMinutos(textoHora) {
        if (!textoHora) return null;
        const clean = textoHora.toLowerCase().replace(/\s+/g, '');
        const match = clean.match(/(\d{1,2}):(\d{2})(a\.?m\.?|p\.?m\.?)?/);
        if (!match) return null;
        let h = parseInt(match[1], 10);
        const m = parseInt(match[2], 10);
        const ampm = match[3] || '';
        if (ampm.startsWith('p') && h < 12) h += 12;
        if (ampm.startsWith('a') && h === 12) h = 0;
        return h * 60 + m;
    }

    /**
     * Evalúa si una ruta está en horario de despacho usando hora local de Colombia (UTC-5)
     */
    function evaluarEstadoServicio(ruta, fechaRef = null) {
        const horarios = ruta.horarios || {};
        const now = fechaRef || new Date();
        // Ajustar a zona horaria Colombia (UTC-5) de forma determinística
        const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
        const colDate = new Date(utcMs - 5 * 3600000);
        const day = colDate.getDay(); // 0=Dom, 6=Sab
        const minsNow = colDate.getHours() * 60 + colDate.getMinutes();

        let rango = horarios.lunesViernes || '5:50 a.m. - 7:30 p.m.';
        let etiquetaDia = 'Lun - Vie';
        if (day === 6 && horarios.sabado) {
            rango = horarios.sabado;
            etiquetaDia = 'Sábado';
        } else if (day === 0 && horarios.domingoFestivo) {
            rango = horarios.domingoFestivo;
            etiquetaDia = 'Dom / Fest';
        }

        const partes = rango.split('-');
        let enServicio = true;
        if (partes.length === 2) {
            const ini = parsearHoraAMinutos(partes[0]);
            const fin = parsearHoraAMinutos(partes[1]);
            if (ini !== null && fin !== null) {
                enServicio = minsNow >= ini && minsNow <= fin;
            }
        }

        return {
            enServicio,
            horarioHoy: rango,
            etiquetaDia
        };
    }

    /* ==========================================================================
       INDEXACIÓN MONOTÓNICA DE POLILÍNEAS Y PARADAS
       ========================================================================== */

    /**
     * Alinea cada parada ordenada sobre la polilínea GPS en orden estrictamente
     * no decreciente (monotónico) para evitar saltos erróneos en rutas con bucles.
     */
    function alinearParadasAPolilinea(paradas, coords) {
        const resultado = [];
        if (!paradas || paradas.length === 0) return resultado;
        if (!coords || coords.length === 0) {
            return paradas.map(() => ({ polyIdx: -1, snapDist: Infinity }));
        }

        const nCoords = coords.length;
        let lastValidIdx = 0;

        for (let i = 0; i < paradas.length; i++) {
            const p = paradas[i];
            if (!p || typeof p.lat !== 'number' || typeof p.lng !== 'number') {
                resultado.push({ polyIdx: -1, snapDist: Infinity });
                continue;
            }

            // Buscar el mejor punto a partir de lastValidIdx (con pequeña tolerancia hacia atrás de 3 puntos)
            const startSearch = Math.max(0, lastValidIdx - 3);
            let bestIdx = -1;
            let bestDist = Infinity;

            for (let k = startSearch; k < nCoords; k++) {
                const d = calcularDistanciaMetros(p.lat, p.lng, coords[k][0], coords[k][1]);
                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = k;
                }
            }

            // Si quedó muy lejos buscando solo hacia adelante, verificar en toda la polilínea
            if (bestDist > 250) {
                let globalIdx = -1;
                let globalDist = Infinity;
                for (let k = 0; k < nCoords; k++) {
                    const d = calcularDistanciaMetros(p.lat, p.lng, coords[k][0], coords[k][1]);
                    if (d < globalDist) {
                        globalDist = d;
                        globalIdx = k;
                    }
                }
                if (globalDist < bestDist && globalDist <= 280) {
                    bestIdx = globalIdx;
                    bestDist = globalDist;
                }
            }

            if (bestDist <= 320 && bestIdx >= lastValidIdx - 3) {
                lastValidIdx = Math.max(lastValidIdx, bestIdx);
                resultado.push({ polyIdx: bestIdx, snapDist: bestDist });
            } else {
                resultado.push({ polyIdx: -1, snapDist: bestDist });
            }
        }

        return resultado;
    }

    function calcularDistanciasAcumuladasCoords(coords) {
        const cum = [0];
        if (!coords || coords.length === 0) return cum;
        for (let i = 1; i < coords.length; i++) {
            const d = calcularDistanciaMetros(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1]);
            cum.push(cum[i - 1] + d);
        }
        return cum;
    }

    function calcularDistanciasAcumuladasParadas(paradas) {
        const cum = [0];
        if (!paradas || paradas.length === 0) return cum;
        for (let i = 1; i < paradas.length; i++) {
            const d = calcularDistanciaMetros(
                paradas[i - 1].lat,
                paradas[i - 1].lng,
                paradas[i].lat,
                paradas[i].lng
            );
            cum.push(cum[i - 1] + d);
        }
        return cum;
    }

    /**
     * Extrae el segmento GPS exacto entre la parada idxSubida y la parada idxBajada
     * para un itinerario direccional. Si la polilínea no cubre algún tramo rural
     * (ej. extremo rural de C5 Retorno), usa con precisión la secuencia real de paradas.
     */
    function extraerSegmentoYDistancia(itinerario, idxSubida, idxBajada) {
        const paradas = itinerario.paradas;
        const coords = itinerario.coords;
        const snaps = itinerario.snaps;
        const pSub = paradas[idxSubida];
        const pBaj = paradas[idxBajada];

        const snapSub = snaps[idxSubida];
        const snapBaj = snaps[idxBajada];

        const tienePolilineaValida =
            coords.length >= 2 &&
            snapSub &&
            snapBaj &&
            snapSub.polyIdx >= 0 &&
            snapBaj.polyIdx >= 0 &&
            snapBaj.polyIdx >= snapSub.polyIdx &&
            snapSub.snapDist <= 300 &&
            snapBaj.snapDist <= 300;

        if (tienePolilineaValida) {
            const distPoli = itinerario.cumDistCoords[snapBaj.polyIdx] - itinerario.cumDistCoords[snapSub.polyIdx];
            const distParadas = itinerario.cumDistParadas[idxBajada] - itinerario.cumDistParadas[idxSubida];

            // Verificar que el tramo de polilínea sea coherente con las paradas (no vacío ni desproporcionado)
            if (distPoli >= distParadas * 0.65 && distPoli <= Math.max(distParadas * 2.5, distParadas + 1500)) {
                const slice = coords.slice(snapSub.polyIdx, snapBaj.polyIdx + 1);
                const segmento = [[pSub.lat, pSub.lng], ...slice, [pBaj.lat, pBaj.lng]];
                return {
                    segmentoCoords: segmento,
                    distanciaM: Math.max(distPoli, calcularDistanciaMetros(pSub.lat, pSub.lng, pBaj.lat, pBaj.lng))
                };
            }
        }

        // Fallback seguro: conectar exactamente las paradas ordenadas del recorrido
        const segmentoFallback = [];
        let distFallback = 0;
        for (let k = idxSubida; k <= idxBajada; k++) {
            const pt = paradas[k];
            if (pt && typeof pt.lat === 'number' && typeof pt.lng === 'number') {
                if (segmentoFallback.length > 0) {
                    const prev = segmentoFallback[segmentoFallback.length - 1];
                    distFallback += calcularDistanciaMetros(prev[0], prev[1], pt.lat, pt.lng);
                }
                segmentoFallback.push([pt.lat, pt.lng]);
            }
        }
        return {
            segmentoCoords: segmentoFallback,
            distanciaM: distFallback * 1.15 // Factor de sinuosidad vial
        };
    }

    /**
     * Construye el índice unificado de búsqueda (POIs populares + paradas oficiales agrupadas)
     */
    function calcularRutasCercanasAPunto(rutas, lat, lng, radioM = 480) {
        const cercanas = [];
        for (const ruta of rutas || []) {
            let pasa = false;
            const listas = [ruta.paradasIda || [], ruta.paradasRetorno || []];
            for (const lista of listas) {
                for (const p of lista) {
                    if (typeof p.lat !== 'number' || typeof p.lng !== 'number') continue;
                    if (Math.abs(p.lat - lat) > 0.0055 || Math.abs(p.lng - lng) > 0.0055) continue;
                    if (calcularDistanciaMetros(lat, lng, p.lat, p.lng) <= radioM) {
                        pasa = true;
                        break;
                    }
                }
                if (pasa) break;
            }
            if (pasa) cercanas.push(ruta.id);
        }
        return cercanas;
    }

    /**
     * Construye el índice unificado de búsqueda (POIs verificados + paradas oficiales agrupadas)
     */
    function construirIndiceLugares(rutas, lugares) {
        const index = [];

        // 1. Puntos de interés y corredores curados de Pasto (LUGARES_PASTO) - máxima prioridad
        (lugares || []).forEach((l) => {
            if (typeof l.lat !== 'number' || typeof l.lng !== 'number') return;
            const rutasReales = calcularRutasCercanasAPunto(rutas, l.lat, l.lng, 480);
            const aliasNorm = (l.alias || []).map((a) => normalizarVial(a));
            const nombreNorm = normalizarVial(l.nombre);
            const subtituloNorm = normalizarVial(l.direccion || '');
            const categoriaNorm = normalizarVial(l.categoria || '');
            const textoBuscable = `${nombreNorm} ${aliasNorm.join(' ')} ${subtituloNorm} ${categoriaNorm}`;
            const palabrasTexto = textoBuscable.split(' ').filter((w) => w.length > 0 && !STOPWORDS_ES.has(w));

            index.push({
                id: l.id || `poi-${nombreNorm}`,
                nombre: l.nombre,
                subtitulo: l.direccion || l.categoria || 'San Juan de Pasto',
                categoria: l.categoria || 'Lugar de interés',
                tipoFuente: 'POI',
                lat: l.lat,
                lng: l.lng,
                rutas: rutasReales.length > 0 ? rutasReales : (Array.isArray(l.rutas) ? l.rutas : []),
                paradaCercana: l.paradaCercana || '',
                nombreNorm,
                subtituloNorm,
                categoriaNorm,
                aliasNorm,
                textoBuscable,
                palabrasTexto,
                pesoBase: 140
            });
        });

        // 2. Paradas oficiales agrupadas por nombre vial canónico + cercanía espacial (<= 350m)
        const clustersPorNombre = new Map();
        (rutas || []).forEach((ruta) => {
            const listas = [ruta.paradasIda || [], ruta.paradasRetorno || []];
            listas.forEach((paradas) => {
                paradas.forEach((p) => {
                    if (!p || !p.nombre || typeof p.lat !== 'number' || typeof p.lng !== 'number') return;
                    const nombreLimpio = limpiarNombreParada(p.nombre, p.id);
                    const key = normalizarVial(nombreLimpio);
                    if (!key || key.length < 2) return;

                    if (!clustersPorNombre.has(key)) {
                        clustersPorNombre.set(key, []);
                    }
                    const clusters = clustersPorNombre.get(key);
                    let asignado = false;
                    for (const cl of clusters) {
                        const d = calcularDistanciaMetros(cl.latSum / cl.count, cl.lngSum / cl.count, p.lat, p.lng);
                        if (d <= 350) {
                            cl.latSum += p.lat;
                            cl.lngSum += p.lng;
                            cl.count += 1;
                            cl.rutas.add(ruta.id);
                            asignado = true;
                            break;
                        }
                    }
                    if (!asignado) {
                        clusters.push({
                            nombre: nombreLimpio,
                            nombreNorm: key,
                            latSum: p.lat,
                            lngSum: p.lng,
                            count: 1,
                            rutas: new Set([ruta.id])
                        });
                    }
                });
            });
        });

        clustersPorNombre.forEach((clusters) => {
            clusters.forEach((cl, idx) => {
                const lat = cl.latSum / cl.count;
                const lng = cl.lngSum / cl.count;
                const rutasArr = Array.from(cl.rutas);

                // Evitar duplicar exactamente un POI cercano que ya tiene el mismo nombre canónico
                const yaExisteComoPoi = index.some(
                    (poi) =>
                        poi.tipoFuente === 'POI' &&
                        (poi.nombreNorm === cl.nombreNorm || poi.aliasNorm.includes(cl.nombreNorm)) &&
                        calcularDistanciaMetros(poi.lat, poi.lng, lat, lng) < 180
                );
                if (yaExisteComoPoi) return;

                const subtitulo =
                    rutasArr.length > 1
                        ? `Paradero SETPasto · Rutas ${rutasArr.slice(0, 5).join(', ')}${rutasArr.length > 5 ? '…' : ''}`
                        : `Paradero SETPasto · Ruta ${rutasArr[0]}`;
                const subtituloNorm = normalizarVial(subtitulo);
                const textoBuscable = `${cl.nombreNorm} ${subtituloNorm}`;
                const palabrasTexto = textoBuscable.split(' ').filter((w) => w.length > 0 && !STOPWORDS_ES.has(w));

                index.push({
                    id: `stop-${cl.nombreNorm}-${idx}`,
                    nombre: cl.nombre,
                    subtitulo,
                    categoria: 'Parada / Sector',
                    tipoFuente: 'PARADA',
                    lat,
                    lng,
                    rutas: rutasArr,
                    paradaCercana: cl.nombre,
                    nombreNorm: cl.nombreNorm,
                    subtituloNorm,
                    categoriaNorm: 'parada sector paradero',
                    aliasNorm: [],
                    textoBuscable,
                    palabrasTexto,
                    pesoBase: 50 + Math.min(30, rutasArr.length * 4)
                });
            });
        });

        return index;
    }

    /**
     * Determina semánticamente desde qué terminal parte y hacia qué terminal se dirige
     * un sentido específico comparando sus primeras y últimas paradas reales contra
     * ruta.origen y ruta.destino (corrige casos como C15, E5 y E7 donde los metadatos
     * están invertidos respecto a la secuencia real de paradas).
     */
    function inferirTerminalesSentido(ruta, sentido, paradas) {
        const defaultDesde = sentido === 'IDA' ? ruta.origen : ruta.destino;
        const defaultHacia = sentido === 'IDA' ? ruta.destino : ruta.origen;
        if (!paradas || paradas.length < 2) {
            return { desdeTerminal: defaultDesde, hacia: defaultHacia };
        }

        const tokensDe = (txt) =>
            normalizarTexto(txt)
                .split(/[\s/]+/)
                .filter((t) => t.length >= 3 && !['san', 'del', 'los', 'las', 'via', 'calle', 'carrera', 'altos'].includes(t));

        const tokOrigen = tokensDe(ruta.origen);
        const tokDestino = tokensDe(ruta.destino);

        const inicioTxt = paradas.slice(0, 3).map((p) => normalizarTexto(p.nombre)).join(' ');
        const finTxt = paradas.slice(-3).map((p) => normalizarTexto(p.nombre)).join(' ');

        const scoreMatch = (texto, tokens) => tokens.reduce((acc, t) => acc + (texto.includes(t) ? 1 : 0), 0);

        const directoScore = scoreMatch(inicioTxt, tokOrigen) + scoreMatch(finTxt, tokDestino);
        const invertidoScore = scoreMatch(inicioTxt, tokDestino) + scoreMatch(finTxt, tokOrigen);

        if (directoScore > invertidoScore) {
            return { desdeTerminal: ruta.origen, hacia: ruta.destino };
        }
        if (invertidoScore > directoScore) {
            return { desdeTerminal: ruta.destino, hacia: ruta.origen };
        }

        return { desdeTerminal: defaultDesde, hacia: defaultHacia };
    }

    function obtenerTerminalesSentido(ruta, sentido) {
        const paradas = sentido === 'IDA' ? ruta.paradasIda || [] : ruta.paradasRetorno || [];
        return inferirTerminalesSentido(ruta, sentido, paradas);
    }

    /**
     * Inicializa el motor con las 23 rutas y el directorio de lugares
     */
    function init(rutas, lugares) {
        state.rutas = Array.isArray(rutas) ? rutas : [];
        state.lugares = Array.isArray(lugares) ? lugares : [];
        state.rutasIndexadas = [];

        state.rutas.forEach((ruta) => {
            const esperaMin = parsearFrecuenciaEspera(ruta.frecuencia);
            const esEstrategica = ruta.tipo === 'Estratégica';

            ['IDA', 'RETORNO'].forEach((sentido) => {
                const rawParadas = sentido === 'IDA' ? ruta.paradasIda || [] : ruta.paradasRetorno || [];
                const coords = sentido === 'IDA' ? ruta.coordenadasIda || [] : ruta.coordenadasRetorno || [];
                if (rawParadas.length < 2) return;

                const paradas = rawParadas.map((p) =>
                    p && p.nombre ? { ...p, nombre: limpiarNombreParada(p.nombre, p.id) } : p
                );

                const snaps = alinearParadasAPolilinea(paradas, coords);
                const cumDistCoords = calcularDistanciasAcumuladasCoords(coords);
                const cumDistParadas = calcularDistanciasAcumuladasParadas(paradas);
                const { desdeTerminal, hacia } = inferirTerminalesSentido(ruta, sentido, paradas);

                state.rutasIndexadas.push({
                    key: `${ruta.id}-${sentido}`,
                    ruta,
                    rutaId: ruta.id,
                    tipo: ruta.tipo,
                    esEstrategica,
                    sentido,
                    desdeTerminal,
                    hacia,
                    esperaMin,
                    paradas,
                    coords,
                    snaps,
                    cumDistCoords,
                    cumDistParadas
                });
            });
        });

        state.lugaresIndex = construirIndiceLugares(state.rutas, state.lugares);
        state.inicializado = true;
        return {
            itinerarios: state.rutasIndexadas.length,
            lugaresIndexados: state.lugaresIndex.length
        };
    }

    /* ==========================================================================
       BÚSQUEDA SEMÁNTICA DE LUGARES (AUTOCOMPLETADO VIAL Y TOLERANTE)
       ========================================================================== */

    function buscarLugares(query, limite = 10) {
        const qVial = normalizarVial(query);
        if (!qVial || qVial.length < 1) return [];

        const tokensClave = extraerTokensClave(query);
        const qSinStop = tokensClave.join(' ');
        const resultados = [];

        for (const item of state.lugaresIndex) {
            let score = 0;

            if (item.nombreNorm === qVial) {
                score = 1100;
            } else if (item.aliasNorm.some((a) => a === qVial || (qSinStop && extraerTokensClave(a).join(' ') === qSinStop))) {
                score = 1020;
            } else if (item.nombreNorm.startsWith(qVial)) {
                score = 860;
            } else if (item.aliasNorm.some((a) => a.startsWith(qVial))) {
                score = 810;
            } else if (item.nombreNorm.includes(qVial)) {
                score = 720;
            } else if (item.aliasNorm.some((a) => a.includes(qVial))) {
                score = 680;
            } else if (tokensClave.length > 0) {
                // Coincidencia semántica por tokens clave (ignora "de", "los", "la", soporta abreviaturas y prefijos)
                const nombreYAlias = `${item.nombreNorm} ${item.aliasNorm.join(' ')}`;
                const todosEnNombreOAlias = tokensClave.every((t) => nombreYAlias.includes(t));
                if (todosEnNombreOAlias) {
                    score = 640;
                } else {
                    const todosPorPrefijo = tokensClave.every((t) =>
                        item.palabrasTexto.some((w) => w.startsWith(t) || (t.length >= 3 && w.includes(t)))
                    );
                    if (todosPorPrefijo) {
                        score = 520;
                    }
                }
            }

            if (score === 0 && item.subtituloNorm.includes(qVial)) {
                score = 400;
            }

            if (score > 0) {
                score += item.pesoBase;
                resultados.push({ item, score });
            }
        }

        resultados.sort((a, b) => b.score - a.score);
        return resultados.slice(0, limite).map((r) => r.item);
    }

    /**
     * Encuentra el lugar o parada más cercana a unas coordenadas (útil para fijar pin en el mapa)
     */
    function lugarMasCercano(lat, lng) {
        let mejorPoi = null;
        let mejorPoiDist = Infinity;
        let mejorParada = null;
        let mejorParadaDist = Infinity;

        for (const item of state.lugaresIndex) {
            const d = calcularDistanciaMetros(lat, lng, item.lat, item.lng);
            if (item.tipoFuente === 'POI' && d < mejorPoiDist) {
                mejorPoiDist = d;
                mejorPoi = item;
            }
            if (item.tipoFuente === 'PARADA' && d < mejorParadaDist) {
                mejorParadaDist = d;
                mejorParada = item;
            }
        }

        // Preferir un POI reconocido si está a <= 180m o más cerca que la parada más próxima
        if (mejorPoi && (mejorPoiDist <= 180 || mejorPoiDist <= mejorParadaDist * 1.15)) {
            return {
                nombre: mejorPoiDist <= 70 ? mejorPoi.nombre : `Cerca de ${mejorPoi.nombre}`,
                referencia: mejorPoi.nombre,
                distanciaM: Math.round(mejorPoiDist),
                subtitulo: `${mejorPoi.categoria} · a ${Math.round(mejorPoiDist)} m`,
                lat,
                lng
            };
        }

        if (mejorParada && mejorParadaDist <= 1500) {
            return {
                nombre: mejorParadaDist <= 70 ? mejorParada.nombre : `Sector ${mejorParada.nombre}`,
                referencia: mejorParada.nombre,
                distanciaM: Math.round(mejorParadaDist),
                subtitulo: `Paradero cercano · a ${Math.round(mejorParadaDist)} m`,
                lat,
                lng
            };
        }

        return {
            nombre: `Punto en Pasto (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
            referencia: 'Coordenada en mapa',
            distanciaM: 0,
            subtitulo: 'San Juan de Pasto',
            lat,
            lng
        };
    }

    /* ==========================================================================
       MOTOR SEMÁNTICO DE RUTEO: DIRECTAS Y TRANSBORDOS
       ========================================================================== */

    function evaluarDirectasConRadio(origen, destino, radioMax, distLineaRecta, fechaRef) {
        const candidatosPorRuta = new Map();

        for (const it of state.rutasIndexadas) {
            const paradas = it.paradas;
            const n = paradas.length;

            // Recolectar paradas válidas cerca del origen y cerca del destino
            const subidas = [];
            const bajadas = [];

            for (let k = 0; k < n; k++) {
                const p = paradas[k];
                if (typeof p.lat !== 'number' || typeof p.lng !== 'number') continue;

                const dOrig = calcularDistanciaMetros(origen.lat, origen.lng, p.lat, p.lng);
                if (dOrig <= radioMax) {
                    subidas.push({ idx: k, dist: dOrig, parada: p });
                }

                const dDest = calcularDistanciaMetros(destino.lat, destino.lng, p.lat, p.lng);
                if (dDest <= radioMax) {
                    bajadas.push({ idx: k, dist: dDest, parada: p });
                }
            }

            if (subidas.length === 0 || bajadas.length === 0) continue;

            // Evaluar pares semánticamente válidos donde la parada de subida
            // ocurre ESTRICTAMENTE ANTES (i < j) que la de bajada en este sentido.
            let mejorPar = null;

            for (const sub of subidas) {
                for (const baj of bajadas) {
                    if (baj.idx <= sub.idx) continue; // Regla semántica clave: nunca en contravía

                    const caminataTotal = sub.dist + baj.dist;

                    // El bus debe aportar un ahorro real frente a ir caminando directamente
                    if (distLineaRecta >= UMBRAL_CAMINABLE_DIRECTO && caminataTotal >= distLineaRecta * 1.08 && distLineaRecta < 1800) {
                        continue;
                    }

                    const { segmentoCoords, distanciaM } = extraerSegmentoYDistancia(it, sub.idx, baj.idx);
                    const numParadas = baj.idx - sub.idx;

                    // Rechazar desvíos absurdos (ej. dar vuelta completa a la ciudad para ir a 5 cuadras)
                    const maxBusPermitido = Math.max(distLineaRecta * 4.2, distLineaRecta + 6000);
                    if (distanciaM > maxBusPermitido) continue;

                    const caminataOrigenMin = Math.max(1, Math.round(sub.dist / VELOCIDAD_CAMINATA_MPM));
                    const caminataDestinoMin = Math.max(1, Math.round(baj.dist / VELOCIDAD_CAMINATA_MPM));
                    const tiempoWalkReal = caminataTotal / VELOCIDAD_CAMINATA_MPM;
                    const tiempoBusReal = distanciaM / VELOCIDAD_BUS_MPM + (numParadas * SEGUNDOS_POR_PARADA) / 60;
                    const tiempoBusMin = Math.max(2, Math.round(tiempoBusReal));
                    const tiempoEsperaMin = Math.round(it.esperaMin);
                    const tiempoTotalMin = Math.max(4, Math.round(tiempoWalkReal + it.esperaMin + tiempoBusReal));

                    // Función de costo generalizado (pondera caminata un poco más que ir sentado en el bus,
                    // y da ligera ventaja a rutas estratégicas por frecuencia y corredor principal)
                    const bonusEstrategica = it.esEstrategica ? -0.6 : 0;
                    const penalizacionDesvio =
                        distLineaRecta > 500 && distanciaM > distLineaRecta * 2.2
                            ? ((distanciaM - distLineaRecta * 2.2) / 500) * 1.5
                            : 0;

                    const score =
                        tiempoWalkReal * 1.55 +
                        it.esperaMin * 0.9 +
                        tiempoBusReal +
                        penalizacionDesvio +
                        bonusEstrategica;

                    if (!mejorPar || score < mejorPar.score) {
                        mejorPar = {
                            tipoViaje: 'DIRECTO',
                            itinerario: it,
                            ruta: it.ruta,
                            rutaId: it.rutaId,
                            categoria: it.tipo,
                            esEstrategica: it.esEstrategica,
                            sentido: it.sentido,
                            desdeTerminal: it.desdeTerminal,
                            hacia: it.hacia,
                            paradaSubida: { ...sub.parada, index: sub.idx },
                            paradaBajada: { ...baj.parada, index: baj.idx },
                            paradasIntermedias: paradas.slice(sub.idx, baj.idx + 1),
                            numParadas,
                            caminataOrigenM: Math.round(sub.dist),
                            caminataOrigenMin,
                            caminataDestinoM: Math.round(baj.dist),
                            caminataDestinoMin,
                            caminataTotalM: Math.round(caminataTotal),
                            distanciaBusM: Math.round(distanciaM),
                            tiempoBusMin,
                            tiempoEsperaMin,
                            tiempoTotalMin,
                            tarifa: TARIFA_PASAJE,
                            tarifaTexto: `$${TARIFA_PASAJE.toLocaleString('es-CO')}`,
                            segmentoCoords,
                            rutaCompletaCoords: it.coords,
                            estadoServicio: evaluarEstadoServicio(it.ruta, fechaRef),
                            caminataExtendida: sub.dist > RADIO_CAMINATA_NORMAL || baj.dist > RADIO_CAMINATA_NORMAL,
                            etiquetas: [],
                            score
                        };
                    }
                }
            }

            if (mejorPar) {
                const existente = candidatosPorRuta.get(it.rutaId);
                if (!existente || mejorPar.score < existente.score) {
                    candidatosPorRuta.set(it.rutaId, mejorPar);
                }
            }
        }

        return Array.from(candidatosPorRuta.values()).sort((a, b) => a.score - b.score);
    }

    /**
     * Calcula opciones semánticamente válidas con 1 transbordo (2 buses)
     * Prioriza conexiones limpias entre Complementarias y Estratégicas
     */
    function evaluarTransbordos(origen, destino, radioMax, distLineaRecta, directasExistentes, fechaRef) {
        const directasIds = new Set(directasExistentes.map((d) => d.rutaId));
        const mejorTiempoDirecto = directasExistentes.length > 0 ? directasExistentes[0].tiempoTotalMin : Infinity;

        // 1. Encontrar itinerarios que pasan cerca del origen (con su mejor parada de subida)
        const tramosOrigen = [];
        // 2. Encontrar itinerarios que pasan cerca del destino (con su mejor parada de bajada)
        const tramosDestino = [];

        for (const it of state.rutasIndexadas) {
            let mejorSub = null;
            let mejorBaj = null;
            for (let k = 0; k < it.paradas.length; k++) {
                const p = it.paradas[k];
                if (typeof p.lat !== 'number' || typeof p.lng !== 'number') continue;

                const dO = calcularDistanciaMetros(origen.lat, origen.lng, p.lat, p.lng);
                if (dO <= radioMax && (!mejorSub || dO < mejorSub.dist)) {
                    mejorSub = { idx: k, dist: dO, parada: p };
                }

                const dD = calcularDistanciaMetros(destino.lat, destino.lng, p.lat, p.lng);
                if (dD <= radioMax && (!mejorBaj || dD < mejorBaj.dist)) {
                    mejorBaj = { idx: k, dist: dD, parada: p };
                }
            }

            if (mejorSub && mejorSub.idx < it.paradas.length - 2) {
                tramosOrigen.push({ it, sub: mejorSub });
            }
            if (mejorBaj && mejorBaj.idx >= 2) {
                tramosDestino.push({ it, baj: mejorBaj });
            }
        }

        const mejoresPorParRutas = new Map();

        for (const o of tramosOrigen) {
            for (const d of tramosDestino) {
                if (o.it.rutaId === d.it.rutaId) continue;

                // Si ya tenemos suficientes rutas directas rápidas, evitar sugerir transbordos con rutas ya directas
                if (directasExistentes.length >= 2 && (directasIds.has(o.it.rutaId) || directasIds.has(d.it.rutaId))) {
                    continue;
                }

                const parKey = `${o.it.rutaId}->${d.it.rutaId}`;
                let mejorTransfer = null;

                // Buscar punto de transbordo semánticamente válido:
                // En tramo 1: o.sub.idx < t1
                // En tramo 2: t2 < d.baj.idx
                // Distancia entre parada t1 y parada t2 <= RADIO_TRANSBORDO
                for (let t1 = o.sub.idx + 1; t1 < o.it.paradas.length; t1++) {
                    const p1 = o.it.paradas[t1];
                    if (typeof p1.lat !== 'number') continue;

                    for (let t2 = 0; t2 < d.baj.idx; t2++) {
                        const p2 = d.it.paradas[t2];
                        if (typeof p2.lat !== 'number') continue;

                        // Filtro rápido de caja delimitadora (~0.0028 deg ≈ 310m)
                        if (Math.abs(p1.lat - p2.lat) > 0.0028 || Math.abs(p1.lng - p2.lng) > 0.0028) continue;

                        const walkTransfer = calcularDistanciaMetros(p1.lat, p1.lng, p2.lat, p2.lng);
                        if (walkTransfer > RADIO_TRANSBORDO) continue;

                        const seg1 = extraerSegmentoYDistancia(o.it, o.sub.idx, t1);
                        const seg2 = extraerSegmentoYDistancia(d.it, t2, d.baj.idx);
                        const numP1 = t1 - o.sub.idx;
                        const numP2 = d.baj.idx - t2;

                        // Evitar micro-tramos de 1 parada sin sentido si son muy cortos
                        if (seg1.distanciaM < 350 || seg2.distanciaM < 350) continue;

                        const totalBusM = seg1.distanciaM + seg2.distanciaM;
                        if (totalBusM > Math.max(distLineaRecta * 4.0, distLineaRecta + 7000)) continue;

                        const walkTotal = o.sub.dist + walkTransfer + d.baj.dist;
                        const walkMinReal = walkTotal / VELOCIDAD_CAMINATA_MPM;
                        const bus1MinReal = seg1.distanciaM / VELOCIDAD_BUS_MPM + (numP1 * SEGUNDOS_POR_PARADA) / 60;
                        const bus2MinReal = seg2.distanciaM / VELOCIDAD_BUS_MPM + (numP2 * SEGUNDOS_POR_PARADA) / 60;
                        const esperaTotal = o.it.esperaMin + d.it.esperaMin;
                        const tiempoTotalMin = Math.max(8, Math.round(walkMinReal + esperaTotal + bus1MinReal + bus2MinReal));

                        // Si hay ruta directa mucho más rápida, descartar transbordo inferior
                        if (directasExistentes.length >= 2 && tiempoTotalMin > mejorTiempoDirecto + 8) continue;

                        const incluyeEstrategica = o.it.esEstrategica || d.it.esEstrategica;
                        const score =
                            walkMinReal * 1.6 +
                            esperaTotal * 1.15 +
                            bus1MinReal +
                            bus2MinReal +
                            4.5 + // Penalización por molestia de transbordo
                            (incluyeEstrategica ? -1.0 : 0);

                        if (!mejorTransfer || score < mejorTransfer.score) {
                            mejorTransfer = {
                                tipoViaje: 'TRANSBORDO',
                                rutaId: `${o.it.rutaId} + ${d.it.rutaId}`,
                                categoria: incluyeEstrategica ? 'Conexión Estratégica' : 'Conexión Complementaria',
                                esEstrategica: incluyeEstrategica,
                                caminataOrigenM: Math.round(o.sub.dist),
                                caminataOrigenMin: Math.max(1, Math.round(o.sub.dist / VELOCIDAD_CAMINATA_MPM)),
                                caminataTransbordoM: Math.round(walkTransfer),
                                caminataTransbordoMin: walkTransfer < 45 ? 1 : Math.max(1, Math.round(walkTransfer / VELOCIDAD_CAMINATA_MPM)),
                                caminataDestinoM: Math.round(d.baj.dist),
                                caminataDestinoMin: Math.max(1, Math.round(d.baj.dist / VELOCIDAD_CAMINATA_MPM)),
                                caminataTotalM: Math.round(walkTotal),
                                numParadas: numP1 + numP2,
                                distanciaBusM: Math.round(totalBusM),
                                tiempoTotalMin,
                                tarifa: TARIFA_PASAJE * 2,
                                tarifaTexto: `$${(TARIFA_PASAJE * 2).toLocaleString('es-CO')}`,
                                etiquetas: ['1 transbordo'],
                                score,
                                tramo1: {
                                    ruta: o.it.ruta,
                                    rutaId: o.it.rutaId,
                                    categoria: o.it.tipo,
                                    esEstrategica: o.it.esEstrategica,
                                    sentido: o.it.sentido,
                                    desdeTerminal: o.it.desdeTerminal,
                                    hacia: o.it.hacia,
                                    paradaSubida: { ...o.sub.parada, index: o.sub.idx },
                                    paradaBajada: { ...p1, index: t1 },
                                    paradasIntermedias: o.it.paradas.slice(o.sub.idx, t1 + 1),
                                    numParadas: numP1,
                                    distanciaBusM: Math.round(seg1.distanciaM),
                                    tiempoBusMin: Math.max(2, Math.round(bus1MinReal)),
                                    tiempoEsperaMin: Math.round(o.it.esperaMin),
                                    segmentoCoords: seg1.segmentoCoords,
                                    rutaCompletaCoords: o.it.coords,
                                    estadoServicio: evaluarEstadoServicio(o.it.ruta, fechaRef)
                                },
                                tramo2: {
                                    ruta: d.it.ruta,
                                    rutaId: d.it.rutaId,
                                    categoria: d.it.tipo,
                                    esEstrategica: d.it.esEstrategica,
                                    sentido: d.it.sentido,
                                    desdeTerminal: d.it.desdeTerminal,
                                    hacia: d.it.hacia,
                                    paradaSubida: { ...p2, index: t2 },
                                    paradaBajada: { ...d.baj.parada, index: d.baj.idx },
                                    paradasIntermedias: d.it.paradas.slice(t2, d.baj.idx + 1),
                                    numParadas: numP2,
                                    distanciaBusM: Math.round(seg2.distanciaM),
                                    tiempoBusMin: Math.max(2, Math.round(bus2MinReal)),
                                    tiempoEsperaMin: Math.round(d.it.esperaMin),
                                    segmentoCoords: seg2.segmentoCoords,
                                    rutaCompletaCoords: d.it.coords,
                                    estadoServicio: evaluarEstadoServicio(d.it.ruta, fechaRef)
                                }
                            };
                        }
                    }
                }

                if (mejorTransfer) {
                    const prev = mejoresPorParRutas.get(parKey);
                    if (!prev || mejorTransfer.score < prev.score) {
                        mejoresPorParRutas.set(parKey, mejorTransfer);
                    }
                }
            }
        }

        return Array.from(mejoresPorParRutas.values())
            .sort((a, b) => a.score - b.score)
            .slice(0, 4);
    }

    /**
     * Etiqueta semánticamente las mejores opciones (Mejor opción, Más rápida, Menos caminata)
     */
    function asignarEtiquetasSemanticas(directas) {
        if (!directas || directas.length === 0) return;

        directas[0].etiquetas.push('Mejor opción');

        // Encontrar la más rápida y la de menor caminata
        let masRapida = directas[0];
        let menosCaminata = directas[0];

        for (const d of directas) {
            if (d.tiempoTotalMin < masRapida.tiempoTotalMin) masRapida = d;
            if (d.caminataTotalM < menosCaminata.caminataTotalM) menosCaminata = d;
        }

        if (masRapida !== directas[0] && masRapida.tiempoTotalMin < directas[0].tiempoTotalMin) {
            masRapida.etiquetas.push('Más rápida');
        }
        if (
            menosCaminata !== directas[0] &&
            menosCaminata.caminataTotalM < directas[0].caminataTotalM - 120
        ) {
            menosCaminata.etiquetas.push('Menos caminata');
        }
    }

    /**
     * Punto de entrada principal: planea un viaje completo Origen -> Destino
     * @param {{nombre: string, lat: number, lng: number}} origen
     * @param {{nombre: string, lat: number, lng: number}} destino
     * @param {Object} [opciones]
     */
    function planificarViaje(origen, destino, opciones = {}) {
        if (!state.inicializado) {
            throw new Error('RutiRouter no ha sido inicializado.');
        }

        const fechaRef = opciones.fechaRef || null;
        const distLineaRecta = Math.round(calcularDistanciaMetros(origen.lat, origen.lng, destino.lat, destino.lng));
        const demasiadoCerca = distLineaRecta < UMBRAL_CAMINABLE_DIRECTO;

        let radioUsado = RADIO_CAMINATA_NORMAL;
        let directas = [];

        if (!demasiadoCerca) {
            directas = evaluarDirectasConRadio(origen, destino, RADIO_CAMINATA_NORMAL, distLineaRecta, fechaRef);

            // Si no se encontró ninguna ruta directa en 680m, ampliar búsqueda automáticamente a 1150m
            if (directas.length === 0) {
                radioUsado = RADIO_CAMINATA_EXTENDIDO;
                directas = evaluarDirectasConRadio(origen, destino, RADIO_CAMINATA_EXTENDIDO, distLineaRecta, fechaRef);
            }

            asignarEtiquetasSemanticas(directas);
        }

        // Calcular opciones con 1 transbordo si hay pocas directas
        let transbordos = [];
        if (!demasiadoCerca && directas.length < 3) {
            transbordos = evaluarTransbordos(origen, destino, RADIO_CAMINATA_NORMAL, distLineaRecta, directas, fechaRef);
            if (transbordos.length === 0 && directas.length === 0) {
                transbordos = evaluarTransbordos(origen, destino, RADIO_CAMINATA_EXTENDIDO, distLineaRecta, directas, fechaRef);
            }
        }

        const estrategicas = directas.filter((d) => d.esEstrategica);
        const complementarias = directas.filter((d) => !d.esEstrategica);

        return {
            origen,
            destino,
            distanciaLineaRectaM: distLineaRecta,
            tiempoCaminandoDirectoMin: Math.max(1, Math.round((distLineaRecta * 1.2) / VELOCIDAD_CAMINATA_MPM)),
            demasiadoCerca,
            radioUsadoM: radioUsado,
            directas,
            estrategicas,
            complementarias,
            transbordos,
            todasOpciones: [...directas, ...transbordos],
            resumen: {
                totalDirectas: directas.length,
                estrategicas: estrategicas.length,
                complementarias: complementarias.length,
                transbordos: transbordos.length
            }
        };
    }

    const RutiRouter = {
        init,
        planificarViaje,
        buscarLugares,
        lugarMasCercano,
        obtenerTerminalesSentido,
        evaluarEstadoServicio,
        calcularDistanciaMetros,
        normalizarTexto,
        limpiarNombreParada,
        TARIFA_PASAJE
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = RutiRouter;
    } else {
        global.RutiRouter = RutiRouter;
    }
})(typeof window !== 'undefined' ? window : globalThis);
