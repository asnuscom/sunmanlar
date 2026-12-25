import React from 'react';
import { Compass, Info } from 'lucide-react';

/**
 * FamilySearch tarzı 4 Kuşaklı Yelpaze Şecere (Fan Chart)
 * Seçili kişiyi merkeze alır; Anne-Baba, Dedeler-Nineler ve Büyük Dedeler-Nineleri yarım daire dilimlerde gösterir.
 */
export default function FanChartViewer({ focusPerson, personsMap, onSelectPerson, onOpenDetails }) {
  if (!focusPerson) return null;

  // Build 4 generations of ancestors (levels 1, 2, 3)
  const getAncestors = (person) => {
    const f = person?.fatherId ? personsMap[person.fatherId] : null;
    const m = person?.motherId ? personsMap[person.motherId] : null;

    const ff = f?.fatherId ? personsMap[f.fatherId] : null;
    const fm = f?.motherId ? personsMap[f.motherId] : null;
    const mf = m?.fatherId ? personsMap[m.fatherId] : null;
    const mm = m?.motherId ? personsMap[m.motherId] : null;

    const gen3 = [
      ff?.fatherId ? personsMap[ff.fatherId] : null,
      ff?.motherId ? personsMap[ff.motherId] : null,
      fm?.fatherId ? personsMap[fm.fatherId] : null,
      fm?.motherId ? personsMap[fm.motherId] : null,
      mf?.fatherId ? personsMap[mf.fatherId] : null,
      mf?.motherId ? personsMap[mf.motherId] : null,
      mm?.fatherId ? personsMap[mm.fatherId] : null,
      mm?.motherId ? personsMap[mm.motherId] : null,
    ];

    return {
      gen1: [f, m],
      gen2: [ff, fm, mf, mm],
      gen3
    };
  };

  const { gen1, gen2, gen3 } = getAncestors(focusPerson);

  const cx = 400;
  const cy = 380;

  const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = ((angleInDegrees - 180) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians)
    };
  };

  const describeArcSegment = (innerR, outerR, startAngle, endAngle) => {
    const p1 = polarToCartesian(cx, cy, outerR, startAngle);
    const p2 = polarToCartesian(cx, cy, outerR, endAngle);
    const p3 = polarToCartesian(cx, cy, innerR, endAngle);
    const p4 = polarToCartesian(cx, cy, innerR, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
    return [
      `M ${p1.x} ${p1.y}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x} ${p2.y}`,
      `L ${p3.x} ${p3.y}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x} ${p4.y}`,
      'Z'
    ].join(' ');
  };

  const renderRing = (list, innerR, outerR, palette) => {
    const step = 180 / list.length;
    return list.map((person, idx) => {
      const startAngle = idx * step;
      const endAngle = (idx + 1) * step;
      const midAngle = (startAngle + endAngle) / 2;
      const midR = (innerR + outerR) / 2;
      const labelPos = polarToCartesian(cx, cy, midR, midAngle);
      const fill = person
        ? (person.gender === 'male' ? palette.male : palette.female)
        : '#f5f5f4';
      const stroke = person ? '#ffffff' : '#e7e5e4';

      const displayName = person
        ? `${person.firstName}${person.lastName ? ' ' + person.lastName[0] + '.' : ''}`
        : '—';

      return (
        <g
          key={`${innerR}-${idx}`}
          onClick={() => person && onSelectPerson && onSelectPerson(person)}
          className={person ? 'cursor-pointer transition-opacity hover:opacity-85' : ''}
        >
          <path d={describeArcSegment(innerR, outerR, startAngle, endAngle)} fill={fill} stroke={stroke} strokeWidth="2" />
          <text
            x={labelPos.x}
            y={labelPos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={person ? '#1c1917' : '#a8a29e'}
            fontSize={list.length === 8 ? '10' : list.length === 4 ? '11.5' : '13'}
            fontWeight={person ? '700' : '400'}
            transform={`rotate(${midAngle - 90}, ${labelPos.x}, ${labelPos.y})`}
          >
            {displayName.length > 15 ? displayName.slice(0, 14) + '…' : displayName}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-stone-200 shadow-sm p-4 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-stone-900">Yelpaze Şecere (Fan Chart)</h3>
            <p className="text-[11px] text-stone-500">
              <strong>{focusPerson.firstName} {focusPerson.lastName}</strong> merkezli 4 kuşak ata haritası
            </p>
          </div>
        </div>
        <div className="text-[11px] text-stone-500 flex items-center gap-1.5 bg-stone-50 px-3 py-1 rounded-full border border-stone-200">
          <Info className="w-3.5 h-3.5 text-amber-600" />
          <span>Herhangi bir ataya tıklayarak merkeze alabilirsiniz</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto flex justify-center">
        <svg viewBox="0 0 800 420" className="w-full max-w-3xl h-auto select-none">
          {/* Gen 3 (Büyük Dedeler / Nineler) */}
          {renderRing(gen3, 255, 345, { male: '#dbeafe', female: '#fce7f3' })}
          {/* Gen 2 (Dedeler / Nineler) */}
          {renderRing(gen2, 175, 253, { male: '#bfdbfe', female: '#fbcfe8' })}
          {/* Gen 1 (Anne / Baba) */}
          {renderRing(gen1, 95, 173, { male: '#93c5fd', female: '#f9a8d4' })}

          {/* Center Focus Person */}
          <g
            onClick={() => onOpenDetails && onOpenDetails(focusPerson)}
            className="cursor-pointer hover:opacity-90 transition-opacity"
          >
            <circle cx={cx} cy={cy} r="88" fill="#d97706" stroke="#ffffff" strokeWidth="4" />
            <text x={cx} y={cy - 10} textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="800">
              {focusPerson.firstName}
            </text>
            <text x={cx} y={cy + 10} textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="700">
              {focusPerson.lastName}
            </text>
            <text x={cx} y={cy + 30} textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="600">
              Detay için tıkla
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
