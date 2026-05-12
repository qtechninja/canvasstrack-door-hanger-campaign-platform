import { useRef, useCallback } from 'react';

// Austin, TX coordinate space
const LAT_MIN = 30.22, LAT_MAX = 30.42;
const LNG_MIN = -97.82, LNG_MAX = -97.68;
const W = 1000, H = 700;

function latToY(lat) { return ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H; }
function lngToX(lng) { return ((lng - LNG_MIN) / (LNG_MAX - LNG_MIN)) * W; }
function svgToLat(y) { return LAT_MAX - (y / H) * (LAT_MAX - LAT_MIN); }
function svgToLng(x) { return LNG_MIN + (x / W) * (LNG_MAX - LNG_MIN); }

const ZONE_COLORS = {
  active: '#2563EB',
  completed: '#059669',
  paused: '#D97706',
  draft: '#6B7280',
};

// Static Austin street layout (simplified)
const MAJOR_ROADS = [
  // I-35 (N-S at ~lng -97.735)
  { x1: lngToX(-97.735), y1: 0, x2: lngToX(-97.735), y2: H, width: 3, color: '#d1d5db' },
  // MoPac/Loop 1 (N-S at ~lng -97.773)
  { x1: lngToX(-97.773), y1: 0, x2: lngToX(-97.773), y2: H, width: 3, color: '#d1d5db' },
  // US-183 (diagonal)
  { x1: lngToX(-97.80), y1: latToY(30.40), x2: lngToX(-97.72), y2: latToY(30.26), width: 2.5, color: '#d1d5db' },
  // Ben White Blvd (E-W at lat ~30.232)
  { x1: 0, y1: latToY(30.232), x2: W, y2: latToY(30.232), width: 2.5, color: '#d1d5db' },
  // MLK Jr Blvd (E-W at lat ~30.284)
  { x1: lngToX(-97.773), y1: latToY(30.284), x2: lngToX(-97.710), y2: latToY(30.284), width: 2, color: '#d1d5db' },
  // 51st St (E-W at lat ~30.303)
  { x1: lngToX(-97.780), y1: latToY(30.303), x2: lngToX(-97.710), y2: latToY(30.303), width: 2, color: '#d1d5db' },
  // Rundberg Ln (E-W at lat ~30.357)
  { x1: 0, y1: latToY(30.357), x2: W, y2: latToY(30.357), width: 2, color: '#d1d5db' },
  // Airport Blvd (diagonal)
  { x1: lngToX(-97.750), y1: latToY(30.26), x2: lngToX(-97.720), y2: latToY(30.305), width: 2, color: '#d1d5db' },
  // S Congress (N-S at ~lng -97.750)
  { x1: lngToX(-97.750), y1: latToY(30.26), x2: lngToX(-97.750), y2: latToY(30.22), width: 2, color: '#d1d5db' },
  // Lamar Blvd (N-S at ~lng -97.760)
  { x1: lngToX(-97.760), y1: 0, x2: lngToX(-97.760), y2: H, width: 2, color: '#d1d5db' },
];

// Grid of minor roads (streets every ~0.01 degrees)
function makeGrid() {
  const lines = [];
  for (let lat = 30.22; lat <= 30.42; lat += 0.01) {
    const y = latToY(lat);
    lines.push({ x1: 0, y1: y, x2: W, y2: y, width: 0.5, color: '#e5e7eb' });
  }
  for (let lng = -97.82; lng <= -97.68; lng += 0.01) {
    const x = lngToX(lng);
    lines.push({ x1: x, y1: 0, x2: x, y2: H, width: 0.5, color: '#e5e7eb' });
  }
  return lines;
}

const GRID_LINES = makeGrid();

function polygonPoints(coords) {
  if (!coords || !coords.length) return '';
  return coords.map(([lat, lng]) => `${lngToX(lng)},${latToY(lat)}`).join(' ');
}

export default function SimulatedMap({
  zones = [],
  workerPins = [],
  drawingPoints = [],
  onMapClick,
  interactive = false,
  height = '500px',
  showLabels = true,
}) {
  const svgRef = useRef(null);

  const handleClick = useCallback((e) => {
    if (!interactive || !onMapClick) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const svgX = (e.clientX - rect.left) * scaleX;
    const svgY = (e.clientY - rect.top) * scaleY;
    onMapClick(svgToLat(svgY), svgToLng(svgX));
  }, [interactive, onMapClick]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-[#EDF1F4]" style={{ height }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className={`w-full h-full ${interactive ? 'cursor-crosshair' : ''}`}
        onClick={handleClick}
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Map background */}
        <rect width={W} height={H} fill="#EDF1F4" />

        {/* Park areas */}
        <polygon points={`${lngToX(-97.775)},${latToY(30.270)} ${lngToX(-97.760)},${latToY(30.270)} ${lngToX(-97.760)},${latToY(30.254)} ${lngToX(-97.775)},${latToY(30.254)}`} fill="#C8E6C9" opacity="0.7" />
        <polygon points={`${lngToX(-97.772)},${latToY(30.285)} ${lngToX(-97.764)},${latToY(30.285)} ${lngToX(-97.764)},${latToY(30.278)} ${lngToX(-97.772)},${latToY(30.278)}`} fill="#C8E6C9" opacity="0.6" />
        <polygon points={`${lngToX(-97.730)},${latToY(30.310)} ${lngToX(-97.715)},${latToY(30.310)} ${lngToX(-97.715)},${latToY(30.298)} ${lngToX(-97.730)},${latToY(30.298)}`} fill="#C8E6C9" opacity="0.6" />

        {/* Lady Bird Lake */}
        <ellipse cx={lngToX(-97.757)} cy={latToY(30.248)} rx={lngToX(-97.730) - lngToX(-97.757)} ry={latToY(30.243) - latToY(30.248)} fill="#BAD8EE" opacity="0.85" />

        {/* Street grid */}
        {GRID_LINES.map((l, i) => (
          <line key={`g${i}`} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={l.color} strokeWidth={l.width} />
        ))}

        {/* Major roads */}
        {MAJOR_ROADS.map((r, i) => (
          <line key={`r${i}`} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={r.color} strokeWidth={r.width} />
        ))}

        {/* Campaign zone polygons */}
        {zones.map((zone) => {
          let coords;
          try { coords = typeof zone.polygon === 'string' ? JSON.parse(zone.polygon) : zone.polygon; } catch { coords = []; }
          if (!coords.length) return null;
          const color = zone.color || ZONE_COLORS[zone.status] || '#6B7280';
          const pts = polygonPoints(coords);
          const centLat = coords.reduce((s, c) => s + c[0], 0) / coords.length;
          const centLng = coords.reduce((s, c) => s + c[1], 0) / coords.length;
          return (
            <g key={zone.id}>
              <polygon points={pts} fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" strokeLinejoin="round" />
              {showLabels && zone.name && (
                <text
                  x={lngToX(centLng)} y={latToY(centLat)}
                  fill={color} fontSize="11" fontWeight="600"
                  textAnchor="middle" dominantBaseline="middle"
                  style={{ filter: 'drop-shadow(0px 1px 2px rgba(255,255,255,0.9))' }}
                >
                  {zone.name.length > 18 ? zone.name.slice(0, 16) + '…' : zone.name}
                </text>
              )}
            </g>
          );
        })}

        {/* Drawing in-progress points */}
        {drawingPoints.length > 1 && (
          <polyline
            points={drawingPoints.map(([lat, lng]) => `${lngToX(lng)},${latToY(lat)}`).join(' ')}
            fill="none" stroke="#2563EB" strokeWidth="2" strokeDasharray="6,3"
          />
        )}
        {drawingPoints.length >= 3 && (
          <line
            x1={lngToX(drawingPoints[drawingPoints.length - 1][1])} y1={latToY(drawingPoints[drawingPoints.length - 1][0])}
            x2={lngToX(drawingPoints[0][1])} y2={latToY(drawingPoints[0][0])}
            stroke="#2563EB" strokeWidth="1.5" strokeDasharray="6,3" opacity="0.5"
          />
        )}
        {drawingPoints.map(([lat, lng], i) => (
          <circle key={i} cx={lngToX(lng)} cy={latToY(lat)} r="5" fill="#2563EB" stroke="white" strokeWidth="2" />
        ))}

        {/* Worker pins */}
        {workerPins.map((pin, i) => (
          <g key={pin.workerId || i} transform={`translate(${lngToX(pin.lng)}, ${latToY(pin.lat)})`}>
            <circle r="14" fill="#2563EB" fillOpacity="0.15">
              <animate attributeName="r" values="10;16;10" dur="2s" repeatCount="indefinite" />
              <animate attributeName="fill-opacity" values="0.2;0;0.2" dur="2s" repeatCount="indefinite" />
            </circle>
            <circle r="8" fill="#2563EB" stroke="white" strokeWidth="2" />
            <text x="0" y="0" textAnchor="middle" dominantBaseline="middle" fontSize="9" fill="white" fontWeight="bold">
              {(pin.name || 'W').charAt(0)}
            </text>
          </g>
        ))}

        {/* Interactive helper text */}
        {interactive && drawingPoints.length === 0 && (
          <text x={W / 2} y={H - 20} textAnchor="middle" fill="#6B7280" fontSize="13">
            Click on the map to start drawing your campaign zone
          </text>
        )}
      </svg>

      {/* Map attribution */}
      <div className="absolute bottom-2 left-2 text-[10px] text-gray-400 bg-white/70 rounded px-1">
        Austin, TX · Demo Map
      </div>
    </div>
  );
}
