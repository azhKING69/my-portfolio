import {
  BarChart3,
  Bot,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Film,
  GitBranch,
  Globe,
  MapPin,
  Network,
  PenTool,
  ShieldCheck,
  Sparkles,
  Trees,
  Users,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  siAnthropic,
  siApachekafka,
  siCplusplus,
  siDocker,
  siDrizzle,
  siFastapi,
  siGit,
  siGithubactions,
  siGooglecalendar,
  siGraphql,
  siHuggingface,
  siJavascript,
  siKubernetes,
  siLanggraph,
  siMetaai,
  siMlflow,
  siMongodb,
  siMysql,
  siNeo4j,
  siNextdotjs,
  siNodedotjs,
  siNumpy,
  siOllama,
  siOpencv,
  siOpenjdk,
  siOptuna,
  siPandas,
  siPostgresql,
  siPrisma,
  siPython,
  siPytorch,
  siQdrant,
  siReact,
  siRedis,
  siRust,
  siScikitlearn,
  siSequelize,
  siSocketdotio,
  siSqlite,
  siStreamlit,
  siSupabase,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siVercel,
  siWhatsapp,
  siYolo,
  type SimpleIcon,
} from "simple-icons";

interface BrandEntry {
  icon: SimpleIcon;
  /** Color override when the official brand hex is too dark on charcoal cards. */
  color?: string;
}

const BRAND_MAP: Record<string, BrandEntry> = {
  react: { icon: siReact },
  "node.js": { icon: siNodedotjs },
  nodejs: { icon: siNodedotjs },
  sequelize: { icon: siSequelize },
  postgresql: { icon: siPostgresql },
  postgres: { icon: siPostgresql },
  "socket.io": { icon: siSocketdotio, color: "currentColor" },
  docker: { icon: siDocker },
  "github actions": { icon: siGithubactions },
  typescript: { icon: siTypescript },
  javascript: { icon: siJavascript },
  "next.js": { icon: siNextdotjs, color: "currentColor" },
  nextjs: { icon: siNextdotjs, color: "currentColor" },
  prisma: { icon: siPrisma, color: "currentColor" },
  sqlite: { icon: siSqlite, color: "#38bdf8" },
  python: { icon: siPython },
  fastapi: { icon: siFastapi },
  mlflow: { icon: siMlflow },
  neo4j: { icon: siNeo4j },
  qdrant: { icon: siQdrant },
  langgraph: { icon: siLanggraph },
  pytorch: { icon: siPytorch },
  "scikit-learn": { icon: siScikitlearn },
  ollama: { icon: siOllama, color: "currentColor" },
  streamlit: { icon: siStreamlit },
  vercel: { icon: siVercel, color: "currentColor" },
  "c++": { icon: siCplusplus },
  "java / c++": { icon: siOpenjdk, color: "#f87171" },
  java: { icon: siOpenjdk, color: "#f87171" },
  "llama-3.1-8b": { icon: siMetaai },
  llama: { icon: siMetaai },
  optuna: { icon: siOptuna, color: "#60a5fa" },
  "whatsapp / email automation": { icon: siWhatsapp },
  whatsapp: { icon: siWhatsapp },
  yolov8: { icon: siYolo, color: "#60a5fa" },
  yolo: { icon: siYolo, color: "#60a5fa" },
  opencv: { icon: siOpencv },
  "calendar api": { icon: siGooglecalendar },
  redis: { icon: siRedis },
  kafka: { icon: siApachekafka, color: "currentColor" },
  kubernetes: { icon: siKubernetes },
  rust: { icon: siRust, color: "currentColor" },
  pandas: { icon: siPandas, color: "#818cf8" },
  numpy: { icon: siNumpy, color: "#38bdf8" },
  supabase: { icon: siSupabase },
  drizzle: { icon: siDrizzle },
  tailwindcss: { icon: siTailwindcss },
  tailwind: { icon: siTailwindcss },
  graphql: { icon: siGraphql },
  mongodb: { icon: siMongodb },
  huggingface: { icon: siHuggingface },
  tensorflow: { icon: siTensorflow },
  anthropic: { icon: siAnthropic, color: "currentColor" },
  mysql: { icon: siMysql, color: "#38bdf8" },
  git: { icon: siGit },
};

interface FallbackEntry {
  icon: LucideIcon;
  color: string;
}

const FALLBACK_RULES: Array<[RegExp, FallbackEntry]> = [
  [/sql/i, { icon: Database, color: "#38bdf8" }],
  [/distributed|network|cluster/i, { icon: Network, color: "#60a5fa" }],
  [/jwt|rbac|auth|security/i, { icon: ShieldCheck, color: "#34d399" }],
  [/async ai|agent/i, { icon: Bot, color: "#a78bfa" }],
  [/async/i, { icon: Zap, color: "#fbbf24" }],
  [/llm|gpt|ragas/i, { icon: Sparkles, color: "#a78bfa" }],
  [/qlora|unsloth|bitsandbytes|sam3/i, { icon: Cpu, color: "#f472b6" }],
  [/lightgbm|xgboost|arima/i, { icon: BarChart3, color: "#34d399" }],
  [/random forest|tree/i, { icon: Trees, color: "#4ade80" }],
  [/neural|lstm|rnn|bnn|cgan|cvae|fuzzy/i, { icon: BrainCircuit, color: "#f472b6" }],
  [/pandera|pipeline|workflow/i, { icon: Workflow, color: "#38bdf8" }],
  [/deepsort|vision/i, { icon: GitBranch, color: "#60a5fa" }],
  [/geospatial|map/i, { icon: MapPin, color: "#34d399" }],
  [/leadership|operations/i, { icon: Users, color: "#fbbf24" }],
  [/outreach|global/i, { icon: Globe, color: "#60a5fa" }],
  [/cinema|film/i, { icon: Film, color: "#f472b6" }],
  [/edit|story/i, { icon: PenTool, color: "#fbbf24" }],
];

function findBrand(label: string): BrandEntry | null {
  const key = label.trim().toLowerCase();
  if (BRAND_MAP[key]) return BRAND_MAP[key];
  for (const [alias, entry] of Object.entries(BRAND_MAP)) {
    if (key.includes(alias)) return entry;
  }
  return null;
}

function findFallback(label: string): FallbackEntry {
  for (const [pattern, entry] of FALLBACK_RULES) {
    if (pattern.test(label)) return entry;
  }
  return { icon: Code2, color: "var(--fg-muted)" };
}

/**
 * Renders a crisp brand SVG logo (or semantic icon fallback) with an instant hover tooltip.
 */
function TechLogoBadge({
  name,
  showLabel = false,
  compact = false,
}: {
  name: string;
  showLabel?: boolean;
  compact?: boolean;
}) {
  const brand = findBrand(name);
  const fallback = brand ? null : findFallback(name);
  const FallbackIcon = fallback?.icon;
  const iconSizeClass = compact ? "h-3.5 w-3.5 shrink-0" : "h-4 w-4 shrink-0";

  return (
    <span
      title={name}
      aria-label={name}
      className={`group/logo relative inline-flex items-center ${
        showLabel
          ? "gap-2 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--fg-muted)] transition-colors hover:border-[var(--hover-fg)]/60 hover:text-[var(--fg)]"
          : `justify-center rounded-md border border-[var(--border)]/80 bg-[var(--bg)]/60 transition-transform duration-150 hover:scale-110 hover:border-[var(--hover-fg)]/60 ${
              compact ? "p-1" : "p-2"
            }`
      }`}
    >
      {brand ? (
        <svg
          role="img"
          viewBox="0 0 24 24"
          className={iconSizeClass}
          style={{ fill: brand.color ?? `#${brand.icon.hex}` }}
          aria-hidden="true"
        >
          <path d={brand.icon.path} />
        </svg>
      ) : (
        FallbackIcon && (
          <FallbackIcon
            className={iconSizeClass}
            style={{ color: fallback.color }}
            aria-hidden="true"
          />
        )
      )}

      {showLabel ? (
        <span>{name}</span>
      ) : (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded border border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--fg)] opacity-0 shadow-md transition-opacity duration-150 group-hover/logo:opacity-100">
          {name}
        </span>
      )}
    </span>
  );
}

/**
 * Renders a horizontal row of technology brand logos (with optional text labels on detail pages).
 */
export function TechLogos({
  items,
  limit,
  showLabels = false,
  compact = false,
  alignRight = false,
}: {
  items: string[];
  limit?: number;
  showLabels?: boolean;
  compact?: boolean;
  alignRight?: boolean;
}) {
  const list = limit ? items.slice(0, limit) : items;
  if (list.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center ${compact ? "gap-1" : "gap-1.5"} ${
        alignRight ? "justify-end" : ""
      }`}
    >
      {list.map((tech) => (
        <TechLogoBadge
          key={tech}
          name={tech}
          showLabel={showLabels}
          compact={compact}
        />
      ))}
    </div>
  );
}
