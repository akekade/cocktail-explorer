import { useEffect, useMemo, useRef, useState } from 'react';
import { geoAlbersUsa, geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { feature, mesh } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import worldTopo from 'world-atlas/countries-50m.json';
import usTopo from 'us-atlas/states-10m.json';
import { COUNTRY_BY_NUMERIC, STATE_BY_FIPS, placeName, type Place } from '../../data/places';
import type { PlaceCount } from '../../lib/origins';

type Props = {
  counts: Record<string, PlaceCount>;
  place: Place | null;
  /** null returns to the world view. */
  onSelect: (place: Place | null) => void;
};

type GeoFeature = Feature<Geometry, { name: string }>;

const world = worldTopo as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const us = usTopo as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>;

// Antarctica takes a lot of room and has no drinks.
const COUNTRY_FEATURES = (feature(world, world.objects.countries) as FeatureCollection<Geometry, { name: string }>).features.filter((f) => f.id !== '010');
const COUNTRY_BORDERS = mesh(world, world.objects.countries, (a, b) => a !== b);
const STATE_FEATURES = (feature(us, us.objects.states) as FeatureCollection<Geometry, { name: string }>).features.filter((f) => STATE_BY_FIPS[String(f.id)]);
const STATE_BORDERS = mesh(us, us.objects.states, (a, b) => a !== b);

/** What a map feature means in drink-data terms. */
function placeOf(f: GeoFeature, level: 'world' | 'us'): Place {
  if (level === 'us') {
    const region = STATE_BY_FIPS[String(f.id)];
    return { country: 'US', region, name: placeName('US', region) };
  }
  const code = COUNTRY_BY_NUMERIC[String(f.id)];
  // a few disputed territories in the atlas have no id, so fall back to the name
  return code ? { country: code, name: placeName(code) } : { country: `n:${f.id ?? f.properties.name}`, name: f.properties.name };
}

const keyOf = (p: Place) => (p.region ? `${p.country}-${p.region}` : p.country);

export default function WorldMap({ counts, place, onSelect }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [size, setSize] = useState({ w: 800, h: 500 });
  const [transform, setTransform] = useState<ZoomTransform>(zoomIdentity);
  const [hover, setHover] = useState<{ place: Place; x: number; y: number } | null>(null);
  const level: 'world' | 'us' = place?.country === 'US' ? 'us' : 'world';

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const features = level === 'us' ? STATE_FEATURES : COUNTRY_FEATURES;
  const borders = level === 'us' ? STATE_BORDERS : COUNTRY_BORDERS;

  const path = useMemo(() => {
    const pad = 12;
    const extent: [[number, number], [number, number]] = [
      [pad, pad],
      [size.w - pad, size.h - pad],
    ];
    const fc = { type: 'FeatureCollection' as const, features };
    const projection: GeoProjection = level === 'us' ? geoAlbersUsa().fitExtent(extent, fc) : geoNaturalEarth1().fitExtent(extent, fc);
    return geoPath(projection);
  }, [size, level, features]);

  const shapes = useMemo(() => features.map((f) => ({ f, d: path(f) ?? '', place: placeOf(f, level) })), [features, path, level]);

  // zoom & pan
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, level === 'us' ? 6 : 14])
      .translateExtent([
        [0, 0],
        [size.w, size.h],
      ])
      .clickDistance(5)
      .on('zoom', (e) => setTransform(e.transform));
    zoomRef.current = z;
    const sel = select(svg).call(z);
    sel.call(z.transform, zoomIdentity);
    return () => void sel.on('.zoom', null);
  }, [size, level]);

  const zoomBy = (k: number) => {
    const svg = svgRef.current;
    if (svg && zoomRef.current) select(svg).call(zoomRef.current.scaleBy, k);
  };

  const selectedKey = place ? keyOf(place) : null;

  return (
    <div className="map" ref={wrap}>
      <svg ref={svgRef} width={size.w} height={size.h} role="img" aria-label={level === 'us' ? 'Map of US states' : 'World map'}>
        <rect className="map-sea" width={size.w} height={size.h} />
        <g transform={transform.toString()}>
          {shapes.map(({ d, place: p }, i) => {
            const k = keyOf(p);
            const c = counts[k];
            const tone = c?.library ? 'lib' : c?.extras ? 'extra' : 'none';
            return (
              <path
                // atlas ids aren't unique (Australia and Ashmore & Cartier share one); the feature list per level is fixed
                key={`${level}:${i}`}
                d={d}
                className={`geo ${tone} ${k === selectedKey ? 'sel' : ''}`}
                onClick={() => onSelect(p)}
                onMouseMove={(e) => {
                  const r = wrap.current!.getBoundingClientRect();
                  setHover({ place: p, x: e.clientX - r.left, y: e.clientY - r.top });
                }}
                onMouseLeave={() => setHover(null)}
                aria-label={p.name}
              />
            );
          })}
          <path className="geo-borders" d={path(borders) ?? ''} />
        </g>
      </svg>

      <div className="map-toolbar">
        {level === 'us' ? (
          <button className="btn small" onClick={() => onSelect({ country: 'US', name: 'United States' })} disabled={!place?.region}>
            All of the US
          </button>
        ) : (
          <span className="map-title">Drinks of the World</span>
        )}
        {level === 'us' && (
          <button className="btn small" onClick={() => onSelect(null)}>
            ← World map
          </button>
        )}
      </div>

      <div className="map-zoom">
        <button className="btn small" aria-label="Zoom in" onClick={() => zoomBy(1.6)}>
          +
        </button>
        <button className="btn small" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.6)}>
          −
        </button>
      </div>

      <div className="map-legend">
        <span>
          <i className="lg lib" /> In your library
        </span>
        <span>
          <i className="lg extra" /> Famous drinks to discover
        </span>
      </div>

      {hover && (
        <div className="map-tip" style={{ transform: `translate(${hover.x + 14}px, ${hover.y + 14}px)` }}>
          <b>{hover.place.name}</b>
          <TipCount c={counts[keyOf(hover.place)]} />
          {level === 'world' && hover.place.country === 'US' && <span className="muted">Click to see states</span>}
        </div>
      )}
    </div>
  );
}

function TipCount({ c }: { c?: PlaceCount }) {
  if (!c || (!c.library && !c.extras)) return <span className="muted">No drinks yet</span>;
  return (
    <span className="muted">
      {[c.library && `${c.library} in your library`, c.extras && `${c.extras} more to discover`].filter(Boolean).join(' · ')}
    </span>
  );
}
