import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingBag,
} from 'lucide-react';
import type { SalesChartDataPoint } from '@restaurant-pos/types';

interface SalesChartProps {
  data: SalesChartDataPoint[];
  isLoading: boolean;
}

export const SalesChart: React.FC<SalesChartProps> = ({
  data,
  isLoading,
}) => {
  const [activeMetric, setActiveMetric] = useState<'sales' | 'orders'>(
    'sales'
  );
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  /*
   * ------------------------------------------------------------
   * Loading State
   * ------------------------------------------------------------
   */
  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
        <div className="flex items-center justify-between">
          <div className="h-4 w-36 bg-slate-200 rounded-md" />
          <div className="h-8 w-28 bg-slate-200 rounded-lg" />
        </div>

        <div className="h-64 w-full bg-slate-100 rounded-xl" />
      </div>
    );
  }

  /*
   * ------------------------------------------------------------
   * Empty State
   * ------------------------------------------------------------
   */
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs text-center">
        <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />

        <h3 className="text-sm font-bold text-slate-700">
          No Sales Chart Data
        </h3>

        <p className="text-xs text-slate-500 mt-1">
          No sales data available for this period.
        </p>
      </div>
    );
  }

  /*
   * ------------------------------------------------------------
   * Data
   * ------------------------------------------------------------
   */
  const values = data.map((item) =>
    activeMetric === 'sales' ? item.sales : item.orders
  );

  const maxValue = Math.max(...values, 1);

  const totalSales = data.reduce(
    (total, current) => total + current.sales,
    0
  );

  const totalOrders = data.reduce(
    (total, current) => total + current.orders,
    0
  );

  /*
   * ------------------------------------------------------------
   * SVG Dimensions
   * ------------------------------------------------------------
   */
  const svgWidth = 700;
  const svgHeight = 240;

  const paddingX = 40;
  const paddingY = 30;

  const graphWidth = svgWidth - paddingX * 2;
  const graphHeight = svgHeight - paddingY * 2;

  /*
   * ------------------------------------------------------------
   * Generate Chart Points
   * ------------------------------------------------------------
   */
  const points = data.map((item, index) => {
    const value =
      activeMetric === 'sales' ? item.sales : item.orders;

    const x =
      paddingX +
      (index / (data.length - 1 || 1)) *
      graphWidth;

    const y =
      svgHeight -
      paddingY -
      (value / maxValue) * graphHeight;

    return {
      x,
      y,
      val: value,
      label: item.label,
      sales: item.sales,
      orders: item.orders,
    };
  });

  /*
   * ------------------------------------------------------------
   * Line Path
   * ------------------------------------------------------------
   */
  const pathD = points.reduce((path, point, index) => {
    return index === 0
      ? `M ${point.x} ${point.y}`
      : `${path} L ${point.x} ${point.y}`;
  }, '');

  /*
   * ------------------------------------------------------------
   * Area Path
   * ------------------------------------------------------------
   */
  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];
  const areaD =
    points.length > 0 && lastPoint && firstPoint
      ? `${pathD}
         L ${lastPoint.x} ${svgHeight - paddingY}
         L ${firstPoint.x} ${svgHeight - paddingY}
         Z`
      : '';

  const hoveredPoint =
    hoverIndex !== null ? points[hoverIndex] : null;

  /*
   * ------------------------------------------------------------
   * Tooltip Position
   *
   * If point is near the top:
   *   tooltip appears BELOW the point.
   *
   * Otherwise:
   *   tooltip appears ABOVE the point.
   * ------------------------------------------------------------
   */
  const isTooltipBelow =
    Boolean(hoveredPoint && hoveredPoint.y < 75);

  /*
   * ------------------------------------------------------------
   * Render
   * ------------------------------------------------------------
   */
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">

      {/* ======================================================
          HEADER
          ====================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />

            Sales & Order Trends
          </h2>

          <p className="text-xs text-slate-500 mt-0.5">
            Total Revenue:{' '}
            <span className="font-semibold text-slate-800">
              ₹{totalSales.toLocaleString('en-IN')}
            </span>

            {' · '}

            Total Orders:{' '}
            <span className="font-semibold text-slate-800">
              {totalOrders}
            </span>
          </p>
        </div>

        {/* ====================================================
            METRIC SELECTOR
            ==================================================== */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">

          {/* Revenue */}
          <button
            type="button"
            onClick={() => {
              setActiveMetric('sales');
              setHoverIndex(null);
            }}
            className={`
              px-3 py-1
              rounded-lg
              flex items-center gap-1
              transition-all
              ${activeMetric === 'sales'
                ? 'bg-white text-blue-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
              }
            `}
          >
            <DollarSign className="w-3.5 h-3.5" />

            Revenue (₹)
          </button>

          {/* Orders */}
          <button
            type="button"
            onClick={() => {
              setActiveMetric('orders');
              setHoverIndex(null);
            }}
            className={`
              px-3 py-1
              rounded-lg
              flex items-center gap-1
              transition-all
              ${activeMetric === 'orders'
                ? 'bg-white text-indigo-600 shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900'
              }
            `}
          >
            <ShoppingBag className="w-3.5 h-3.5" />

            Orders (Count)
          </button>
        </div>
      </div>

      {/* ======================================================
          CHART AREA

          IMPORTANT:
          overflow-visible prevents tooltip from being clipped.
          ====================================================== */}
      <div
        className="relative pt-2 overflow-visible"
        onMouseLeave={() => setHoverIndex(null)}
      >

        {/* ====================================================
            SVG
            ==================================================== */}
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto overflow-visible"
        >

          {/* ==================================================
              GRADIENT DEFINITIONS
              ================================================== */}
          <defs>
            <linearGradient
              id="salesGrad"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#3b82f6"
                stopOpacity="0.3"
              />

              <stop
                offset="100%"
                stopColor="#3b82f6"
                stopOpacity="0"
              />
            </linearGradient>

            <linearGradient
              id="ordersGrad"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#6366f1"
                stopOpacity="0.3"
              />

              <stop
                offset="100%"
                stopColor="#6366f1"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>

          {/* ==================================================
              GRID LINES

              Changed from light gray to BLACK.
              ================================================== */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y =
              svgHeight -
              paddingY -
              ratio * graphHeight;

            return (
              <line
                key={ratio}
                x1={paddingX}
                y1={y}
                x2={svgWidth - paddingX}
                y2={y}
                stroke="#000000"
                strokeWidth="0.5"
                strokeDasharray="7 7"
                opacity="0.9"
              />
            );
          })}

          {/* ==================================================
              AREA FILL
              ================================================== */}
          {areaD && (
            <path
              d={areaD}
              fill={
                activeMetric === 'sales'
                  ? 'url(#salesGrad)'
                  : 'url(#ordersGrad)'
              }
            />
          )}

          {/* ==================================================
              LINE
              ================================================== */}
          <path
            d={pathD}
            fill="none"
            stroke={
              activeMetric === 'sales'
                ? '#2563eb'
                : '#4f46e5'
            }
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* ==================================================
              DATA POINTS
              ================================================== */}
          {points.map((point, index) => (
            <g
              key={`${point.label}-${index}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIndex(index)}
            >

              {/* Larger invisible hit area */}
              <circle
                cx={point.x}
                cy={point.y}
                r="12"
                fill="transparent"
              />

              {/* Visible point */}
              <circle
                cx={point.x}
                cy={point.y}
                r={hoverIndex === index ? 6 : 4}
                fill={
                  activeMetric === 'sales'
                    ? '#2563eb'
                    : '#4f46e5'
                }
                stroke="#ffffff"
                strokeWidth="2"
                className="transition-all duration-150"
              />

              {/* ==================================================
                  X AXIS LABEL
                  ================================================== */}
              {(points.length <= 12 ||
                index %
                Math.ceil(points.length / 8) ===
                0) && (
                  <text
                    x={point.x}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    className="text-[10px] fill-slate-400 font-medium font-sans"
                  >
                    {point.label}
                  </text>
                )}
            </g>
          ))}
        </svg>

        {/* ======================================================
            TOOLTIP

            Tooltip is outside SVG and uses absolute positioning.

            When point is near top:
              → show below point

            Otherwise:
              → show above point
            ====================================================== */}
        {hoveredPoint && (
          <div
            className={`
              absolute
              z-50
              bg-slate-900
              text-white
              px-3
              py-2.5
              rounded-xl
              shadow-2xl
              text-xs
              min-w-37.5
              pointer-events-none
              transition-all
              duration-150
              ${isTooltipBelow
                ? '-translate-x-1/2'
                : '-translate-x-1/2 -translate-y-full'
              }
            `}
            style={{
              left: `${(hoveredPoint.x / svgWidth) * 100}%`,
              top: isTooltipBelow
                ? `${(hoveredPoint.y / svgHeight) * 100 + 6}%`
                : `${(hoveredPoint.y / svgHeight) * 100 - 6}%`,
            }}
          >
            {/* Tooltip Header */}
            <p className="font-bold text-slate-200 border-b border-slate-700 pb-1 mb-1.5">
              {hoveredPoint.label}
            </p>

            {/* Sales */}
            <div className="flex items-center justify-between gap-4 text-emerald-400 font-semibold">
              <span>Sales:</span>

              <span>
                ₹
                {hoveredPoint.sales.toLocaleString(
                  'en-IN',
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </span>
            </div>

            {/* Orders */}
            <div className="flex items-center justify-between gap-4 text-indigo-300 font-medium">
              <span>Orders:</span>

              <span>
                {hoveredPoint.orders}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ======================================================================

//SalesChart.tsx
// import React, { useState } from 'react';
// import { BarChart3, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
// import type { SalesChartDataPoint } from '@restaurant-pos/types';

// interface SalesChartProps {
//   data: SalesChartDataPoint[];
//   isLoading: boolean;
// }

// export const SalesChart: React.FC<SalesChartProps> = ({ data, isLoading }) => {
//   const [activeMetric, setActiveMetric] = useState<'sales' | 'orders'>('sales');
//   const [hoverIndex, setHoverIndex] = useState<number | null>(null);

//   if (isLoading) {
//     return (
//       <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 animate-pulse">
//         <div className="flex items-center justify-between">
//           <div className="h-4 w-36 bg-slate-200 rounded-md" />
//           <div className="h-8 w-28 bg-slate-200 rounded-lg" />
//         </div>
//         <div className="h-64 w-full bg-slate-100 rounded-xl" />
//       </div>
//     );
//   }

//   if (!data || data.length === 0) {
//     return (
//       <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs text-center">
//         <BarChart3 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
//         <h3 className="text-sm font-bold text-slate-700">No Sales Chart Data</h3>
//         <p className="text-xs text-slate-500 mt-1">No sales data available for this period.</p>
//       </div>
//     );
//   }

//   const values = data.map((d) => (activeMetric === 'sales' ? d.sales : d.orders));
//   const maxValue = Math.max(...values, 1);
//   const totalSales = data.reduce((acc, curr) => acc + curr.sales, 0);
//   const totalOrders = data.reduce((acc, curr) => acc + curr.orders, 0);

//   // SVG dimensions
//   const svgWidth = 700;
//   const svgHeight = 240;
//   const paddingX = 40;
//   const paddingY = 30;
//   const graphWidth = svgWidth - paddingX * 2;
//   const graphHeight = svgHeight - paddingY * 2;

//   const points = data.map((item, index) => {
//     const val = activeMetric === 'sales' ? item.sales : item.orders;
//     const x = paddingX + (index / (data.length - 1 || 1)) * graphWidth;
//     const y = svgHeight - paddingY - (val / maxValue) * graphHeight;
//     return { x, y, val, label: item.label, sales: item.sales, orders: item.orders };
//   });

//   // Path generator for line/area
//   const pathD = points.reduce((acc, p, i) => {
//     return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
//   }, '');

//   const areaD = `${pathD} L ${points[points.length - 1]?.x || 0} ${svgHeight - paddingY} L ${points[0]?.x || 0} ${svgHeight - paddingY} Z`;

//   const hoveredPoint = hoverIndex !== null ? points[hoverIndex] : null;

//   return (
//     <div className="bg-green-500 p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
//       {/* Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
//         <div>
//           <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
//             <TrendingUp className="w-4 h-4 text-blue-600" />
//             Sales & Order Trends
//           </h2>
//           <p className="text-xs text-slate-500 mt-0.5">
//             Total Revenue: <span className="font-semibold text-slate-800">₹{totalSales.toLocaleString('en-IN')}</span> · Total Orders: <span className="font-semibold text-slate-800">{totalOrders}</span>
//           </p>
//         </div>

//         {/* Metric Selector Toggle */}
//         <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
//           <button
//             type="button"
//             onClick={() => setActiveMetric('sales')}
//             className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${activeMetric === 'sales'
//               ? 'bg-white text-blue-600 shadow-xs font-bold'
//               : 'text-slate-600 hover:text-slate-900'
//               }`}
//           >
//             <DollarSign className="w-3.5 h-3.5" />
//             Revenue (₹)
//           </button>
//           <button
//             type="button"
//             onClick={() => setActiveMetric('orders')}
//             className={`px-3 py-1 rounded-lg flex items-center gap-1 transition-all ${activeMetric === 'orders'
//               ? 'bg-white text-indigo-600 shadow-xs font-bold'
//               : 'text-slate-600 hover:text-slate-900'
//               }`}
//           >
//             <ShoppingBag className="w-3.5 h-3.5" />
//             Orders (Count)
//           </button>
//         </div>
//       </div>

//       {/* SVG Chart Container */}
//       <div className="relative overflow-hidden pt-2">
//         <svg
//           viewBox={`0 0 ${svgWidth} ${svgHeight}`}
//           className="w-full h-auto overflow-visible"
//         >
//           <defs>
//             <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
//               <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
//             </linearGradient>
//             <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
//               <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
//               <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
//             </linearGradient>
//           </defs>

//           {/* Grid lines */}
//           {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
//             const yVal = svgHeight - paddingY - ratio * graphHeight;
//             return (
//               <line
//                 key={ratio}
//                 x1={paddingX}
//                 y1={yVal}
//                 x2={svgWidth - paddingX}
//                 y2={yVal}
//                 stroke="#f1f5f9"
//                 strokeWidth="1"
//                 strokeDasharray="4 4"
//               />
//             );
//           })}

//           {/* Area Fill */}
//           <path
//             d={areaD}
//             fill={activeMetric === 'sales' ? 'url(#salesGrad)' : 'url(#ordersGrad)'}
//           />

//           {/* Line Path */}
//           <path
//             d={pathD}
//             fill="none"
//             stroke={activeMetric === 'sales' ? '#2563eb' : '#4f46e5'}
//             strokeWidth="3"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           />

//           {/* Interactive Data Points */}
//           {points.map((p, idx) => (
//             <g key={idx} className="cursor-pointer" onMouseEnter={() => setHoverIndex(idx)}>
//               <circle
//                 cx={p.x}
//                 cy={p.y}
//                 r={hoverIndex === idx ? '6' : '4'}
//                 fill={activeMetric === 'sales' ? '#2563eb' : '#4f46e5'}
//                 stroke="#ffffff"
//                 strokeWidth="2"
//                 className="transition-all duration-150"
//               />
//               {/* X-axis labels (render subset if too dense) */}
//               {(points.length <= 12 || idx % Math.ceil(points.length / 8) === 0) && (
//                 <text
//                   x={p.x}
//                   y={svgHeight - 8}
//                   textAnchor="middle"
//                   className="text-[10px] fill-slate-400 font-medium font-sans"
//                 >
//                   {p.label}
//                 </text>
//               )}
//             </g>
//           ))}
//         </svg>

//         {/* Floating Tooltip */}
//         {hoveredPoint && (
//           <div
//             className="absolute z-10 bg-slate-900 text-white p-2.5 rounded-xl shadow-xl text-xs space-y-1 pointer-events-none transform -translate-x-1/2 -translate-y-full transition-all"
//             style={{
//               left: `${(hoveredPoint.x / svgWidth) * 100}%`,
//               top: `${(hoveredPoint.y / svgHeight) * 100 - 8}%`,
//             }}
//           >
//             <p className="font-bold text-slate-200 border-b border-slate-700 pb-1">
//               {hoveredPoint.label}
//             </p>
//             <div className="flex items-center justify-between gap-3 text-emerald-400 font-semibold">
//               <span>Sales:</span>
//               <span>₹{hoveredPoint.sales.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
//             </div>
//             <div className="flex items-center justify-between gap-3 text-indigo-300 font-medium">
//               <span>Orders:</span>
//               <span>{hoveredPoint.orders}</span>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };