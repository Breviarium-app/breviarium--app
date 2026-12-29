import {useState} from 'react';
import {Pressable, Text, View} from 'react-native';
import {CrossLine, P, Title} from '@/components/prayer/blocks';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {useT} from '@/i18n';
import {rosaryMysteriesFor} from '@/features/liturgy/helpers';
import {hapticLight} from '@/lib/haptics';
import {fonts, RUBRIC_COLOR} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {formatText} from '../formatText';
import {mysteryGroups, petitions, salutations, stations} from '../customPrayerData';
import {Closing} from './StaticPrayer';

const red = (html: string) => `<span class="title-color">${html}</span>`;
const sub = (text: string) => <P html={`<i>${text}</i>`}/>;

/** Box with a small label, used for the "Oración de apertura" style notes. */
function Note({label, html}: {label: string; html: string}) {
  const theme = useTheme();
  return (
    <View style={{backgroundColor: theme.card, borderRadius: 14, padding: 14, marginVertical: 10, borderLeftWidth: 3, borderLeftColor: theme.primary}}>
      <Text style={{color: theme.text, opacity: 0.6, fontSize: 11, letterSpacing: 1, fontFamily: fonts.bold, marginBottom: 4}}>{label.toUpperCase()}</Text>
      <RichText html={html}/>
    </View>
  );
}

/** Numbered round badge + body, for stations, salutations and mysteries. */
function Numbered({marker, children}: {marker: string; children: React.ReactNode}) {
  const theme = useTheme();
  return (
    <View style={{flexDirection: 'row', gap: 12, marginBottom: 14}}>
      <View style={{width: 32, height: 32, borderRadius: 16, backgroundColor: theme.card, alignItems: 'center', justifyContent: 'center'}}>
        <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 13}}>{marker}</Text>
      </View>
      <View style={{flex: 1}}>{children}</View>
    </View>
  );
}

const MYSTERY_DAYS: Record<string, string> = {
  joyful: 'Hoy rezamos los Misterios Gozosos (lunes y sábado)',
  sorrowful: 'Hoy rezamos los Misterios Dolorosos (martes y viernes)',
  glorious: 'Hoy rezamos los Misterios Gloriosos (miércoles y domingo)',
  luminous: 'Hoy rezamos los Misterios Luminosos (jueves)',
};

const DECADE = [
  '<b>Padre nuestro</b>, que estás en el cielo, santificado sea tu nombre, venga a nosotros tu reino, hágase tu voluntad, en la tierra como en el cielo. Danos hoy nuestro pan de cada día, perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden. No nos dejes caer en la tentación, y líbranos del mal. Amén',
  '<b>Dios te Salve, María</b>, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros pecadores, ahora y en la hora de nuestra muerte. Amén (×10)',
  '<b>Gloria</b> al Padre y al Hijo y al Espíritu Santo. Como era en el principio ahora y siempre, por los siglos de los siglos. Amén.',
  '<b>María madre de gracia</b>, madre de piedad y misericordia,<br />Defiéndenos del enemigo y ampáranos ahora, y en la hora de nuestra muerte. Amén.',
];

export function Rosary() {
  const {t} = useT();
  const theme = useTheme();
  const today = rosaryMysteriesFor();
  const [all, setAll] = useState(false);
  return (
    <View>
      <Title>{t('rosary')}</Title>
      {sub('Oración mariana meditando los misterios de la vida de Cristo')}
      <CrossLine text={t('signOfTheCrossSay')}/>
      <P html={t('saintCrossEnemy')}/>
      <Title>{formatText(t('contritionAct')).replace(/<[^>]+>/g, '')}</Title>
      <P html={formatText(t('contritionActText'))}/>
      <View style={{backgroundColor: theme.card, borderRadius: 16, padding: 16, marginTop: 16, alignItems: 'center'}}>
        <Text style={{color: theme.text, opacity: 0.6, fontSize: 11, letterSpacing: 1}}>HOY</Text>
        <Text style={{color: theme.primary, fontFamily: fonts.bold, textAlign: 'center', marginVertical: 6}}>{MYSTERY_DAYS[today]}</Text>
        <View style={{alignSelf: 'stretch'}}>
          <Segmented
            options={[{value: 'today', label: 'Misterio de hoy'}, {value: 'all', label: 'Todos los misterios'}]}
            value={all ? 'all' : 'today'}
            onChange={value => setAll(value === 'all')}
          />
        </View>
      </View>
      {mysteryGroups.filter(group => all || group.key === today).map(group => (
        <View key={group.key} style={{marginTop: 12}}>
          <Title>{group.title}{all && group.key === today ? ' · Hoy' : ''}</Title>
          {group.items.map((item, index) => (
            <Numbered key={index} marker={String(index + 1)}>
              <P html={item}/>
              {group.key === today && DECADE.map((step, i) => <P key={i} html={step} style={{opacity: 0.9}}/>)}
            </Numbered>
          ))}
        </View>
      ))}
      <Title>{t('litanies')}</Title>
      <RichText html={t('litaniesFull')}/>
    </View>
  );
}

export function ViaCrucis() {
  const [offset, setOffset] = useState<Record<number, number>>({});
  const theme = useTheme();
  return (
    <View>
      <Title>Vía Crucis</Title>
      {sub('El camino de la cruz · 14 estaciones')}
      <CrossLine text="En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."/>
      <P html="Acompañamos a Jesús en su camino hacia el Calvario, deteniéndonos en cada una de las catorce estaciones para meditar su pasión y su muerte."/>
      <Note label="En cada estación" html={`<i>${red('℣.')} Te adoramos, Cristo, y te bendecimos.</i><br /><i>${red('℟.')} Por tu santa cruz redimiste al mundo.</i><br />Padre Nuestro, Ave María y Gloria…`}/>
      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10}}>
        {stations.map(station => (
          <Pressable
            key={station.number}
            accessibilityLabel={`Ir a la estación ${station.roman}`}
            onPress={() => {
              hapticLight();
              setOffset(current => ({...current, [station.number]: Date.now()}));
            }}
            style={{backgroundColor: theme.card, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 5}}>
            <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 13}}>{station.roman}</Text>
          </Pressable>
        ))}
      </View>
      {stations.map(station => (
        <Numbered key={station.number} marker={station.roman}>
          <Text selectable style={{color: theme.text, fontFamily: fonts.bold, fontSize: 17, marginBottom: 4}}>{station.title}</Text>
          <P html={station.meditation}/>
        </Numbered>
      ))}
      <Closing title="Oración final">
        <P html="Oh Jesús, que por amor a nosotros subiste al Calvario y moriste en la cruz, concédenos vivir unidos a tu pasión, para que un día merezcamos alcanzar la gloria de tu resurrección."/>
        <P html="Amén."/>
      </Closing>
    </View>
  );
}

export function CoronillaSanMiguel() {
  return (
    <View>
      <Title>Coronilla a San Miguel Arcángel</Title>
      {sub('En honor de los nueve coros de los ángeles')}
      <CrossLine text="En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."/>
      <P html="Se reza con un rosario normal, si es posible ante una imagen de San Miguel. Después de cada una de las nueve salutaciones se reza un Padrenuestro y tres Avemarías."/>
      <Note label="Oración de apertura" html={`${red('℣.')} Dios mío, ven en mi auxilio.<br />${red('℟.')} Señor, date prisa en socorrerme.<br />Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.`}/>
      <Title>Los nueve coros de los ángeles</Title>
      {salutations.map((salutation, index) => (
        <Numbered key={salutation.choir} marker={String(index + 1)}>
          <Text selectable style={{fontFamily: fonts.bold, fontSize: 16, color: RUBRIC_COLOR}}>{salutation.choir}</Text>
          <P html={salutation.prayer}/>
          <P html="<i>1 Padrenuestro · 3 Avemarías</i>" style={{opacity: 0.7}}/>
        </Numbered>
      ))}
      <Note label="Al terminar" html="Se rezan cuatro Padrenuestros: el primero a San Miguel, el segundo a San Gabriel, el tercero a San Rafael y el cuarto a nuestro Ángel Custodio."/>
      <Closing title="Antífona y oración final">
        <P html="Gloriosísimo príncipe San Miguel arcángel, cabeza y jefe de los ejércitos celestiales, depositario de las almas, vencedor de los espíritus rebeldes, doméstico en la real morada de Dios, nuestra guía admirable después de Jesucristo, y de excelencia y virtud sobrehumanas, dignaos librar de todo mal a todos los que acudimos a Vos con confianza, y haced por medio de vuestra protección incomparable que adelantemos cada día en servir fielmente a nuestro Dios."/>
        <P html={`${red('℣.')} Rogad por nosotros, oh gloriosísimo San Miguel arcángel, príncipe de la Iglesia de Jesucristo.<br />${red('℟.')} Para que seamos dignos de alcanzar sus promesas.`}/>
        <P html={`${red('Oremos:')} Omnipotente y sempiterno Dios, que con un prodigio de bondad y misericordia para la salvación de todos los hombres elegisteis por príncipe de vuestra Iglesia al gloriosísimo San Miguel arcángel; os suplicamos nos hagáis dignos de que con su benéfica protección nos libre de todos nuestros enemigos, para que ninguno de ellos nos moleste en la hora de nuestra muerte, sino que seamos conducidos por él a la presencia de vuestra divina Majestad. Por los méritos de Nuestro Señor Jesucristo. Amén.`}/>
      </Closing>
    </View>
  );
}

export function TreintenaSanJose() {
  const theme = useTheme();
  return (
    <View>
      <Title>Treintena a San José</Title>
      {sub('Versión moderna · Treinta días de confianza en San José')}
      <P html="¡Amado San José! Desde mi pequeñez y dolor y ansiedad, te contemplo con emoción y alegría en el cielo, donde resides con los Bienaventurados, pero también como padre de los huérfanos en la tierra, alegría de los tristes, amparo de los desvalidos, gozo y amor de tus devotos ante el trono de Dios."/>
      <P html="Por eso yo, pobre, desvalido, frágil y necesitado, te dirijo hoy y siempre mis tristezas y alegrías, mis ruegos y súplicas, mis arrepentimientos y mis esperanzas; y hoy especialmente traigo ante tu imagen un sufrimiento que consolar, un mal que remediar, una desgracia que impedir, una necesidad que resolver, una gracia que obtener para mí y para mis seres queridos."/>
      <P html="Y para animarte aún más a oírme y obtenérmelo, te lo pediré durante estos treinta días, urgente y confiadamente, recordando los hitos que en tu vida marcaron tu fidelidad a toda prueba, y que son los motivos que tengo para esperar que no demores en responder a nuestra necesidad."/>
      {petitions.map((petition, index) => (
        <View key={index} style={{flexDirection: 'row', gap: 8}}>
          <Text style={{color: theme.primary, fontFamily: fonts.bold}}>{index + 1}.</Text>
          <View style={{flex: 1}}><P html={petition}/></View>
        </View>
      ))}
      <Closing>
        <P html="¡Oh mi buen San José! Yo, inspirado en la fe de la Santa Iglesia y en comunión con el sentir universal del pueblo cristiano, siento en mí la confiada fuerza, que me alienta a pedirte, suplicarte y esperar me obtengas de Dios la gracia que voy a poner ante esta imagen en la tierra y ante tu trono en el Cielo: la espero, Santo Patriarca."/>
        <P html="<i>Aquí, levantado el corazón a lo alto, se pide al Santo la gracia que se desea.</i>" style={{opacity: 0.7}}/>
      </Closing>
    </View>
  );
}
