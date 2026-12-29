import {Fragment, useState} from 'react';
import {Text, View} from 'react-native';
import {BilingualPrayerView, CrossLine, P, Title} from '@/components/prayer/blocks';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {useT} from '@/i18n';
import {RUBRIC_COLOR} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import office from '../deceased/office_deceased.json';
import {formatText} from '../formatText';
import {useDay, useInvitatoryPsalms} from '../queries';
import {benedictus, magnificat, padreNuestro} from '../staticPrayers';
import {CustomPrayersBlock} from './CustomPrayersBlock';
import {Hymn} from './parts';
import {PrayerScreen} from './PrayerScreen';

const {commons, officiumPrayer, lauds, vesperae, intermediumHour} = office as Record<string, any>;

type Dict = Record<string, any>;

/** Centered line of a title or subtitle in the layout of the Office of the Dead. */
function Cita({text, italic, rubric}: {text?: string; italic?: boolean; rubric?: boolean}) {
  const theme = useTheme();
  if (!text) return null;
  return <Text style={{textAlign: 'center', fontStyle: italic ? 'italic' : 'normal', color: rubric ? RUBRIC_COLOR : theme.text}}>{text}</Text>;
}

function DeceasedPsalmBlock({ant, title, subtitle, body}: {ant?: string; title?: string; subtitle?: string; body: string}) {
  return (
    <View>
      {ant ? <RichText html={ant}/> : null}
      <P html={title ? `<span class="title-color">${title}</span>` : ''} align="center"/>
      {subtitle ? <P html={`<i>${subtitle}</i>`} align="center"/> : null}
      <RichText html={body}/>
    </View>
  );
}

function DeceasedReadingBlock({title, subtitle, reference, body}: {title: string; subtitle: string; reference: string; body: string}) {
  return (
    <View>
      <P html={`<span class="title-color"><b>${title}</b></span>`}/>
      <P html={`<i>${subtitle}</i>`} align="center"/>
      <P html={reference} align="right"/>
      <RichText html={body}/>
    </View>
  );
}

function ShortReading({reading}: {reading: Dict}) {
  return (
    <View>
      <Cita text={reading.title}/>
      <P html={`<span class="title-color">${reading.reference}</span>`} align="right"/>
      <RichText html={reading.body}/>
    </View>
  );
}

function SignOfTheCross() {
  const {t} = useT();
  return <CrossLine text={t('signOfTheCrossSay')}/>;
}

function InitialInvocation() {
  const {t} = useT();
  return <RichText html={formatText(t('initialInvocationBody'))}/>;
}

function Final({vespers}: {vespers?: boolean}) {
  const {t} = useT();
  return (
    <Fragment>
      <Title>{t('oratio')}</Title>
      <P html={`<span class="title-color"><i>${commons.final.subtitle}</i></span>`}/>
      <RichText html={commons.final.body}/>
      <SignOfTheCross/>
      <RichText html={vespers === undefined ? commons.final.pendingCross : commons.finalLaudesVesperae}/>
    </Fragment>
  );
}

function Segments({count, label, value, onChange}: {count: number; label: string; value: number; onChange: (n: number) => void}) {
  return <Segmented options={Array.from({length: count}, (_, index) => ({value: index, label: `${label} ${index + 1}`}))} value={value} onChange={onChange}/>;
}

function OfficiumDeceased() {
  const {t} = useT();
  const {data: invitatory} = useInvitatoryPsalms();
  const [psalmIndex, setPsalmIndex] = useState(0);
  const [biblical, setBiblical] = useState(0);
  const [patristic, setPatristic] = useState(0);
  const psalm = invitatory?.[psalmIndex];
  const biblicalReadings = [officiumPrayer.biblicalReading.reading1, officiumPrayer.biblicalReading.reading2, officiumPrayer.biblicalReading.reading3];
  const patristicReadings = [officiumPrayer.patristicReading.reading1, officiumPrayer.patristicReading.reading2];
  return (
    <Fragment>
      <RichText speak={false} html={`<small><span class="title-color">${t('laudesFirstExplanation')}</span></small>`}/>
      <Title>{t('initialInvocation')}</Title>
      <CrossLine text={t('signOfTheCrossSay')}/>
      <InitialInvocation/>

      <Title>{t('invitatory')}</Title>
      <CrossLine text={t('signOfTheCrossInvitatory')}/>
      <P html={`<span class="title-color">℣. </span>${t('firstVersiculumOffice')}`}/>
      <P html={`<span class="title-color">℟. </span>${t('firstResponseOffice')}`}/>
      {/* The Office of the Dead has no antiphon of its own: only the choice of psalm is shown */}
      <Segmented options={[94, 99, 23, 66].map((n, index) => ({value: index, label: `${t('psalm')} ${n}`}))} value={psalmIndex} onChange={setPsalmIndex}/>
      {psalm ? (
        <View>
          <RichText html={psalm.title} style={{color: RUBRIC_COLOR}}/>
          <RichText html={psalm.psalm}/>
        </View>
      ) : null}

      <Hymn text={officiumPrayer.hymn}/>

      <Title>{t('salmodia')}</Title>
      {(['firstPsalm', 'secondPsalm', 'thirdPsalm'] as const).map(key => <DeceasedPsalmBlock key={key} {...officiumPrayer[key]}/>)}

      <Title>{t('officiumLectionis')}</Title>
      <RichText html={officiumPrayer.biblicalReading.header}/>
      <Segments count={biblicalReadings.length} label={t('reading')} value={biblical} onChange={setBiblical}/>
      <DeceasedReadingBlock {...biblicalReadings[biblical]}/>

      <Title>{t('lectioAltera')}</Title>
      <Segments count={patristicReadings.length} label={t('reading')} value={patristic} onChange={setPatristic}/>
      <DeceasedReadingBlock {...patristicReadings[patristic]}/>

      <Final/>
    </Fragment>
  );
}

/** Laudes and Vísperas of the Office of the Dead share their shape; only the canticle and the gospel song differ. */
function LaudesOrVesperae({hour}: {hour: 'laudes' | 'vesperae'}) {
  const {t} = useT();
  const data: Dict = hour === 'laudes' ? lauds : vesperae;
  const psalms: Dict[] = hour === 'laudes' ? [data.firstPsalm, data.canticoAT, data.secondPsalm] : [data.firstPsalm, data.secondPsalm, data.canticoNT];
  return (
    <Fragment>
      <SignOfTheCross/>
      <InitialInvocation/>
      <Hymn text={data.hymn}/>

      <Title>{t('salmodia')}</Title>
      {psalms.map((psalm, index) => <DeceasedPsalmBlock key={index} {...(psalm as {body: string})}/>)}

      <Title>{t('lectioBrevis')}</Title>
      <ShortReading reading={data.biblicalReading}/>

      <Title>{t('canticumEvangelicum')}</Title>
      <RichText html={data.gospelSong.header}/>
      <BilingualPrayerView prayer={hour === 'laudes' ? benedictus : magnificat}/>
      <RichText html={data.gospelSong.footer}/>

      <Title>{t('preces')}</Title>
      <RichText html={data.preces}/>
      <CustomPrayersBlock/>

      <Title>{t('ourLord')}</Title>
      <BilingualPrayerView prayer={padreNuestro}/>

      <Final vespers/>
    </Fragment>
  );
}

function Intermedium({hour}: {hour: 'tertia' | 'sexta' | 'nona'}) {
  const {t} = useT();
  const day = intermediumHour.dayPsaum;
  return (
    <Fragment>
      <SignOfTheCross/>
      <InitialInvocation/>
      <Hymn text={intermediumHour.hymn}/>
      <Title>{t('salmodia')}</Title>
      {[day.psaum1, day.psaum2, day.psaum3].map((psalm, index) => <DeceasedPsalmBlock key={index} {...(psalm as {body: string})}/>)}
      <Title>{t('lectioBrevis')}</Title>
      <ShortReading reading={intermediumHour[hour]}/>
    </Fragment>
  );
}

// The data key is "tertia" (Latin) but the label keys use "tercia" (Spanish)
const HOUR_LABELS = {officium: 'breviarium.officium', laudes: 'breviarium.laudes', vesperae: 'breviarium.vesperae', tertia: 'breviarium.tercia', sexta: 'breviarium.sexta', nona: 'breviarium.nona'};
export type DeceasedHour = keyof typeof HOUR_LABELS;
export const DECEASED_HOURS = Object.keys(HOUR_LABELS) as DeceasedHour[];
export const isDeceasedHour = (value?: string): value is DeceasedHour => !!value && value in HOUR_LABELS;

/** `/prayer/deceased/:hour` */
export function DeceasedPrayerPage({hour}: {hour: DeceasedHour}) {
  const {t} = useT();
  const date = useDay();
  return (
    <PrayerScreen title={`${t('settings.office_deceased')} · ${t(HOUR_LABELS[hour])}`} date={date} toc>
      {hour === 'officium' ? <OfficiumDeceased/> : hour === 'laudes' || hour === 'vesperae' ? <LaudesOrVesperae hour={hour}/> : <Intermedium hour={hour}/>}
    </PrayerScreen>
  );
}
