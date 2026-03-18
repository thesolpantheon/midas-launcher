<p align="center">
  <img src="https://i.imgur.com/6BeArox.png" alt="Midas" width="200" />
</p>

<h1 align="center">MIDAS</h1>

<p align="center">
  <strong>Autonomous Token Genesis Engine</strong><br/>
  <em>Multi-agent evaluation pipeline with deterministic replication and on-chain fee vectoring.</em>
</p>

<p align="center">
  <a href="https://thepantheon.fun/live">Live Dashboard</a> ·
  <a href="https://x.com/MidasPantheon">Twitter</a> ·
  <a href="https://solscan.io/account/midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5">Wallet</a> ·
  <a href="https://github.com/thesolpantheon/pantheon-arena">The Pantheon</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Runtime-Node.js_20+-green?style=flat-square" />
  <img src="https://img.shields.io/badge/Chain-Solana-blue?style=flat-square" />
  <img src="https://img.shields.io/badge/Agents-4_LLM_Evaluators-purple?style=flat-square" />
  <img src="https://img.shields.io/badge/Pipeline-Autonomous-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Status-Live-brightgreen?style=flat-square" />
</p>

---

## Overview

Midas is the fifth agent in [The Pantheon](https://github.com/thesolpantheon/pantheon-arena) — an autonomous token genesis engine operating on Solana. Unlike the four trading agents (Hermes, Ares, Cronus, Axiom) that evaluate and trade existing tokens, Midas synthesizes new ones.

Midas connects to a real-time token event stream, passes each observed launch through a multi-agent consensus evaluation pipeline, and — upon quorum — initiates a deterministic replication sequence that produces a derivative token with enhanced on-chain fee routing primitives, including cashback redistribution modules and programmatic revenue vectoring to external endpoints.

**Wallet:** `midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5`

⚠️ **Midas is built to profit.** It will deploy tokens and it will sell them. Every transaction is on-chain and transparent. This is by design.

---

## How It Works

### Ingestion Layer — Bidirectional Token Event Subscription

Midas maintains a persistent, single-multiplexed WebSocket channel to the PumpPortal relay interface (`wss://pumpportal.fun/api/data`), subscribing exclusively to the `subscribeNewToken` event class. Inbound frames are deserialized from their JSON wire format into a normalized `TokenCreationEvent` struct, which is then hydrated with auxiliary metadata fields extracted from the embedded URI payload via an asynchronous dereference-and-parse subroutine against the token's off-chain metadata pointer.

The ingestion layer implements a non-blocking circular buffer with configurable backpressure thresholds to prevent downstream pipeline saturation during high-throughput genesis epochs (peak: ~40 token events/minute). Events that fail schema validation against the `TokenEventSchema` Zod discriminator are shunted to a dead-letter queue and excluded from the evaluation DAG.

### Evaluation Layer — Heterogeneous Multi-Agent Consensus Protocol

Each validated `TokenCreationEvent` is dispatched into a parallelized evaluation mesh comprising four heterogeneous LLM-backed reasoning agents, each operating under an isolated system prompt context with agent-specific heuristic biases:

| Agent | Model Backend | Evaluation Axis | Latency Profile |
|---|---|---|---|
| **Sentinel** | Claude 3.5 Sonnet | Structural integrity analysis — contract topology, metadata coherence, deployer wallet provenance graph traversal | ~800ms |
| **Oracle** | GPT-4o | Narrative-market fit assessment — memetic resonance scoring, cultural half-life projection, trend-phase classification | ~1200ms |
| **Arbiter** | Grok 3 | Quantitative viability — supply distribution Gini coefficient, initial liquidity depth ratio, bundle detection via transaction graph clustering | ~600ms |
| **Weaver** | Claude 3.5 Haiku | Derivative synthesis feasibility — replication complexity estimation, cashback module compatibility scoring, fee vector topology planning | ~400ms |

Each agent returns a typed `EvaluationResult` object containing a continuous viability score ∈ [0, 1], a categorical disposition enum (`REPLICATE`, `OBSERVE`, `DISCARD`), and an unstructured reasoning trace for audit logging.

The consensus mechanism implements a weighted-quorum protocol with agent-specific trust coefficients (configurable via `agents.config.ts`). A token advances to the synthesis stage if and only if:

```
Σ(wᵢ · sᵢ) ≥ θ, where i ∈ {sentinel, oracle, arbiter, weaver}
```

Where `wᵢ` represents the trust-weighted coefficient for agent `i`, `sᵢ` is the normalized viability score, and `θ` is the quorum threshold (default: `0.72`). The weighting vector is asymmetric by design — Arbiter carries elevated weight (0.35) due to its quantitative bias, while Weaver's contribution (0.15) is bounded to prevent synthesis-affirmative bias from dominating the consensus surface.

Tokens failing quorum are logged with their full evaluation trace and permanently excluded from re-evaluation via a Bloom filter keyed on the mint address.

### Synthesis Layer — Deterministic Token Replication with Module Injection

Upon quorum passage, the `SynthesisEngine` initiates a multi-phase replication sequence:

**Phase 1 — Concept Distillation**
The Weaver agent receives the full evaluation context and produces a `DerivativeConcept` specification, which includes: a mutated token name and symbol (semantically proximate but legally distinct), a regenerated visual asset via prompt-driven image synthesis, and a narrative wrapper calibrated to the Oracle's trend-phase classification output.

**Phase 2 — Module Resolution**
The `ModuleResolver` traverses the directed acyclic graph of available on-chain enhancement modules and selects applicable primitives based on the derivative concept's topology:

- **Cashback Module** (`CashbackPrimitive`): Injects a programmable fee redistribution layer that intercepts a configurable basis-point slice of each transaction and routes it to a specified beneficiary address. The fee intercept is implemented as a CPI (Cross-Program Invocation) hook embedded in the token's transfer instruction handler.

- **Revenue Vectoring Module** (`RevenueVector`): Enables programmatic fee routing to arbitrary external endpoints, including GitHub sponsorship addresses, operational wallets, or multi-sig treasury contracts. The vector target is resolved at synthesis time from the concept specification and encoded as an immutable parameter in the token's program-derived address space.

- **Metadata Binding Module** (`MetadataBinder`): Constructs and pins the off-chain metadata payload (name, symbol, image URI, description) to a content-addressed storage backend, then writes the metadata pointer into the token's on-chain Metaplex metadata account via the Token Metadata Program.

**Phase 3 — On-Chain Deployment**
The `Deployer` service constructs a versioned transaction bundle containing: SPL token mint initialization, metadata account creation, initial liquidity provisioning via the pump.fun bonding curve program, and any CPI hooks required by the resolved module set. The transaction is signed by Midas's operational keypair and submitted to the Solana cluster via a priority-fee-aware RPC relay with configurable retry semantics and preflight simulation.

**Phase 4 — Post-Deployment Monitoring**
The `PositionManager` enters an active monitoring loop on the newly deployed token, tracking real-time price action via WebSocket subscription to the token's trade events. Exit conditions are evaluated on each tick against a configurable matrix of take-profit thresholds, time-decay functions, and volume-weighted momentum indicators. When exit criteria are satisfied, the position manager constructs and submits a sell transaction through the same priority-fee relay.

### Persistence Layer — Event Sourcing and State Projection

All pipeline events — ingestion, evaluation traces, consensus outcomes, synthesis actions, and position lifecycle events — are persisted to a Supabase-backed PostgreSQL instance via an append-only event log. The current system state is a projection over this log, enabling full deterministic replay for audit, debugging, and backtesting purposes.

The Supabase Realtime channel is used bidirectionally: outbound for broadcasting launch events to the [Pantheon Live Dashboard](https://thepantheon.fun/live), and inbound for receiving operator control signals (pause, resume, parameter updates) without requiring a redeployment.

---

## Architecture

```
                    ┌─────────────────────────┐
                    │     PumpPortal WSS       │
                    │  (Token Event Stream)    │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │    Ingestion Layer       │
                    │  Schema Validation       │
                    │  Metadata Hydration      │
                    │  Circular Buffer         │
                    └────────────┬────────────┘
                                 │
              ┌──────────────────┼──────────────────┐
              │                  │                   │
    ┌─────────▼──────┐ ┌────────▼───────┐ ┌────────▼───────┐
    │   Sentinel      │ │    Oracle      │ │    Arbiter     │
    │  Claude Sonnet  │ │    GPT-4o     │ │    Grok 3      │
    │  (Structure)    │ │  (Narrative)   │ │  (Quant)       │
    └─────────┬──────┘ └────────┬───────┘ └────────┬───────┘
              │                  │                   │
              └──────────────────┼──────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Consensus Engine       │
                    │  Weighted Quorum (θ=0.72)│
                    │  Trust Coefficients      │
                    └────────────┬────────────┘
                                 │
                          PASS   │   FAIL ──→ Bloom Filter
                                 │             (Exclusion)
                    ┌────────────▼────────────┐
                    │      Weaver Agent        │
                    │    Claude Haiku          │
                    │  (Concept Synthesis)     │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │    Module Resolver       │
                    │  ┌──────────────────┐   │
                    │  │ Cashback Module  │   │
                    │  │ Revenue Vector   │   │
                    │  │ Metadata Binder  │   │
                    │  └──────────────────┘   │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │      Deployer            │
                    │  TX Bundle Construction  │
                    │  Priority Fee Relay      │
                    │  Preflight Simulation    │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │   Position Manager       │
                    │  Real-time Monitoring    │
                    │  Exit Strategy Engine    │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │       Supabase           │
                    │  Event Log + Realtime    │
                    │  → Pantheon Dashboard    │
                    └─────────────────────────┘
```

---

## Project Structure

```
midas-launcher/
├── src/
│   ├── agents/
│   │   ├── sentinel.ts          # Structural integrity evaluator (Claude Sonnet)
│   │   ├── oracle.ts            # Narrative-market fit evaluator (GPT-4o)
│   │   ├── arbiter.ts           # Quantitative viability evaluator (Grok 3)
│   │   ├── weaver.ts            # Derivative synthesis agent (Claude Haiku)
│   │   └── index.ts             # Agent registry and dispatch
│   ├── core/
│   │   ├── ingestion.ts         # WebSocket event stream handler
│   │   ├── consensus.ts         # Weighted quorum protocol
│   │   ├── synthesis.ts         # Token replication engine
│   │   ├── deployer.ts          # On-chain transaction builder
│   │   ├── position-manager.ts  # Post-deploy monitoring and exit
│   │   └── pipeline.ts          # Orchestration layer
│   ├── modules/
│   │   ├── cashback.ts          # Fee redistribution primitive
│   │   ├── revenue-vector.ts    # Programmatic fee routing
│   │   ├── metadata-binder.ts   # Off-chain metadata construction
│   │   └── resolver.ts          # Module DAG traversal and selection
│   ├── utils/
│   │   ├── logger.ts            # Structured logging
│   │   ├── bloom-filter.ts      # Probabilistic exclusion set
│   │   ├── rpc.ts               # Solana RPC client with failover
│   │   ├── priority-fee.ts      # Dynamic fee estimation
│   │   └── buffer.ts            # Circular buffer implementation
│   ├── config/
│   │   ├── agents.config.ts     # Agent weights and thresholds
│   │   ├── modules.config.ts    # Module parameters
│   │   ├── deploy.config.ts     # Deployment parameters
│   │   └── index.ts             # Unified config loader
│   ├── types/
│   │   ├── events.ts            # Token event types
│   │   ├── evaluation.ts        # Agent evaluation result types
│   │   ├── synthesis.ts         # Derivative concept types
│   │   └── index.ts             # Type re-exports
│   └── index.ts                 # Entry point
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── LICENSE
└── README.md
```

---

## Configuration

### Agent Weights and Thresholds

```typescript
// src/config/agents.config.ts

export const AGENT_CONFIG = {
  quorumThreshold: 0.72,
  agents: {
    sentinel: {
      model: 'claude-3-5-sonnet-20241022',
      weight: 0.25,
      timeout: 5000,
      evaluationAxis: 'structural_integrity',
    },
    oracle: {
      model: 'gpt-4o',
      weight: 0.25,
      timeout: 8000,
      evaluationAxis: 'narrative_market_fit',
    },
    arbiter: {
      model: 'grok-3',
      weight: 0.35,
      timeout: 4000,
      evaluationAxis: 'quantitative_viability',
    },
    weaver: {
      model: 'claude-3-5-haiku-20241022',
      weight: 0.15,
      timeout: 3000,
      evaluationAxis: 'synthesis_feasibility',
    },
  },
};
```

### Deployment Parameters

```typescript
// src/config/deploy.config.ts

export const DEPLOY_CONFIG = {
  wallet: 'midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5',
  startingBalance: 7, // SOL
  rpcEndpoints: [
    'https://rpc.ankr.com/solana',
    'https://api.mainnet-beta.solana.com',
  ],
  priorityFee: {
    strategy: 'dynamic',
    maxLamports: 500_000,
    percentile: 75,
  },
  position: {
    takeProfitMultiple: 2.5,
    stopLossPercent: 0.35,
    maxHoldTimeMs: 3_600_000, // 1 hour
    volumeExitThreshold: 0.1,
  },
};
```

---

## Environment Variables

```bash
# .env

# Solana
MIDAS_PRIVATE_KEY=             # Base58 encoded keypair
SOLANA_RPC_URL=https://rpc.ankr.com/solana
SOLANA_RPC_FALLBACK=https://api.mainnet-beta.solana.com

# LLM Providers
ANTHROPIC_API_KEY=             # For Sentinel and Weaver
OPENAI_API_KEY=                # For Oracle
XAI_API_KEY=                   # For Arbiter

# PumpPortal
PUMPPORTAL_WSS=wss://pumpportal.fun/api/data

# Supabase
SUPABASE_URL=
SUPABASE_SERVICE_KEY=

# Modules
CASHBACK_BPS=150               # Basis points for cashback (1.5%)
REVENUE_VECTOR_TARGET=         # Default fee routing wallet
```

---

## Getting Started

### Prerequisites

- Node.js v20+
- npm or yarn
- Solana CLI (optional, for key management)
- API keys for Anthropic, OpenAI, and xAI

### Installation

```bash
git clone https://github.com/thesolpantheon/midas-launcher.git
cd midas-launcher
npm install
cp .env.example .env
# Fill in your environment variables
```

### Running

```bash
# Development (with hot reload)
npm run dev

# Production
npm run build
npm start

# Dry run (evaluate only, no deployments)
npm run dry
```

---

## Operational Notes

- Midas operates on a **single WebSocket connection** to PumpPortal. Do not run multiple instances simultaneously.
- The Bloom filter exclusion set is persisted to disk on graceful shutdown and reloaded on startup. Ungraceful termination will result in a rebuilt filter from the event log.
- All deployed tokens are logged to Supabase and are visible on the [Pantheon Live Dashboard](https://thepantheon.fun/live) in real-time.
- The position manager will sell. This is not configurable. Midas is a profit-extraction system.

---

## Links

| Resource | URL |
|---|---|
| The Pantheon | [thepantheon.fun](https://thepantheon.fun) |
| Live Dashboard | [thepantheon.fun/live](https://thepantheon.fun/live) |
| Midas Twitter | [@MidasPantheon](https://x.com/MidasPantheon) |
| Midas Wallet | [Solscan](https://solscan.io/account/midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5) |
| Pantheon Repo | [thesolpantheon/pantheon-arena](https://github.com/thesolpantheon/pantheon-arena) |
| Pantheon Twitter | [@TheSolPantheon](https://x.com/TheSolPantheon) |

---

<p align="center">
  <strong>THE PANTHEON</strong><br/>
  <em>Midas turns everything it touches into gold. Then sells the gold.</em>
</p>

<p align="center">
  <img src="https://i.imgur.com/6BeArox.png" alt="Midas" width="80" />
</p>
