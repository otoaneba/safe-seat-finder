
# Project Blueprint - SafeSeat DX Child Car Seat AI Safety  Advisory Agent

RAG app helping parents pick the best car seats for kids. Platform built with Next.js (React + TypeScript), Vercel AI SDK, and public safety data from the **National Highway Traffic Safety Administration (NHTSA)**.

## 1. Master Phase & Milestone To-Do List

### Phase 1: Architecture, Data Ingestion & Tool Contracts (Days 1–5)

- [ ] **Step 1.1:** Finalize TypeScript domain models (CarSeat, SafetyLimits, Ratings, InspectionStation).
    
- [ ] **Step 1.2:** Ingest and normalize NHTSA Ease-of-Use ratings + recall/inspection dataset into structured JSON (`data/car_seats.json`).
    
- [ ] **Step 1.3:** Build pure TypeScript service modules (Catalog Service, Sizing Calculator, Inspection Finder).
    
- [ ] **Step 1.4:** Define Zod schemas and tool contracts for LLM function calling.
    

### Phase 2: Next.js Backend & AI Orchestration Layer (Days 6–10)

- [ ] **Step 2.1:** Scaffold Next.js App Router project with Tailwind CSS and `shadcn/ui`.
    
- [ ] **Step 2.2:** Configure `.env.local` with AI inference credentials (OpenAI / Google Gemini).
    
- [ ] **Step 2.3:** Implement `/app/api/chat/route.ts` using Vercel AI SDK (`streamText`).
    
- [ ] **Step 2.4:** Write the system prompt with AAP (American Academy of Pediatrics) safety guidelines, guardrails, and compliance rules.
    
- [ ] **Step 2.5:** Test multi-step tool execution (e.g., child dimensions $\rightarrow$ mode calculation $\rightarrow$ catalog filter $\rightarrow$ response).
    

### Phase 3: Frontend Streaming UI & Generative Components (Days 11–15)

- [ ] **Step 3.1:** Implement responsive layout with `useChat` hook for streaming conversation.
    
- [ ] **Step 3.2:** Build custom Markdown rendering pipeline for spec comparison tables and safety notes.
    
- [ ] **Step 3.3:** Build Generative UI cards:
    
    - `CarSeatCard`: Displays NHTSA star rating breakdown, rear/forward weight limits, and price.
        
    - `SafetyAlertBadge`: Visual banner for AAP guidelines (e.g., "Keep rear-facing to max limit").
        
    - `InspectionStationLocator`: Quick ZIP-code lookup for certified CPST inspection stations.
        
- [ ] **Step 3.4:** Add one-click starter prompt chips (e.g., "Infant seat for compact car under $250", "When do I switch to a booster?").
    

### Phase 4: DevOps, Automated Testing & Documentation (Days 16–21)

- [ ] **Step 4.1:** Configure `.github/workflows/ci.yml` (ESLint, `tsc --noEmit`, build test).
    
- [ ] **Step 4.2:** Write unit tests for the sizing calculation algorithm (`calculate_seat_mode`).
    
- [ ] **Step 4.3:** Deploy to Vercel production with environment variables.
    
- [ ] **Step 4.4:** Write a comprehensive `README.md` with an architectural diagram and API contract specifications.
    

## 2. Technology Stack & Subscriptions

|**Layer**|**Chosen Technology**|**Version / Tooling**|**Cost / Subscription Tier**|
|---|---|---|---|
|**Framework & Runtime**|Next.js (App Router)|v14 / v15 (Node.js 20+)|Free (Open-Source)|
|**Language**|TypeScript|v5.x (Strict mode)|Free|
|**Styling & UI Kit**|Tailwind CSS + `shadcn/ui`|Tailwind v3.4+, Radix UI|Free|
|**Icons**|Lucide React|Latest|Free|
|**AI Orchestration**|Vercel AI SDK|`ai`, `@ai-sdk/openai` or `@ai-sdk/google`|Free library|
|**LLM Inference Provider**|OpenAI (`gpt-4o-mini` / `gpt-4o`) or Google Gemini 1.5 Flash|API Key|Pay-as-you-go (<$3 total) or Free Tier|
|**Data Validation**|Zod|v3.x|Free|
|**Data Source**|NHTSA Public Safety Data|`api.nhtsa.gov` (Self-Hosted JSON seed)|Free Public Domain|
|**CI/CD**|GitHub Actions|Ubuntu Runner|Free (Public/Private Repo tier)|
|**Hosting**|Vercel|Production Edge/Serverless|Free Hobby Plan|

## 3. Project Folder Structure
```
safe-seat-dx/
├── data/
│   └── car_seats.json               # Seed catalog & NHTSA grounding data
└── src/
    ├── types/
    │   └── carSeats.ts               # Domain interfaces (CarSeat, SafetyLimits)
    ├── lib/
    │   ├── services/
    │   │   └── catalogService.ts    # Filter & query functions
    │   └── ai/
    │       └── tools.ts             # Zod parameter schemas & execute() hooks
    ├── app/
    │   ├── api/
    │   │   └── chat/
    │   │       └── route.ts         # streamText route handler
    │   ├── layout.tsx
    │   └── page.tsx                 # Frontend chat interface
    └── components/
        └── ChatBox.tsx              # React chat UI with useChat hook
```


## 4. Architectural Layers Breakdown

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. PRESENTATION LAYER (Next.js Client Components)                           │
│    - Chat Stream Controller (`useChat` hook)                                │
│    - Generative UI: Dynamic `CarSeatCard`, Spec Matrix, NHTSA Star Ratings │
│    - Parent Quick Actions: "Find CPST Inspector", "Check Recall Status"     │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ POST /api/chat (SSE Stream)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. AI ORCHESTRATION & BFF LAYER (Next.js Route Handler)                     │
│    - Enforces AAP Safety Principles (Rear-facing as long as possible)       │
│    - Tool Calling Orchestration (Multi-step tool runner)                    │
│    - Output Formatting (Markdown tables, spec badges, action prompts)       │
└──────────────────┬──────────────────────────────────────┬───────────────────┘
                   │ Tool Calls                           │ Context Grounding
                   ▼                                      ▼
┌──────────────────────────────────────┐ ┌────────────────────────────────────┐
│ 3. ENTERPRISE INTEGRATION SERVICES   │ │ 4. DATA & SAFETY KNOWLEDGE LAYER   │
│    - `catalogService.search()`       │ │    - NHTSA Ease-of-Use 5-Star Data│
│    - `safetyService.calculateMode()` │ │    - Height / Weight Limits Table  │
│    - `stationService.findByZip()`    │ │    - Recall & LATCH Weight Limits  │
└──────────────────────────────────────┘ └────────────────────────────────────┘
```

## 5. Domain Models & Tool Contracts

### TypeScript Domain Model (`src/types/carSeats.ts`)

TypeScript

```
export type SeatCategory = 'infant' | 'convertible' | 'all-in-one' | 'booster';

export type StarRating = 1 | 2 | 3 | 4 | 5;

export interface EaseOfUseRatings {
  overall: StarRating;
  securingChild: StarRating;
  vehicleInstallation: StarRating;
  instructions: StarRating;
}

export interface SafetyLimits {
  rearFacingWeightMaxLbs?: number;
  rearFacingHeightMaxInches?: number;
  forwardFacingHarnessWeightMaxLbs?: number;
  forwardFacingHarnessHeightMaxInches?: number;
  boosterWeightMaxLbs?: number;
}

export interface CarSeat {
  id: string;
  name: string;
  brand: 'Graco' | 'Chicco' | 'Britax' | 'Evenflo' | 'Nuna' | 'Cybex' | 'Clek' | 'Cosco';
  price: number;
  model: string;
  category: SeatCategory;
  nhtsaRatings: EaseOfUseRatings;
  limits: SafetyLimits;
  dimensions: {
    weightLbs: number;
    widthInches: number;
    depthInches: number;
    heightInches: number;
  };
  features: {
    rotating360: boolean;
    slimFit3Across: boolean;
    sensorSafe?: boolean;
    machineWashableFabric: boolean;
  };
}
```

### LLM Tool Definitions (`src/lib/ai/tools.ts`)

1. **`calculate_seat_mode`**:
    
    - **Input:** `childAgeMonths`, `weightLbs`, `heightInches`
        
    - **Output:** Recommended orientation (`rear-facing`, `forward-facing-harness`, `high-back-booster`, `backless-booster`) based on official AAP growth milestones.
        
2. **`search_car_seats`**:
    
    - **Input:** `category`, `maxPrice`, `maxWidthInches`, `features` (e.g. `['rotating360', 'slimFit3Across']`), `minNhtsaRating`
        
    - **Output:** Array of filtered `CarSeat` objects with exact limits and specs.
        
3. **`locate_inspection_station`**:
    
    - **Input:** `zipCode`
        
    - **Output:** List of certified Child Passenger Safety Technician (CPST) inspection stations.