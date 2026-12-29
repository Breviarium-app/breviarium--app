import type {ComponentType} from 'react';
import {staticPrayers} from './staticPrayerData';
import {CoronillaSanMiguel, Rosary, TreintenaSanJose, ViaCrucis} from './ui/customPrayers';

export interface PopularPrayer {
  title: string;
  /** Key of `staticPrayers`, or a custom component */
  data?: string;
  component?: ComponentType;
}

/** Route key (`/popular-prayers/:prayer`) -> prayer. */
export const POPULAR_PRAYERS: Record<string, PopularPrayer> = {
  rosary: {title: 'Rosario', component: Rosary},
  angelus: {title: 'Ángelus', data: 'angelus'},
  'regina-coeli': {title: 'Regina Coeli', data: 'reginaCoeli'},
  acordaos: {title: 'Acordaos', data: 'acordaos'},
  'salve-regina': {title: 'Salve Regina', data: 'salveRegina'},
  'sub-tuum-praesidium': {title: 'Sub tuum præsidium', data: 'subTuumPraesidio'},
  'ave-maris-stella': {title: 'Ave Maris Stella', data: 'aveMarisStella'},
  'chaplet-divine-mercy': {title: 'Coronilla de la Divina Misericordia', data: 'chapletDivineMercy'},
  'litanies-humility': {title: 'Letanías de la Humildad', data: 'litaniesHumility'},
  'litanies-holy-name-jesus': {title: 'Letanías del Santo Nombre de Jesús', data: 'litaniesHolyNameJesus'},
  'san-miguel': {title: 'San Miguel Arcángel', data: 'sanMiguel'},
  'litanies-saint-joseph': {title: 'Letanías de San José', data: 'litaniesSaintJoseph'},
  'prayer-saint-joseph': {title: 'Oración a San José', data: 'prayerSaintJoseph'},
  'acto-contricion': {title: 'Acto de contrición', data: 'actoContricion'},
  credo: {title: 'Credo', data: 'credo'},
  'alma-de-cristo': {title: 'Alma de Cristo', data: 'almaDeCristo'},
  'comunion-espiritual': {title: 'Comunión espiritual', data: 'comunionEspiritual'},
  'sagrada-familia': {title: 'Oración a la Sagrada Familia', data: 'sagradaFamilia'},
  'oracion-espiritu-santo': {title: 'Secuencia de Pentecostés', data: 'oracionEspirituSanto'},
  'consagracion-corazon-jesus-maria': {title: 'Consagración al Corazón de Jesús y María', data: 'consagracionCorazonJesusMaria'},
  'soneto-cristo-crucificado': {title: 'Soneto a Cristo crucificado', data: 'sonetoCristoCrucificado'},
  'via-crucis': {title: 'Vía Crucis', component: ViaCrucis},
  'oracion-san-john-henry-newman': {title: 'Oración de San John Henry Newman', data: 'oracionSanJohnHenryNewman'},
  'coronilla-san-miguel': {title: 'Coronilla a San Miguel Arcángel', component: CoronillaSanMiguel},
  'oracion-san-juan-bosco': {title: 'Oración a San Juan Bosco', data: 'oracionSanJuanBosco'},
  'oracion-padre-pio': {title: 'Oración al Padre Pío de Pietrelcina', data: 'oracionPadrePio'},
  'treintena-san-jose': {title: 'Treintena a San José', component: TreintenaSanJose},
};

export const hasStaticData = (key?: string) => !!key && key in staticPrayers;

export const POPULAR_GROUPS = [
  {title: 'A la Virgen María', prayers: [
    ['rosary', 'Rosario', 'DYNAMIC_ROSARY'],
    ['angelus', 'Ángelus', 'Al amanecer, al mediodía y al atardecer'],
    ['regina-coeli', 'Regina Coeli', 'Sustituye al Ángelus en el tiempo pascual'],
    ['acordaos', 'Acordaos', 'Atribuida a san Bernardo de Claraval'],
    ['salve-regina', 'Salve Regina', 'Antífona mariana, en español y latín'],
    ['sub-tuum-praesidium', 'Sub tuum præsidium', 'La oración mariana más antigua conocida, en español y latín'],
    ['ave-maris-stella', 'Ave Maris Stella', 'Himno de Vísperas a la Virgen, en español y latín'],
  ]},
  {title: 'A Jesucristo', prayers: [
    ['chaplet-divine-mercy', 'Coronilla de la Divina Misericordia', 'Revelada a santa Faustina Kowalska'],
    ['litanies-humility', 'Letanías de la Humildad', 'Del cardenal Rafael Merry del Val'],
    ['litanies-holy-name-jesus', 'Letanías del Santo Nombre de Jesús', 'Devoción al Santísimo Nombre de Jesús'],
    ['alma-de-cristo', 'Alma de Cristo', 'Oración eucarística clásica'],
    ['comunion-espiritual', 'Comunión espiritual', 'De san Alfonso María de Ligorio'],
    ['consagracion-corazon-jesus-maria', 'Consagración al Corazón de Jesús y María', 'Consagración de la familia a los Sagrados Corazones'],
    ['soneto-cristo-crucificado', 'Soneto a Cristo crucificado', '«No me mueve, mi Dios, para quererte», autor anónimo'],
    ['via-crucis', 'Vía Crucis', 'Las 14 estaciones del camino de la cruz'],
    ['oracion-san-john-henry-newman', 'Oración de San John Henry Newman', '«Ayúdame a esparcir tu fragancia donde quiera que vaya»'],
  ]},
  {title: 'Al Espíritu Santo', prayers: [
    ['oracion-espiritu-santo', 'Secuencia de Pentecostés', 'Invocación clásica previa al estudio o la toma de decisiones'],
  ]},
  {title: 'A los ángeles y santos', prayers: [
    ['san-miguel', 'San Miguel Arcángel', 'Del papa León XIII'],
    ['coronilla-san-miguel', 'Coronilla a San Miguel Arcángel', 'En honor de los nueve coros de los ángeles'],
    ['litanies-saint-joseph', 'Letanías de San José', 'Aprobadas por san Pío X'],
    ['prayer-saint-joseph', 'Oración a San José', 'Del papa Francisco, Patris Corde'],
    ['treintena-san-jose', 'Treintena a San José', 'Treinta días de confianza en San José'],
    ['oracion-san-juan-bosco', 'Oración a San Juan Bosco', 'Padre y maestro de la juventud'],
    ['oracion-padre-pio', 'Oración al Padre Pío de Pietrelcina', 'El santo de los estigmas'],
  ]},
  {title: 'A la Sagrada Familia', prayers: [
    ['sagrada-familia', 'Oración a la Sagrada Familia', 'Del papa Francisco, Amoris Laetitia'],
  ]},
  {title: 'Oraciones básicas', prayers: [
    ['acto-contricion', 'Acto de contrición', 'Para examinar la conciencia'],
    ['credo', 'Credo', 'Símbolo niceno-constantinopolitano y de los apóstoles'],
  ]},
] as const;
