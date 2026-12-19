import TrafficMap from './TrafficMap';

/** Demo map: the same roads and demand, routed by LodeStar. */
export default function MapView2({ lang }) {
  return <TrafficMap mode="lodestar" lang={lang} carControl hideZoom />;
}