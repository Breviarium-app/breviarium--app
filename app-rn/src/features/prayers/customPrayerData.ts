// Extracted from the Vue components.

export interface Station {number: number; roman: string; title: string; meditation: string}
export interface Salutation {choir: string; prayer: string}
export type MysteryKey = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';
export interface MysteryGroup {key: MysteryKey; title: string; items: string[]}

export const stations: Station[] = [
  {number: 1, roman: "I", title: "Jesús es condenado a muerte", meditation: "Pilato lava sus manos y entrega a Jesús a la multitud. El Inocente es condenado para que nosotros seamos librados de la condena del pecado."},
  {number: 2, roman: "II", title: "Jesús con la cruz a cuestas", meditation: "Jesús toma sobre sus hombros el peso de la cruz, aceptando con amor el instrumento de nuestra salvación."},
  {number: 3, roman: "III", title: "Jesús cae por primera vez", meditation: "Agotado por los golpes y la sed, Jesús cae al suelo bajo el peso de la cruz, y se levanta sin una queja."},
  {number: 4, roman: "IV", title: "Jesús encuentra a su Madre", meditation: "En el camino, los ojos de Jesús se cruzan con los de María. Ningún dolor es comparable al de una madre que ve sufrir a su hijo."},
  {number: 5, roman: "V", title: "El Cirineo ayuda a Jesús a llevar la cruz", meditation: "Simón de Cirene es obligado a cargar la cruz junto a Jesús. Lo que empieza como una imposición se convierte en gracia."},
  {number: 6, roman: "VI", title: "La Verónica enjuga el rostro de Jesús", meditation: "Una mujer se abre paso entre la multitud para limpiar con un paño el rostro ensangrentado de Jesús."},
  {number: 7, roman: "VII", title: "Jesús cae por segunda vez", meditation: "De nuevo las fuerzas le fallan y Jesús cae al suelo. Se levanta otra vez, dispuesto a llegar hasta el final."},
  {number: 8, roman: "VIII", title: "Jesús consuela a las mujeres de Jerusalén", meditation: "Mientras le siguen llorando, Jesús se vuelve hacia ellas y, en medio de su propio dolor, encuentra palabras de consuelo."},
  {number: 9, roman: "IX", title: "Jesús cae por tercera vez", meditation: "Cerca ya de la cumbre del Calvario, Jesús cae una tercera vez, mostrando hasta qué punto quiso cargar nuestro peso."},
  {number: 10, roman: "X", title: "Jesús es despojado de sus vestiduras", meditation: "Los soldados le arrancan las vestiduras y se las reparten. Jesús lo entrega todo, sin reservarse nada para sí."},
  {number: 11, roman: "XI", title: "Jesús es clavado en la cruz", meditation: "Los clavos atraviesan sus manos y sus pies. Jesús se deja clavar a la cruz por amor a cada uno de nosotros."},
  {number: 12, roman: "XII", title: "Jesús muere en la cruz", meditation: "Después de tres horas de agonía, Jesús inclina la cabeza y entrega su espíritu al Padre."},
  {number: 13, roman: "XIII", title: "Jesús es bajado de la cruz y entregado a su Madre", meditation: "El cuerpo sin vida de Jesús es depositado en el regazo de María, que lo recibe con el mismo amor con que lo acunó en Belén."},
  {number: 14, roman: "XIV", title: "Jesús es puesto en el sepulcro", meditation: "Envuelto en un lienzo, el cuerpo de Jesús es colocado en el sepulcro nuevo. En el silencio de la tumba comienza a germinar la esperanza de la resurrección."},
];

export const salutations: Salutation[] = [
  {
    choir: "Serafines",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del celeste coro de Serafines, suplicamos al Señor nos haga dignos de una llama de perfecta caridad. Amén.",
  },
  {
    choir: "Querubines",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro celeste de Querubines, quiera el Señor concedernos la gracia de abandonar el camino del pecado, y de correr por el de la perfección cristiana. Amén.",
  },
  {
    choir: "Tronos",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del sagrado coro de los Tronos, infunda el Señor en nuestros corazones un espíritu de verdadera y sincera humildad. Amén.",
  },
  {
    choir: "Dominaciones",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro celeste de las Dominaciones, quiera el Señor concedernos la gracia de poder dominar nuestros sentidos y corregir las pasiones depravadas. Amén.",
  },
  {
    choir: "Potestades",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del celeste coro de las Potestades, dígnese el Señor librar nuestras almas de las asechanzas y tentaciones del demonio. Amén.",
  },
  {
    choir: "Virtudes",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro de las admirables Virtudes celestiales, no permita el Señor que caigamos en las tentaciones, sino que nos libre de todo mal. Amén.",
  },
  {
    choir: "Principados",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro celeste de los Principados, dígnese Dios llenar nuestras almas del espíritu de verdadera y sincera obediencia. Amén.",
  },
  {
    choir: "Arcángeles",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro celeste de los Arcángeles, quiera el Señor concedernos el don de la perseverancia en la fe y en las obras buenas, para que podamos conseguir la gloria del paraíso. Amén.",
  },
  {
    choir: "Ángeles",
    prayer: "Por intercesión del glorioso arcángel San Miguel y del coro celeste de todos los Ángeles, dígnese el Señor concedernos que nos guarden en la presente vida mortal, y después nos conduzcan a la gloria eterna de los cielos. Amén.",
  },
];

export const petitions: string[] = [
  "Te lo pido por la bondad divina que movió al Verbo Eterno a encarnarse y nacer en la pobre naturaleza humana, Dios Hombre, el Señor Jesús.",
  "Te lo pido por la prontitud con la que respondiste al llamado de ser Padre adoptivo del Señor Jesús y Casto esposo y custodio de nuestra Santa Madre.",
  "Te lo pido por tu fortaleza discreta y silenciosa con la que buscaste un establo para cuna de Dios, nacido entre los hombres, que le obligan a nacer entre animales.",
  "Te lo imploro por la pronta obediencia con la que impusiste al Reconciliador el Santo Nombre de Jesús, por disposición del Eterno para consuelo, amor y esperanza nuestra.",
  "Te lo suplico por el dolor heroicamente aceptado al oír del Ángel la muerte decretada contra tu Hijo Dios, y por tu valerosa huida a Egipto, por los sufrimientos del camino, por la pobreza del destierro, y por las inseguridades del retorno a Nazaret.",
  "Te lo pido por tu aflicción dolorosa de tres días al perder a tu Hijo, y por tu alegría intensa y discreta al encontrarle en el templo; por el gozo inefable de los treinta años que viviste en Nazaret con Jesús y María sujetos a tu autoridad y providencia.",
  "Te lo ruego por el heroico sacrificio con que aceptaste la misión del Señor Jesús: la cruz y la muerte por nuestra reconciliación.",
  "Te lo imploro por el heroico desprendimiento con el que todos los días contemplabas aquellas manos infantiles que serían taladradas un día en la Cruz; aquella cabeza que se reclinaba sobre tu pecho que sería coronada de espinas; aquel cuerpo divino que estrechabas contra tu corazón, que sería extendido en la Cruz.",
  "Te lo pido por tu tránsito de esta vida y tu entrada al Cielo, donde tienes tu trono de poder.",
  "Te lo suplico por tu gozo cuando contemplaste la Resurrección del Señor Jesús, su ascenso a los Cielos y su trono de Rey inmortal por los siglos.",
  "Te lo pido por la dicha con la que contemplaste ser ascendida a los Cielos por los ángeles a tu santísima Esposa y coronada por el Eterno como Reina y Señora de todo lo creado.",
  "Te lo ruego y espero confiadamente por tus trabajos, dolores y sacrificios en la tierra, y por tus triunfos y tu bienaventuranza en el Cielo con tu Hijo Jesús y con Santa María.",
];

export const mysteryGroups: MysteryGroup[] = [
  {
    key: 'joyful',
    title: "Misterios Gozosos",
    items: [
      "La Encarnación del Hijo de Dios",
      "La Visitación de Nuestra Señora a su prima Santa Isabel",
      "El Nacimiento del Hijo de Dios en el portal de Belén",
      "La presentación de Jesús en el Templo",
      "El Niño Jesús perdido y hallado en el Templo",
    ],
  },
  {
    key: 'sorrowful',
    title: "Misterios Dolorosos",
    items: [
      "La oración en el Huerto",
      "La flagelación de Jesús atado a la columna",
      "La coronación de espinas",
      "Jesús con la Cruz a cuestas camino del Calvario",
      "La crucifixión y muerte de Jesús",
    ],
  },
  {
    key: 'glorious',
    title: "Misterios Gloriosos",
    items: [
      "La resurrección del Hijo de Dios",
      "La Ascensión del Señor al cielo",
      "La venida del Espíritu Santo",
      "La Asunción de María al cielo",
      "La coronación de María como Reina y Señora de todo lo creado",
    ],
  },
  {
    key: 'luminous',
    title: "Misterios Luminosos",
    items: [
      "El Bautismo en el Jordán",
      "Las bodas de Caná",
      "El anuncio del Reino de Dios",
      "La Transfiguración",
      "La institución de la Eucaristía",
    ],
  },
];
