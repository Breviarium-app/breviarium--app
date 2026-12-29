import {useMemo, useState} from 'react';
import {View} from 'react-native';
import {P} from '@/components/prayer/blocks';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {useT} from '@/i18n';
import {rankTranslate} from '@/features/liturgy/helpers';
import {type MassLecture, splitMasses} from '@/features/liturgy/masses';
import {LectureTypes} from '@/features/liturgy/types';
import {RUBRIC_COLOR} from '@/theme/themes';
import {formatText, formatTextLecture} from '../formatText';
import {useLiturgyInfo, usePrayer} from '../queries';
import {PrayerScreen} from './PrayerScreen';
import {Loading} from './Loading';

type Dict = Record<string, any>;

const GROUPS: {types: LectureTypes[]; responseKey: string}[] = [
  {types: [LectureTypes.FIRST_LECTURE, LectureTypes.FIRST_LECTURE_ALTERNATIVE, LectureTypes.FIRST_LECTURE_CELEBRATION], responseKey: 'theWordOfTheLord'},
  {types: [LectureTypes.PSALM, LectureTypes.PSALM_CELEBRATION], responseKey: ''},
  {types: [LectureTypes.SECOND_LECTURE, LectureTypes.SECOND_LECTURE_ALTERNATIVE, LectureTypes.SECOND_LECTURE_CELEBRATION], responseKey: 'theWordOfTheLord'},
  {
    types: [LectureTypes.GOSPEL, LectureTypes.GOSPEL_SHORT, LectureTypes.GOSPEL_CELEBRATION, LectureTypes.GOSPEL_SHORT_CELEBRATION, LectureTypes.GOSPEL_ALTERNATIVE_CELEBRATION],
    responseKey: 'theGospelOfTheLord',
  },
];

function LectureGroup({lectures, responseKey}: {lectures: MassLecture[]; responseKey: string}) {
  const {t} = useT();
  const [selected, setSelected] = useState(0);
  if (!lectures.length) return null;
  const lecture = lectures[Math.min(selected, lectures.length - 1)];
  return (
    <View style={{marginBottom: 24}}>
      {lectures.length > 1 && (
        <Segmented options={lectures.map((_, index) => ({value: index, label: `Opción ${index + 1}`}))} value={selected} onChange={setSelected}/>
      )}
      <RichText html={formatText(lecture.ref)} style={{color: RUBRIC_COLOR, fontWeight: '600', marginBottom: 8}}/>
      <P html={formatTextLecture(lecture.texto)}/>
      {!!responseKey && <P html={t(responseKey)} align="right"/>}
    </View>
  );
}

/** Gospel and readings of the day (several Masses on days like Christmas). */
export function EvangeliumPage({date}: {date: Date}) {
  const {t} = useT();
  const {data: info} = useLiturgyInfo(date);
  const {data, isPending} = usePrayer('lectures', date);
  const [mass, setMass] = useState(0);

  const prayers = useMemo(() => {
    const all = (data ?? []) as Dict[];
    if (!info) return all;
    let filtered = all.filter(x => x.cycle === `YEAR_${info.cycle}`);
    if (!filtered.length) {
      const even = Number(String(info.calendar.endOfLiturgycalSeason).split('-')[0]) % 2 === 0;
      filtered = all.filter(x => x.cycle === (even ? 'EVEN' : 'ODD'));
    }
    return filtered.length ? filtered : all;
  }, [data, info]);

  const allLectures = useMemo(() => prayers.flatMap(p => p.lecturas as MassLecture[]), [prayers]);
  const masses = useMemo(() => splitMasses(allLectures, prayers[0]?.id), [allLectures, prayers]);
  const lectures = masses.length > 1 ? (masses[Math.min(mass, masses.length - 1)]?.lecturas ?? []) : allLectures;
  const text = {textAlign: 'center' as const, fontSize: 20, marginVertical: 4};

  return (
    <PrayerScreen title="Evangelio y lecturas" date={date} sharePage="evangelium" showLiturgyInfo={false}>
      {isPending || !info ? <Loading/> : (
        <View>
          <RichText html={`${t('cycle')} ${info.cycle}`} style={text}/>
          <RichText html={`${info.celebration}, ${rankTranslate(info.rank)}`} style={text}/>
          {masses.length > 1 && (
            <Segmented options={masses.map((m, index) => ({value: index, label: t(m.labelKey)}))} value={mass} onChange={setMass}/>
          )}
          {GROUPS.map(({types, responseKey}) => (
            <LectureGroup
              key={`${mass}-${types[0]}`}
              lectures={lectures.filter(l => types.includes(l.type as LectureTypes) && l.texto?.length > 0)}
              responseKey={responseKey}
            />
          ))}
        </View>
      )}
    </PrayerScreen>
  );
}

