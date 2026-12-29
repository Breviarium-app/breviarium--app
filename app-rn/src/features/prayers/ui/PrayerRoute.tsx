import {Redirect} from 'expo-router';
import {useDay} from '../queries';
import {EvangeliumPage} from './EvangeliumPage';
import {CompletoriumPage, IntermediumPage, LaudesPage, OfficiumPage, VesperaePage} from './hours';

/** Renders the prayer for `hour` on `iso` (YYYY-MM-DD) or, without a date, on the day browsed from Home. */
export function PrayerRoute({hour, iso}: {hour?: string; iso?: string}) {
  const date = useDay(iso);
  switch (hour) {
    case 'laudes': return <LaudesPage date={date}/>;
    case 'vesperae': return <VesperaePage date={date}/>;
    case 'tertia':
    case 'sexta':
    case 'nona': return <IntermediumPage date={date} hour={hour}/>;
    case 'officium': return <OfficiumPage date={date}/>;
    case 'completorium': return <CompletoriumPage date={date}/>;
    case 'evangelium':
    case 'evangelium-lectiones': return <EvangeliumPage date={date}/>;
    default: return <Redirect href="/home"/>;
  }
}
