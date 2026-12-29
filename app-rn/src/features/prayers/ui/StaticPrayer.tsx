import {Fragment} from 'react';
import {Text, View} from 'react-native';
import {CrossLine, LatinSelector, P, Title} from '@/components/prayer/blocks';
import {RichText} from '@/components/RichText';
import {useSettings} from '@/features/settings/settingsStore';
import {type TFunction, useT} from '@/i18n';
import {RUBRIC_COLOR} from '@/theme/themes';
import {formatText} from '../formatText';
import type {Block} from '../staticPrayerData';

/** Replaces the `{{t:key}}` / `{{f:key}}` placeholders of the generated prayer data with the translations. */
export const resolve = (html: string, t: TFunction) =>
  html.replace(/\{\{([tf]):([\w.]+)}}/g, (_, mode: string, key: string) => (mode === 'f' ? formatText(t(key)) : t(key)));

function Blocks({blocks, t}: {blocks: Block[]; t: TFunction}) {
  const {latinPrayers} = useSettings();
  return (
    <Fragment>
      {blocks.map((block, index) => {
        if ('h' in block) return <Title key={index}>{resolve(block.h, t).replace(/<[^>]+>/g, '')}</Title>;
        if ('cross' in block) return <CrossLine key={index} text={resolve(block.cross, t).replace(/<\/?small>/g, '')}/>;
        if ('sel' in block) return <LatinSelector key={index}/>;
        if ('es' in block) return <Blocks key={index} blocks={latinPrayers === 'es' ? block.es : block.la} t={t}/>;
        const html = resolve(block.p, t);
        if (block.sub) return <P key={index} html={`<i>${html.replace(/<\/?i>/g, '')}</i>`}/>;
        return <P key={index} html={block.red ? `<span class="title-color">${html}</span>` : html}/>;
      })}
    </Fragment>
  );
}

/** A fixed prayer described as blocks of data. */
export function StaticPrayer({blocks}: {blocks: Block[]}) {
  const {t} = useT();
  return <View><Blocks blocks={blocks} t={t}/></View>;
}

/** Closing box with a cross, as the Vue prayers had at the end. */
export function Closing({title, children}: {title?: string; children: React.ReactNode}) {
  return (
    <View style={{marginTop: 16}}>
      <Text style={{color: RUBRIC_COLOR, textAlign: 'center', fontSize: 24}}>†</Text>
      {title ? <Title>{title}</Title> : null}
      {children}
    </View>
  );
}

export {RichText};
