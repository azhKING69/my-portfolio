import { count } from "drizzle-orm";
import { db } from "./index";
import {
  siteProfile,
  experiences,
  projects,
  posts,
  updates,
  shelfItems,
  educationItems,
  skillGroups,
} from "./schema";

let seedPromise: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  const [{ value: profileCount }] = await db
    .select({ value: count() })
    .from(siteProfile);

  if (profileCount > 0) {
    return;
  }

  const now = new Date();

  const insertedProfile = await db
    .insert(siteProfile)
    .values({
      id: 1,
      name: "Azizul Hoque",
      headline: "Building scalable backends, full-stack systems, and applied AI.",
      subheadline:
        "I'm Azizul Hoque, a software engineer at InMobi focused on system reliability, low-latency pipelines, and production ML. Across internships and university builds, I've cut traffic monitoring latency by 98%, processed ₹9L+ through an ACID fest wallet, and reached 4 hackathon podiums.",
      currentRole: "SDE-1",
      currentCompany: "InMobi",
      location: "Bengaluru, India",
      email: "azhkingshakil@gmail.com",
      statusText: "SDE-1 @ InMobi · Pushing toward SDE-2+",
      statusActive: true,
      bio: `I'm a Software Development Engineer (SDE-1) at **InMobi** and a B.Tech student at **IIT Madras** (CGPA 8.91/10). My work sits at the intersection of **high-throughput backend systems, full-stack product engineering, and production AI/ML**.

Across internships and university tech fests, I've built ACID-compliant digital wallets handling **₹9L+ across 1,000+ users**, slashed geospatial monitoring latency by **98% (125s → 2s)** for Chennai Traffic Police, shipped full-stack manufacturing ERPs, and engineered hybrid Graph RAG & MLOps pipelines.

Long-term, I'm focused on growing deep along the Individual Contributor engineering track (**SDE-1 → SDE-2 → SDE-3 → Staff**), mastering system design, reliability, and clear technical writing.`,
      nowContent: `- Ramping up and delivering production impact as an **SDE-1 at InMobi**
- Deepening fundamentals in **distributed systems, storage internals, and high-QPS service reliability**
- Reading *Designing Data-Intensive Applications* & sharpening **Codeforces (1407 → Expert)**
- Documenting engineering trade-offs, system designs, and debugging stories here in \`/writing\``,
      githubUrl: "https://github.com/azhKING69",
      linkedinUrl: "https://www.linkedin.com/in/azizulhoque99/",
      xUrl: "https://x.com",
      codeforcesHandle: "azizul_cf",
      codeforcesRating: 1407,
      codeforcesMaxRating: 1407,
      codeforcesRank: "Specialist",
      leetcodeHandle: "azizulhoque",
      leetcodeSolved: 350,
      leetcodeRating: 1720,
      dsaTotalSolved: "350+",
      resumeUrl: "/resume.pdf",
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning({ id: siteProfile.id });

  if (insertedProfile.length === 0) {
    return;
  }

  const [{ value: eduCount }] = await db
    .select({ value: count() })
    .from(educationItems);

  if (eduCount === 0) {
    await db.insert(educationItems).values([
      {
        year: "2023 - 2027",
        institution: "Indian Institute of Technology Madras",
        detail: "B.Tech, Civil Engineering · CGPA 8.91 / 10",
        sortOrder: 1,
      },
      {
        year: "2023",
        institution: "PM Shri JNV Sitapura, Rajasthan",
        detail: "Class XII (CBSE) · 95.6%",
        sortOrder: 2,
      },
      {
        year: "2021",
        institution: "PM Shri JNV Goalpara, Assam",
        detail: "Class X (CBSE) · 94.2%",
        sortOrder: 3,
      },
    ]);
  }

  const [{ value: skillCount }] = await db
    .select({ value: count() })
    .from(skillGroups);

  if (skillCount === 0) {
    await db.insert(skillGroups).values([
      {
        label: "Languages",
        items: "C++, Python, TypeScript, JavaScript, SQL",
        sortOrder: 1,
      },
      {
        label: "Backend & Web",
        items:
          "Next.js, React, Node.js, FastAPI, Prisma, Drizzle, Sequelize, PostgreSQL, SQLite, Docker, GitHub Actions",
        sortOrder: 2,
      },
      {
        label: "AI, ML & Data",
        items:
          "PyTorch, LightGBM, LangGraph, Neo4j, Qdrant, MLflow, Pandera, OpenCV, QLoRA / Unsloth, Optuna",
        sortOrder: 3,
      },
    ]);
  }

  await db.insert(experiences).values([
    {
      company: "InMobi",
      role: "Software Development Engineer 1 (SDE-1)",
      period: "2026 - Present",
      type: "work",
      location: "Bengaluru, India",
      summary:
        "Building and scaling production software systems in high-throughput ad-tech infrastructure, focusing on reliability, latency, and clean engineering craft.",
      highlights: JSON.stringify([
        "Designing and maintaining resilient backend services and APIs operating under strict latency budgets",
        "Driving end-to-end ownership from technical design docs through production observability and on-call rigor",
        "Collaborating across product and platform teams to ship measurable reliability and throughput improvements",
      ]),
      techStack: JSON.stringify([
        "TypeScript",
        "Java / C++",
        "Python",
        "Distributed Systems",
        "SQL",
        "Docker",
      ]),
      content: `## Focus Areas

Working as an SDE-1 at InMobi on high-throughput backend infrastructure, focusing on predictable latency, observability, and clean engineering ownership.

## Engineering Habits

- Writing clear design notes before jumping into implementation
- Measuring p95/p99 latency and resource bottlenecks rather than guessing
- Leaving codebases, tests, and runbooks cleaner for the next engineer`,
      impactMetric: "Current Role · IC Track",
      featured: true,
      sortOrder: 1,
    },
    {
      company: "Guna Solar Pvt. Ltd.",
      role: "AI & ML Intern",
      period: "May '26 - Jul '26",
      type: "internship",
      location: "Remote / India",
      summary:
        "Built an end-to-end AI-powered commercial solar proposal system, cutting proposal generation turnaround from 2 weeks to 10 minutes.",
      highlights: JSON.stringify([
        "Built a 10-step commercial solar engineering platform using Next.js/TypeScript + Python ML microservices with hybrid Prisma + SQLite geo-relational schemas",
        "Developed satellite imagery roof segmentation with SAM3 & automated obstacle detection, plus dwg/dxf CAD geometry extraction for panel sizing",
        "Enabled multimodal LLM extraction for electricity bills, datasheets & rate sheets, and built an 8760-hour PV simulation engine modeling thermal, clipping & IAM losses via PVGIS",
        "Automated template-driven DOCX & LibreOffice PDF proposal generation with dynamic financial yield modeling",
      ]),
      techStack: JSON.stringify([
        "Next.js",
        "TypeScript",
        "Python",
        "SAM3",
        "Prisma",
        "SQLite",
        "Multimodal LLMs",
      ]),
      content: `## System Overview

Commercial solar engineering proposals previously required ~2 weeks of manual CAD sizing, tariff parsing, yield modeling, and document formatting. I built an end-to-end 10-step platform combining a Next.js/TypeScript web workflow with Python computer vision and simulation microservices.

## Key Engineering Pieces

- **Roof & Obstacle Geometry:** Combined SAM3 satellite segmentation with \`dwg\`/\`dxf\` CAD extraction to place solar layouts accurately around rooftop obstructions.
- **8760-Hour Yield Simulation:** Modeled hourly weather, thermal losses, inverter clipping, and IAM effects using PVGIS yield data.
- **Document Pipeline:** Automated dynamic \`docx\` generation and LibreOffice PDF export directly from the engineering financial model.`,
      impactMetric: "2 weeks → 10 min proposal time",
      featured: true,
      sortOrder: 2,
    },
    {
      company: "SSB Engineers Pvt. Ltd.",
      role: "Software Intern",
      period: "Nov '25 - Jan '26",
      type: "internship",
      location: "Remote / India",
      summary:
        "Architected and deployed a full-stack manufacturing ERP streamlining 200+ daily orders & inventory, cutting manual effort and turnaround time by 50%.",
      highlights: JSON.stringify([
        "Implemented JWT-based RBAC across 3 operational roles with a rolling inventory ledger auditing stock across 5 order stages",
        "Designed relational PostgreSQL schema with Prisma ORM and deployed the production system on Vercel",
        "Integrated an AI Assistant using LLM function-calling so non-technical floor staff can query live inventory and order status in natural language",
      ]),
      techStack: JSON.stringify([
        "Next.js",
        "PostgreSQL",
        "Prisma",
        "JWT RBAC",
        "LLM Function Calling",
        "Vercel",
      ]),
      content: `## Production Manufacturing Workflow

Built and shipped an internal ERP replacing spreadsheets and paper logs for 200+ daily manufacturing orders.

## Architecture Highlights

- **Role-Based Access Control:** Enforced JWT RBAC across 3 distinct operational roles so shop-floor, inventory, and management views stay cleanly scoped.
- **Rolling Inventory Ledger:** Audited stock transitions across 5 order lifecycle stages inside a relational PostgreSQL + Prisma schema.
- **Natural-Language Querying:** Added an LLM function-calling assistant enabling non-technical staff to ask live questions about inventory and pending orders safely.`,
      impactMetric: "200+ daily orders · 50% less manual effort",
      featured: true,
      sortOrder: 3,
    },
    {
      company: "Zeex AI",
      role: "AI & ML Intern",
      period: "Oct '25 - Feb '26",
      type: "internship",
      location: "Chennai, India",
      summary:
        "Engineered a scalable real-time traffic intelligence platform for Chennai Traffic Police combining async geospatial pipelines and computer vision.",
      highlights: JSON.stringify([
        "Built an asynchronous Google Matrix API ingestion pipeline reducing monitoring latency by 98% (125s → 2s)",
        "Developed adaptive congestion classification via K-Means clustering across 125 urban road segments",
        "Built CCTV ground-truth validation using YOLOv8 + DeepSORT to compute PCU metrics and detect 3-minute upstream API lag",
      ]),
      techStack: JSON.stringify([
        "Python",
        "AsyncIO",
        "YOLOv8",
        "DeepSORT",
        "Scikit-learn",
        "Geospatial APIs",
      ]),
      content: `## Real-Time Traffic Intelligence

Built for Chennai Traffic Police to monitor urban congestion across 125 road segments without multi-minute polling delays.

## Technical Breakdown

- **Async Ingestion (125s to 2s):** Replaced sequential HTTP polling with a bounded \`asyncio\` fan-out pipeline, cutting ingestion latency by 98%.
- **Adaptive Congestion Clustering:** Applied K-Means clustering per road segment to adapt thresholds across rush-hour vs off-peak traffic regimes.
- **CCTV Ground-Truth Validation:** Used YOLOv8 + DeepSORT to count Passenger Car Units (PCU) from live camera feeds, surfacing ~3 minute upstream API lag.`,
      impactMetric: "98% latency reduction (125s → 2s)",
      featured: true,
      sortOrder: 4,
    },
    {
      company: "Global Hyperloop Competition (GHC)",
      role: "Core & Vertical Head",
      period: "Oct '23 - Apr '25",
      type: "leadership",
      location: "IIT Madras",
      summary:
        "Organized the world's largest student-run Hyperloop competition at IIT Madras, engaging engineering teams from 10+ countries.",
      highlights: JSON.stringify([
        "Led a 6-member vertical team coordinating international participants, logistics, and technical showcases",
        "Produced and hosted engineering podcasts featuring industry executives, government officials, and Hyperloop experts",
      ]),
      techStack: JSON.stringify(["Leadership", "Operations", "Global Outreach"]),
      impactMetric: "10+ countries engaged",
      featured: false,
      sortOrder: 5,
    },
    {
      company: "IITM TV",
      role: "Content Creator & Assistant Core Coordinator",
      period: "Mar '24 - Apr '25",
      type: "leadership",
      location: "IIT Madras",
      summary:
        "Directed, shot, and edited flagship campus productions reaching 11K+ YouTube views.",
      highlights: JSON.stringify([
        "Edited official IITM TV flagship features 'Passing Petals' and 'Convocation 2025' (11K+ views)",
        "Produced 'Adhura Khwaab' short film as cinematographer and editor inside a 51-hour production sprint",
      ]),
      techStack: JSON.stringify(["Cinematography", "Editing", "Storytelling"]),
      impactMetric: "11K+ YouTube views",
      featured: false,
      sortOrder: 6,
    },
  ]);

  await db.insert(projects).values([
    {
      slug: "shaastra-digital-wallet",
      title: "Digital Wallet & Coupon Distribution Platform",
      tagline:
        "ACID-compliant full-stack fest wallet serving 1,000+ users and ₹9L+ in transactions over 5 days at Shaastra Tech Fest 2026.",
      category: "fullstack",
      award: "Production · Shaastra Tech Fest 2026",
      period: "2026",
      status: "Production",
      techStack: JSON.stringify([
        "React",
        "Node.js",
        "Sequelize",
        "PostgreSQL",
        "Socket.io",
        "Docker",
        "GitHub Actions",
      ]),
      metrics: JSON.stringify([
        { label: "Volume Processed", value: "₹9L+" },
        { label: "Active Users", value: "1,000+" },
        { label: "Window", value: "5 Fest Days" },
        { label: "Guarantee", value: "ACID Rollback" },
      ]),
      problem:
        "Paper food and event coupons at IIT Madras's Shaastra Tech Fest caused long vendor queues, reconciliation errors, and zero real-time auditability across 5 high-traffic days.",
      architecture:
        "React SPA client backed by a containerized Node.js/Express API, PostgreSQL with Sequelize managed transactions, Socket.io event push for instant vendor confirmation, and GitHub Actions CI/CD.",
      decisions:
        "Enforced strict ACID-compliant balance transfers with Sequelize transactions and automatic rollback instead of eventual consistency; combined JWT + OTP + S-PIN RBAC with express-rate-limit on auth routes; added B-tree indexes and in-memory vendor profile caching to keep hot reads sub-millisecond.",
      outcomes:
        "Replaced paper coupons completely across fest vendors, processing ₹9L+ across 1,000+ users over 5 days with zero double-spend incidents.",
      content: `## Context & Scale

During **Shaastra Tech Fest 2026**, thousands of attendees needed instant, reliable payments at campus food stalls and event booths without relying on paper coupons or flaky external UPI webhooks in congested networks.

## Key Engineering Guarantees

- **Strict ACID Transfers:** Every wallet debit/credit executes inside a Sequelize database transaction with deterministic rollback on any invariant failure.
- **Defense-in-Depth Auth:** Combined short-lived JWT sessions, OTP verification, and transaction-level S-PIN checks with \`express-rate-limit\` protecting auth endpoints.
- **Hot-Path Optimization:** Added composite B-tree indexes on ledger queries and an in-memory cache for read-heavy vendor profiles.
- **Real-Time UX:** \`Socket.io\` pushed live settlement confirmations to both attendee and vendor screens immediately on commit.
- **CI/CD:** Containerized with Docker and backed by automated test suites via GitHub Actions.`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: true,
      sortOrder: 1,
      createdAt: now,
    },
    {
      slug: "nyc-taxi-mlops-pipeline",
      title: "End-to-End MLOps Pipeline for NYC Taxi ETA",
      tagline:
        "Automated training, validation, drift-triggered retraining, and containerized serving pipeline over 4M+ monthly trip records.",
      category: "ml-ai",
      award: null,
      period: "2025 - 2026",
      status: "Open Source",
      techStack: JSON.stringify([
        "Python",
        "LightGBM",
        "Pandera",
        "MLflow",
        "FastAPI",
        "Docker",
        "GitHub Actions",
      ]),
      metrics: JSON.stringify([
        { label: "Monthly Volume", value: "4M+ rows" },
        { label: "Serving", value: "FastAPI + Docker" },
        { label: "Validation", value: "Pandera" },
        { label: "Tracking", value: "MLflow Registry" },
      ]),
      problem:
        "Notebooks break in production when upstream schemas drift, features skew, or models degrade silently over time.",
      architecture:
        "Schema-enforced ingestion (Pandera) -> feature pipeline -> LightGBM training tracked in MLflow -> model registry promotion -> FastAPI inference container deployed via GitHub Actions.",
      decisions:
        "Chose LightGBM over deep tabular models for predictable low-latency inference and memory footprint; enforced strict Pandera dataframe contracts before training and serving to catch silent NaN/type regressions early.",
      outcomes:
        "Delivered reproducible model versioning, automated drift-based retraining triggers, and CI/CD-verified containerized inference endpoints.",
      content: `## System Overview

Trained on **4M+ NYC taxi records per month**, this project treats ML as a first-class software engineering pipeline rather than an isolated notebook.

## Pipeline Stages

1. **Data Contracts:** Enforced column types, bounds, and nullability with **Pandera** before any feature computation.
2. **Experimentation & Registry:** Tracked metrics, hyperparameters, and artifacts in **MLflow**, gating promotion via validation thresholds.
3. **Drift & Retraining:** Automated drift detection triggers retraining workflows when input distributions shift.
4. **Serving & CI/CD:** Packaged inference inside a **FastAPI + Docker** service with automated tests and deployment via **GitHub Actions**.`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: true,
      sortOrder: 2,
      createdAt: now,
    },
    {
      slug: "self-corrective-graph-rag",
      title: "Self-Corrective Graph RAG for IS Code Compliance",
      tagline:
        "Hybrid Neo4j + Qdrant retrieval agent with LangGraph grading loops across 1,773 Indian Standard clauses (+21% Faithfulness).",
      category: "ml-ai",
      award: null,
      period: "2025 - 2026",
      status: "Completed",
      techStack: JSON.stringify([
        "LangGraph",
        "Neo4j",
        "Qdrant",
        "Ragas",
        "Python",
        "LLMs",
      ]),
      metrics: JSON.stringify([
        { label: "Context Precision", value: "+17%" },
        { label: "Faithfulness", value: "+21%" },
        { label: "Indexed Clauses", value: "1,773" },
        { label: "Retrieval", value: "Graph + Vector" },
      ]),
      problem:
        "Engineering codes contain dense cross-references ('subject to Clause 4.2.1 unless Table 5 applies') that naive chunked vector search completely misses or hallucinates.",
      architecture:
        "Dual-store retrieval combining a Neo4j clause-dependency knowledge graph with Qdrant dense embeddings, orchestrated by a LangGraph state machine that grades retrieved chunks and triggers query rewrites or web fallback.",
      decisions:
        "Paired graph traversal with dense vector recall instead of increasing top-K chunk sizes, preventing context dilution; added an explicit LLM relevance grader before generation.",
      outcomes:
        "Measured +17% Context Precision and +21% Faithfulness over Naive RAG using the Ragas evaluation suite.",
      content: `## Why Naive RAG Fails on Standards

Civil and structural **IS Codes** are deeply hierarchical, where one clause routinely overrides or depends on tables and sub-clauses pages away. Standard fixed-window chunking severs those links.

## Hybrid Architecture

- **Neo4j Knowledge Graph:** Captures explicit clause hierarchy and cross-references across **1,773 IS Code clauses**.
- **Qdrant Vector Search:** Handles semantic recall when users ask in natural language rather than clause IDs.
- **LangGraph Self-Correction:** Grades retrieved evidence for relevance, filters noise, rewrites queries on low recall, and falls back gracefully when out-of-corpus.
- **Quantitative Eval:** Validated via **Ragas**, improving Context Precision by **17%** and Faithfulness by **21%**.`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: true,
      sortOrder: 3,
      createdAt: now,
    },
    {
      slug: "corporate-default-risk-plutus",
      title: "Corporate 'Default Risk' Prediction (PLUTUS)",
      tagline:
        "3rd Prize at IIT Dhanbad: Imbalanced-class ensemble (BRF + LightGBM) across 8,000+ firms with 93 engineered financial features.",
      category: "hackathon",
      award: "3rd Prize · PLUTUS, IIT Dhanbad",
      period: "2025",
      status: "3rd Prize",
      techStack: JSON.stringify([
        "Python",
        "LightGBM",
        "Balanced Random Forest",
        "Optuna",
        "Scikit-learn",
      ]),
      metrics: JSON.stringify([
        { label: "Placement", value: "3rd Prize" },
        { label: "Macro F1", value: "0.64 → 0.71" },
        { label: "Class Imbalance", value: "13.7 : 1" },
        { label: "Features", value: "93 Engineered" },
      ]),
      problem:
        "Predicting rare corporate bankruptcies across 8,000+ companies with a severe 13.7:1 class imbalance where naive accuracy hides complete failure on minority defaults.",
      architecture:
        "Multi-year financial ratio feature factory -> Balanced Random Forest + LightGBM ensemble -> Optuna hyperparameter search -> precision-recall threshold calibration.",
      decisions:
        "Moved away from the default 0.50 probability cutoff; tuned decision threshold via precision-recall curve analysis (0.50 → 0.7974) specifically optimizing minority-class F1.",
      outcomes:
        "Lifted Macro F1 from 0.64 to 0.71 and secured 3rd Prize at PLUTUS, IIT Dhanbad.",
      content: `## Handling 13.7:1 Class Imbalance

Standard classifiers optimize overall accuracy and happily ignore the 6–7% of companies that actually default.

## Approach

- Engineered **93 multi-year financial & liquidity features** across 8,000+ companies.
- Ensembled **Balanced Random Forest + LightGBM** and tuned hyperparameters with **Optuna**.
- Optimized decision threshold via **Precision-Recall curve analysis (0.50 → 0.7974)**, pushing Macro F1 from **0.64 → 0.71**.`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: true,
      sortOrder: 4,
      createdAt: now,
    },
    {
      slug: "b2b-lead-qualification-agent",
      title: "B2B SaaS Lead Qualification Agent",
      tagline:
        "3rd Prize at Techno Vision, MIT-WPU: Dual-agent async system enriching, scoring, and booking top inbound leads in under 90s.",
      category: "hackathon",
      award: "3rd Prize · Techno Vision, MIT-WPU",
      period: "2025",
      status: "3rd Prize",
      techStack: JSON.stringify([
        "Python",
        "Async AI Agents",
        "LLMs",
        "Calendar API",
        "WhatsApp / Email Automation",
      ]),
      metrics: JSON.stringify([
        { label: "Placement", value: "3rd Prize" },
        { label: "Turnaround", value: "< 90 sec" },
        { label: "Architecture", value: "2 Async Agents" },
        { label: "Output", value: "PDF + Booking" },
      ]),
      problem:
        "Manual SDR lead triage takes hours, causing high-intent B2B buyers to go cold before receiving relevant context or meeting slots.",
      architecture:
        "Asynchronous two-agent pipeline: Agent 1 enriches and scores leads into 3 priority tiers; Agent 2 resolves calendar availability and triggers automated PDF brief generation, email, and WhatsApp confirmation.",
      decisions:
        "Split enrichment/scoring from scheduling asynchronously so top-tier leads never wait behind slow external enrichment retries on lower-priority items.",
      outcomes:
        "Cut lead-to-booking time under 90 seconds and won 3rd Prize at Techno Vision, MIT-WPU.",
      content: `## Speed-to-Lead Under 90 Seconds

Built an asynchronous two-agent architecture that replaces manual inbound lead triage:

- **Scoring Agent:** Enriches inbound B2B leads and classifies them into 3 actionable priority tiers.
- **Scheduling & Action Agent:** Finds open calendar slots and executes end-to-end delivery (custom PDF brief, calendar invite, email, and WhatsApp confirmation).`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: false,
      sortOrder: 5,
      createdAt: now,
    },
    {
      slug: "qlora-llama3-json-extraction",
      title: "QLoRA Fine-Tuning Llama-3.1-8B for JSON Extraction",
      tagline:
        "4-bit quantized SFT over 18K+ OSHA narratives boosting structured extraction accuracy from 64% to 77.8% at 75% lower VRAM.",
      category: "ml-ai",
      award: null,
      period: "2025",
      status: "Completed",
      techStack: JSON.stringify([
        "PyTorch",
        "Llama-3.1-8B",
        "QLoRA",
        "Unsloth",
        "bitsandbytes",
        "Ollama",
        "Streamlit",
      ]),
      metrics: JSON.stringify([
        { label: "Accuracy", value: "64% → 77.8%" },
        { label: "VRAM Reduction", value: "-75%" },
        { label: "Dataset", value: "18K+ rows" },
        { label: "Artifact", value: "4.7GB GGUF" },
      ]),
      problem:
        "Zero-shot 8B models frequently fail strict JSON schemas on messy real-world safety incident narratives, while full fine-tuning demands enterprise GPU clusters.",
      architecture:
        "4-bit QLoRA supervised fine-tuning with Unsloth & bitsandbytes -> GGUF quantization -> local Ollama serving with a Streamlit verification UI.",
      decisions:
        "Targeted 4-bit QLoRA with Unsloth kernels to fit within consumer GPU budgets (-75% VRAM) and quantized to a portable 4.7GB GGUF so inference runs completely offline.",
      outcomes:
        "Improved exact structured field extraction accuracy from 64% to 77.8% across 6 target JSON fields.",
      content: `## Efficient Domain Adaptation

Performed Supervised Fine-Tuning (SFT) on **Llama-3.1-8B** to extract 6 structured JSON fields from **18K+ unstructured OSHA incident narratives**.

- **75% VRAM Reduction:** Used **QLoRA, Unsloth, and bitsandbytes** 4-bit quantization.
- **+13.8% Accuracy Gain:** Raised schema-valid extraction from **64% → 77.8%**.
- **Local Deployment:** Exported a **4.7GB GGUF** artifact served locally via **Ollama & Streamlit**.`,
      githubUrl: "https://github.com/azhKING69",
      liveUrl: null,
      featured: false,
      sortOrder: 6,
      createdAt: now,
    },
    {
      slug: "broadband-spectrum-lnn",
      title: "Broadband Spectrum Prediction with Liquid Neural Nets",
      tagline:
        "Research with Prof. Raghukanth STG: Continuous ODE Liquid Time-Constant networks extrapolating high-frequency seismic motion.",
      category: "research",
      award: "IIT Madras Research",
      period: "2025",
      status: "Research",
      techStack: JSON.stringify([
        "PyTorch",
        "Liquid Neural Networks",
        "BNN / CGAN / CVAE",
        "Clustering",
      ]),
      metrics: JSON.stringify([
        { label: "Model", value: "Continuous ODE" },
        { label: "Cutoff", value: "LF (≤ 1Hz) → HF" },
        { label: "Uncertainty", value: "BNN / CVAE" },
      ]),
      problem:
        "Physics-based seismic simulations capture low-frequency ground motion well (≤1Hz) but struggle to resolve high-frequency spectra critical for structural engineering.",
      architecture:
        "Liquid Time-Constant (LTC) continuous ODE network paired with BNN, CGAN, and CVAE models for aleatory/epistemic uncertainty quantification and unsupervised quake clustering.",
      decisions:
        "Adopted continuous-time ODE formulations to preserve physical temporal dynamics across irregularly sampled seismic waveforms, validated clustering via Elbow, Silhouette, and AIC-BIC.",
      outcomes:
        "Built a complete broadband ground-motion modeling and uncertainty-quantification research suite.",
      content: `## Continuous-Time Sequence Modeling

Conducted under **Prof. Raghukanth STG** at IIT Madras:

- Implemented a **Liquid Time-Constant (LTC)** network as a continuous ODE to extrapolate high-frequency motion from low-frequency (\`≤ 1Hz\`) data.
- Built **BNN, CGAN, and CVAE** ground-motion models to separate aleatory and epistemic uncertainties.
- Clustered seismic events with K-Means, DBSCAN, Hierarchical, and GMM models tuned via Elbow, Silhouette, and AIC-BIC.`,
      githubUrl: null,
      liveUrl: null,
      featured: false,
      sortOrder: 7,
      createdAt: now,
    },
    {
      slug: "hydrological-data-modelling",
      title: "Hydrological Streamflow Analysis & Regionalization",
      tagline:
        "Research with Prof. Chingka Kalai: Sequence & tree-based streamflow prediction (R² = 0.72) and fuzzy basin clustering across 41 stations.",
      category: "research",
      award: "IIT Madras Research",
      period: "2024 - 2025",
      status: "Research",
      techStack: JSON.stringify([
        "Python",
        "LSTM / RNN",
        "XGBoost",
        "ARIMA",
        "Fuzzy C-Means",
      ]),
      metrics: JSON.stringify([
        { label: "Weather → Flow", value: "R² = 0.72" },
        { label: "Stations", value: "41 Basins" },
        { label: "Validation", value: "Silhouette" },
      ]),
      problem:
        "Predicting basin streamflow under seasonal weather volatility and grouping hydrologically similar stations without overfitting to local noise.",
      architecture:
        "Classical ARIMA + deep LSTM/RNN seasonal decomposition, Random Forest / GBM / XGBoost regressors, and Fuzzy c-means spatial clustering across 41 monitoring stations.",
      decisions:
        "Evaluated fuzzy membership instead of hard clustering so transitional river basins retain continuous similarity weights.",
      outcomes:
        "Achieved R² = 0.72 predicting streamflow from meteorological inputs and regionalized 41 stations cleanly.",
      content: `## Basin Hydrology Modeling

Conducted under **Prof. Chingka Kalai** at IIT Madras:

- Modeled seasonal streamflow dynamics with **ARIMA, LSTM, and RNN** architectures.
- Trained **Random Forest, Gradient Boosting, and XGBoost** weather-to-streamflow regressors (**R² = 0.72**).
- Regionalized **41 monitoring stations** via **Fuzzy c-means clustering**, validated by silhouette score.`,
      githubUrl: null,
      liveUrl: null,
      featured: false,
      sortOrder: 8,
      createdAt: now,
    },
  ]);

  await db.insert(posts).values([
    {
      slug: "acid-digital-wallets-under-burst-traffic",
      title: "Designing ACID-Compliant Digital Wallets Under Fest-Scale Burst Traffic",
      excerpt:
        "Lessons from processing ₹9L+ across 1,000+ users in 5 days: transactional invariants, S-PIN defense-in-depth, and keeping hot vendor reads fast.",
      content: `## Why Money Movement Breaks Under Burst Load

At **Shaastra Tech Fest 2026**, attendees buy food and event passes in tight waves, creating hundreds of concurrent checkouts right when a flagship event ends. Under that burst, two naive patterns fail immediately:

1. **Read-then-write race conditions:** Reading a user's balance in application code, checking \`balance >= amount\`, and issuing an \`UPDATE\` allows two parallel requests to double-spend the same balance.
2. **Partial failures across side effects:** Deducting buyer balance without crediting the vendor, or crashing mid-ledger write, leaves money floating in limbo.

## Enforcing Invariants at the Database Boundary

Every transfer in our Node.js + PostgreSQL system ran inside a strict **Sequelize managed transaction**:

\`\`\`ts
await sequelize.transaction(async (t) => {
  const sender = await Wallet.findByPk(senderId, {
    lock: t.LOCK.UPDATE,
    transaction: t,
  });

  if (!sender || sender.balance < amount) {
    throw new InsufficientBalanceError();
  }

  await sender.decrement("balance", { by: amount, transaction: t });
  await vendor.increment("balance", { by: amount, transaction: t });
  await LedgerEntry.create(
    { fromId: senderId, toId: vendorId, amount, status: "COMMITTED" },
    { transaction: t }
  );
});
\`\`\`

Notice \`t.LOCK.UPDATE\`: row-level locking serializes concurrent debits for the *same* wallet without blocking unrelated attendees paying other stalls.

## Keeping Hot Paths Fast

- **B-tree indexes** on \`(wallet_id, created_at DESC)\` kept transaction history lookups snappy even as the ledger grew.
- **In-memory vendor cache:** Vendor metadata rarely changes during the fest; caching vendor profiles eliminated thousands of redundant DB round-trips.
- **Layered auth:** JWT + OTP onboarding + transaction S-PIN + \`express-rate-limit\` stopped brute-force attempts early at the edge.

## Takeaway for Growing Engineers

Correctness first, then latency. Most performance bottlenecks at 1k–10k user scale come from unindexed scans and N+1 reads rather than ACID transactions themselves.`,
      tags: JSON.stringify(["Systems", "Backend", "PostgreSQL", "Databases"]),
      readingTime: 5,
      published: true,
      featured: true,
      views: 142,
      likes: 18,
      publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 6),
      createdAt: now,
      updatedAt: now,
    },
    {
      slug: "cutting-geospatial-pipeline-latency-by-98-percent",
      title: "Cutting Geospatial Pipeline Latency by 98%: 125s Sequential Calls to 2s Async Fan-Out",
      excerpt:
        "How async concurrency, bounded semaphores, and CCTV ground-truth validation turned a 2-minute traffic polling job into a real-time alert engine.",
      content: `## The 125-Second Bottleneck

When building the real-time traffic congestion system for **Chennai Traffic Police** at Zeex AI, we polled route travel times across **125 road segments**.

A straightforward synchronous loop waiting ~1 second per HTTP call took **125 seconds** per cycle, which was unusable for live congestion alerts, especially when upstream APIs themselves lagged by ~3 minutes.

## Moving to Bounded Async Concurrency

Switching to \`asyncio\` + \`aiohttp\` with a bounded \`asyncio.Semaphore\` let us fan out requests concurrently while respecting rate limits and avoiding connection-pool exhaustion:

\`\`\`python
async def fetch_all_segments(session, segments, max_concurrency=25):
    sem = asyncio.Semaphore(max_concurrency)

    async def fetch_one(seg):
        async with sem:
            return await fetch_segment_eta(session, seg)

    return await asyncio.gather(*(fetch_one(s) for s in segments))
\`\`\`

Total cycle time dropped from **125s to 2s** (a **98% reduction**).

## Validating APIs Against Reality

External traffic APIs aren't ground truth; they often lag real-world jams by several minutes. To catch that lag, we paired the API stream with **YOLOv8 + DeepSORT** on CCTV feeds to derive **Passenger Car Unit (PCU)** density directly, surfacing a consistent **~3 minute upstream API lag** and calibrating K-Means congestion thresholds dynamically per corridor.`,
      tags: JSON.stringify(["Performance", "Python", "Async", "Systems"]),
      readingTime: 4,
      published: true,
      featured: true,
      views: 98,
      likes: 12,
      publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 14),
      createdAt: now,
      updatedAt: now,
    },
    {
      slug: "hybrid-graph-rag-over-naive-vector-search",
      title: "Why Naive Vector RAG Fails Technical Standards and How Hybrid Graph RAG Fixes It",
      excerpt:
        "Combining Neo4j clause graphs, Qdrant vector search, and LangGraph self-correction boosted Faithfulness by 21% across 1,773 IS Code clauses.",
      content: `## The Illusion of Fixed-Chunk Vector Search

In normal prose, semantic similarity correlates strongly with usefulness. In engineering standards (like Indian Standard **IS Codes**), a clause saying *"Minimum reinforcement shall satisfy Table 3 except as modified in Clause 26.5.2"* has almost zero keyword overlap with the numbers inside Table 3.

Pure vector search retrieves the sentence, while missing the actual table or exception it depends on.

## Hybrid Retrieval + Self-Corrective Grading

1. **Qdrant Dense Vector Recall** surfaces semantically relevant entry clauses from user queries.
2. **Neo4j Graph Expansion** traverses 1–2 hops along \`REFERENCES\`, \`OVERRIDES\`, and \`PARENT_SECTION\` edges across **1,773 indexed clauses**.
3. **LangGraph Grader Loop** evaluates retrieved chunks before synthesis, filtering irrelevant nodes and rewriting queries (or falling back to web search) if evidence is insufficient.

Evaluated with **Ragas**, this raised **Context Precision by 17%** and **Faithfulness by 21%** over naive chunked RAG.`,
      tags: JSON.stringify(["AI Systems", "RAG", "Neo4j", "Architecture"]),
      readingTime: 4,
      published: true,
      featured: false,
      views: 76,
      likes: 9,
      publishedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 24),
      createdAt: now,
      updatedAt: now,
    },
  ]);

  await db.insert(updates).values([
    {
      category: "Career",
      title: "Starting as SDE-1 at InMobi",
      content:
        "Officially ramped into the SDE-1 chapter at InMobi! Focusing on high-scale backend fundamentals, clean design docs, and building habits that compound toward SDE-2 and beyond.",
      linkUrl: "https://www.linkedin.com/in/azizulhoque99/",
      linkLabel: "Connect on LinkedIn",
      pinned: true,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 12),
    },
    {
      category: "Build",
      title: "Launched new personal site & engineering log",
      content:
        "Shipped this site on Next.js 16, Tailwind v4, and Drizzle/SQLite to publish technical deep dives, system case studies, and short engineering notes.",
      linkUrl: "/writing",
      linkLabel: "Read engineering notes",
      pinned: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 48),
    },
    {
      category: "CP",
      title: "Crossed 1407 (Specialist) on Codeforces",
      content:
        "Hit 1407 Specialist on Codeforces alongside 350+ DSA problems across LeetCode, GfG, and CF. Next target: consistent Div. 2 C/D clears on the road to Expert (1600).",
      linkUrl: "/about#cp",
      linkLabel: "View CP stats",
      pinned: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 5),
    },
    {
      category: "TIL",
      title: "Threshold tuning beats default 0.50 on imbalanced data",
      content:
        "On 13.7:1 imbalanced corporate default data (PLUTUS, IIT Dhanbad), optimizing the PR-curve threshold (0.50 → 0.7974) mattered just as much as switching from single trees to BRF+LGBM.",
      linkUrl: "/work/corporate-default-risk-plutus",
      linkLabel: "Case study",
      pinned: false,
      createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 11),
    },
  ]);

  await db.insert(shelfItems).values([
    {
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      kind: "book",
      status: "reading",
      takeaway:
        "The gold standard for reasoning about replication, partitioning, consensus, and transaction isolation levels.",
      url: "https://dataintensive.net/",
      sortOrder: 1,
    },
    {
      title: "Staff Engineer: Leadership beyond the management track",
      author: "Will Larson",
      kind: "book",
      status: "reading",
      takeaway:
        "Clarifies how technical scope, RFCs, and quiet force multiplication scale across SDE-2 → SDE-4+ levels.",
      url: "https://staffeng.com/book",
      sortOrder: 2,
    },
    {
      title: "Systems Performance (2nd Edition)",
      author: "Brendan Gregg",
      kind: "book",
      status: "completed",
      takeaway:
        "Mental models for CPU, memory, and I/O bottlenecks: always measure before guessing.",
      url: null,
      sortOrder: 3,
    },
    {
      title: "4x Tech Hackathon Podium Finishes",
      author: "PLUTUS (IIT Dhanbad) · Techno Vision (MIT-WPU) · +2 more",
      kind: "honor",
      status: "award",
      takeaway:
        "Rapid 24–48h engineering under pressure: ML risk ensembles, autonomous AI agents, and production prototypes.",
      url: "/work?tab=hackathon",
      sortOrder: 4,
    },
    {
      title: "Gold Medal · Saevus Eco-Achievers Olympiad",
      author: "National Level",
      kind: "honor",
      status: "award",
      takeaway:
        "National Gold Medalist; also podium finisher in Vidyarthi Vigyan Manthan (VVM) Stage-2 in Northeast India.",
      url: null,
      sortOrder: 5,
    },
    {
      title: "FLY Scholar · Finding Leader in You (CMI)",
      author: "Competitiveness Mindset Institute · IIT Gandhinagar",
      kind: "honor",
      status: "award",
      takeaway:
        "Selected scholar developing leadership, communication, and non-cognitive problem-solving craft.",
      url: null,
      sortOrder: 6,
    },
  ]);
}

if (require.main === module) {
  ensureSeeded()
    .then(() => {
      console.log("Database seeded successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed error:", err);
      process.exit(1);
    });
}
