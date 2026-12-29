import {Fragment, useState} from 'react';
import {Text, View} from 'react-native';
import {CrossLine, BilingualPrayerView, Labeled, LatinSelector, P, T, Title} from '@/components/prayer/blocks';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {useSettings} from '@/features/settings/settingsStore';
import {useT} from '@/i18n';
import {RUBRIC_COLOR} from '@/theme/themes';
import {isEaster, isInAlbis, isLent, isOrdinaryTime, isTriduum, showTeDeum} from '@/features/liturgy/helpers';
import {formatPrayers, formatText} from '../formatText';
import {type PrayerKind, useLiturgyInfo, usePrayer} from '../queries';
import {benedictus, magnificat, nuncDimittis, padreNuestro, teDeum} from '../staticPrayers';
import {PrayerScreen} from './PrayerScreen';
import {CustomPrayersBlock} from './CustomPrayersBlock';
import {Hymn, Invitatory, OfficiumLectures, Psalm} from './parts';
import {Loading} from './Loading';
import {TimerMeditation} from './TimerMeditation';

type Dict = Record<string, any>;
interface PageProps {
  date: Date;
}

const Versicle = ({text}: {text: string}) => <P html={`<span class="title-color">℣. </span>${text}`}/>;
const Response = ({text}: {text: string}) => <P html={`<span class="title-color">℟. </span>${text}`}/>;

function Preces({prayer}: {prayer: Dict}) {
  const {t} = useT();
  const items: string[] = prayer?.preces_contenido ?? [];
  return (
    <View>
      <Title>{t('preces')}</Title>
      <T text={prayer?.preces_intro}/>
      <T text={prayer?.preces_respuesta}/>
      {items.map((item, index) => <P key={index} html={formatPrayers(item)}/>)}
      <RichText speak={false} html={`<span class="title-color">${t('explanationPreces')}</span>`}/>
      <CustomPrayersBlock/>
    </View>
  );
}

function OurFather({prayer}: {prayer: Dict}) {
  const {t} = useT();
  return (
    <View>
      <Title>{t('ourLord')}</Title>
      <Versicle text={formatText(prayer?.invitacion_padrenuestro)}/>
      <BilingualPrayerView prayer={padreNuestro}/>
    </View>
  );
}

function MemoryOrFeria({count, value, onChange}: {count: number; value: number; onChange: (n: number) => void}) {
  if (count < 2) return null;
  return <Segmented options={[{value: 0, label: 'Memoria'}, {value: 1, label: 'Feria'}]} value={value} onChange={onChange}/>;
}

function InitialInvocation({lent}: {lent: boolean}) {
  const {t} = useT();
  return <RichText html={formatText(t(lent ? 'initialInvocationBodyLent' : 'initialInvocationBody'))}/>;
}

function OfficiumBlock({date}: PageProps) {
  const {data: officium} = usePrayer('officium', date);
  const {data: info} = useLiturgyInfo(date);
  const year = Number(String(info?.calendar?.endOfLiturgycalSeason ?? '').split('-')[0]);
  return <OfficiumLectures officium={officium as Dict | undefined} isEvenCycle={year % 2 === 0}/>;
}

function GospelBlock({date}: PageProps) {
  const {t} = useT();
  const {data} = usePrayer('evangelium', date);
  const gospel = (data as Dict | undefined)?.evangelium_lectiones?.[0];
  return (
    <View>
      <Text style={{color: RUBRIC_COLOR, fontSize: 24, marginTop: 16}}>{t('gospel')}</Text>
      {gospel?.texto ? (
        <View>
          <RichText html={formatText(gospel.ref)} style={{color: RUBRIC_COLOR, marginVertical: 8}}/>
          <T text={gospel.texto}/>
          <P html={t('theGospelOfTheLord')} align="right"/>
        </View>
      ) : (
        <P html={t('gospelInLaudesNotFound')}/>
      )}
    </View>
  );
}

function usePrayerOptions<K extends PrayerKind>(kind: K, date: Date) {
  const query = usePrayer(kind, date);
  const options = (Array.isArray(query.data) ? query.data : query.data ? [query.data] : []) as Dict[];
  return {...query, options};
}

export function LaudesPage({date}: PageProps) {
  const {t} = useT();
  const settings = useSettings();
  const {options, isPending} = usePrayerOptions('laudes', date);
  const {data: info} = useLiturgyInfo(date);
  const [selected, setSelected] = useState(0);
  const laudes = options[Math.min(selected, options.length - 1)];
  const lent = isLent(info);
  return (
    <PrayerScreen title="Laudes" date={date} sharePage="laudes" toc>
      {isPending || !laudes ? <Loading/> : (
        <Fragment>
          <MemoryOrFeria count={options.length} value={selected} onChange={setSelected}/>
          <P html={`<small class="title-color">${t('laudesFirstExplanation')}</small>`}/>
          <Title>{formatText(t('initialInvocation'))}</Title>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <InitialInvocation lent={lent}/>
          {!settings.hideInvitatorium && (
            <View>
              <Title>{t('invitatory')}</Title>
              <CrossLine text={t('signOfTheCrossInvitatory')}/>
              <Versicle text={t('firstVersiculumOffice')}/>
              <Response text={t('firstResponseOffice')}/>
              <Invitatory date={date}/>
            </View>
          )}
          <Hymn text={laudes.himno}/>
          <Title>{t('salmodia')}</Title>
          <Psalm prayer={laudes} n={1}/>
          <Psalm prayer={laudes} n={2}/>
          <Psalm prayer={laudes} n={3}/>
          <Title>{t('lectioBrevis')}</Title>
          <T text={laudes.lectura_biblica_cita} align="right" rubric/>
          <T text={laudes.lectura_biblica}/>
          <Title>{t('responsory')}</Title>
          {(laudes.responsorios ?? []).map((item: string, i: number) => <T key={i} text={item}/>)}
          {settings.laudesOfficium && <OfficiumBlock date={date}/>}
          {settings.laudesEvangelium && <GospelBlock date={date}/>}
          <Title>{t('meditationTime')}</Title>
          <RichText speak={false} html={`<span class="title-color"><i>${t('meditationTimeNote')}</i></span>`}/>
          <TimerMeditation/>
          <Title>{t('canticumEvangelicum')}</Title>
          <Labeled label="Ant." html={formatText(laudes.cantico_evangelico_antifona)}/>
          <CrossLine text={t('signOfTheCrossProclaim')}/>
          <BilingualPrayerView prayer={benedictus}/>
          <Labeled label="Ant." html={formatText(laudes.cantico_evangelico_antifona)}/>
          <Preces prayer={laudes}/>
          <OurFather prayer={laudes}/>
          <Title>{t('oratio')}</Title>
          <Versicle text={formatText(laudes.oracion_final)}/>
          <Response text="Amén."/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <Versicle text={t('finalVersiculumLaudes')}/>
          <Response text="Amén."/>
        </Fragment>
      )}
    </PrayerScreen>
  );
}

export function VesperaePage({date}: PageProps) {
  const {t} = useT();
  const settings = useSettings();
  const {options, isPending} = usePrayerOptions('vesperae', date);
  const [selected, setSelected] = useState(0);
  const prayer = options[Math.min(selected, options.length - 1)];
  const items: string[] = prayer?.preces_contenido ?? [];
  return (
    <PrayerScreen title="Vísperas" date={date} sharePage="vesperae" toc>
      {isPending || !prayer ? <Loading/> : (
        <Fragment>
          <MemoryOrFeria count={options.length} value={selected} onChange={setSelected}/>
          <Title>{t('initialInvocation')}</Title>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <InitialInvocation lent={false}/>
          <Hymn text={prayer.himno}/>
          <Title>{t('salmodia')}</Title>
          <Psalm prayer={prayer} n={1}/>
          <Psalm prayer={prayer} n={2}/>
          <Psalm prayer={prayer} n={3}/>
          <Title>{t('lectioBrevis')}</Title>
          <T text={prayer.lectura_biblica_cita} align="right" rubric/>
          <T text={prayer.lectura_biblica}/>
          <Title>{t('responsory')}</Title>
          {(prayer.responsorios ?? []).map((item: string, i: number) => <T key={i} text={item}/>)}
          {settings.vesperaeOfficium && <OfficiumBlock date={date}/>}
          <Title>{t('canticumEvangelicum')}</Title>
          <Labeled label="Ant." html={formatText(prayer.cantico_evangelico_antifona)}/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <BilingualPrayerView prayer={magnificat}/>
          <Labeled label="Ant." html={formatText(prayer.cantico_evangelico_antifona)}/>
          <Title>{t('preces')}</Title>
          <T text={prayer.preces_intro}/>
          <T text={prayer.preces_respuesta}/>
          {items.slice(0, -1).map((item, index) => <P key={index} html={formatPrayers(item)}/>)}
          <RichText speak={false} html={`<span class="title-color">${t('explanationPreces')}</span>`}/>
          <CustomPrayersBlock/>
          {/* The last prayer closes the preces, after the user's intentions */}
          {items.length > 0 && <P html={formatPrayers(items[items.length - 1])}/>}
          <OurFather prayer={prayer}/>
          <Title>{t('oratio')}</Title>
          <Versicle text={formatText(prayer.oracion_final)}/>
          <Response text="Amén."/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <Versicle text={t('finalVersiculumLaudes')}/>
          <Response text="Amén."/>
        </Fragment>
      )}
    </PrayerScreen>
  );
}

const INTERMEDIATE_TITLES = {tertia: 'Tercia', sexta: 'Sexta', nona: 'Nona'} as const;

export function IntermediumPage({date, hour}: PageProps & {hour: keyof typeof INTERMEDIATE_TITLES}) {
  const {t} = useT();
  const {data, isPending} = usePrayer(hour, date);
  const {data: info} = useLiturgyInfo(date);
  const prayer = data as Dict | undefined;
  const ordinary = isOrdinaryTime(info);
  const hasThird = !!prayer?.tercer_salmo_antifona && ordinary;
  const hasSecond = !!prayer?.segundo_salmo_antifona && ordinary;
  return (
    <PrayerScreen title={INTERMEDIATE_TITLES[hour]} date={date} sharePage={hour} toc>
      {isPending || !prayer ? <Loading/> : (
        <Fragment>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <InitialInvocation lent={isLent(info)}/>
          <Hymn text={prayer.himno}/>
          <Title>{t('salmodia')}</Title>
          <Labeled label="Ant. 1." html={formatText(prayer.primer_salmo_antifona)}/>
          <T text={prayer.primer_salmo_cita} align="center" rubric/>
          <T text={prayer.primer_salmo_texto}/>
          {hasSecond && <Labeled label="Ant." html={formatText(prayer.primer_salmo_antifona)}/>}
          {hasSecond && <Labeled label="Ant. 2." html={formatText(prayer.segundo_salmo_antifona)}/>}
          <T text={prayer.segundo_salmo_cita} align="center" rubric/>
          <T text={prayer.segundo_salmo_texto}/>
          {hasSecond && <Labeled label="Ant." html={formatText(prayer.segundo_salmo_antifona)}/>}
          {hasThird && <Labeled label="Ant. 3." html={formatText(prayer.tercer_salmo_antifona)}/>}
          <T text={prayer.tercer_salmo_cita} align="center" rubric/>
          <T text={prayer.tercer_salmo_texto}/>
          {hasThird && <Labeled label="Ant." html={formatText(prayer.tercer_salmo_antifona)}/>}
          {!hasThird && <Labeled label="Ant." html={formatText(prayer.primer_salmo_antifona)}/>}
          <Title>{t('lectioBrevis')}</Title>
          <T text={prayer.lectura_biblica_cita} align="right" rubric/>
          <T text={prayer.lectura_biblica}/>
          {(prayer.responsorios ?? []).map((item: string, i: number) => <T key={i} text={item}/>)}
          <Title>{t('oratio')}</Title>
          <Versicle text={formatText(prayer.oracion_final)}/>
          <Response text="Amén."/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <P html={t('finalPrayerBendigamos')}/>
        </Fragment>
      )}
    </PrayerScreen>
  );
}

export function OfficiumPage({date}: PageProps) {
  const {t} = useT();
  const {data, isPending} = usePrayer('officium', date);
  const {data: info} = useLiturgyInfo(date);
  const prayer = data as Dict | undefined;
  const reading = t('reading');
  return (
    <PrayerScreen title="Oficio" date={date} sharePage="officium" toc>
      {isPending || !prayer ? <Loading/> : (
        <Fragment>
          <P html={`<small class="title-color">${t('laudesFirstExplanation')}</small>`}/>
          <Title>{t('initialInvocation')}</Title>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <InitialInvocation lent={isLent(info)}/>
          <Title>{t('invitatory')}</Title>
          <CrossLine text={t('signOfTheCrossInvitatory')}/>
          <Versicle text={t('firstVersiculumOffice')}/>
          <Response text={t('firstResponseOffice')}/>
          <Invitatory date={date}/>
          <Hymn text={prayer.himno}/>
          <Title>{t('salmodia')}</Title>
          <Psalm prayer={prayer} n={1}/>
          <Psalm prayer={prayer} n={2}/>
          <Psalm prayer={prayer} n={3}/>
          <Title>{t('versiculo')}</Title>
          {(prayer.responsorio1 ?? []).map((item: string, i: number) => <T key={i} text={item}/>)}
          <Title>{reading.charAt(0).toUpperCase() + reading.slice(1)}</Title>
          <OfficiumBlock date={date}/>
          {showTeDeum(info) && (
            <View>
              <Title>{t('teDeum')}</Title>
              <P html={`<span class="title-color">Sólo domingos, solemnidades, fiestas y ferias de Navidad.</span>`}/>
              {teDeum.map((html, index) => <P key={index} html={html}/>)}
            </View>
          )}
          <Title>{t('oratio')}</Title>
          <Versicle text={formatText(prayer.oracion_final)}/>
          <Response text="Amén."/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <P html={t('finalPrayerBendigamos')}/>
        </Fragment>
      )}
    </PrayerScreen>
  );
}

const MARY_ANTIPHONS = {
  theHailMary: {label: 'firstFormulaMaryAntiphon', la: 'Salve, Regína, Mater misericórdiæ, <br />vita, dulcédo et spes nostra, salve. <br />Ad te clamámus éxsules fílii Hevæ. <br />Ad te suspirámus, geméntes et flentes <br />in hac lacrimárum valle. <br />Eia ergo, advocáta nostra, <br />illos tuos misericórdes óculos ad nos convérte; <br />et Iesum, benedíctum fructum ventris tui, <br />nobis post hoc exsílium osténde. <br />O clemens, o pia, <br />o dulcis Virgo María. <br /><br />Ora pro nobis, sancta Dei Génetrix, <br />ut digni efficiámur promissiónibus Christi. Amen.'},
  motherOfTheRedeemer: {label: 'secondFormulaMaryAntiphon', la: 'Alma Redemptóris Mater, <br />quæ pérvia cæli porta manes, <br />et stella maris, <br />succúrre cadénti, súrgere qui curat, pópulo. <br /><br />Tu quæ genuísti, natúra miránte, <br />tuum sanctum Genitórem, <br />Virgo prius ac postérius, <br /><br />Gabriélis ab ore sumens illud Ave, <br />peccatórum miserére.'},
  queenOfHeaven: {label: 'thirdFormulaMaryAntiphon', la: 'Ave, Regína cælórum<br />ave, Dómina Angelórum: <br />Salve, radix, salve, porta, <br />ex qua mundo lux est orta. <br /><br />Gaude, Virgo gloriósa, <br />super omnes speciósa; <br />vale, o valde decóra, <br />et pro nobis Christum exóra.'},
  toThyProtection: {label: 'fourthFormulaMaryAntiphon', la: 'Sub tuum præsídium confúgimus, <br />sancta Dei Génetrix. <br /><br />Nostras deprecatiónes ne despícias <br />in necessitátibus, <br />sed a perículis cunctis líbera nos semper, <br />Virgo gloriósa et benedícta.'},
} as const;

type MaryKey = keyof typeof MARY_ANTIPHONS;
type Formula = 'firstFormula' | 'secondFormula' | 'thirdFormula';

export function CompletoriumPage({date}: PageProps) {
  const {t} = useT();
  const {latinPrayers} = useSettings();
  const {data, isPending} = usePrayer('completorium', date);
  const {data: info} = useLiturgyInfo(date);
  const [formula, setFormula] = useState<Formula>('firstFormula');
  const [mary, setMary] = useState<MaryKey>('theHailMary');
  const prayer = data as Dict | undefined;
  const easter = isEaster(info);
  const triduum = isTriduum(info);
  const albis = isInAlbis(info);
  const alleluia = easter && !prayer?.segundo_salmo_texto;
  return (
    <PrayerScreen title="Completas" date={date} sharePage="completorium" toc>
      {isPending || !prayer ? <Loading/> : (
        <Fragment>
          <Title>{formatText(t('initialInvocation'))}</Title>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <InitialInvocation lent={isLent(info)}/>
          <Title>{formatText(t('examinationOfConscience'))}</Title>
          <RichText html={formatText(t('examinationOfConscienceBody'))}/>
          <Segmented
            options={(['firstFormula', 'secondFormula', 'thirdFormula'] as const).map(f => ({value: f, label: t(`${f}.title`)}))}
            value={formula}
            onChange={setFormula}
          />
          <RichText html={formatText(t(`${formula}.body`))}/>
          <P html={formatText(t('complineCommonPresidentPrayer'))}/>
          <Hymn text={prayer.himno}/>
          <Title>{t('salmodia')}</Title>
          <Labeled label="Ant." html={easter ? 'Aleluya, aleluya, aleluya.' : formatText(prayer.primer_salmo_antifona)}/>
          <T text={prayer.primer_salmo_cita} align="center" rubric/>
          <T text={prayer.primer_salmo_texto}/>
          {easter ? alleluia && <Labeled label="Ant." html="Aleluya, aleluya, aleluya"/> : <Labeled label="Ant." html={formatText(prayer.primer_salmo_antifona)}/>}
          {!!prayer.segundo_salmo_texto && (
            <Fragment>
              {!easter && <Labeled label="Ant." html={formatText(prayer.segundo_salmo_antifona)}/>}
              <T text={prayer.segundo_salmo_cita} align="center" rubric/>
              <T text={prayer.segundo_salmo_texto}/>
              {easter ? <Labeled label="Ant." html="Aleluya, aleluya, aleluya"/> : <Labeled label="Ant." html={formatText(prayer.segundo_salmo_antifona)}/>}
            </Fragment>
          )}
          <Title>{t('briefReading')}</Title>
          <T text={prayer.lectura_biblica_cita} align="right" rubric/>
          <T text={prayer.lectura_biblica_texto}/>
          <Title>{triduum || albis ? 'Antífona' : t('responsory')}</Title>
          {triduum ? <T text={prayer.antifona_triduo}/>
            : albis ? <T text={prayer.antifona_inalbis}/>
            : ((easter ? prayer.responsorio_pascua : prayer.responsorio) ?? []).map((item: string, i: number) => <T key={i} text={item}/>)}
          <Title>{t('evangelicalCanticle')}</Title>
          <Labeled label="Ant." html={formatText(prayer.cantico_evangelico_antifona)}/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <BilingualPrayerView prayer={nuncDimittis}/>
          <Labeled label="Ant." html={formatText(prayer.cantico_evangelico_antifona)}/>
          <Title>{t('oratio')}</Title>
          <Versicle text={formatText(prayer.final)}/>
          <Response text="Amén."/>
          <CrossLine text={t('signOfTheCrossSay')}/>
          <RichText html={formatText(t('complineFinalPrayer'))}/>
          <P html={`<span class="title-color">${t('complineMarianPrayers')}</span>`} align="center"/>
          <Segmented
            options={(Object.keys(MARY_ANTIPHONS) as MaryKey[]).map(key => ({value: key, label: t(MARY_ANTIPHONS[key].label)}))}
            value={mary}
            onChange={setMary}
          />
          <LatinSelector/>
          <RichText html={latinPrayers === 'es' ? t(mary) : MARY_ANTIPHONS[mary].la}/>
        </Fragment>
      )}
    </PrayerScreen>
  );
}
