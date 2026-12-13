import { useState } from 'react';

interface ArticleVisualProps {
  variant: string;
  title: string;
  caption: string;
}

export function ArticleDiagram({ variant, title, caption }: ArticleVisualProps) {
  return (
    <figure className="my-10 border border-[#141413]/15 bg-[#F2EDE2] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#141413]/12 pb-3">
        <span className="font-mono text-[11px] font-medium text-[#B83214]">
          Architectural Diagram
        </span>
        <span className="font-editorial text-lg font-medium text-[#141413]">
          {title}
        </span>
      </div>

      {variant === 'backend_to_data_bridge' ? (
        <svg
          viewBox="0 0 680 220"
          className="h-auto w-full"
          role="img"
          aria-label={title}
        >
          <rect x="14" y="28" width="190" height="164" fill="#EAE3D5" stroke="#141413" strokeOpacity="0.25" />
          <text x="28" y="54" fill="#B83214" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">APPLICATION LAYER</text>
          <text x="28" y="82" fill="#141413" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Laravel &amp; Node.js</text>
          <text x="28" y="110" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· FormRequest validation</text>
          <text x="28" y="132" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· DB::transaction ACID</text>
          <text x="28" y="154" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Webhook idempotency</text>
          <text x="28" y="176" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Docker Compose parity</text>

          <line x1="212" y1="110" x2="274" y2="110" stroke="#B83214" strokeWidth="1.75" strokeDasharray="4 4" />
          <polygon points="270,105 278,110 270,115" fill="#B83214" />
          <text x="218" y="96" fill="#595D63" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">Transfer</text>

          <rect x="280" y="52" width="136" height="116" fill="#141413" />
          <text x="294" y="80" fill="#F05A36" fontSize="10" fontFamily="IBM Plex Mono, monospace">SHARED INVARIANTS</text>
          <text x="294" y="106" fill="#F2EDE2" fontSize="11.5" fontWeight="600">Idempotency</text>
          <text x="294" y="126" fill="#F2EDE2" fontSize="11.5" fontWeight="600">Schema Contracts</text>
          <text x="294" y="146" fill="#F2EDE2" fontSize="11.5" fontWeight="600">Retry Safety</text>

          <line x1="422" y1="110" x2="480" y2="110" stroke="#B83214" strokeWidth="1.75" strokeDasharray="4 4" />
          <polygon points="476,105 484,110 476,115" fill="#B83214" />

          <rect x="486" y="28" width="180" height="164" fill="#EAE3D5" stroke="#141413" strokeOpacity="0.25" />
          <text x="500" y="54" fill="#B83214" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">DATA PLATFORM</text>
          <text x="500" y="82" fill="#141413" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">Python · dbt · Airflow</text>
          <text x="500" y="110" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Partition overwrites</text>
          <text x="500" y="132" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Schema tests</text>
          <text x="500" y="154" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Backfill determinism</text>
          <text x="500" y="176" fill="#46494E" fontSize="11" fontFamily="IBM Plex Mono, monospace">· Lineage alerts</text>
        </svg>
      ) : variant === 'dag_orchestration' ? (
        <svg
          viewBox="0 0 680 190"
          className="h-auto w-full"
          role="img"
          aria-label={title}
        >
          {[
            { x: 16, num: 'T1', label: 'Watermark Extract', sub: 'Python · Closed-Open Window' },
            { x: 184, num: 'T2', label: 'Raw Landing Load', sub: 'Idempotent Staging Partition' },
            { x: 352, num: 'T3', label: 'dbt Quality Gate', sub: 'Unique · Not Null · FK Tests' },
            { x: 520, num: 'T4', label: 'Curated Marts', sub: 'BI & ML Feature Views' },
          ].map((node, idx) => (
            <g key={node.num}>
              <rect
                x={node.x}
                y={34}
                width={144}
                height={118}
                fill={idx === 2 ? '#141413' : '#EAE3D5'}
                stroke={idx === 2 ? '#B83214' : 'rgba(20,20,19,0.28)'}
                strokeWidth={idx === 2 ? 1.5 : 1}
              />
              <text
                x={node.x + 12}
                y={60}
                fill={idx === 2 ? '#F05A36' : '#B83214'}
                fontSize="10.5"
                fontFamily="IBM Plex Mono, monospace"
              >
                {node.num}
              </text>
              <text
                x={node.x + 12}
                y={88}
                fill={idx === 2 ? '#F2EDE2' : '#141413'}
                fontSize="12"
                fontWeight="600"
              >
                {node.label}
              </text>
              <text
                x={node.x + 12}
                y={114}
                fill={idx === 2 ? '#C8CDD6' : '#46494E'}
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {node.sub.split(' · ')[0]}
              </text>
              <text
                x={node.x + 12}
                y={132}
                fill={idx === 2 ? '#C8CDD6' : '#46494E'}
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {node.sub.split(' · ')[1] ?? ''}
              </text>
              {idx < 3 && (
                <>
                  <line
                    x1={node.x + 144}
                    y1={93}
                    x2={node.x + 166}
                    y2={93}
                    stroke="#B83214"
                    strokeWidth="1.5"
                  />
                  <polygon
                    points={`${node.x + 162},88 ${node.x + 168},93 ${node.x + 162},98`}
                    fill="#B83214"
                  />
                </>
              )}
            </g>
          ))}
        </svg>
      ) : (
        <svg
          viewBox="0 0 680 190"
          className="h-auto w-full"
          role="img"
          aria-label={title}
        >
          {[
            { x: 16, num: '01', title: 'OLTP Source', lines: ['Laravel / Node APIs', 'PostgreSQL writes'] },
            { x: 184, num: '02', title: 'Incremental CDC', lines: ['Watermark windows', 'Append-only events'] },
            { x: 352, num: '03', title: 'Staging & Quality', lines: ['Schema assertions', 'Dedup & casting'] },
            { x: 520, num: '04', title: 'Star Schema Mart', lines: ['Fact & dim tables', 'BI & ML consumers'] },
          ].map((stage, idx) => (
            <g key={stage.num}>
              <rect
                x={stage.x}
                y={30}
                width={144}
                height={126}
                fill="#EAE3D5"
                stroke="rgba(20,20,19,0.28)"
              />
              <text x={stage.x + 12} y={56} fill="#B83214" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {stage.num}
              </text>
              <text x={stage.x + 12} y={82} fill="#141413" fontSize="12.5" fontWeight="600">
                {stage.title}
              </text>
              <line x1={stage.x + 12} y1={94} x2={stage.x + 132} y2={94} stroke="rgba(20,20,19,0.12)" />
              <text x={stage.x + 12} y={116} fill="#46494E" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {stage.lines[0]}
              </text>
              <text x={stage.x + 12} y={136} fill="#46494E" fontSize="10.5" fontFamily="IBM Plex Mono, monospace">
                {stage.lines[1]}
              </text>
              {idx < 3 && (
                <>
                  <line x1={stage.x + 144} y1={93} x2={stage.x + 166} y2={93} stroke="#B83214" strokeWidth="1.5" />
                  <polygon points={`${stage.x + 162},88 ${stage.x + 168},93 ${stage.x + 162},98`} fill="#B83214" />
                </>
              )}
            </g>
          ))}
        </svg>
      )}

      {caption && (
        <figcaption className="mt-3 font-editorial text-xs italic text-[#595D63]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function ArticleChart({ variant, title, caption }: ArticleVisualProps) {
  const [threshold, setThreshold] = useState(0.5);
  const [scaleTier, setScaleTier] = useState<'100k' | '5m' | '50m'>('5m');

  if (variant === 'precision_recall_curve') {
    // Conceptual logistic trade-off curve for illustrative demonstration
    const precision = Math.min(0.97, Math.max(0.35, 0.35 + threshold * 0.65));
    const recall = Math.min(0.96, Math.max(0.22, 1.04 - threshold * 0.85));
    const f1 = (2 * precision * recall) / (precision + recall);

    return (
      <figure className="my-10 border border-[#141413]/15 bg-[#F2EDE2] p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#141413]/12 pb-3">
          <span className="font-mono text-[11px] font-medium text-[#B83214]">
            Interactive Conceptual Visualization · Mathematical Trade-off
          </span>
          <span className="font-editorial text-lg font-medium text-[#141413]">
            {title}
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <svg viewBox="0 0 360 220" className="h-auto w-full" role="img" aria-label={title}>
              <line x1="40" y1="20" x2="40" y2="180" stroke="#141413" strokeOpacity="0.35" />
              <line x1="40" y1="180" x2="335" y2="180" stroke="#141413" strokeOpacity="0.35" />
              <text x="160" y="206" fill="#46494E" fontSize="10" fontFamily="IBM Plex Mono, monospace">Recall →</text>
              <text x="10" y="110" fill="#46494E" fontSize="10" fontFamily="IBM Plex Mono, monospace" transform="rotate(-90 12 110)">Precision</text>

              {/* Smooth concave PR curve */}
              <path
                d="M 65 36 Q 210 42 320 155"
                fill="none"
                stroke="#141413"
                strokeWidth="2"
              />
              {/* Current operating point */}
              <circle
                cx={40 + recall * 280}
                cy={180 - precision * 150}
                r="6"
                fill="#B83214"
              />
              <line
                x1={40 + recall * 280}
                y1={180 - precision * 150}
                x2={40 + recall * 280}
                y2="180"
                stroke="#B83214"
                strokeDasharray="3 3"
              />
            </svg>
          </div>

          <div className="space-y-4 md:col-span-5">
            <div>
              <label
                htmlFor="pr-threshold"
                className="flex items-center justify-between font-mono text-xs text-[#141413]"
              >
                <span>Decision Threshold (τ)</span>
                <span className="font-semibold text-[#B83214] tabular-nums">
                  {threshold.toFixed(2)}
                </span>
              </label>
              <input
                id="pr-threshold"
                type="range"
                min="0.20"
                max="0.85"
                step="0.05"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="mt-2 w-full accent-[#B83214]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 border-t border-[#141413]/12 pt-3 font-mono text-xs">
              <div>
                <p className="text-[10px] text-[#595D63]">Precision</p>
                <p className="font-semibold text-[#141413] tabular-nums">
                  {(precision * 100).toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#595D63]">Recall</p>
                <p className="font-semibold text-[#141413] tabular-nums">
                  {(recall * 100).toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-[10px] text-[#595D63]">F1 Score</p>
                <p className="font-semibold text-[#B83214] tabular-nums">
                  {f1.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {caption && (
          <figcaption className="mt-4 font-editorial text-xs italic text-[#595D63]">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  // OLTP vs OLAP Scaling Conceptual Comparison
  const tierValues = {
    '100k': { oltpMs: 38, olapMs: 24, label: '100k rows · Both patterns remain responsive' },
    '5m': { oltpMs: 420, olapMs: 55, label: '5M rows · Full multi-join cohort queries contend with OLTP locks' },
    '50m': { oltpMs: 1850, olapMs: 120, label: '50M rows · Partitioned analytical marts isolate BI scans cleanly' },
  }[scaleTier];

  return (
    <figure className="my-10 border border-[#141413]/15 bg-[#F2EDE2] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#141413]/12 pb-3">
        <span className="font-mono text-[11px] font-medium text-[#B83214]">
          Conceptual Architecture Chart · Illustrative Behaviour
        </span>
        <span className="font-editorial text-lg font-medium text-[#141413]">
          {title}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {(['100k', '5m', '50m'] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setScaleTier(tier)}
            className={`px-3 py-1.5 font-mono text-xs transition-colors ${
              scaleTier === tier
                ? 'bg-[#141413] text-[#F2EDE2]'
                : 'border border-[#141413]/20 text-[#46494E] hover:text-[#141413]'
            }`}
          >
            {tier.toUpperCase()} Rows
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between font-mono text-xs text-[#141413]">
            <span>Unpartitioned OLTP Multi-Join Query</span>
            <span className="tabular-nums">Relative Cost Index: {tierValues.oltpMs}</span>
          </div>
          <div className="mt-1 h-4 w-full bg-[#EAE3D5]">
            <div
              className="h-full bg-[#B83214] transition-all duration-300"
              style={{ width: `${Math.min(100, (tierValues.oltpMs / 1850) * 100)}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between font-mono text-xs text-[#141413]">
            <span>Partitioned Dimensional Mart (OLAP)</span>
            <span className="tabular-nums">Relative Cost Index: {tierValues.olapMs}</span>
          </div>
          <div className="mt-1 h-4 w-full bg-[#EAE3D5]">
            <div
              className="h-full bg-[#141413] transition-all duration-300"
              style={{ width: `${Math.min(100, (tierValues.olapMs / 1850) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <p className="mt-4 font-mono text-xs text-[#46494E]">{tierValues.label}</p>
      {caption && (
        <figcaption className="mt-2 font-editorial text-xs italic text-[#595D63]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
