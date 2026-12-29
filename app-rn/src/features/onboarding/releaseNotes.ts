export type ReleaseNote = { icon: string; text: string };

// "What's new" entries per app version (package.json). Versions without an entry show no popup.
export const RELEASE_NOTES: Record<string, ReleaseNote[]> = {
    "3.0.0": [
        {icon: 'color-palette-outline', text: "Rediseño de la aplicación"},
        {icon: 'rose-outline', text: "Nuevas oraciones populares"},
        {icon: 'search-outline', text: "Búsqueda en el Santoral"},
        {icon: 'book-outline', text: "Oficio bienal añadido"},
    ],
    "3.1.0": [
        {
            icon: 'bookmark-outline',
            text: "Nuevo Diario para escribir tus notas de oración",
        },
        {
            icon: 'book-outline',
            text: "Anota reflexiones desde el Evangelio, las lecturas o la Biblia",
        },
        {
            icon: 'swap-horizontal-outline',
            text: "Desliza el calendario para cambiar de día",
        },
        {icon: 'shield-checkmark-outline', text: "Mejoras de estabilidad en iOS"},
    ],
    "3.2.0": [
        {
            icon: 'color-palette-outline',
            text: "Diseño mejorado de la barra de pestañas y la navegación",
        },
        {
            icon: 'apps-outline',
            text: "La barra de pestañas ya no se oculta al hacer scroll en Inicio, Intenciones, Diario y Ajustes",
        },
        {
            icon: 'phone-portrait-outline',
            text: "Mejor ajuste a la pantalla en Android: la app ocupa todo el espacio bajo las barras del sistema",
        },
        {
            icon: 'information-circle-outline',
            text: "Toca el número de versión en Ajustes para ver las novedades",
        },
        {
            icon: 'contrast-outline',
            text: "Android: Los iconos de la barra de estado se adaptan al tema elegido",
        },
    ],
    "3.1.2": [
        {
            icon: 'calendar-outline',
            text: "Busca tus notas del Diario y navega por calendario",
        },
        {
            icon: 'share-outline',
            text: "Comparte Laudes, Vísperas y el resto de horas con un toque",
        },
        {
            icon: 'rose-outline',
            text: "Nuevas oraciones populares: a San José, Acto de contrición, Credo, Alma de Cristo, Comunión espiritual y oración a la Sagrada Familia",
        },
    ],
    "3.3.0": [
        {
            icon: 'book-outline',
            text: "Nuevo Padre nuestro en latín (Pater noster)",
        },
        {
            icon: 'language-outline',
            text: "Nuevo ajuste en Ajustes para preferir las oraciones en latín cuando haya versión disponible",
        },
        {
            icon: 'apps-outline',
            text: "En la app móvil, la barra de pestañas se oculta por completo al bajar y reaparece al subir",
        },
        {
            icon: 'play-circle-outline',
            text: "El botón de desplazamiento automático se ajusta a la barra de pestañas y ya no se solapa con ella",
        },
    ],
    "3.4.0": [
        {
            icon: 'headset-outline',
            text: "Nueva lectura en voz alta: escucha la oración completa con la voz de tu dispositivo",
        },
        {
            icon: 'options-outline',
            text: "Mientras escuchas, pausa, salta frases y ajusta la velocidad, el tono y la voz",
        },
        {
            icon: 'notifications-outline',
            text: "Avisos diarios para cada hora de la Liturgia y el Ángelus, en la app para Android e iOS",
        },
        {
            icon: 'share-outline',
            text: "Compartir, escribir en el Diario y los avisos, ahora a un toque en la cabecera de cada oración",
        },
        {
            icon: 'rose-outline',
            text: "Nueva oración a la Virgen: Acordaos",
        },
        {
            icon: 'language-outline',
            text: "El Ángelus, ahora también en latín",
        },
    ],
    "3.4.2": [
        {
            icon: 'rose-outline',
            text: "Nueva oración al Espíritu Santo: Secuencia de Pentecostés",
        },
        {
            icon: 'book-outline',
            text: "Ahora se muestra el tomo del salterio correspondiente en la liturgia de las horas",
        },
        {
            icon: 'language-outline',
            text: "El Acordaos, ahora también en latín (Memoráre)",
        },
    ],
    "3.4.3": [
        {
            icon: 'book-outline',
            text: "Biblia: referencias cruzadas junto a cada versículo, con un recorrido flotante para volver sobre tus pasos",
        },
        {
            icon: 'options-outline',
            text: "Biblia: muestra u oculta las referencias cruzadas desde el menú de la cabecera o desde Ajustes",
        },
        {
            icon: 'rose-outline',
            text: "Nuevas oraciones: Consagración al Corazón de Jesús y María, Soneto a Cristo crucificado, Via Crucis",
        },
        {
            icon: 'reorder-two-outline',
            text: "Reordena tus intenciones de oración arrastrándolas",
        },
        {
            icon: 'share-outline',
            text: "Compartir, ahora también en todas las oraciones populares",
        },
        {
            icon: 'headset-outline',
            text: "El Rosario, ahora con la estructura completa de cada misterio: Padre nuestro, diez Avemarías y Gloria, para rezarlo también en voz alta",
        },
        {
            icon: 'color-palette-outline',
            text: "El Santoral, con nuevo diseño: más datos del santo del día y los demás santos a la vista",
        },
        {
            icon: 'color-palette-outline',
            text: "Mejoras generales de diseño",
        },
        {
            icon: 'book-outline',
            text: "Nuevo Oficio de difuntos: activa esta hora opcional en Ajustes para rezarla desde Inicio",
        },
    ],
    "3.4.4": [
        {
            icon: 'git-branch-outline',
            text: "Nuevos escrutes en la Biblia: toca un versículo y salta de una lectura a otra siguiendo las referencias",
        },
        {
            icon: 'create-outline',
            text: "Anota tu reflexión en cada lectura desde el recorrido flotante",
        },
        {
            icon: 'git-network-outline',
            text: "Nueva pestaña Escrutes en el Diario: repasa cada escrute en árbol o lista y vuelve a la Biblia con un toque",
        },
        {
            icon: 'color-palette-outline',
            text: "Rediseño de la página de Biblia",
        },
        {
            icon: 'rose-outline',
            text: "Nuevas oraciones: Oración de San John Henry Newman y Letanías del Santo Nombre de Jesús",
        },
    ],
    "3.5.0": [
        {
            icon: 'person-circle-outline',
            text: "Nueva pestaña Perfil (en Ajustes): crea tu cuenta o inicia sesión, con Google o con tu correo",
        },
        {
            icon: 'cloud-done-outline',
            text: "Tus ajustes y recordatorios se guardan en tu cuenta y te siguen si cambias de dispositivo",
        },
        {
            icon: 'color-palette-outline',
            text: "Personaliza el tema que usa el modo Sistema: Claro o Papel de día, Luna u Oscuro de noche",
        },
        {
            icon: 'rose-outline',
            text: "Nuevas oraciones: Coronilla a San Miguel Arcángel, San Juan Bosco, Padre Pío y Treintena a San José",
        },
        {
            icon: 'cloud-done-outline',
            text: "Tus intenciones de oración, el Diario y los Escrutes también se sincronizan con tu cuenta",
        },
    ],
    "3.5.1": [
        {
            icon: 'cloud-done-outline',
            text: "Los textos de la liturgia se actualizan solos por internet, sin esperar a una nueva versión de la app",
        },
        {
            icon: 'information-circle-outline',
            text: "Sigues pudiendo rezar sin conexión: los textos se guardan en tu dispositivo. Mira la versión y busca novedades en Ajustes > Textos",
        },
        {
            icon: 'book-outline',
            text: "Lecturas de las cuatro misas de Navidad: vigilia, medianoche, aurora y día",
        },
        {
            icon: 'rose-outline',
            text: "Nuevas oraciones: Salve Regina, Sub tuum præsidium y Ave Maris Stella, en español y latín",
        },
    ],
    "3.6.0": [
        {
            icon: 'list-outline',
            text: "Nueva barra lateral en Laudes, Vísperas, Oficio, Horas menores y Completas: toca (o pasa el ratón) para saltar a cada parte. Se esconde al bajar y reaparece al subir",
        },
    ],
};
