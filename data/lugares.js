/**
 * Directorio Completo y Georreferenciado de San Juan de Pasto (SETPasto / Avante)
 * Coordenadas verificadas directamente contra las paradas oficiales GPS del SETPasto
 * (data/rutas.js) y nomenclatura real del municipio de San Juan de Pasto.
 *
 * Incluye:
 *  1. Avenidas, vías y corredores principales de Pasto
 *  2. Hospitales, clínicas, EPS y centros de salud
 *  3. Universidades e institutos de educación superior
 *  4. Colegios e instituciones educativas (IEM y privados)
 *  5. Centros comerciales, hipermercados y plazas de mercado
 *  6. Parques, plazas, escenarios deportivos y culturales
 *  7. Entidades públicas, gobierno, justicia y servicios
 *  8. Templos históricos y sitios de referencia
 *  9. Barrios de las 12 comunas y corregimientos atendidos por SETPasto
 */

const LUGARES_PASTO = [
    // =========================================================================
    // 1. AVENIDAS Y CORREDORES PRINCIPALES DE SAN JUAN DE PASTO
    // =========================================================================
    {
        id: "via-av-estudiantes-32",
        nombre: "Avenida de los Estudiantes (Carrera 32 / Hospital Infantil)",
        alias: [
            "avenida de los estudiantes", "avenida los estudiantes", "av los estudiantes",
            "av de los estudiantes", "av estudiantes", "los estudiantes", "estudiantes",
            "carrera 32", "calle 20 carrera 32"
        ],
        categoria: "Avenida Principal",
        direccion: "Av. de los Estudiantes con Cra 32 · Las Cuadras / Hospital Infantil",
        lat: 1.22382,
        lng: -77.28083,
        paradaCercana: "Av. Los Estudiantes Carrera 32 / Hospital Infantil"
    },
    {
        id: "via-av-estudiantes-castilla",
        nombre: "Avenida de los Estudiantes (Sector Castilla / CEDENAR / Morasurco)",
        alias: [
            "avenida de los estudiantes castilla", "av los estudiantes castilla",
            "av estudiantes morasurco", "castilla", "cedenar", "sector castilla"
        ],
        categoria: "Avenida Principal",
        direccion: "Av. de los Estudiantes · Sector Castilla / CEDENAR / Morasurco",
        lat: 1.22977,
        lng: -77.28374,
        paradaCercana: "Av. Los Estudiantes - Castilla / CEDENAR"
    },
    {
        id: "via-av-santander",
        nombre: "Avenida Santander (Carrera 22 / Centro)",
        alias: ["avenida santander", "av santander", "carrera 22 avenida santander", "santander"],
        categoria: "Avenida Principal",
        direccion: "Avenida Santander · Carrera 22 Centro",
        lat: 1.21345,
        lng: -77.27515,
        paradaCercana: "Carrera 22 Av. Santander"
    },
    {
        id: "via-av-panamericana-norte",
        nombre: "Avenida Panamericana Norte (Unicentro / Valle de Atriz / Torobajo)",
        alias: [
            "avenida panamericana norte", "av panamericana norte", "panamericana norte",
            "panamericana parana", "avenida panamericana", "av panamericana", "panamericana"
        ],
        categoria: "Avenida Principal",
        direccion: "Av. Panamericana Norte · Sector Paraná / Valle de Atriz",
        lat: 1.22310,
        lng: -77.28590,
        paradaCercana: "Panamericana Paraná / Valle de Atríz"
    },
    {
        id: "via-av-panamericana-centro",
        nombre: "Avenida Panamericana Centro (Éxito / Sumatambo / Carrera 26)",
        alias: [
            "avenida panamericana centro", "av panamericana centro", "panamericana exito",
            "panamericana carrera 26", "panamericana sumatambo"
        ],
        categoria: "Avenida Principal",
        direccion: "Av. Panamericana · Sector Éxito / Carrera 26",
        lat: 1.20656,
        lng: -77.28666,
        paradaCercana: "Panamericana - Éxito / Panamericana Carrera 26"
    },
    {
        id: "via-av-colombia",
        nombre: "Avenida Colombia (Parque Bolívar / Calle 20)",
        alias: ["avenida colombia", "av colombia", "avda colombia"],
        categoria: "Avenida Principal",
        direccion: "Avenida Colombia · Entre Centro y Parque Bolívar",
        lat: 1.20756,
        lng: -77.27174,
        paradaCercana: "Avenida Colombia"
    },
    {
        id: "via-av-las-americas",
        nombre: "Avenida Las Américas (Calle 16 / Centro)",
        alias: [
            "avenida las americas", "av las americas", "avenida de las americas",
            "las americas", "americas"
        ],
        categoria: "Avenida Principal",
        direccion: "Av. Las Américas · Calles 13 a 16",
        lat: 1.20813,
        lng: -77.27718,
        paradaCercana: "Avenida Las Américas Calle 16"
    },
    {
        id: "via-av-chile",
        nombre: "Avenida Chile (Potrerillo / Venecia / Terminal)",
        alias: ["avenida chile", "av chile", "venecia", "av chile venecia"],
        categoria: "Avenida Principal",
        direccion: "Avenida Chile · Sector Potrerillo / Venecia",
        lat: 1.20068,
        lng: -77.27111,
        paradaCercana: "Avenida Chile Venecia / Potrerillo"
    },
    {
        id: "via-av-idema",
        nombre: "Avenida Idema (Carrera 8 / Sur)",
        alias: ["avenida idema", "av idema", "idema", "carrera 8 idema"],
        categoria: "Avenida Principal",
        direccion: "Avenida Idema · Carrera 8",
        lat: 1.20126,
        lng: -77.26988,
        paradaCercana: "Avenida Idema Carrera 8"
    },
    {
        id: "via-av-champagnat",
        nombre: "Avenida Champagnat (Carrera 14)",
        alias: ["avenida champagnat", "av champagnat", "sector champagnat"],
        categoria: "Avenida Principal",
        direccion: "Avenida Champagnat · Carrera 14",
        lat: 1.20357,
        lng: -77.27693,
        paradaCercana: "Champagnat"
    },
    {
        id: "via-av-mijitayo",
        nombre: "Avenida Mijitayo (Occidente / Tamasagra)",
        alias: ["avenida mijitayo", "av mijitayo", "calle 10 este mijitayo"],
        categoria: "Avenida Principal",
        direccion: "Avenida Mijitayo · Calle 10 Este",
        lat: 1.20832,
        lng: -77.29051,
        paradaCercana: "Avenida Mijitayo Calle 10 Este"
    },
    {
        id: "via-av-julian-bucheli",
        nombre: "Avenida Julián Bucheli (Carrera 16A)",
        alias: ["avenida julian bucheli", "av julian bucheli", "julian bucheli", "bucheli"],
        categoria: "Avenida Principal",
        direccion: "Avenida Julián Bucheli · Carrera 16A",
        lat: 1.20526,
        lng: -77.27841,
        paradaCercana: "Avenida Julián Bucheli Cra 16A"
    },
    {
        id: "via-av-boyaca",
        nombre: "Avenida Boyacá / Barrio Boyacá",
        alias: ["avenida boyaca", "av boyaca", "barrio boyaca", "boyaca"],
        categoria: "Avenida Principal",
        direccion: "Avenida / Barrio Boyacá · Sector San Felipe / Obrero",
        lat: 1.20845,
        lng: -77.28385,
        paradaCercana: "Barrio Boyacá"
    },
    {
        id: "via-carrera-27",
        nombre: "Carrera 27 (Corredor Centro / Bomboná / San Andrés)",
        alias: ["carrera 27", "cra 27", "la 27", "caracol carrera 27"],
        categoria: "Corredor Vial",
        direccion: "Carrera 27 entre Calles 14 y 19",
        lat: 1.21682,
        lng: -77.27916,
        paradaCercana: "Carrera 27 Calle 18 / Calle 16"
    },
    {
        id: "via-calle-18",
        nombre: "Calle 18 (Eje Centro – Maridíaz – Torobajo)",
        alias: ["calle 18", "la 18", "cll 18"],
        categoria: "Corredor Vial",
        direccion: "Calle 18 · Corredor Principal Centro a Torobajo",
        lat: 1.21704,
        lng: -77.27986,
        paradaCercana: "Calle 18 Carrera 27 / Carrera 29"
    },
    {
        id: "via-variante-daza",
        nombre: "Variante Norte / Variante Daza",
        alias: ["variante daza", "variante norte", "variante oriental", "cruce daza"],
        categoria: "Corredor Vial",
        direccion: "Variante Oriental · Salida al Norte / Buesaquillo",
        lat: 1.21567,
        lng: -77.23874,
        paradaCercana: "Variante Daza"
    },

    // =========================================================================
    // 2. HOSPITALES, CLÍNICAS, EPS Y CENTROS DE SALUD (GPS VERIFICADO)
    // =========================================================================
    {
        id: "poi-hosp-departamental",
        nombre: "Hospital Universitario Departamental de Nariño (HUDN)",
        alias: [
            "hospital departamental", "departamental", "hudn", "hospital de narino",
            "hospital universitario", "urgencias departamental", "el departamental"
        ],
        categoria: "Hospital",
        direccion: "Calle 22 # 7-93 · Sector Parque Bolívar / Santacruz",
        lat: 1.20400,
        lng: -77.26761,
        paradaCercana: "Hospital Departamental / Parque Bolívar"
    },
    {
        id: "poi-hosp-infantil",
        nombre: "Hospital Infantil Los Ángeles",
        alias: [
            "hospital infantil", "los angeles", "hospital los angeles",
            "clinica infantil", "infantil pasto"
        ],
        categoria: "Hospital",
        direccion: "Carrera 32 # 21A-30 · Av. de los Estudiantes / Las Cuadras",
        lat: 1.22295,
        lng: -77.27981,
        paradaCercana: "Hospital Infantil / Av. Los Estudiantes Cra 32"
    },
    {
        id: "poi-hosp-san-pedro",
        nombre: "Fundación Hospital San Pedro",
        alias: ["hospital san pedro", "san pedro", "fundacion hospital san pedro", "clinica san pedro"],
        categoria: "Hospital",
        direccion: "Calle 16 Carrera 43 Esquina · Barrio San Pedro",
        lat: 1.22375,
        lng: -77.29078,
        paradaCercana: "Calle 16 Carrera 42D / San Juan de Dios"
    },
    {
        id: "poi-hosp-civil",
        nombre: "Hospital Local Civil de Pasto (Pasto Salud ESE)",
        alias: ["hospital civil", "el civil", "pasto salud civil", "hospital civil pasto"],
        categoria: "Hospital",
        direccion: "Calle 22 Carrera 19 · Sector El Calvario / Corazón de Jesús",
        lat: 1.21957,
        lng: -77.26970,
        paradaCercana: "Hospital Civil"
    },
    {
        id: "poi-hosp-san-rafael",
        nombre: "Hospital San Rafael de Pasto",
        alias: ["hospital san rafael", "san rafael", "clinica san rafael"],
        categoria: "Hospital",
        direccion: "Sector San Juan de Dios / Panamericana",
        lat: 1.22351,
        lng: -77.29125,
        paradaCercana: "Hospital San Rafael"
    },
    {
        id: "poi-hosp-santa-monica",
        nombre: "Hospital Santa Mónica (Pasto Salud ESE)",
        alias: ["hospital santa monica", "santa monica", "hospital de santa monica"],
        categoria: "Hospital",
        direccion: "Comuna 3 · Sector Santa Mónica",
        lat: 1.20367,
        lng: -77.25522,
        paradaCercana: "Santa Mónica / Nuevo Santa Mónica"
    },
    {
        id: "poi-clinica-fatima",
        nombre: "Clínica Nuestra Señora de Fátima",
        alias: ["clinica fatima", "clinica nuestra senora de fatima", "urgencias fatima"],
        categoria: "Clínica",
        direccion: "Calle 21 # 26-40 · Centro / Policía Calle 20",
        lat: 1.21705,
        lng: -77.27820,
        paradaCercana: "Calle 20 Carrera 28 / Policía Calle 20 / Cristo Rey"
    },
    {
        id: "poi-clinica-hispanoamerica",
        nombre: "Clínica Hispanoamérica",
        alias: ["clinica hispanoamerica", "hispanoamerica", "clinica hispano america"],
        categoria: "Clínica",
        direccion: "Av. Panamericana · Carrera 41 # 19D-147",
        lat: 1.22690,
        lng: -77.28690,
        paradaCercana: "Valle de Atríz / Villa del Parque"
    },
    {
        id: "poi-clinica-los-andes",
        nombre: "Clínica Los Andes (Valle de Atriz)",
        alias: ["clinica los andes", "los andes", "consultorios valle de atriz"],
        categoria: "Clínica",
        direccion: "Carrera 42 # 18A-56 · Sector Valle de Atriz / Morasurco",
        lat: 1.22666,
        lng: -77.28595,
        paradaCercana: "Valle de Atríz"
    },
    {
        id: "poi-clinica-palermo",
        nombre: "Clínica Palermo (Proinsalud / Palermo)",
        alias: ["clinica palermo", "proinsalud palermo", "proinsalud"],
        categoria: "Clínica",
        direccion: "Calle 18 Carrera 36 · Barrio Palermo",
        lat: 1.22486,
        lng: -77.28507,
        paradaCercana: "Clínica Palermo / Calle 18 Carrera 36"
    },
    {
        id: "poi-clinica-aurora",
        nombre: "Clínica Oncológica Aurora",
        alias: ["clinica aurora", "clinica oncologica aurora", "oncologica aurora"],
        categoria: "Clínica",
        direccion: "Carrera 34 # 11A-2 · Sector La Aurora / Unicentro",
        lat: 1.21623,
        lng: -77.28916,
        paradaCercana: "Unicentro Calle 11 / La Aurora"
    },
    {
        id: "poi-emssanar",
        nombre: "Emssanar EPS (Sede Obonuco / Mijitayo)",
        alias: ["emssanar", "eps emssanar", "dispensario emssanar"],
        categoria: "Salud / EPS",
        direccion: "Vía Obonuco / Sector EMPOPASTO",
        lat: 1.19980,
        lng: -77.30540,
        paradaCercana: "Emssanar / Obonuco"
    },

    // =========================================================================
    // 3. UNIVERSIDADES Y EDUCACIÓN SUPERIOR
    // =========================================================================
    {
        id: "poi-udenar-torobajo",
        nombre: "Universidad de Nariño - Sede Torobajo (UDENAR)",
        alias: [
            "udenar", "universidad de narino", "torobajo", "udenar torobajo",
            "u de narino", "rectoria udenar", "vipri"
        ],
        categoria: "Universidad",
        direccion: "Calle 18 Carrera 50 · Ciudadela Universitaria Torobajo",
        lat: 1.23109,
        lng: -77.29352,
        paradaCercana: "UDENAR - Entrada Peatonal / UDENAR Torobajo"
    },
    {
        id: "poi-udenar-centro",
        nombre: "Universidad de Nariño - Sede Centro",
        alias: ["udenar centro", "u centro", "bellas artes udenar", "liceo udenar centro"],
        categoria: "Universidad",
        direccion: "Carrera 22 con Calle 18 · Centro",
        lat: 1.21254,
        lng: -77.27741,
        paradaCercana: "UDENAR Centro / Carrera 22 Av. Santander"
    },
    {
        id: "poi-u-mariana",
        nombre: "Universidad Mariana (UNIMAR)",
        alias: ["universidad mariana", "la mariana", "mariana", "unimar", "u mariana"],
        categoria: "Universidad",
        direccion: "Calle 18 # 34-104 · Sector Maridíaz",
        lat: 1.22357,
        lng: -77.28381,
        paradaCercana: "Universidad Mariana / Calle 18 Carrera 36"
    },
    {
        id: "poi-cesmag",
        nombre: "Universidad CESMAG (María Goretti)",
        alias: ["cesmag", "universidad cesmag", "u cesmag", "maria goretti", "iu cesmag"],
        categoria: "Universidad",
        direccion: "Carrera 20A # 14-54 · Sector María Goretti",
        lat: 1.20978,
        lng: -77.27916,
        paradaCercana: "María Goretti Carrera 21A / María Goretti Calle 14"
    },
    {
        id: "poi-ucc",
        nombre: "Universidad Cooperativa de Colombia (UCC Pasto)",
        alias: ["ucc", "cooperativa", "universidad cooperativa", "ucc pasto"],
        categoria: "Universidad",
        direccion: "Calle 18 # 47-150 · Torobajo",
        lat: 1.22971,
        lng: -77.29064,
        paradaCercana: "Universidad Cooperativa"
    },
    {
        id: "poi-sena",
        nombre: "SENA Regional Nariño (Sede Lope)",
        alias: ["sena", "sena pasto", "sena lope", "sena regional narino", "el sena"],
        categoria: "Instituto Técnico",
        direccion: "Calle 22 Carrera 11E · Vía Oriente / Lope",
        lat: 1.20562,
        lng: -77.25278,
        paradaCercana: "SENA"
    },
    {
        id: "poi-aunar",
        nombre: "Corporación Universitaria Autónoma de Nariño (AUNAR)",
        alias: ["aunar", "autonoma de narino", "universidad autonoma"],
        categoria: "Universidad",
        direccion: "Carrera 28 # 19-24 · Sector Parque Infantil / Las Cuadras",
        lat: 1.21966,
        lng: -77.28098,
        paradaCercana: "Parque Infantil / Calle 20 Carrera 28"
    },
    {
        id: "poi-uan",
        nombre: "Universidad Antonio Nariño (UAN Pasto)",
        alias: ["antonio narino", "universidad antonio narino", "uan"],
        categoria: "Universidad",
        direccion: "Av. Panamericana · Sector Maridíaz / Palermo",
        lat: 1.22527,
        lng: -77.28877,
        paradaCercana: "Carrera 42A Calle 16B / Panamericana"
    },

    // =========================================================================
    // 4. COLEGIOS E INSTITUCIONES EDUCATIVAS DE PASTO
    // =========================================================================
    {
        id: "poi-mutis",
        nombre: "Institución Educativa Gran Colombiano José Celestino Mutis",
        alias: [
            "instituto mutis", "colegio mutis", "mutis", "gran colombiano", "grancolombiano",
            "jose celestino mutis", "san andres"
        ],
        categoria: "Colegio / Instituto",
        direccion: "Calle 16 Carrera 25 · San Andrés / Rumipamba",
        lat: 1.21632,
        lng: -77.28172,
        paradaCercana: "San Andrés / Carrera 27 Calle 16 / Carmelitas"
    },
    {
        id: "poi-champagnat",
        nombre: "Colegio Champagnat Pasto (Maristas)",
        alias: ["champagnat", "colegio champagnat", "maristas"],
        categoria: "Colegio",
        direccion: "Carrera 14 # 15-28 · Avenida Champagnat",
        lat: 1.20357,
        lng: -77.27693,
        paradaCercana: "Champagnat / Fátima Carrera 13"
    },
    {
        id: "poi-inem",
        nombre: "IEM INEM Luis Delfín Insuasty Rodríguez",
        alias: ["inem", "colegio inem", "inem pasto", "luis delfin insuasty"],
        categoria: "Colegio",
        direccion: "Av. Panamericana · Sector Mijitayo / Sumatambo",
        lat: 1.20828,
        lng: -77.28939,
        paradaCercana: "INEM / Avenida Mijitayo"
    },
    {
        id: "poi-normal-superior",
        nombre: "IEM Escuela Normal Superior de Pasto",
        alias: ["normal superior", "la normal", "escuela normal", "normal de pasto", "normal"],
        categoria: "Colegio",
        direccion: "Carrera 26 · Sector San Felipe / La Aurora",
        lat: 1.21238,
        lng: -77.28617,
        paradaCercana: "Normal / San Felipe"
    },
    {
        id: "poi-ciudad-pasto",
        nombre: "IEM Ciudad de Pasto (CCP)",
        alias: ["ciudad de pasto", "colegio ciudad de pasto", "ccp", "cai ccp"],
        categoria: "Colegio",
        direccion: "Calle 13 Carrera 4 · Sector Miraflores / Chapal",
        lat: 1.19427,
        lng: -77.26983,
        paradaCercana: "Colegio Ciudad de Pasto / CAI CCP"
    },
    {
        id: "poi-javeriano",
        nombre: "Colegio San Francisco Javier (Javeriano Centro)",
        alias: ["javeriano", "colegio javeriano", "san francisco javier", "javeriano centro"],
        categoria: "Colegio",
        direccion: "Calle 21 con Carrera 22 · Centro",
        lat: 1.21576,
        lng: -77.27635,
        paradaCercana: "Javeriano Calle 21"
    },
    {
        id: "poi-san-felipe",
        nombre: "Colegio San Felipe Neri",
        alias: ["san felipe", "colegio san felipe", "san felipe neri"],
        categoria: "Colegio",
        direccion: "Sector Mijitayo / Tamasagra",
        lat: 1.20570,
        lng: -77.29430,
        paradaCercana: "Colegio San Felipe / Mijitayo"
    },
    {
        id: "poi-liceo-udenar",
        nombre: "Liceo Integrado de la Universidad de Nariño",
        alias: ["liceo udenar", "liceo de la universidad", "liceo integrado"],
        categoria: "Colegio",
        direccion: "Sector La Aurora / Panamericana",
        lat: 1.21435,
        lng: -77.29180,
        paradaCercana: "Liceo UDENAR"
    },
    {
        id: "poi-liceo-maridiaz",
        nombre: "IEM Liceo Central de Nariño / Liceo de la Merced Maridíaz",
        alias: ["liceo maridiaz", "liceo de la merced", "la merced maridiaz"],
        categoria: "Colegio",
        direccion: "Calle 18 · Sector Maridíaz",
        lat: 1.22183,
        lng: -77.28248,
        paradaCercana: "Liceo Maridíaz / Maridíaz Calle 18"
    },
    {
        id: "poi-pedagogico",
        nombre: "IEM Pedagógico (Colegio Pedagógico)",
        alias: ["pedagogico", "colegio pedagogico", "iem pedagogico"],
        categoria: "Colegio",
        direccion: "Calle 22 · Centro Norte",
        lat: 1.21800,
        lng: -77.27517,
        paradaCercana: "Colegio Pedagógico"
    },
    {
        id: "poi-marcos-rosa",
        nombre: "Instituto Técnico Marcos de la Rosa",
        alias: ["marcos de la rosa", "colegio marcos de la rosa", "instituto marcos"],
        categoria: "Colegio",
        direccion: "Calle 20 Carrera 29 · Sector Las Cuadras",
        lat: 1.21827,
        lng: -77.27733,
        paradaCercana: "Marcos de la Rosa"
    },
    {
        id: "poi-colegio-seminario",
        nombre: "Colegio Seminario (Sector Torobajo / Briceño)",
        alias: ["colegio seminario", "seminario", "el seminario"],
        categoria: "Colegio",
        direccion: "Vía Briceño / Torobajo",
        lat: 1.23358,
        lng: -77.29794,
        paradaCercana: "Colegio Seminario"
    },
    {
        id: "poi-itsim",
        nombre: "IEM Técnico Industrial de Pasto (ITSIM)",
        alias: ["itsim", "tecnico industrial", "instituto tecnico industrial"],
        categoria: "Colegio",
        direccion: "Calle 18 Carrera 36 · Torobajo / Palermo",
        lat: 1.22457,
        lng: -77.28505,
        paradaCercana: "Calle 18 Carrera 36 / Clínica Palermo"
    },
    {
        id: "poi-iem-libertad",
        nombre: "IEM Libertad",
        alias: ["iem libertad", "colegio libertad", "institucion educativa libertad"],
        categoria: "Colegio",
        direccion: "Sector Estadio Libertad / Granada",
        lat: 1.20096,
        lng: -77.28022,
        paradaCercana: "Institución Educativa Libertad"
    },
    {
        id: "poi-antonio-narino-col",
        nombre: "IEM Antonio Nariño",
        alias: ["colegio antonio narino", "iem antonio narino"],
        categoria: "Colegio",
        direccion: "Sector Panamericana / Cresemillas",
        lat: 1.21027,
        lng: -77.28796,
        paradaCercana: "Colegio Antonio Nariño"
    },
    {
        id: "poi-bethlemitas",
        nombre: "Colegio Sagrado Corazón de Jesús (Bethlemitas)",
        alias: ["bethlemitas", "colegio bethlemitas", "sagrado corazon bethlemitas"],
        categoria: "Colegio",
        direccion: "Carrera 26 Calle 20 · Centro",
        lat: 1.21682,
        lng: -77.27916,
        paradaCercana: "Carrera 27 Calle 18 / Policía Calle 20"
    },

    // =========================================================================
    // 5. CENTROS COMERCIALES, HIPERMERCADOS, DROGUERÍAS Y PLAZAS DE MERCADO
    // =========================================================================
    {
        id: "poi-unicentro",
        nombre: "Centro Comercial Unicentro Pasto",
        alias: ["unicentro", "cc unicentro", "centro comercial unicentro", "unicentro pasto"],
        categoria: "Centro Comercial",
        direccion: "Calle 11 # 34-78 · Avenida Panamericana",
        lat: 1.21718,
        lng: -77.28922,
        paradaCercana: "Unicentro / Unicentro Panamericana / Unicentro Calle 11"
    },
    {
        id: "poi-cc-unico",
        nombre: "Centro Comercial Único Outlet Pasto",
        alias: ["unico", "cc unico", "centro comercial unico", "outlet unico", "unico pasto"],
        categoria: "Centro Comercial",
        direccion: "Calle 22 Carrera 6E · Sector Parque Bolívar / Santa Mónica",
        lat: 1.20516,
        lng: -77.26004,
        paradaCercana: "Único / Parque de Baviera"
    },
    {
        id: "poi-cc-valle-atriz",
        nombre: "Centro Comercial y Empresarial Valle de Atriz",
        alias: [
            "valle de atriz", "cc valle de atriz", "centro comercial valle de atriz",
            "cinemas valle de atriz", "valle atriz"
        ],
        categoria: "Centro Comercial",
        direccion: "Carrera 42 # 18A-94 · Av. Panamericana / Morasurco",
        lat: 1.22666,
        lng: -77.28595,
        paradaCercana: "Valle de Atríz"
    },
    {
        id: "poi-sebastian-belalcazar",
        nombre: "Centro Comercial Sebastián de Belalcázar",
        alias: ["sebastian de belalcazar", "cc sebastian de belalcazar", "cc belalcazar", "belalcazar"],
        categoria: "Centro Comercial",
        direccion: "Calle 19 con Carrera 24 · Centro",
        lat: 1.21500,
        lng: -77.27695,
        paradaCercana: "Cristo Rey / Calle 20 Carrera 22"
    },
    {
        id: "poi-alkosto-bolivar",
        nombre: "Alkosto Pasto Bolívar",
        alias: ["alkosto bolivar", "alkosto parque bolivar", "hipermercado alkosto", "alkosto"],
        categoria: "Supermercado",
        direccion: "Calle 22 # 6-28 · Avenida Bolívar",
        lat: 1.20600,
        lng: -77.26629,
        paradaCercana: "Alkosto / Parque Bolívar"
    },
    {
        id: "poi-alkosto-centro",
        nombre: "Alkosto Pasto Centro",
        alias: ["alkosto centro", "alkosto calle 19", "alkosto carrera 28"],
        categoria: "Supermercado",
        direccion: "Calle 19 # 28-89 · Centro / Parque Infantil",
        lat: 1.21843,
        lng: -77.27890,
        paradaCercana: "Calle 19 Carrera 27 / Calle 20 Carrera 28"
    },
    {
        id: "poi-exito-panamericana",
        nombre: "Almacenes Éxito Panamericana",
        alias: ["exito panamericana", "el exito panamericana", "hipermercado exito"],
        categoria: "Supermercado",
        direccion: "Avenida Panamericana · Sector Sumatambo / Mijitayo",
        lat: 1.20656,
        lng: -77.28666,
        paradaCercana: "Panamericana - Éxito / Éxito"
    },
    {
        id: "poi-exito-centro",
        nombre: "Almacenes Éxito Centro",
        alias: ["exito centro", "el exito centro", "exito carrera 25"],
        categoria: "Supermercado",
        direccion: "Calle 18 Carrera 26 · Centro",
        lat: 1.21614,
        lng: -77.27949,
        paradaCercana: "Éxito Centro"
    },
    {
        id: "poi-potrerillo",
        nombre: "Mercado El Potrerillo (Plaza de Mercado)",
        alias: ["potrerillo", "mercado potrerillo", "plaza potrerillo", "el potrerillo"],
        categoria: "Mercado Público",
        direccion: "Avenida Chile · Sector Potrerillo",
        lat: 1.20000,
        lng: -77.27202,
        paradaCercana: "Avenida Chile Potrerillo / La Posada Potrerillo"
    },
    {
        id: "poi-dos-puentes",
        nombre: "Mercado Los Dos Puentes",
        alias: ["dos puentes", "los dos puentes", "mercado dos puentes"],
        categoria: "Mercado Público",
        direccion: "Calle 18 Carrera 22 · Centro",
        lat: 1.21526,
        lng: -77.27588,
        paradaCercana: "Dos Puentes / Calle 20 Carrera 22"
    },
    {
        id: "poi-mercado-tejar",
        nombre: "Mercado El Tejar",
        alias: ["mercado el tejar", "plaza el tejar", "el tejar"],
        categoria: "Mercado Público",
        direccion: "Barrio El Tejar · Comuna 3 / Lorenzo",
        lat: 1.19836,
        lng: -77.26321,
        paradaCercana: "Mercado el Tejar / Lorenzo"
    },
    {
        id: "poi-san-andresito",
        nombre: "San Andresito / Pasaje Comercial Centro",
        alias: ["san andresito", "comercio san andresito"],
        categoria: "Comercio",
        direccion: "Calle 16 Carrera 22 · Centro",
        lat: 1.21055,
        lng: -77.27994,
        paradaCercana: "San Andresito"
    },
    {
        id: "poi-farma-center",
        nombre: "Droguería Farma Center / Farmacenter",
        alias: ["farma center", "farmacenter", "drogueria farma center"],
        categoria: "Droguería",
        direccion: "Carrera 25 Calle 17 · Centro",
        lat: 1.21452,
        lng: -77.28074,
        paradaCercana: "Calle 16 Carrera 25 / San Agustín"
    },
    {
        id: "poi-la-rebaja",
        nombre: "Drogas La Rebaja Centro",
        alias: ["la rebaja", "drogas la rebaja", "farmacia la rebaja"],
        categoria: "Droguería",
        direccion: "Calle 18 / Plaza del Carnaval · Centro",
        lat: 1.21130,
        lng: -77.27740,
        paradaCercana: "Complejo Bancario / Plaza del Carnaval"
    },
    {
        id: "poi-pasteur",
        nombre: "Droguerías Pasteur Centro",
        alias: ["pasteur", "drogueria pasteur", "farmacia pasteur"],
        categoria: "Droguería",
        direccion: "Calle 18 Carrera 25 · Parque Nariño",
        lat: 1.21480,
        lng: -77.27780,
        paradaCercana: "Parque Nariño / Calle 18"
    },
    {
        id: "poi-cruz-verde",
        nombre: "Droguería Cruz Verde",
        alias: ["cruz verde", "drogueria cruz verde"],
        categoria: "Droguería",
        direccion: "Calle 18 Carrera 29 · Parque Infantil",
        lat: 1.21866,
        lng: -77.28048,
        paradaCercana: "Calle 18 Carrera 29 / Parque Infantil"
    },

    // =========================================================================
    // 6. PARQUES, PLAZAS, DEPORTE Y CULTURA
    // =========================================================================
    {
        id: "poi-parque-narino",
        nombre: "Plaza de Nariño (Parque Nariño)",
        alias: ["parque narino", "plaza de narino", "centro", "centro historico", "el centro"],
        categoria: "Plaza Central",
        direccion: "Carrera 25 entre Calles 18 y 19 · Centro Histórico",
        lat: 1.21480,
        lng: -77.27780,
        paradaCercana: "Calle 18 Carrera 27 / Éxito Centro / Cristo Rey"
    },
    {
        id: "poi-plaza-carnaval",
        nombre: "Plaza del Carnaval y la Cultura",
        alias: ["plaza del carnaval", "plaza de carnaval", "parque del carnaval", "senda del carnaval"],
        categoria: "Plaza",
        direccion: "Calle 19 Carrera 20 · Centro",
        lat: 1.20989,
        lng: -77.27626,
        paradaCercana: "Plaza del Carnaval"
    },
    {
        id: "poi-parque-infantil",
        nombre: "Parque Infantil de Pasto",
        alias: ["parque infantil", "el infantil", "concha acustica"],
        categoria: "Parque",
        direccion: "Calle 18 con Carrera 30 · Centro / Las Cuadras",
        lat: 1.21966,
        lng: -77.28098,
        paradaCercana: "Parque Infantil / Calle 18 Carrera 29"
    },
    {
        id: "poi-parque-bolivar",
        nombre: "Parque Bolívar",
        alias: ["parque bolivar", "bolivar", "plaza bolivar"],
        categoria: "Parque",
        direccion: "Calle 20 Carrera 9 · Sector Hospital Departamental",
        lat: 1.20448,
        lng: -77.26973,
        paradaCercana: "Parque Bolívar"
    },
    {
        id: "poi-rumipamba",
        nombre: "Plazoleta Rumipamba / Parque San Agustín",
        alias: ["rumipamba", "plazoleta rumipamba", "parque rumipamba", "san agustin"],
        categoria: "Plaza / Parque",
        direccion: "Carrera 25 con Calle 16 · Centro",
        lat: 1.21337,
        lng: -77.27934,
        paradaCercana: "San Agustín / Calle 16 Carrera 25"
    },
    {
        id: "poi-parque-santiago",
        nombre: "Parque Santiago",
        alias: ["parque santiago", "santiago", "iglesia santiago"],
        categoria: "Parque",
        direccion: "Carrera 22A Calle 13 · Barrio Santiago",
        lat: 1.21170,
        lng: -77.28062,
        paradaCercana: "Santiago Carrera 22A"
    },
    {
        id: "poi-parque-bombona",
        nombre: "Parque Bomboná / Pasaje Bomboná",
        alias: ["bombona", "parque bombona", "pasaje bombona"],
        categoria: "Parque / Comercio",
        direccion: "Calle 14 Carrera 28 · Barrio Bomboná",
        lat: 1.21705,
        lng: -77.28336,
        paradaCercana: "Bomboná / Bomboná Calle 14"
    },
    {
        id: "poi-parque-periodistas",
        nombre: "Parque de los Periodistas",
        alias: ["parque de los periodistas", "periodistas"],
        categoria: "Parque",
        direccion: "Carrera 20 Calle 19 · Centro",
        lat: 1.21140,
        lng: -77.27400,
        paradaCercana: "Parque de los Periodistas"
    },
    {
        id: "poi-estadio-libertad",
        nombre: "Estadio Departamental Libertad",
        alias: ["estadio libertad", "estadio", "el estadio", "estadio de pasto", "deportivo pasto"],
        categoria: "Deporte",
        direccion: "Av. Panamericana Sur · Sector Chapal",
        lat: 1.19857,
        lng: -77.27720,
        paradaCercana: "Estadio Libertad"
    },
    {
        id: "poi-coliseo-ruano",
        nombre: "Coliseo Cubierto Sergio Antonio Ruano",
        alias: ["coliseo", "coliseo sergio antonio ruano", "coliseo ruano", "sergio antonio ruano"],
        categoria: "Deporte",
        direccion: "Avenida Panamericana / Sector Fátima",
        lat: 1.20427,
        lng: -77.27974,
        paradaCercana: "Coliseo Sergio A. Ruano"
    },
    {
        id: "poi-piscina-semiolimpica",
        nombre: "Piscina Semiolímpica / Sector Sol de Oriente",
        alias: ["piscina semiolimpica", "piscina pasto", "patinodromo"],
        categoria: "Deporte",
        direccion: "Calle 37 · Sector Aranda / Sol de Oriente",
        lat: 1.23246,
        lng: -77.27043,
        paradaCercana: "Piscina Semiolímpica"
    },
    {
        id: "poi-teatro-imperial",
        nombre: "Teatro Imperial",
        alias: ["teatro imperial", "el imperial"],
        categoria: "Cultura",
        direccion: "Carrera 26 Calle 15 · Centro",
        lat: 1.21436,
        lng: -77.28223,
        paradaCercana: "Teatro Imperial"
    },
    {
        id: "poi-terminal-transportes",
        nombre: "Terminal de Transportes de Pasto",
        alias: ["terminal", "terminal de transportes", "terminal de buses", "terminal pasto", "flotas"],
        categoria: "Terminal",
        direccion: "Avenida Chile con Carrera 6",
        lat: 1.19876,
        lng: -77.26958,
        paradaCercana: "Terminal de Transportes / Avenida Chile Venecia"
    },

    // =========================================================================
    // 7. ENTIDADES PÚBLICAS, GOBIERNO Y SERVICIOS
    // =========================================================================
    {
        id: "poi-cam-anganoy",
        nombre: "CAM Anganoy (Alcaldía / Tránsito / Avante SETP)",
        alias: ["cam anganoy", "anganoy", "transito", "secretaria de transito", "avante", "alcaldia anganoy"],
        categoria: "Gobierno",
        direccion: "Barrio Anganoy · Los Rosales",
        lat: 1.21190,
        lng: -77.29908,
        paradaCercana: "CAM Anganoy"
    },
    {
        id: "poi-alcaldia-centro",
        nombre: "Alcaldía de Pasto (Sede Centro / San Andrés)",
        alias: ["alcaldia centro", "alcaldia", "alcaldia de pasto"],
        categoria: "Gobierno",
        direccion: "Calle 18 Carrera 19 · Centro",
        lat: 1.20899,
        lng: -77.27639,
        paradaCercana: "Alcaldía Centro"
    },
    {
        id: "poi-gobernacion",
        nombre: "Gobernación de Nariño",
        alias: ["gobernacion", "gobernacion de narino", "palacio de la gobernacion"],
        categoria: "Gobierno",
        direccion: "Calle 19 Carrera 25 · Frente a Plaza de Nariño",
        lat: 1.21520,
        lng: -77.27820,
        paradaCercana: "Plaza de Nariño / Calle 19"
    },
    {
        id: "poi-policia-20",
        nombre: "Comando Policía Metropolitana (Calle 20)",
        alias: ["policia", "policia calle 20", "comando policia", "mepas"],
        categoria: "Seguridad",
        direccion: "Calle 20 Carrera 26 · Centro",
        lat: 1.21665,
        lng: -77.27765,
        paradaCercana: "Policía Calle 20"
    },
    {
        id: "poi-dian",
        nombre: "DIAN Pasto",
        alias: ["dian", "dian pasto", "impuestos dian"],
        categoria: "Gobierno",
        direccion: "Calle 19 con Carrera 22 · Centro",
        lat: 1.21384,
        lng: -77.27552,
        paradaCercana: "Calle 21 Carrera 22 / Dos Puentes"
    },
    {
        id: "poi-camara-comercio",
        nombre: "Cámara de Comercio de Pasto",
        alias: ["camara de comercio", "camara de comercio de pasto"],
        categoria: "Entidad",
        direccion: "Calle 18 # 28-84 · Centro",
        lat: 1.21866,
        lng: -77.28048,
        paradaCercana: "Calle 18 Carrera 29 / Parque Infantil"
    },
    {
        id: "poi-cedenar",
        nombre: "CEDENAR Pasto (Centrales Eléctricas)",
        alias: ["cedenar", "centrales electricas", "energia pasto"],
        categoria: "Servicios Públicos",
        direccion: "Av. de los Estudiantes · Sector Castilla / Morasurco",
        lat: 1.22650,
        lng: -77.28216,
        paradaCercana: "CEDENAR / Av. Los Estudiantes"
    },
    {
        id: "poi-empopasto",
        nombre: "EMPOPASTO (Acueducto de Pasto)",
        alias: ["empopasto", "acueducto", "planta empopasto"],
        categoria: "Servicios Públicos",
        direccion: "Sector Mijitayo / Vía Obonuco",
        lat: 1.20221,
        lng: -77.29952,
        paradaCercana: "EMPOPASTO"
    },
    {
        id: "poi-corponarino",
        nombre: "CORPONARIÑO",
        alias: ["corponarino", "corporacion autonoma narino"],
        categoria: "Entidad",
        direccion: "Calle 25 # 7 Este-84 · Sector Sindagua / Oriente",
        lat: 1.20975,
        lng: -77.25714,
        paradaCercana: "Corponariño"
    },
    {
        id: "poi-bomberos-centro",
        nombre: "Estación Central de Bomberos Pasto",
        alias: ["bomberos", "bomberos centro", "estacion bomberos"],
        categoria: "Emergencias",
        direccion: "Calle 20 Carrera 22 · Centro",
        lat: 1.21475,
        lng: -77.27469,
        paradaCercana: "Bomberos"
    },
    {
        id: "poi-icbf",
        nombre: "Bienestar Familiar (ICBF Pasto)",
        alias: ["bienestar familiar", "icbf", "icbf pasto"],
        categoria: "Entidad",
        direccion: "Sector Santacruz / Parque Bolívar",
        lat: 1.20370,
        lng: -77.26340,
        paradaCercana: "Bienestar Familiar"
    },
    {
        id: "poi-cementerio",
        nombre: "Cementerio Central de Pasto",
        alias: ["cementerio", "cementerio central", "cementerio pasto"],
        categoria: "Referencia",
        direccion: "Sector Bellavista / Norte",
        lat: 1.22478,
        lng: -77.27376,
        paradaCercana: "Cementerio"
    },

    // =========================================================================
    // 8. TEMPLOS E IGLESIAS HISTÓRICAS
    // =========================================================================
    {
        id: "poi-san-juan",
        nombre: "Templo San Juan Bautista",
        alias: ["san juan bautista", "templo san juan", "iglesia san juan"],
        categoria: "Templo",
        direccion: "Plaza de Nariño · Carrera 25",
        lat: 1.21450,
        lng: -77.27720,
        paradaCercana: "Plaza de Nariño"
    },
    {
        id: "poi-catedral",
        nombre: "Catedral de Pasto (Sagrado Corazón)",
        alias: ["catedral", "la catedral", "catedral de pasto"],
        categoria: "Templo",
        direccion: "Calle 17 con Carrera 26 · Centro",
        lat: 1.21350,
        lng: -77.27900,
        paradaCercana: "San Agustín / Calle 16 Carrera 25"
    },
    {
        id: "poi-cristo-rey",
        nombre: "Templo Cristo Rey",
        alias: ["cristo rey", "iglesia cristo rey", "templo cristo rey"],
        categoria: "Templo",
        direccion: "Calle 20 con Carrera 24 · Centro",
        lat: 1.21500,
        lng: -77.27695,
        paradaCercana: "Cristo Rey"
    },
    {
        id: "poi-san-juan-bosco",
        nombre: "Templo San Juan Bosco",
        alias: ["san juan bosco", "iglesia san juan bosco", "don bosco"],
        categoria: "Templo",
        direccion: "Calle 17 Carrera 16 · Barrio San Juan Bosco",
        lat: 1.20652,
        lng: -77.27612,
        paradaCercana: "San Juan Bosco"
    },
    {
        id: "poi-parroquia-fatima",
        nombre: "Parroquia y Barrio Fátima",
        alias: ["barrio fatima", "parroquia fatima", "fatima", "iglesia fatima"],
        categoria: "Barrio / Templo",
        direccion: "Carrera 13 Calle 16 · Barrio Fátima",
        lat: 1.20448,
        lng: -77.27360,
        paradaCercana: "Parroquia Fátima / Fátima Carrera 13"
    },

    // =========================================================================
    // 9. BARRIOS DE LAS 12 COMUNAS Y CORREGIMIENTOS CON COBERTURA SETPASTO
    // =========================================================================
    {
        id: "barrio-las-cuadras",
        nombre: "Barrio Las Cuadras",
        alias: ["las cuadras", "cuadras"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Calle 19–20 / Av. Los Estudiantes",
        lat: 1.22155,
        lng: -77.27977,
        paradaCercana: "Las Cuadras Calle 20 Carrera 31B / Calle 19"
    },
    {
        id: "barrio-maridiaz",
        nombre: "Barrio Maridíaz",
        alias: ["maridiaz", "barrio maridiaz"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Calle 18 / Universidad Mariana",
        lat: 1.22205,
        lng: -77.28241,
        paradaCercana: "Maridíaz Calle 18 / Liceo Maridíaz"
    },
    {
        id: "barrio-palermo",
        nombre: "Barrio Palermo",
        alias: ["palermo", "barrio palermo"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Calle 18 Carrera 36",
        lat: 1.22486,
        lng: -77.28507,
        paradaCercana: "Clínica Palermo / Calle 18 Carrera 36"
    },
    {
        id: "barrio-pandiaco",
        nombre: "Barrio Pandiaco",
        alias: ["pandiaco", "barrio pandiaco", "museo taminango"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Norte",
        lat: 1.23034,
        lng: -77.28812,
        paradaCercana: "Pandiaco"
    },
    {
        id: "barrio-morasurco",
        nombre: "Barrio Morasurco",
        alias: ["morasurco", "barrio morasurco", "club morasurco"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Norte / Av. Los Estudiantes",
        lat: 1.23140,
        lng: -77.28458,
        paradaCercana: "Morasurco / Av. Los Estudiantes - Castilla"
    },
    {
        id: "barrio-torobajo",
        nombre: "Barrio Torobajo",
        alias: ["torobajo", "barrio torobajo"],
        categoria: "Barrio",
        direccion: "Comuna 8 · Sector UDENAR / UCC",
        lat: 1.23109,
        lng: -77.29352,
        paradaCercana: "UDENAR Torobajo / Universidad Cooperativa"
    },
    {
        id: "barrio-briceno",
        nombre: "Sector Briceño / Villa Campestre",
        alias: ["briceno", "patio taller briceno", "barrio briceno", "villa campestre"],
        categoria: "Barrio / Sector",
        direccion: "Noroccidente · Salida Briceño / Torobajo",
        lat: 1.23976,
        lng: -77.30633,
        paradaCercana: "Briceño / Villa Campestre"
    },
    {
        id: "barrio-la-aurora",
        nombre: "Barrio La Aurora",
        alias: ["la aurora", "aurora", "rincon de la aurora"],
        categoria: "Barrio",
        direccion: "Comuna 7 · Sector Unicentro / Normal",
        lat: 1.21373,
        lng: -77.28716,
        paradaCercana: "La Aurora / Rincón de la Aurora"
    },
    {
        id: "barrio-la-castellana",
        nombre: "Barrio La Castellana",
        alias: ["la castellana", "castellana"],
        categoria: "Barrio",
        direccion: "Comuna 7 · Occidente",
        lat: 1.21624,
        lng: -77.29011,
        paradaCercana: "La Castellana"
    },
    {
        id: "barrio-altavista",
        nombre: "Barrio Altavista / La Colina",
        alias: ["altavista", "alta vista", "portal de la colina", "altos de la colina"],
        categoria: "Barrio",
        direccion: "Comuna 8 · Noroccidente",
        lat: 1.22481,
        lng: -77.29634,
        paradaCercana: "Altavista / Altos de la Colina"
    },
    {
        id: "barrio-mariluz",
        nombre: "Barrio Mariluz (Etapas I, II y III)",
        alias: ["mariluz", "mariluz 1", "mariluz 2", "mariluz 3"],
        categoria: "Barrio",
        direccion: "Comuna 8 · Occidente",
        lat: 1.21841,
        lng: -77.29395,
        paradaCercana: "Mariluz III / Mariluz II Retorno"
    },
    {
        id: "barrio-las-acacias",
        nombre: "Barrio Las Acacias",
        alias: ["las acacias", "acacias"],
        categoria: "Barrio",
        direccion: "Comuna 7 · Occidente",
        lat: 1.21343,
        lng: -77.29137,
        paradaCercana: "Las Acacias"
    },
    {
        id: "barrio-san-diego-rosales",
        nombre: "Barrios San Diego y Los Rosales (Anganoy)",
        alias: ["san diego", "rosales", "los rosales", "rosales 3"],
        categoria: "Barrio",
        direccion: "Comuna 8 · Sector Anganoy",
        lat: 1.21353,
        lng: -77.29458,
        paradaCercana: "San Diego / Rosales / CAM Anganoy"
    },
    {
        id: "barrio-san-ignacio",
        nombre: "Barrio San Ignacio",
        alias: ["san ignacio", "barrio san ignacio"],
        categoria: "Barrio",
        direccion: "Comuna 7 · Calle 15 / Bomboná",
        lat: 1.21860,
        lng: -77.28450,
        paradaCercana: "San Ignacio Calle 15"
    },
    {
        id: "barrio-el-obrero",
        nombre: "Barrio El Obrero",
        alias: ["el obrero", "obrero", "barrio obrero"],
        categoria: "Barrio",
        direccion: "Comuna 1 · Carrera 25 Calle 8",
        lat: 1.21152,
        lng: -77.28642,
        paradaCercana: "El Obrero Carrera 25 Calle 8"
    },
    {
        id: "barrio-tamasagra",
        nombre: "Barrio Tamasagra (Etapas I y II)",
        alias: ["tamasagra", "tamasagra 1", "tamasagra 2", "barrio tamasagra"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Occidente",
        lat: 1.20232,
        lng: -77.29365,
        paradaCercana: "Tamasagra Manzana 28 / Tamasagra I"
    },
    {
        id: "barrio-mijitayo",
        nombre: "Barrio Mijitayo",
        alias: ["mijitayo", "mijitayo alto", "barrio mijitayo"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Occidente",
        lat: 1.20674,
        lng: -77.29250,
        paradaCercana: "Mijitayo / Avenida Mijitayo"
    },
    {
        id: "barrio-sumatambo",
        nombre: "Barrio Sumatambo",
        alias: ["sumatambo", "barrio sumatambo"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Panamericana Sur",
        lat: 1.20490,
        lng: -77.28667,
        paradaCercana: "Sumatambo Calle 2 Sur / Calle 4"
    },
    {
        id: "barrio-granada",
        nombre: "Barrio Granada",
        alias: ["granada", "barrio granada"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Sur Occidente",
        lat: 1.19814,
        lng: -77.28420,
        paradaCercana: "Granada"
    },
    {
        id: "barrio-altamira",
        nombre: "Barrio Altamira",
        alias: ["altamira", "barrio altamira"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Occidente",
        lat: 1.19867,
        lng: -77.29571,
        paradaCercana: "Altamira"
    },
    {
        id: "barrio-chapal",
        nombre: "Barrio Chapal",
        alias: ["chapal", "barrio chapal"],
        categoria: "Barrio",
        direccion: "Comuna 5 · Sur",
        lat: 1.19498,
        lng: -77.27897,
        paradaCercana: "Chapal Carrera 5 / Carrera 4"
    },
    {
        id: "barrio-chapalito",
        nombre: "Altos de Chapalito / Chapalito",
        alias: ["chapalito", "altos de chapalito", "barrio chapalito"],
        categoria: "Barrio",
        direccion: "Comuna 5 · Sur",
        lat: 1.18598,
        lng: -77.27228,
        paradaCercana: "Altos de Chapalito"
    },
    {
        id: "barrio-chambu",
        nombre: "Barrio Chambú",
        alias: ["chambu", "barrio chambu", "la minga"],
        categoria: "Barrio",
        direccion: "Comuna 5 · Sur",
        lat: 1.19176,
        lng: -77.27231,
        paradaCercana: "Chambú / La Minga"
    },
    {
        id: "barrio-gilberto-pabon",
        nombre: "Barrio Gilberto Pabón",
        alias: ["gilberto pabon", "barrio gilberto pabon"],
        categoria: "Barrio",
        direccion: "Comuna 6 · Sur Occidente",
        lat: 1.19326,
        lng: -77.28603,
        paradaCercana: "Gilberto Pabón"
    },
    {
        id: "barrio-el-pilar-la-rosa",
        nombre: "Barrios El Pilar, La Rosa y San Martín",
        alias: ["el pilar", "la rosa", "san martin", "barrio el pilar", "barrio san martin"],
        categoria: "Barrio",
        direccion: "Comuna 5 · Sur",
        lat: 1.19394,
        lng: -77.27311,
        paradaCercana: "San Martín Calle 13 / El Pilar Calle 12B"
    },
    {
        id: "barrio-lorenzo",
        nombre: "Barrio Lorenzo de Aldana",
        alias: ["lorenzo", "lorenzo de aldana", "barrio lorenzo"],
        categoria: "Barrio",
        direccion: "Comuna 4 · Sur Oriente",
        lat: 1.19773,
        lng: -77.26349,
        paradaCercana: "Lorenzo / Lorenzo Carrera 3"
    },
    {
        id: "barrio-miraflores",
        nombre: "Barrio Miraflores / El Porvenir",
        alias: ["miraflores", "el porvenir", "porvenir", "barrio miraflores"],
        categoria: "Barrio",
        direccion: "Comuna 4 · Sur Oriente",
        lat: 1.19413,
        lng: -77.26635,
        paradaCercana: "Miraflores / El Porvenir"
    },
    {
        id: "barrio-la-paz",
        nombre: "Barrio La Paz",
        alias: ["la paz", "barrio la paz"],
        categoria: "Barrio",
        direccion: "Comuna 4 · Sur Oriente",
        lat: 1.19646,
        lng: -77.26085,
        paradaCercana: "La Paz"
    },
    {
        id: "barrio-villa-flor",
        nombre: "Barrio Villa Flor (I y II)",
        alias: ["villa flor", "villaflor", "villa flor 1", "villa flor 2"],
        categoria: "Barrio",
        direccion: "Comuna 3 · Oriente",
        lat: 1.20166,
        lng: -77.25534,
        paradaCercana: "Villa Flor II Carrera 9E / Villa Flor I"
    },
    {
        id: "barrio-arnulfo-guerrero",
        nombre: "Barrio Arnulfo Guerrero",
        alias: ["arnulfo guerrero", "barrio arnulfo guerrero"],
        categoria: "Barrio",
        direccion: "Comuna 3 · Oriente",
        lat: 1.20024,
        lng: -77.25161,
        paradaCercana: "Arnulfo Guerrero"
    },
    {
        id: "barrio-santa-barbara",
        nombre: "Barrio Santa Bárbara / Las Mercedes / Bernal",
        alias: ["santa barbara", "las mercedes", "bernal", "betania"],
        categoria: "Barrio",
        direccion: "Comuna 3 · Oriente",
        lat: 1.20264,
        lng: -77.26096,
        paradaCercana: "Santa Bárbara Carrera 1E / Bernal"
    },
    {
        id: "barrio-kennedy-villa-recreo",
        nombre: "Barrios Kennedy y Villa Recreo",
        alias: ["kennedy", "villa recreo", "barrio kennedy"],
        categoria: "Barrio",
        direccion: "Comuna 11 · Oriente",
        lat: 1.21013,
        lng: -77.26241,
        paradaCercana: "Villa Recreo / Escuela Kennedy"
    },
    {
        id: "barrio-san-ezequiel",
        nombre: "Barrio San Ezequiel Moreno",
        alias: ["san ezequiel", "san ezequiel moreno", "san diego norte"],
        categoria: "Barrio",
        direccion: "Comuna 11 · Nororiente",
        lat: 1.21884,
        lng: -77.26665,
        paradaCercana: "San Ezequiel / San Diego Norte"
    },
    {
        id: "barrio-sindagua",
        nombre: "Barrio Sindagua",
        alias: ["sindagua", "barrio sindagua"],
        categoria: "Barrio",
        direccion: "Comuna 11 · Nororiente",
        lat: 1.22076,
        lng: -77.26372,
        paradaCercana: "Sindagua"
    },
    {
        id: "barrio-corazon-jesus",
        nombre: "Barrio Sagrado Corazón de Jesús / Aquine",
        alias: ["corazon de jesus", "sagrado corazon de jesus", "aquine", "el calvario"],
        categoria: "Barrio",
        direccion: "Comuna 10 · Nororiente",
        lat: 1.22134,
        lng: -77.26941,
        paradaCercana: "Corazón de Jesús Calle 28A / Aquine"
    },
    {
        id: "barrio-aranda-floresta",
        nombre: "Barrios Aranda, Nueva Aranda y La Floresta",
        alias: ["aranda", "nueva aranda", "portal de aranda", "la floresta", "nuevo sol"],
        categoria: "Barrio",
        direccion: "Comuna 10 · Norte",
        lat: 1.22852,
        lng: -77.27111,
        paradaCercana: "Nueva Aranda / La Floresta / Portal de Aranda"
    },
    {
        id: "barrio-villa-nueva",
        nombre: "Barrio Villa Nueva",
        alias: ["villa nueva", "villanueva", "barrio villa nueva"],
        categoria: "Barrio",
        direccion: "Comuna 10 · Norte",
        lat: 1.23173,
        lng: -77.26644,
        paradaCercana: "Villa Nueva"
    },
    {
        id: "barrio-sol-oriente",
        nombre: "Barrio Sol de Oriente / Quillotocto / Tescual",
        alias: ["sol de oriente", "quillotocto", "tescual", "barrio sol de oriente"],
        categoria: "Barrio",
        direccion: "Comuna 10 · Extremo Norte",
        lat: 1.23731,
        lng: -77.27010,
        paradaCercana: "Sol de Oriente / Quillotocto"
    },
    {
        id: "barrio-santa-rita-sauces",
        nombre: "Barrios Santa Rita, Zarama y Los Sauces",
        alias: ["santa rita", "zarama", "los sauces", "pinos del norte"],
        categoria: "Barrio",
        direccion: "Comuna 9 · Norte",
        lat: 1.23391,
        lng: -77.28962,
        paradaCercana: "Santa Rita / Zarama / Los Sauces"
    },
    {
        id: "corr-obonuco",
        nombre: "Corregimiento de Obonuco",
        alias: ["obonuco", "pueblo obonuco", "atencion integral obonuco"],
        categoria: "Corregimiento",
        direccion: "Vía Obonuco · Suroccidente",
        lat: 1.19327,
        lng: -77.30664,
        paradaCercana: "Atención Integral Obonuco / Obonuco"
    },
    {
        id: "corr-catambuco",
        nombre: "Corregimiento de Catambuco",
        alias: ["catambuco", "coba negra", "pueblo catambuco"],
        categoria: "Corregimiento",
        direccion: "Vía Panamericana Sur · Catambuco",
        lat: 1.16716,
        lng: -77.29195,
        paradaCercana: "Catambuco"
    },
    {
        id: "corr-genoy",
        nombre: "Corregimiento de Genoy",
        alias: ["genoy", "pueblo genoy", "termales genoy"],
        categoria: "Corregimiento",
        direccion: "Vía Circunvalar al Galeras · Noroccidente",
        lat: 1.26834,
        lng: -77.33501,
        paradaCercana: "Genoy"
    },
    {
        id: "corr-jamondino",
        nombre: "Corregimiento de Jamondino",
        alias: ["jamondino", "jamondino alto", "jamondino bajo"],
        categoria: "Corregimiento",
        direccion: "Suroriente · Vía Jamondino",
        lat: 1.18199,
        lng: -77.25808,
        paradaCercana: "Jamondino / Jamondino Alto"
    },
    {
        id: "corr-mocondino",
        nombre: "Corregimiento de Mocondino",
        alias: ["mocondino", "mocondino alto"],
        categoria: "Corregimiento",
        direccion: "Oriente · Vía Mocondino",
        lat: 1.19577,
        lng: -77.25181,
        paradaCercana: "Mocondino / Mocondino Alto"
    },
    {
        id: "corr-dolores",
        nombre: "Corregimiento de Dolores",
        alias: ["dolores", "corregimiento dolores", "sector dolores"],
        categoria: "Corregimiento",
        direccion: "Suroriente · Vía Dolores / La Laguna",
        lat: 1.19210,
        lng: -77.24160,
        paradaCercana: "Dolores"
    },
    {
        id: "corr-jongovito",
        nombre: "Corregimiento de Jongovito",
        alias: ["jongovito", "san miguel de jongovito"],
        categoria: "Corregimiento",
        direccion: "Suroccidente · Vía Jongovito",
        lat: 1.18691,
        lng: -77.29773,
        paradaCercana: "Jongovito"
    },
    {
        id: "corr-cabrera",
        nombre: "Corregimiento de Cabrera",
        alias: ["cabrera", "corregimiento cabrera"],
        categoria: "Corregimiento",
        direccion: "Oriente · Vía a Cabrera",
        lat: 1.21531,
        lng: -77.21444,
        paradaCercana: "Cabrera"
    },
    {
        id: "corr-la-laguna",
        nombre: "Corregimiento de La Laguna",
        alias: ["la laguna", "via la laguna", "corregimiento la laguna"],
        categoria: "Corregimiento",
        direccion: "Oriente · Vía a El Encano / La Laguna",
        lat: 1.20420,
        lng: -77.21013,
        paradaCercana: "La Laguna / Vía La Laguna"
    },
    {
        id: "corr-buesaquillo",
        nombre: "Corregimiento de Buesaquillo",
        alias: ["buesaquillo", "puente tabla", "via buesaquillo"],
        categoria: "Corregimiento",
        direccion: "Oriente · Vía Buesaquillo",
        lat: 1.21229,
        lng: -77.24127,
        paradaCercana: "Buesaquillo / Iglesia Buesaquillo"
    },
    {
        id: "corr-cujacal",
        nombre: "Sector / Vereda Cujacal",
        alias: ["cujacal", "via cujacal"],
        categoria: "Corregimiento",
        direccion: "Nororiente · Vía Cujacal",
        lat: 1.22970,
        lng: -77.24980,
        paradaCercana: "Cujacal"
    },
    {
        id: "corr-daza",
        nombre: "Sector Altos de Daza / Daza",
        alias: ["daza", "altos de daza", "peaje daza"],
        categoria: "Corregimiento",
        direccion: "Salida al Norte · Vía Panamericana Norte",
        lat: 1.26560,
        lng: -77.27650,
        paradaCercana: "Daza"
    }
];

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LUGARES_PASTO };
}
