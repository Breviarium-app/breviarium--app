import {
    appsOutline,
    bookmarkOutline,
    bookOutline,
    calendarOutline,
    cloudDoneOutline,
    colorPaletteOutline,
    contrastOutline,
    createOutline,
    gitBranchOutline,
    gitNetworkOutline,
    headsetOutline,
    informationCircleOutline,
    languageOutline,
    listOutline,
    notificationsOutline,
    optionsOutline,
    personCircleOutline,
    phonePortraitOutline,
    playCircleOutline,
    reorderTwoOutline,
    roseOutline,
    searchOutline,
    shareOutline,
    shieldCheckmarkOutline,
    swapHorizontalOutline,
} from "ionicons/icons";

export type ReleaseNote = { icon: string; text: string };

// "What's new" entries per app version (package.json). Versions without an entry show no popup.
export const RELEASE_NOTES: Record<string, ReleaseNote[]> = {
    "3.0.0": [
        {icon: colorPaletteOutline, text: "Rediseño de la aplicación"},
        {icon: roseOutline, text: "Nuevas oraciones populares"},
        {icon: searchOutline, text: "Búsqueda en el Santoral"},
        {icon: bookOutline, text: "Oficio bienal añadido"},
    ],
    "3.1.0": [
        {
            icon: bookmarkOutline,
            text: "Nuevo Diario para escribir tus notas de oración",
        },
        {
            icon: bookOutline,
            text: "Anota reflexiones desde el Evangelio, las lecturas o la Biblia",
        },
        {
            icon: swapHorizontalOutline,
            text: "Desliza el calendario para cambiar de día",
        },
        {icon: shieldCheckmarkOutline, text: "Mejoras de estabilidad en iOS"},
    ],
    "3.2.0": [
        {
            icon: colorPaletteOutline,
            text: "Diseño mejorado de la barra de pestañas y la navegación",
        },
        {
            icon: appsOutline,
            text: "La barra de pestañas ya no se oculta al hacer scroll en Inicio, Intenciones, Diario y Ajustes",
        },
        {
            icon: phonePortraitOutline,
            text: "Mejor ajuste a la pantalla en Android: la app ocupa todo el espacio bajo las barras del sistema",
        },
        {
            icon: informationCircleOutline,
            text: "Toca el número de versión en Ajustes para ver las novedades",
        },
        {
            icon: contrastOutline,
            text: "Android: Los iconos de la barra de estado se adaptan al tema elegido",
        },
    ],
    "3.1.2": [
        {
            icon: calendarOutline,
            text: "Busca tus notas del Diario y navega por calendario",
        },
        {
            icon: shareOutline,
            text: "Comparte Laudes, Vísperas y el resto de horas con un toque",
        },
        {
            icon: roseOutline,
            text: "Nuevas oraciones populares: a San José, Acto de contrición, Credo, Alma de Cristo, Comunión espiritual y oración a la Sagrada Familia",
        },
    ],
    "3.3.0": [
        {
            icon: bookOutline,
            text: "Nuevo Padre nuestro en latín (Pater noster)",
        },
        {
            icon: languageOutline,
            text: "Nuevo ajuste en Ajustes para preferir las oraciones en latín cuando haya versión disponible",
        },
        {
            icon: appsOutline,
            text: "En la app móvil, la barra de pestañas se oculta por completo al bajar y reaparece al subir",
        },
        {
            icon: playCircleOutline,
            text: "El botón de desplazamiento automático se ajusta a la barra de pestañas y ya no se solapa con ella",
        },
    ],
    "3.4.0": [
        {
            icon: headsetOutline,
            text: "Nueva lectura en voz alta: escucha la oración completa con la voz de tu dispositivo",
        },
        {
            icon: optionsOutline,
            text: "Mientras escuchas, pausa, salta frases y ajusta la velocidad, el tono y la voz",
        },
        {
            icon: notificationsOutline,
            text: "Avisos diarios para cada hora de la Liturgia y el Ángelus, en la app para Android e iOS",
        },
        {
            icon: shareOutline,
            text: "Compartir, escribir en el Diario y los avisos, ahora a un toque en la cabecera de cada oración",
        },
        {
            icon: roseOutline,
            text: "Nueva oración a la Virgen: Acordaos",
        },
        {
            icon: languageOutline,
            text: "El Ángelus, ahora también en latín",
        },
    ],
    "3.4.2": [
        {
            icon: roseOutline,
            text: "Nueva oración al Espíritu Santo: Secuencia de Pentecostés",
        },
        {
            icon: bookOutline,
            text: "Ahora se muestra el tomo del salterio correspondiente en la liturgia de las horas",
        },
        {
            icon: languageOutline,
            text: "El Acordaos, ahora también en latín (Memoráre)",
        },
    ],
    "3.4.3": [
        {
            icon: bookOutline,
            text: "Biblia: referencias cruzadas junto a cada versículo, con un recorrido flotante para volver sobre tus pasos",
        },
        {
            icon: optionsOutline,
            text: "Biblia: muestra u oculta las referencias cruzadas desde el menú de la cabecera o desde Ajustes",
        },
        {
            icon: roseOutline,
            text: "Nuevas oraciones: Consagración al Corazón de Jesús y María, Soneto a Cristo crucificado, Via Crucis",
        },
        {
            icon: reorderTwoOutline,
            text: "Reordena tus intenciones de oración arrastrándolas",
        },
        {
            icon: shareOutline,
            text: "Compartir, ahora también en todas las oraciones populares",
        },
        {
            icon: headsetOutline,
            text: "El Rosario, ahora con la estructura completa de cada misterio: Padre nuestro, diez Avemarías y Gloria, para rezarlo también en voz alta",
        },
        {
            icon: colorPaletteOutline,
            text: "El Santoral, con nuevo diseño: más datos del santo del día y los demás santos a la vista",
        },
        {
            icon: colorPaletteOutline,
            text: "Mejoras generales de diseño",
        },
        {
            icon: bookOutline,
            text: "Nuevo Oficio de difuntos: activa esta hora opcional en Ajustes para rezarla desde Inicio",
        },
    ],
    "3.4.4": [
        {
            icon: gitBranchOutline,
            text: "Nuevos escrutes en la Biblia: toca un versículo y salta de una lectura a otra siguiendo las referencias",
        },
        {
            icon: createOutline,
            text: "Anota tu reflexión en cada lectura desde el recorrido flotante",
        },
        {
            icon: gitNetworkOutline,
            text: "Nueva pestaña Escrutes en el Diario: repasa cada escrute en árbol o lista y vuelve a la Biblia con un toque",
        },
        {
            icon: colorPaletteOutline,
            text: "Rediseño de la página de Biblia",
        },
        {
            icon: roseOutline,
            text: "Nuevas oraciones: Oración de San John Henry Newman y Letanías del Santo Nombre de Jesús",
        },
    ],
    "3.5.0": [
        {
            icon: personCircleOutline,
            text: "Nueva pestaña Perfil (en Ajustes): crea tu cuenta o inicia sesión, con Google o con tu correo",
        },
        {
            icon: cloudDoneOutline,
            text: "Tus ajustes y recordatorios se guardan en tu cuenta y te siguen si cambias de dispositivo",
        },
        {
            icon: colorPaletteOutline,
            text: "Personaliza el tema que usa el modo Sistema: Claro o Papel de día, Luna u Oscuro de noche",
        },
        {
            icon: roseOutline,
            text: "Nuevas oraciones: Coronilla a San Miguel Arcángel, San Juan Bosco, Padre Pío y Treintena a San José",
        },
        {
            icon: cloudDoneOutline,
            text: "Tus intenciones de oración, el Diario y los Escrutes también se sincronizan con tu cuenta",
        },
    ],
    "3.5.1": [
        {
            icon: cloudDoneOutline,
            text: "Los textos de la liturgia se actualizan solos por internet, sin esperar a una nueva versión de la app",
        },
        {
            icon: informationCircleOutline,
            text: "Sigues pudiendo rezar sin conexión: los textos se guardan en tu dispositivo. Mira la versión y busca novedades en Ajustes > Textos",
        },
        {
            icon: bookOutline,
            text: "Lecturas de las cuatro misas de Navidad: vigilia, medianoche, aurora y día",
        },
        {
            icon: roseOutline,
            text: "Nuevas oraciones: Salve Regina, Sub tuum præsidium y Ave Maris Stella, en español y latín",
        },
    ],
    "3.6.0": [
        {
            icon: listOutline,
            text: "Nueva barra lateral en Laudes, Vísperas, Oficio, Horas menores y Completas: toca (o pasa el ratón) para saltar a cada parte. Se esconde al bajar y reaparece al subir",
        },
    ],
};
