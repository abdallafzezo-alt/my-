import React, { useState } from 'react';
import { Maximize2, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { DiagramType } from '../types/curriculum';

interface DiagramFrameProps {
  diagramType: DiagramType;
  title: string;
  caption: string;
}

const ERDSymbolsSVG: React.FC = () => (
  <svg viewBox="0 0 760 410" className="w-full h-auto" role="img" aria-label="جدول رموز مخطط الكيانات والعلاقات ERD">
    <rect x="8" y="8" width="744" height="394" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    {/* Header */}
    <rect x="8" y="8" width="744" height="44" rx="14" fill="#6D28D9" />
    <text x="640" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">الرمز</text>
    <text x="430" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">الاسم</text>
    <text x="190" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">المعنى في مخطط ERD</text>

    {[
      { name: 'Entity', meaning: 'يعبر عن كيان قوي', draw: <rect x="595" y="64" width="90" height="28" rx="3" fill="none" stroke="#6D28D9" strokeWidth="2.2" /> },
      {
        name: 'Weak Entity',
        meaning: 'يعبر عن كيان ضعيف',
        draw: (
          <g>
            <rect x="592" y="106" width="96" height="30" rx="3" fill="none" stroke="#881337" strokeWidth="2" />
            <rect x="597" y="111" width="86" height="20" rx="2" fill="none" stroke="#881337" strokeWidth="1.6" />
          </g>
        ),
      },
      {
        name: 'Relation',
        meaning: 'تعبر عن العلاقات بين الكيانات',
        draw: <polygon points="640,147 684,164 640,181 596,164" fill="none" stroke="#059669" strokeWidth="2.2" />,
      },
      {
        name: 'Weak Relation',
        meaning: 'تعبر عن علاقة ضعيفة',
        draw: (
          <g>
            <polygon points="640,189 688,208 640,227 592,208" fill="none" stroke="#881337" strokeWidth="1.8" />
            <polygon points="640,194 679,208 640,222 601,208" fill="none" stroke="#881337" strokeWidth="1.5" />
          </g>
        ),
      },
      {
        name: 'Attribute',
        meaning: 'تعبر عن الخصائص والصفات',
        draw: <ellipse cx="640" cy="252" rx="44" ry="15" fill="none" stroke="#6D28D9" strokeWidth="2.2" />,
      },
      {
        name: 'Multivalued Attribute',
        meaning: 'خاصية متعددة القيم',
        draw: (
          <g>
            <ellipse cx="640" cy="296" rx="46" ry="16" fill="none" stroke="#6D28D9" strokeWidth="2" />
            <ellipse cx="640" cy="296" rx="39" ry="11" fill="none" stroke="#6D28D9" strokeWidth="1.6" />
          </g>
        ),
      },
      {
        name: 'Key Attribute',
        meaning: 'خاصية تمثل المفتاح الرئيسي (Primary Key)',
        draw: (
          <g>
            <ellipse cx="640" cy="340" rx="44" ry="15" fill="none" stroke="#059669" strokeWidth="2.2" />
            <line x1="616" y1="344" x2="664" y2="344" stroke="#059669" strokeWidth="2.2" />
          </g>
        ),
      },
      {
        name: 'Foreign Key',
        meaning: 'خاصية تمثل المفتاح الأجنبي (Foreign Key)',
        draw: <ellipse cx="640" cy="382" rx="44" ry="14" fill="none" stroke="#BE123C" strokeWidth="2.2" strokeDasharray="5 4" />,
      },
    ].map((row, i) => {
      const yBase = 82 + i * 43;
      return (
        <g key={row.name}>
          {i > 0 && <line x1="20" y1={56 + i * 43} x2="740" y2={56 + i * 43} stroke="#E2E8F0" strokeOpacity="0.6" />}
          {row.draw}
          <text x="430" y={yBase} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="13.5" fontWeight="700">
            {row.name}
          </text>
          <text x="190" y={yBase} textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontSize="13.5">
            {row.meaning}
          </text>
        </g>
      );
    })}
  </svg>
);

const ERD1to1CitizenSVG: React.FC = () => (
  <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="مخطط ERD علاقة 1:1 بين المواطن وجواز السفر">
    <rect x="6" y="6" width="748" height="258" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#A7F3D0" strokeWidth="1.5" />
    {/* Lines to Citizen Attributes */}
    <line x1="590" y1="108" x2="665" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="108" x2="520" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="152" x2="665" y2="198" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="152" x2="520" y2="198" stroke="#059669" strokeWidth="1.8" />
    {/* Lines to Passport Attributes */}
    <line x1="170" y1="108" x2="240" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="108" x2="100" y2="62" stroke="#059669" strokeWidth="1.8" />
    {/* Main relation connector */}
    <line x1="235" y1="130" x2="525" y2="130" stroke="#059669" strokeWidth="2.2" />

    {/* Cardinalities */}
    <text x="498" y="120" fill="#881337" fontSize="18" fontWeight="800">1</text>
    <text x="252" y="120" fill="#881337" fontSize="18" fontWeight="800">1</text>

    {/* Citizen Entity */}
    <rect x="525" y="108" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="590" y="135" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">مواطن</text>

    {/* Relation Diamond */}
    <polygon points="380,98 442,130 380,162 318,130" className="fill-violet-50 dark:fill-violet-950/70" stroke="#6D28D9" strokeWidth="2.2" />
    <text x="380" y="135" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-200" fontSize="15" fontWeight="700">يمتلك</text>

    {/* Passport Entity */}
    <rect x="105" y="108" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="170" y="135" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">جواز سفر</text>

    {/* Attributes */}
    <ellipse cx="665" cy="50" rx="68" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="665" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">الاسم الأول والأخير</text>

    <ellipse cx="520" cy="50" rx="62" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="520" y="54" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">الرقم القومي (PK)</text>
    <line x1="472" y1="59" x2="568" y2="59" stroke="#6D28D9" strokeWidth="1.6" />

    <ellipse cx="665" cy="212" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="665" y="217" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">العنوان</text>

    <ellipse cx="520" cy="212" rx="58" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="520" y="217" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">تاريخ الميلاد</text>

    <ellipse cx="240" cy="50" rx="56" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="240" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">تاريخ الإصدار</text>

    <ellipse cx="100" cy="50" rx="64" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="100" y="54" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">كود جواز السفر (PK)</text>
    <line x1="48" y1="59" x2="152" y2="59" stroke="#6D28D9" strokeWidth="1.6" />
  </svg>
);

const ERD1to1DeptSVG: React.FC = () => (
  <svg viewBox="0 0 760 220" className="w-full h-auto" role="img" aria-label="مخطط ERD علاقة 1:1 بين الموظف والقسم">
    <rect x="6" y="6" width="748" height="208" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <line x1="590" y1="115" x2="655" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="115" x2="520" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="115" x2="240" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="115" x2="100" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="235" y1="138" x2="525" y2="138" stroke="#059669" strokeWidth="2.2" />

    <text x="498" y="128" fill="#881337" fontSize="18" fontWeight="800">1</text>
    <text x="252" y="128" fill="#881337" fontSize="18" fontWeight="800">1</text>

    <rect x="525" y="116" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="590" y="143" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">موظف</text>

    <polygon points="380,106 442,138 380,170 318,138" className="fill-violet-50 dark:fill-violet-950/70" stroke="#6D28D9" strokeWidth="2.2" />
    <text x="380" y="143" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-200" fontSize="15" fontWeight="700">يدير</text>

    <rect x="105" y="116" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="170" y="143" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">قسم</text>

    <ellipse cx="655" cy="50" rx="56" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="655" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم الموظف</text>

    <ellipse cx="520" cy="50" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="520" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">رقم الهاتف</text>

    <ellipse cx="240" cy="50" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="240" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم القسم</text>

    <ellipse cx="100" cy="50" rx="58" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="100" y="54" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">رقم القسم (PK)</text>
    <line x1="56" y1="59" x2="144" y2="59" stroke="#6D28D9" strokeWidth="1.6" />
  </svg>
);

const ERD1toMEngSVG: React.FC = () => (
  <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="مخطط ERD علاقة 1:M بين القسم والمهندس">
    <rect x="6" y="6" width="748" height="238" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <line x1="590" y1="105" x2="655" y2="58" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="105" x2="520" y2="58" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="105" x2="240" y2="58" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="105" x2="100" y2="58" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="150" x2="170" y2="190" stroke="#059669" strokeWidth="1.8" />
    <line x1="235" y1="128" x2="525" y2="128" stroke="#059669" strokeWidth="2.2" />

    <text x="498" y="118" fill="#881337" fontSize="18" fontWeight="800">1</text>
    <text x="252" y="118" fill="#6D28D9" fontSize="18" fontWeight="800">M</text>

    <rect x="525" y="106" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="590" y="133" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">قسم</text>

    <polygon points="380,96 442,128 380,160 318,128" className="fill-violet-50 dark:fill-violet-950/70" stroke="#6D28D9" strokeWidth="2.2" />
    <text x="380" y="133" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-200" fontSize="15" fontWeight="700">يعمل</text>

    <rect x="105" y="106" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="170" y="133" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">مهندس</text>

    <ellipse cx="655" cy="48" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="655" y="53" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم القسم</text>

    <ellipse cx="520" cy="48" rx="58" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="520" y="52" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">رقم القسم (PK)</text>
    <line x1="476" y1="57" x2="564" y2="57" stroke="#6D28D9" strokeWidth="1.6" />

    <ellipse cx="240" cy="48" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="240" y="53" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم المهندس</text>

    <ellipse cx="100" cy="48" rx="62" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="100" y="52" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">رقم المهندس (PK)</text>
    <line x1="52" y1="57" x2="148" y2="57" stroke="#6D28D9" strokeWidth="1.6" />

    <ellipse cx="170" cy="206" rx="48" ry="18" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="170" y="211" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">السن</text>
  </svg>
);

const ERDMtoMStudentSVG: React.FC = () => (
  <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="مخطط ERD علاقة M:M بين الطالب والمواد الدراسية">
    <rect x="6" y="6" width="748" height="258" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <line x1="590" y1="108" x2="660" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="108" x2="520" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="152" x2="660" y2="198" stroke="#059669" strokeWidth="1.8" />
    <line x1="590" y1="152" x2="520" y2="198" stroke="#059669" strokeWidth="1.8" />

    <line x1="170" y1="108" x2="240" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="108" x2="100" y2="62" stroke="#059669" strokeWidth="1.8" />
    <line x1="170" y1="152" x2="170" y2="198" stroke="#059669" strokeWidth="1.8" />
    <line x1="235" y1="130" x2="525" y2="130" stroke="#059669" strokeWidth="2.2" />

    <text x="496" y="120" fill="#6D28D9" fontSize="18" fontWeight="800">M</text>
    <text x="252" y="120" fill="#6D28D9" fontSize="18" fontWeight="800">M</text>

    <rect x="525" y="108" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="590" y="135" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="16" fontWeight="700">الطالب</text>

    <polygon points="380,98 442,130 380,162 318,130" className="fill-violet-50 dark:fill-violet-950/70" stroke="#6D28D9" strokeWidth="2.2" />
    <text x="380" y="135" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-200" fontSize="15" fontWeight="700">يدرس</text>

    <rect x="105" y="108" width="130" height="44" rx="6" className="fill-emerald-50 dark:fill-emerald-950/60" stroke="#059669" strokeWidth="2.2" />
    <text x="170" y="135" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="15" fontWeight="700">المواد الدراسية</text>

    <ellipse cx="660" cy="50" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="660" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم الطالب</text>

    <ellipse cx="520" cy="50" rx="60" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="520" y="54" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">كود الطالب (PK)</text>
    <line x1="474" y1="59" x2="566" y2="59" stroke="#6D28D9" strokeWidth="1.6" />

    <ellipse cx="660" cy="212" rx="60" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="660" y="217" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">المرحلة الدراسية</text>

    <ellipse cx="520" cy="212" rx="48" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="520" y="217" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">الشعبة</text>

    <ellipse cx="240" cy="50" rx="54" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="240" y="55" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">اسم المادة</text>

    <ellipse cx="100" cy="50" rx="58" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="2" />
    <text x="100" y="54" textAnchor="middle" className="fill-[#6D28D9] dark:fill-violet-300" fontSize="12.5" fontWeight="700">كود المادة (PK)</text>
    <line x1="56" y1="59" x2="144" y2="59" stroke="#6D28D9" strokeWidth="1.6" />

    <ellipse cx="170" cy="212" rx="56" ry="20" className="fill-white dark:fill-[#221D35]" stroke="#059669" strokeWidth="1.8" />
    <text x="170" y="217" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200" fontSize="12.5">عدد الساعات</text>
  </svg>
);

const PalmAnatomySVG: React.FC = () => (
  <svg viewBox="0 0 760 320" className="w-full h-auto" role="img" aria-label="مناطق النمو النشط الأربع في نخلة البلح">
    <rect x="6" y="6" width="748" height="308" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#A7F3D0" strokeWidth="1.5" />
    {/* Soil line */}
    <rect x="20" y="268" width="720" height="34" rx="8" className="fill-amber-100/80 dark:fill-amber-950/40" />
    <line x1="20" y1="268" x2="740" y2="268" stroke="#D97706" strokeWidth="2" />

    {/* Palm Trunk */}
    <path d="M510 268 L520 105 L540 105 L550 268 Z" fill="#92400E" opacity="0.85" />
    {/* Leaf fronds */}
    <path d="M530 105 Q460 50 400 95" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
    <path d="M530 105 Q595 45 655 92" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" />
    <path d="M530 105 Q475 30 430 48" fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />
    <path d="M530 105 Q585 30 630 48" fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" />

    {/* Zone 4: Jummarah (Top) */}
    <circle cx="530" cy="96" r="11" fill="#BE123C" />
    {/* Zone 3: Inflorescence (Leaf axil) */}
    <circle cx="508" cy="122" r="9" fill="#6D28D9" />
    <path d="M508 122 Q486 138 486 155" fill="none" stroke="#6D28D9" strokeWidth="2.5" />
    {/* Zone 2: Aerial Offshoot (Ta'oun) */}
    <circle cx="515" cy="185" r="8" fill="#881337" />
    <path d="M515 185 Q486 175 478 158" fill="none" stroke="#881337" strokeWidth="3" />
    {/* Zone 1: Ground Offshoot (Fasilah) */}
    <path d="M507 268 L486 226 L496 268 Z" fill="#059669" />
    <path d="M494 268 L480 288 M498 268 L504 288" stroke="#78350F" strokeWidth="2" />

    {/* Callout Cards */}
    {[
      { y: 26, color: '#BE123C', title: '٤) في قمة النخلة ← الجمارة', desc: 'البرعم الطرفي للنمو الطولي؛ تضررها يميت النخلة.', lx: 541, ly: 96 },
      { y: 95, color: '#6D28D9', title: '٣) في إبط الأوراق ← النورات الزهرية والسباطات', desc: 'براعم زهرية بسيطة جانبية لإنتاج النورات والثمار.', lx: 499, ly: 122 },
      { y: 164, color: '#881337', title: '٢) على طول الجذع ← الطواعين (الركود)', desc: 'نمو خضري بدون جذور؛ يُجذّر هوائياً ويُسمى «السرطان».', lx: 478, ly: 175 },
      { y: 232, color: '#059669', title: '١) عند سطح التربة ← الفسائل', desc: 'برعم له مجموع جذري مستقل عن الأم ويُستخدم في الإكثار.', lx: 486, ly: 250 },
    ].map((item) => (
      <g key={item.title}>
        <line x1="375" y1={item.y + 26} x2={item.lx} y2={item.ly} stroke={item.color} strokeWidth="1.6" strokeDasharray="4 3" />
        <rect x="26" y={item.y} width="350" height="54" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke={item.color} strokeWidth="1.5" />
        <text x="360" y={item.y + 22} textAnchor="end" fill={item.color} fontSize="13.5" fontWeight="700">{item.title}</text>
        <text x="360" y={item.y + 42} textAnchor="end" className="fill-slate-600 dark:fill-slate-300" fontSize="11.5">{item.desc}</text>
      </g>
    ))}
  </svg>
);

const PalmFruitStagesSVG: React.FC = () => (
  <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="مراحل نمو ثمرة البلح الخمس">
    <rect x="6" y="6" width="748" height="213" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <text x="380" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="15" fontWeight="700">
      التدرج الزمني لمراحل نمو ثمرة البلح (العنبة: Exo · Meso · Endo)
    </text>
    {[
      { name: '١. حبابوك', en: 'Hababook', note: 'بطء النمو · لون كريمي', color: '#E5E7EB', text: '#374151', r: 16 },
      { name: '٢. كمري', en: 'Chemri', note: 'اكتمال الكلوروفيل · استطالة', color: '#10B981', text: '#FFFFFF', r: 21 },
      { name: '٣. خلال', en: 'Khalal', note: 'ملونة · أول مراحل الأكل (زغلول)', color: '#F59E0B', text: '#FFFFFF', r: 24 },
      { name: '٤. رطب', en: 'Rutab', note: 'نضج تام · يقل الماء (سيوي/برحي)', color: '#9D174D', text: '#FFFFFF', r: 23 },
      { name: '٥. تمر', en: 'Dates', note: 'رطوبة <٢٠٪ · سكر ٨٠٪ (مجدول)', color: '#581C87', text: '#FFFFFF', r: 21 },
    ].map((st, idx) => {
      const cx = 665 - idx * 142;
      return (
        <g key={st.name}>
          {idx < 4 && (
            <line x1={cx - 32} y1="102" x2={cx - 110} y2="102" stroke="#8B5CF6" strokeWidth="2" markerEnd="url(#arrow)" />
          )}
          <ellipse cx={cx} cy="102" rx={st.r} ry={st.r * 1.25} fill={st.color} stroke="#6D28D9" strokeWidth="1.2" />
          <text x={cx} y="154" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">{st.name}</text>
          <text x={cx} y="172" textAnchor="middle" className="fill-violet-700 dark:fill-violet-300" fontSize="11">{st.en}</text>
          <text x={cx} y="192" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontSize="10.5">{st.note}</text>
        </g>
      );
    })}
  </svg>
);

const CitrusFruitSVG: React.FC = () => (
  <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="تركيب ثمرة الموالح">
    <rect x="6" y="6" width="748" height="238" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#FDE68A" strokeWidth="1.5" />
    {/* Cross section on right */}
    <circle cx="560" cy="126" r="88" fill="#F97316" />
    <circle cx="560" cy="126" r="76" fill="#FEF3C7" />
    <circle cx="560" cy="126" r="64" fill="#FDBA74" />
    {/* Segments */}
    {Array.from({ length: 8 }).map((_, i) => {
      const angle = (i * 45 * Math.PI) / 180;
      return (
        <line
          key={i}
          x1="560"
          y1="126"
          x2={560 + Math.cos(angle) * 64}
          y2={126 + Math.sin(angle) * 64}
          stroke="#FFFBEB"
          strokeWidth="3"
        />
      );
    })}
    <circle cx="560" cy="126" r="10" fill="#FFFBEB" />

    {/* Labels */}
    {[
      { y: 34, color: '#EA580C', title: '١. الطبقة الخارجية: الفلافيدو (Flavedo)', desc: 'الجزء الملون من القشرة (Exo + جزء من Meso).', lx: 478, ly: 92 },
      { y: 102, color: '#6D28D9', title: '٢. الجزء الداخلي للقشرة: الألبيدو (Albedo)', desc: 'الجزء الأبيض الإسفنجي من الـ Meso (باقي القشرة).', lx: 490, ly: 126 },
      { y: 170, color: '#059669', title: '٣. الطبقة الداخلية: العصوص (الكرابل)', desc: 'تحتوي على أكياس عصيرية وتحتوي على البذور.', lx: 520, ly: 156 },
    ].map((lbl) => (
      <g key={lbl.title}>
        <line x1="406" y1={lbl.y + 24} x2={lbl.lx} y2={lbl.ly} stroke={lbl.color} strokeWidth="2" />
        <rect x="26" y={lbl.y} width="380" height="52" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke={lbl.color} strokeWidth="1.5" />
        <text x="392" y={lbl.y + 21} textAnchor="end" fill={lbl.color} fontSize="13.5" fontWeight="700">{lbl.title}</text>
        <text x="392" y={lbl.y + 40} textAnchor="end" className="fill-slate-600 dark:fill-slate-300" fontSize="12">{lbl.desc}</text>
      </g>
    ))}
  </svg>
);

const SemenChartSVG: React.FC = () => (
  <svg viewBox="0 0 760 250" className="w-full h-auto" role="img" aria-label="أحجام القذفات وتركيز الحيوانات المنوية">
    <rect x="6" y="6" width="748" height="238" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <text x="380" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14.5" fontWeight="700">
      مقارنة حجم القذفة (سم³) مقابل تركيز الحيوانات المنوية (× ١٠⁶ / سم³)
    </text>
    {[
      { animal: 'الثور', vol: '7 سم³', conc: '1000 × 10⁶', barW: 110, color: '#6D28D9' },
      { animal: 'الكبش', vol: '1 سم³', conc: '3000 × 10⁶', barW: 320, color: '#059669' },
      { animal: 'الخنزير', vol: '250 سم³', conc: '300 × 10⁶', barW: 40, color: '#881337' },
      { animal: 'الديك', vol: '0.8 سم³', conc: '3600 × 10⁶', barW: 390, color: '#7C3AED' },
    ].map((row, idx) => {
      const y = 68 + idx * 42;
      return (
        <g key={row.animal}>
          <text x="710" y={y + 18} textAnchor="end" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">{row.animal}</text>
          <text x="615" y={y + 18} textAnchor="end" className="fill-slate-600 dark:fill-slate-300" fontSize="12.5">{row.vol}</text>
          <rect x={520 - row.barW} y={y + 3} width={row.barW} height="22" rx="6" fill={row.color} />
          <text x={510 - row.barW} y={y + 18} textAnchor="end" fill={row.color} fontSize="12.5" fontWeight="700">{row.conc}</text>
        </g>
      );
    })}
  </svg>
);

const AIStepsSVG: React.FC = () => (
  <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="خطوات التلقيح الصناعي الست ووسائل الحفظ">
    <rect x="6" y="6" width="748" height="258" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    {/* Storage methods */}
    <text x="380" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">
      وسائل حفظ السائل المنوي الثلاث
    </text>
    {[
      { title: 'الثلاجة', temp: '٥° مئوية', dur: 'يوم واحد تقريباً', color: '#059669', x: 520 },
      { title: 'الثلج الجاف', temp: '-٧٩° مئوية', dur: 'تصل إلى أسبوع', color: '#6D28D9', x: 280 },
      { title: 'النيتروجين السائل', temp: '-١٩٥ إلى -١٩٦°م', dur: 'شهور أو سنوات', color: '#881337', x: 40 },
    ].map((s) => (
      <g key={s.title}>
        <rect x={s.x} y="48" width="200" height="72" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke={s.color} strokeWidth="1.8" />
        <text x={s.x + 100} y="71" textAnchor="middle" fill={s.color} fontSize="13.5" fontWeight="700">{s.title}</text>
        <text x={s.x + 100} y="92" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="13" fontWeight="700">{s.temp}</text>
        <text x={s.x + 100} y="110" textAnchor="middle" className="fill-slate-500 dark:fill-slate-300" fontSize="11.5">{s.dur}</text>
      </g>
    ))}

    {/* 6 Steps Flow */}
    <text x="380" y="156" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">
      ترتيب الخطوات الست في التلقيح الصناعي
    </text>
    {['١. جمع السائل', '٢. فحص وتقييم', '٣. تخفيف العينة', '٤. حفظ العينة', '٥. إجراء التلقيح', '٦. غسل وتعقيم'].map((step, i) => {
      const x = 626 - i * 118;
      return (
        <g key={step}>
          {i < 5 && <line x1={x} y1="204" x2={x - 16} y2="204" stroke="#6D28D9" strokeWidth="2" />}
          <rect x={x} y="176" width="102" height="56" rx="10" fill={i % 2 === 0 ? '#6D28D9' : '#059669'} />
          <text x={x + 51} y="209" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">{step}</text>
        </g>
      );
    })}
  </svg>
);

const CottonMorphologySVG: React.FC = () => (
  <svg viewBox="0 0 760 280" className="w-full h-auto" role="img" aria-label="الوصف المورفولوجي لنبات القطن">
    <rect x="6" y="6" width="748" height="268" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#A7F3D0" strokeWidth="1.5" />
    <line x1="420" y1="205" x2="730" y2="205" stroke="#D97706" strokeWidth="2" />
    {/* Tap root + fibrous */}
    <path d="M580 205 L580 264" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
    <path d="M580 220 L550 238 M580 234 L610 248 M580 248 L560 260" stroke="#92400E" strokeWidth="2" />
    {/* Stem */}
    <line x1="580" y1="205" x2="580" y2="55" stroke="#059669" strokeWidth="5" />
    {/* Branches & Leaves (3/8 spiral) */}
    <path d="M580 130 L520 105 M580 108 L640 85 M580 82 L530 58" stroke="#10B981" strokeWidth="3" />
    <circle cx="520" cy="105" r="14" fill="#A7F3D0" stroke="#059669" strokeWidth="1.8" />
    <circle cx="640" cy="85" r="14" fill="#A7F3D0" stroke="#059669" strokeWidth="1.8" />
    {/* Cotton Boll */}
    <circle cx="530" cy="56" r="13" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="2.5" />

    {[
      { y: 26, color: '#6D28D9', title: 'الثمرة (اللوزة Boll) والتلقيح', desc: 'التلقيح ذاتي، والبذرة كمثرية الشكل، والأوراق بنسبة ٣/٨ حلزوني.', lx: 516, ly: 56 },
      { y: 92, color: '#059669', title: 'الساق والمنطقة المختلطة والعارية', desc: 'قائمة أسطوانية؛ المختلطة تضم براعم إبطية وثمرية (١٢–١٧ يوماً).', lx: 576, ly: 130 },
      { y: 158, color: '#881337', title: 'الجذر الوتدي والليفي', desc: 'جذر وتدي أصلي يتعمق في التربة + جذور ليفية جانبية + شعيرات.', lx: 576, ly: 226 },
    ].map((lbl) => (
      <g key={lbl.title}>
        <line x1="406" y1={lbl.y + 24} x2={lbl.lx} y2={lbl.ly} stroke={lbl.color} strokeWidth="1.8" strokeDasharray="4 3" />
        <rect x="24" y={lbl.y} width="382" height="52" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke={lbl.color} strokeWidth="1.5" />
        <text x="392" y={lbl.y + 21} textAnchor="end" fill={lbl.color} fontSize="13.5" fontWeight="700">{lbl.title}</text>
        <text x="392" y={lbl.y + 40} textAnchor="end" className="fill-slate-600 dark:fill-slate-300" fontSize="11.5">{lbl.desc}</text>
      </g>
    ))}
  </svg>
);

const FlaxInflorescenceSVG: React.FC = () => (
  <svg viewBox="0 0 760 225" className="w-full h-auto" role="img" aria-label="أشكال النورات الثلاثة في الكراسة التوضيحية للكتان">
    <rect x="6" y="6" width="748" height="213" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    {/* 1. Umbel */}
    <g transform="translate(590, 35)">
      <line x1="0" y1="120" x2="0" y2="55" stroke="#059669" strokeWidth="3" />
      <line x1="0" y1="55" x2="-40" y2="20" stroke="#6D28D9" strokeWidth="2" />
      <line x1="0" y1="55" x2="-15" y2="15" stroke="#6D28D9" strokeWidth="2" />
      <line x1="0" y1="55" x2="15" y2="15" stroke="#6D28D9" strokeWidth="2" />
      <line x1="0" y1="55" x2="40" y2="20" stroke="#6D28D9" strokeWidth="2" />
      {[-40, -15, 15, 40].map((dx, i) => (
        <circle key={i} cx={dx} cy={Math.abs(dx) > 20 ? 20 : 15} r="7" fill="#8B5CF6" />
      ))}
      <text x="0" y="145" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">١. نورة خيمية</text>
      <text x="0" y="164" textAnchor="middle" className="fill-slate-500 dark:fill-slate-300" fontSize="11.5">أعناق الأزهار تخرج من نقطة واحدة</text>
    </g>

    {/* 2. Raceme */}
    <g transform="translate(380, 35)">
      <line x1="0" y1="120" x2="0" y2="14" stroke="#059669" strokeWidth="3" />
      {[92, 68, 44, 22].map((y, i) => {
        const dir = i % 2 === 0 ? -24 : 24;
        return (
          <g key={y}>
            <line x1="0" y1={y} x2={dir} y2={y - 10} stroke="#059669" strokeWidth="2" />
            <circle cx={dir} cy={y - 10} r="7" fill="#10B981" />
          </g>
        );
      })}
      <text x="0" y="145" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">٢. نورة عنقودية</text>
      <text x="0" y="164" textAnchor="middle" className="fill-slate-500 dark:fill-slate-300" fontSize="11.5">تحمل الأزهار على محور رئيسي</text>
    </g>

    {/* 3. Branched */}
    <g transform="translate(170, 35)">
      <line x1="0" y1="120" x2="0" y2="22" stroke="#059669" strokeWidth="3" />
      <line x1="0" y1="86" x2="-34" y2="56" stroke="#881337" strokeWidth="2" />
      <line x1="0" y1="68" x2="34" y2="38" stroke="#881337" strokeWidth="2" />
      <line x1="-34" y1="56" x2="-46" y2="32" stroke="#881337" strokeWidth="1.8" />
      <line x1="-34" y1="56" x2="-18" y2="34" stroke="#881337" strokeWidth="1.8" />
      <circle cx="-46" cy="32" r="6.5" fill="#BE123C" />
      <circle cx="-18" cy="34" r="6.5" fill="#BE123C" />
      <circle cx="34" cy="38" r="6.5" fill="#BE123C" />
      <circle cx="0" cy="22" r="6.5" fill="#BE123C" />
      <text x="0" y="145" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14" fontWeight="700">٣. محور زهري متفرع</text>
      <text x="0" y="164" textAnchor="middle" className="fill-slate-500 dark:fill-slate-300" fontSize="11.5">تفرع النورة إلى فروع زهرية ثانوية</text>
    </g>
  </svg>
);

const CropProfitCalculatorStage: React.FC = () => {
  const operations = [
    { name: 'الحرث', cost: 300 },
    { name: 'التزحيف', cost: 400 },
    { name: 'التخطيط', cost: 500 },
    { name: 'التقاوي', cost: 1000 },
    { name: 'الزراعة', cost: 600 },
    { name: 'الري', cost: 800 },
    { name: 'التسميد', cost: 900 },
    { name: 'مقاومة الحشائش', cost: 800 },
    { name: 'الحصاد (جني القطن)', cost: 1000 },
  ];
  const [revenue, setRevenue] = useState(10000);
  const [useWrittenTotal, setUseWrittenTotal] = useState(false);

  const actualSum = operations.reduce((acc, item) => acc + item.cost, 0); // 6300
  const totalCost = useWrittenTotal ? 6000 : actualSum;
  const profit = revenue - totalCost;

  return (
    <div className="space-y-4 rounded-2xl border border-emerald-200/80 bg-white/90 p-4 dark:border-emerald-900/50 dark:bg-[#191625]">
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {operations.map((op) => (
          <div
            key={op.name}
            className="rounded-xl border border-slate-200/80 bg-slate-50/90 p-2.5 text-center dark:border-slate-800 dark:bg-[#221D35]"
          >
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">{op.name}</div>
            <div className="mt-1 font-mono-num text-sm font-bold text-[#6D28D9] dark:text-violet-300">
              {op.cost}
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-3.5 dark:bg-[#141120] sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label htmlFor="revenue-range">إجمالي الإيرادات (مثال الكراسة: ٨٠٠٠ + ٢٠٠٠)</label>
            <span className="font-mono-num text-sm font-bold text-[#059669] dark:text-emerald-400">
              {revenue.toLocaleString('en-US')} ج.م
            </span>
          </div>
          <input
            id="revenue-range"
            type="range"
            min={4000}
            max={16000}
            step={500}
            value={revenue}
            onChange={(e) => setRevenue(Number(e.target.value))}
            className="mt-2 w-full accent-[#059669] cursor-pointer"
          />
        </div>

        <div className="flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseWrittenTotal(false)}
              className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                !useWrittenTotal
                  ? 'bg-[#6D28D9] text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#1E1A2E] dark:text-slate-300 dark:ring-slate-700'
              }`}
            >
              المجموع الحسابي (6300)
            </button>
            <button
              type="button"
              onClick={() => setUseWrittenTotal(true)}
              className={`flex-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                useWrittenTotal
                  ? 'bg-[#881337] text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-[#1E1A2E] dark:text-slate-300 dark:ring-slate-700'
              }`}
            >
              المكتوب بالكراسة (6000)
            </button>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-slate-200/80 dark:bg-[#1D192B] dark:ring-violet-900/50">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              صافي الربح (الإيرادات − التكاليف):
            </span>
            <span
              className={`font-mono-num text-base font-extrabold ${
                profit >= 0 ? 'text-[#059669] dark:text-emerald-400' : 'text-[#BE123C] dark:text-rose-400'
              }`}
            >
              {profit.toLocaleString('en-US')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const AgriEconCalculatorStage: React.FC = () => {
  const [acres, setAcres] = useState(86);
  const [yieldPerAcre, setYieldPerAcre] = useState(2.94);
  const [marketPrice, setMarketPrice] = useState(5276);
  const [costPerAcre, setCostPerAcre] = useState(3266);

  const totalYield = +(acres * yieldPerAcre).toFixed(2);
  const totalRevenue = +(totalYield * marketPrice).toFixed(2);
  const totalCost = +(acres * costPerAcre).toFixed(2);
  const totalProfit = +(totalRevenue - totalCost).toFixed(2);

  return (
    <div className="space-y-4 rounded-2xl border border-emerald-200/80 bg-white/95 p-4 dark:border-emerald-900/50 dark:bg-[#191625]">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAcres(86);
            setYieldPerAcre(2.94);
            setMarketPrice(5276);
            setCostPerAcre(3266);
          }}
          className="rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-[#6D28D9] hover:bg-violet-100 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200 cursor-pointer"
        >
          تحميل بيانات التمرين (١)
        </button>
        <button
          type="button"
          onClick={() => {
            setAcres(52);
            setYieldPerAcre(3.55);
            setMarketPrice(5855);
            setCostPerAcre(1689);
          }}
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#059669] hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 cursor-pointer"
        >
          تحميل بيانات التمرين (٢)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#141120]">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label htmlFor="eco-acres">مساحة الأرض (فدان)</label>
            <span className="font-mono-num text-[#6D28D9] dark:text-violet-300">{acres}</span>
          </div>
          <input
            id="eco-acres"
            type="range"
            min={10}
            max={150}
            step={1}
            value={acres}
            onChange={(e) => setAcres(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#6D28D9] cursor-pointer"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#141120]">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label htmlFor="eco-yield">العائد لكل فدان (طن)</label>
            <span className="font-mono-num text-[#6D28D9] dark:text-violet-300">{yieldPerAcre}</span>
          </div>
          <input
            id="eco-yield"
            type="range"
            min={1}
            max={6}
            step={0.01}
            value={yieldPerAcre}
            onChange={(e) => setYieldPerAcre(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#6D28D9] cursor-pointer"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#141120]">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label htmlFor="eco-price">سعر السوق للطن (ج.م)</label>
            <span className="font-mono-num text-[#059669] dark:text-emerald-400">
              {marketPrice.toLocaleString('en-US')}
            </span>
          </div>
          <input
            id="eco-price"
            type="range"
            min={1500}
            max={9000}
            step={1}
            value={marketPrice}
            onChange={(e) => setMarketPrice(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#059669] cursor-pointer"
          />
        </div>

        <div className="rounded-xl bg-slate-50 p-3 dark:bg-[#141120]">
          <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label htmlFor="eco-cost">التكلفة لكل فدان (ج.م)</label>
            <span className="font-mono-num text-[#881337] dark:text-rose-300">
              {costPerAcre.toLocaleString('en-US')}
            </span>
          </div>
          <input
            id="eco-cost"
            type="range"
            min={500}
            max={6000}
            step={1}
            value={costPerAcre}
            onChange={(e) => setCostPerAcre(Number(e.target.value))}
            className="mt-1.5 w-full accent-[#881337] cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-violet-200/80 bg-violet-50/70 p-3 dark:border-violet-800/50 dark:bg-violet-950/30">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">أ) إجمالي العائد</div>
          <div className="mt-1 font-mono-num text-sm font-extrabold text-[#6D28D9] dark:text-violet-300">
            {totalYield.toLocaleString('en-US')} طن
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-800/50 dark:bg-emerald-950/30">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">ب) إجمالي الإيرادات</div>
          <div className="mt-1 font-mono-num text-sm font-extrabold text-[#059669] dark:text-emerald-300">
            {totalRevenue.toLocaleString('en-US')} ج.م
          </div>
        </div>
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/70 p-3 dark:border-rose-900/50 dark:bg-rose-950/30">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">ج) التكلفة الإجمالية</div>
          <div className="mt-1 font-mono-num text-sm font-extrabold text-[#881337] dark:text-rose-300">
            {totalCost.toLocaleString('en-US')} ج.م
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 ring-1 ring-emerald-400/50 dark:border-violet-800 dark:bg-[#221D35]">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">د) إجمالي الربح</div>
          <div
            className={`mt-1 font-mono-num text-sm font-extrabold ${
              totalProfit >= 0 ? 'text-[#059669] dark:text-emerald-400' : 'text-[#BE123C] dark:text-rose-400'
            }`}
          >
            {totalProfit.toLocaleString('en-US')} ج.م
          </div>
        </div>
      </div>
    </div>
  );
};

const StatsRegressionSVG: React.FC = () => (
  <svg viewBox="0 0 760 270" className="w-full h-auto" role="img" aria-label="الرسم الانتشاري والانحدار الخطي البسيط">
    <rect x="6" y="6" width="748" height="258" rx="16" className="fill-white dark:fill-[#1A1628]" stroke="#DDD6FE" strokeWidth="1.5" />
    <text x="380" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-white" fontSize="14.5" fontWeight="700">
      أشكال الارتباط في الرسم الانتشاري ومعادلة الانحدار الخطي (Ŷ = 1 + 2X)
    </text>

    {/* Plot 1: Positive + Regression Line */}
    <g transform="translate(520, 56)">
      <rect x="0" y="0" width="205" height="165" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke="#10B981" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="184" y2="138" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="26" y2="20" stroke="#94A3B8" strokeWidth="1.5" />
      {/* Regression line */}
      <line x1="34" y1="126" x2="174" y2="30" stroke="#059669" strokeWidth="2.5" />
      {[[48,116],[78,94],[108,74],[138,54],[164,36]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="5" fill="#6D28D9" />
      ))}
      <text x="102" y="156" textAnchor="middle" fill="#059669" fontSize="12" fontWeight="700">ارتباط موجب (r → +1)</text>
    </g>

    {/* Plot 2: Negative */}
    <g transform="translate(278, 56)">
      <rect x="0" y="0" width="205" height="165" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke="#BE123C" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="184" y2="138" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="26" y2="20" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="36" y1="32" x2="172" y2="124" stroke="#BE123C" strokeWidth="2.5" />
      {[[48,40],[78,62],[108,82],[138,104],[162,118]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="5" fill="#881337" />
      ))}
      <text x="102" y="156" textAnchor="middle" fill="#BE123C" fontSize="12" fontWeight="700">ارتباط سالب (r = -0.9)</text>
    </g>

    {/* Plot 3: Zero / No linear relation */}
    <g transform="translate(36, 56)">
      <rect x="0" y="0" width="205" height="165" rx="12" className="fill-slate-50 dark:fill-[#221D35]" stroke="#6D28D9" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="184" y2="138" stroke="#94A3B8" strokeWidth="1.5" />
      <line x1="26" y1="138" x2="26" y2="20" stroke="#94A3B8" strokeWidth="1.5" />
      {[[48,50],[70,115],[95,42],[122,108],[144,62],[168,94],[110,78]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="5" fill="#6D28D9" />
      ))}
      <text x="102" y="156" textAnchor="middle" fill="#6D28D9" fontSize="12" fontWeight="700">قريب من الصفر (لا علاقة خطية)</text>
    </g>

    <text x="380" y="246" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300" fontSize="12">
      تحليل التباين: التباين الكلي SST = التباين المفسّر SSR + تباين البواقي SSE | معامل التحديد R² = SSR / SST
    </text>
  </svg>
);

export const DiagramFrame: React.FC<DiagramFrameProps> = ({ diagramType, title, caption }) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  const renderVisual = () => {
    switch (diagramType) {
      case 'erd-symbols':
        return <ERDSymbolsSVG />;
      case 'erd-1to1-citizen':
        return <ERD1to1CitizenSVG />;
      case 'erd-1to1-dept':
        return <ERD1to1DeptSVG />;
      case 'erd-1tom-eng':
        return <ERD1toMEngSVG />;
      case 'erd-mtom-student':
        return <ERDMtoMStudentSVG />;
      case 'palm-anatomy':
        return <PalmAnatomySVG />;
      case 'palm-fruit-stages':
        return <PalmFruitStagesSVG />;
      case 'citrus-fruit':
        return <CitrusFruitSVG />;
      case 'semen-chart':
        return <SemenChartSVG />;
      case 'ai-steps':
        return <AIStepsSVG />;
      case 'cotton-morphology':
        return <CottonMorphologySVG />;
      case 'flax-inflorescence':
        return <FlaxInflorescenceSVG />;
      case 'crop-profit-calc':
        return <CropProfitCalculatorStage />;
      case 'agri-econ-calc':
        return <AgriEconCalculatorStage />;
      case 'stats-scatter-regression':
        return <StatsRegressionSVG />;
      default:
        return null;
    }
  };

  const isInteractiveCalc =
    diagramType === 'crop-profit-calc' || diagramType === 'agri-econ-calc';

  return (
    <div className="my-5 rounded-2xl border border-violet-200/80 bg-slate-50/70 p-4 dark:border-violet-900/50 dark:bg-[#151220]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
          {title}
        </h4>
        {!isInteractiveCalc && (
          <button
            type="button"
            onClick={() => {
              setZoomScale(1);
              setIsZoomed(true);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#6D28D9] transition-colors hover:bg-violet-50 dark:border-violet-800 dark:bg-[#1F1B2E] dark:text-violet-300 dark:hover:bg-violet-950/60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>تكبير المخطط</span>
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl">{renderVisual()}</div>

      <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {caption}
      </p>

      {/* Interactive Zoom Lightbox Modal */}
      {isZoomed && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`تكبير: ${title}`}
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 rounded-2xl bg-[#191625] px-4 py-3 text-white">
            <span className="font-display text-sm font-bold truncate">{title}</span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(0.75, +(s - 0.25).toFixed(2)))}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="تصغير"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="font-mono-num text-xs font-semibold w-12 text-center">
                {Math.round(zoomScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(2.25, +(s + 0.25).toFixed(2)))}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="تكبير"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale(1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="إعادة الضبط"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsZoomed(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-600/80 hover:bg-rose-600 cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex-1 overflow-auto flex items-center justify-center">
            <div
              className="w-full max-w-4xl origin-center transition-transform duration-150"
              style={{ transform: `scale(${zoomScale})` }}
            >
              {renderVisual()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
