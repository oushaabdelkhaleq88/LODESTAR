import TrafficMap from './TrafficMap';

/** Hero map: how navigation works today (the same fastest route for everyone). */
export default function GoogleMapLayout({ lang }) {
  return <TrafficMap mode="single" lang={lang} />;
}