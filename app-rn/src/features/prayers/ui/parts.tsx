import {useMemo, useState} from 'react';
import {Text, View} from 'react-native';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {CrossLine, Labeled, P, T, Title} from '@/components/prayer/blocks';
import {formatText} from '../formatText';
import {useInvitatory, useInvitatoryPsalms} from '../queries';
import {useSettings} from '@/features/settings/settingsStore';
import {useT} from '@/i18n';
import {RUBRIC_COLOR} from '@/theme/themes';

type Dict = Record<string, any>;

/** Hymn; several options are separated by "$O bien:$". */
export function Hymn({text}: {text?: string}) {
  const {t} = useT();
  const hymns = useMemo(() => text?.split('$O bien:$').map(h => h.trim()) ?? [], [text]);
  const [selected, setSelected] = useState(0);
  return (
    <View>
      <Title>{t('hymn')}</Title>
      {hymns.length > 1 && (
        <Segmented
          options={hymns.map((_, index) => ({value: index, label: `${t('hymn')} ${index + 1}`}))}
          value={selected}
          onChange={setSelected}
        />
      )}
      {hymns.length > 0 && <RichText html={formatText(hymns[Math.min(selected, hymns.length - 1)])}/>}
    </View>
  );
}

/** Invitatory antiphon with the four psalms to choose from. */
export function Invitatory({date}: {date: Date}) {
  const {t} = useT();
  const {data: psalms} = useInvitatoryPsalms();
  const {data: antiphon} = useInvitatory(date);
  const [selected, setSelected] = useState(0);
  const psalm = psalms?.[selected];
  return (
    <View>
      <P html={`<span class="title-color">Ant. </span>${antiphon?.val ?? ''}`}/>
      <Segmented
        options={[94, 99, 23, 66].map((n, index) => ({value: index, label: `${t('psalm')} ${n}`}))}
        value={selected}
        onChange={setSelected}
      />
      {psalm && (
        <View>
          <RichText html={psalm.title} style={{color: RUBRIC_COLOR}}/>
          <RichText html={psalm.psalm}/>
        </View>
      )}
      <P html={`<span class="title-color">Ant. </span>${antiphon?.val ?? ''}`}/>
    </View>
  );
}

/** Psalm number `n` (1..3) with its antiphons, in the layout of Laudes, Vísperas and Oficio. */
export function Psalm({prayer, n, antBefore = true, antAfter = true}: {prayer: Dict | undefined; n: 1 | 2 | 3; antBefore?: boolean; antAfter?: boolean}) {
  const key = (['primer', 'segundo', 'tercer'] as const)[n - 1];
  const antiphon = formatText(prayer?.[`${key}_salmo_antifona`]);
  return (
    <View>
      {antBefore && <Labeled label={`Ant. ${n}.`} html={antiphon}/>}
      <T text={prayer?.[`${key}_salmo_cita`]} align="center" rubric/>
      <T text={prayer?.[`${key}_salmo_texto`]}/>
      {antAfter && <Labeled label="Ant." html={antiphon}/>}
    </View>
  );
}

/** ℣./℟. response lines swapped between versicle and response, as printed in the breviary. */
const swap = (html: string, from: '℟.' | '℣.', to: '℟.' | '℣.') => html.replace(from, to);

/** One reading of the Office of Readings (biblical or patristic) with its cycle selector. */
export function OfficiumReading({officium, kind, isEvenCycle}: {officium: Dict | undefined; kind: 'biblica' | 'patristica'; isEvenCycle: boolean}) {
  const {t} = useT();
  const {bienalOfficiumDefault} = useSettings();
  const [cycle, setCycle] = useState<'ordinary' | 'bienal'>(bienalOfficiumDefault ? 'bienal' : 'ordinary');
  const suffix = cycle === 'ordinary' ? 'a' : isEvenCycle ? 'p' : 'i';
  const resp = (kind === 'biblica' ? 'responsorio2_' : 'responsorio3_') + suffix;
  const [book, ref] = String(officium?.[`lectura_${kind}_cita_${suffix}`] ?? '').split('$');
  const responses: string[] = officium?.[resp] ?? [];
  const line = (index: number, from: '℟.' | '℣.', to: '℟.' | '℣.') =>
    responses[index] !== undefined ? <P key={`${index}${to}`} html={swap(formatText(responses[index]), from, to)}/> : null;
  return (
    <View>
      <Segmented
        options={[{value: 'ordinary', label: t('ordinaryCycle')}, {value: 'bienal', label: t('bienalCycle')}]}
        value={cycle}
        onChange={setCycle}
      />
      <P html={book ?? ''}/>
      <Text style={{color: RUBRIC_COLOR, textAlign: 'right'}}>{ref}</Text>
      <P html={`<i class="title-color">${formatText(officium?.[`lectura_${kind}_titulo_${suffix}`])}</i>`} align="center"/>
      <T text={officium?.[`lectura_${kind}_texto_${suffix}`]}/>
      {kind === 'patristica' && <P html={book ?? ''} align="right" style={{color: RUBRIC_COLOR}}/>}
      {line(0, '℟.', '℣.')}
      {line(0, '℣.', '℟.')}
      {line(1, '℟.', '℣.')}
      {line(2, '℣.', '℟.')}
    </View>
  );
}

export function OfficiumLectures({officium, isEvenCycle}: {officium: Dict | undefined; isEvenCycle: boolean}) {
  const {t} = useT();
  return (
    <View>
      <Title>{t('officiumLectionis')}</Title>
      <OfficiumReading officium={officium} kind="biblica" isEvenCycle={isEvenCycle}/>
      <Title>{t('lectioAltera')}</Title>
      <OfficiumReading officium={officium} kind="patristica" isEvenCycle={isEvenCycle}/>
    </View>
  );
}

export {CrossLine};
