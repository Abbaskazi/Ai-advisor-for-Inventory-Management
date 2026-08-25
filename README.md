# AI Commerce Advisor

> **One Signal → Two Actionable Decisions**

An AI-powered inventory intelligence and merchandising decision-support system that detects inventory signals in real time and generates two actionable business decisions:

1. Dynamic Pricing Recommendation
2. Inventory Reorder Recommendation

The system combines deterministic business rules with Gemini AI while keeping the final decision with the human merchandiser.

---

## 1. Problem Statement

Retail inventory decisions are often reactive.

A sudden increase in demand can cause:

- Inventory depletion
- Potential stockouts
- Missed revenue opportunities
- Delayed replenishment
- Manual decision-making

AI Commerce Advisor detects these situations automatically and converts inventory signals into actionable pricing and replenishment recommendations.

---

## 2. USP — One Signal → Two Actionable Decisions

Instead of simply detecting:

> "Demand is increasing."

the system converts the signal into two actionable business decisions:

```text
                    INVENTORY SIGNAL
                          │
                          ▼
              ┌───────────────────────┐
              │ Demand / Inventory Risk│
              └───────────┬───────────┘
                          │
                 ┌────────┴────────┐
                 ▼                 ▼
             PRICING            REORDER
            DECISION            DECISION
                 │                 │
                 ▼                 ▼
         Recommended Price   Recommended Quantity
```

This creates an actionable decision-support layer rather than just an alerting system.

---

## 3. Key Features

- Real-time inventory signal detection
- Low-stock detection
- Demand-spike detection
- Combined low-stock + demand-spike detection
- Gemini-powered pricing recommendations
- Gemini-powered reorder recommendations
- Rule-based fallback when Gemini fails
- Human-in-the-loop approval/rejection
- Independent pricing and reorder decisions
- Rejection notes and decision timestamps
- Live inventory dashboard
- Simulated order from the UI
- MongoDB persistence
- REST API architecture
- Backend-only AI integration
- Frontend/backend separation for security

---

## 4. High-Level Architecture

```mermaid
flowchart LR

    UI[Next.js Frontend]
    API[Express REST API]
    SERVICE[Business Services]
    AI[Gemini / Rule Engine]
    DB[(MongoDB Atlas)]

    UI --> API
    API --> SERVICE
    SERVICE --> AI
    SERVICE --> DB
    DB --> API
    API --> UI
```

### Architecture Overview

The application follows a layered architecture:

```text
Frontend
   ↓
REST API
   ↓
Business Services
   ↓
AI / Rule-Based Strategies
   ↓
MongoDB
```

The frontend never directly communicates with Gemini.

---

## 5. Complete Business Flow

```text
Customer Order
      ↓
Inventory Update
      ↓
Signal Detection
      ↓
┌───────────────────────────────┐
│ LOW STOCK                     │
│ DEMAND SPIKE                  │
│ LOW STOCK + DEMAND SPIKE      │
└───────────────┬───────────────┘
                ↓
      Recommendation Service
                ↓
         Gemini AI Attempt
                ↓
       ┌────────┴────────┐
       │                 │
    Success            Failure
       │                 │
       ▼                 ▼
   AI Strategy      Rule-Based Strategy
       │                 │
       └────────┬────────┘
                ↓
      ┌─────────┴─────────┐
      ↓                   ↓
 Pricing Suggestion   Reorder Suggestion
      ↓                   ↓
      └─────────┬─────────┘
                ↓
       Human Merchandiser
                ↓
        Approve / Reject
                ↓
          Business Update
                ↓
             MongoDB
                ↓
       Updated Inventory UI
```

---

## 6. Signal Detection

Signals are generated from the current inventory state and demand velocity.

### Current Rules

```text
Low Stock:

stockLevel < reorderThreshold
```

```text
Demand Spike:

demandVelocity > 10
```

### Signal Types

```text
LOW_STOCK

DEMAND_SPIKE

LOW_STOCK_AND_DEMAND_SPIKE

NONE
```

### Signal Logic

```text
                    Product State
                         │
             ┌───────────┴───────────┐
             ▼                       ▼
      Stock < Threshold?       Demand > 10?
             │                       │
            YES                     YES
             │                       │
             └──────────┬────────────┘
                        ▼
                 Determine Trigger
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
   LOW_STOCK       DEMAND_SPIKE        BOTH
```

---

## 7. AI Recommendation Architecture

Gemini is used as a recommendation engine rather than directly modifying business data.

```text
Product + Trigger Type
        ↓
RecommendationService
        ↓
LLMGateway
        ↓
Gemini
        ↓
Validate Response
        ↓
Pricing + Reorder Recommendations
```

Gemini provides:

- Recommended price
- Recommended reorder quantity
- Confidence
- Reasoning

The recommendation is stored with:

```text
source = AI
status = PENDING
```

---

## 8. AI Failure Handling

The system does not depend entirely on the AI provider.

```text
Recommendation Request
        ↓
      Gemini
        ↓
   ┌────┴────┐
   │         │
Success    Failure
   │         │
   ▼         ▼
AI Strategy  Rule-Based Strategy
   │         │
   └────┬────┘
        ↓
 Recommendation
```

If Gemini fails, returns an invalid response, or becomes unavailable, the deterministic rule-based strategy generates the recommendation.

The recommendation source is then stored as:

```text
source = RULE
```

This keeps the business workflow operational even when the AI provider is unavailable.

---

## 9. Recommendation Strategy

Each inventory signal can generate two independent recommendations.

```text
                 Inventory Signal
                        │
             ┌──────────┴──────────┐
             ▼                     ▼
      Pricing Strategy       Reorder Strategy
             │                     │
      ┌──────┴──────┐       ┌──────┴──────┐
      ▼             ▼       ▼             ▼
   Gemini          Rule   Gemini          Rule
      │             │       │             │
      └──────┬──────┘       └──────┬──────┘
             ▼                     ▼
      Pricing Suggestion     Reorder Suggestion
```

This follows the Strategy Pattern and allows AI and deterministic implementations to be changed independently.

---

## 10. Human-in-the-Loop Decision Flow

AI never directly changes the product.

```text
             PENDING SUGGESTION
                    │
          ┌─────────┴─────────┐
          ▼                   ▼
       APPROVE              REJECT
          │                   │
          ▼                   ▼
  Apply Business Change   Store Decision
          │                 + Note
          ▼                   │
       MongoDB                │
                              ▼
                           MongoDB
```

### Pricing Approval

```text
recommendedPrice
       ↓
Human Approval
       ↓
Product.currentPrice
       ↓
MongoDB
```

### Reorder Approval

```text
recommendedQuantity
       ↓
Human Approval
       ↓
Product.stockLevel += recommendedQuantity
       ↓
MongoDB
```

Rejections store:

- Decision
- Decision note
- Decision timestamp

---

## 11. Data Flow

```text
Order
  ↓
Product
  ↓
Inventory Update
  ↓
Signal Detection
  ↓
Recommendation
  ↓
Suggestion
  ↓
Human Decision
  ↓
Product Update
  ↓
MongoDB
  ↓
Frontend
```

---

## 12. Database Architecture

The system uses MongoDB Atlas.

### Main Collections

#### Products

Stores the current catalog and inventory state.

```text
productId
sku
name
category
currentPrice
stockLevel
reorderThreshold
demandVelocity
status
```

#### InventorySnapshots

Stores inventory signal observations.

```text
productId
stockLevel
demandVelocity
triggerType
timestamp
```

#### PricingSuggestions

Stores pricing recommendations and decisions.

```text
productId
triggerType
currentPrice
recommendedPrice
confidence
reasoning
source
status
decisionNote
decidedAt
```

#### ReorderSuggestions

Stores replenishment recommendations and decisions.

```text
productId
triggerType
recommendedQuantity
confidence
reasoning
source
status
decisionNote
decidedAt
```

---

## 13. REST API Architecture

The frontend communicates with the backend through REST APIs.

```text
Next.js Frontend
       ↓
Express REST API
       ↓
Business Services
       ↓
MongoDB / Gemini
```

### API Endpoints

#### Get Products

```http
GET /api/products
```

Fetches all products.

---

#### Simulate Order

```http
POST /api/products/:productId/orders
```

Processes an order.

The endpoint:

1. Decreases stock by 1
2. Increases demand velocity by 1
3. Detects inventory signals
4. Saves an inventory snapshot
5. Generates recommendations when required
6. Returns the updated product and recommendations

---

#### Get Pending Suggestions

```http
GET /api/suggestions/pending
```

Returns pending pricing and reorder recommendations.

Response structure:

```json
{
  "pricingSuggestions": [],
  "reorderSuggestions": []
}
```

---

#### Pricing Decision

```http
PATCH /api/suggestions/pricing/:id/decision
```

Approve or reject a pricing recommendation.

Example:

```json
{
  "decision": "APPROVED",
  "note": "Approved by merchandising"
}
```

---

#### Reorder Decision

```http
PATCH /api/suggestions/reorder/:id/decision
```

Approve or reject a reorder recommendation.

Example:

```json
{
  "decision": "APPROVED",
  "note": "Approved to replenish inventory"
}
```

---

## 14. Frontend Architecture

The frontend contains two primary views:

```text
Next.js Application
        │
        ├── Recommendations
        │       │
        │       ├── Pricing Suggestions
        │       └── Reorder Suggestions
        │
        └── Inventory
                │
                ├── Product State
                ├── Stock Information
                ├── Demand Information
                └── Simulate Order
```

### Recommendations View

Displays:

- Trigger type
- Current price
- Recommended price
- Recommended reorder quantity
- Confidence
- Reasoning
- AI/RULE source
- Approve action
- Reject action

### Inventory View

Displays:

- Product
- SKU
- Category
- Current price
- Stock level
- Reorder threshold
- Demand velocity
- Status
- Simulate Order action

---

## 15. Backend Architecture

```text
Express Server
      │
      ├── Product Routes
      │       │
      │       ├── Product Model
      │       ├── InventorySnapshot Model
      │       └── RecommendationService
      │
      └── Suggestion Routes
              │
              ├── PricingSuggestion Model
              └── ReorderSuggestion Model
```

### Recommendation Layer

```text
RecommendationService
        │
        ├── Pricing Strategy
        │      ├── Gemini Pricing Strategy
        │      └── Rule-Based Pricing Strategy
        │
        └── Reorder Strategy
               ├── Gemini Reorder Strategy
               └── Rule-Based Reorder Strategy
```

---

## 16. Design Patterns

### Strategy Pattern

The application uses separate strategy implementations for AI and rule-based recommendations.

```text
PricingStrategy
      │
      ├── GeminiPricingStrategy
      └── RuleBasedPricingStrategy

ReorderStrategy
      │
      ├── GeminiReorderStrategy
      └── RuleBasedReorderStrategy
```

This allows the recommendation logic to switch between AI and deterministic strategies without changing the main business workflow.

### Gateway Pattern

`LLMGateway` isolates communication with Gemini from the business logic.

```text
RecommendationService
        ↓
    LLMGateway
        ↓
      Gemini
```

This keeps the application loosely coupled to the AI provider.

### Human-in-the-Loop Pattern

AI generates recommendations but never directly applies pricing or inventory changes.

The merchandiser must explicitly approve the recommendation.

---

## 17. Project Structure

```text
hackathon-project/
│
├── backend/
│   ├── models/
│   │   ├── Product.js
│   │   ├── InventorySnapshot.js
│   │   ├── PricingSuggestion.js
│   │   └── ReorderSuggestion.js
│   │
│   ├── routes/
│   │   ├── productRoutes.js
│   │   └── suggestionRoutes.js
│   │
│   ├── services/
│   │   ├── RecommendationService.js
│   │   ├── LLMGateway.js
│   │   │
│   │   └── strategies/
│   │       ├── PricingStrategy.js
│   │       ├── ReorderStrategy.js
│   │       ├── GeminiPricingStrategy.js
│   │       ├── GeminiReorderStrategy.js
│   │       ├── RuleBasedPricingStrategy.js
│   │       └── RuleBasedReorderStrategy.js
│   │
│   ├── seeds.js
│   └── server.js
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── ...
│
└── README.md
```

> `.env` is intentionally excluded from the repository because it contains secrets.

---

## 18. Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express.js
- Mongoose

### Database

- MongoDB Atlas

### AI

- Google Gemini

---

## 19. Security

The frontend never directly communicates with Gemini.

```text
Next.js Frontend
       ↓
Express Backend
       ↓
Gemini
```

Secrets remain server-side:

```text
GEMINI_API_KEY
MONGODB_URI
```

Security principles:

- Gemini API key is never exposed to the frontend
- MongoDB credentials are never exposed to the frontend
- Backend acts as the API boundary
- `.env` files are excluded from Git
- AI requests are performed only by the backend
- Frontend communicates only with application REST APIs

---

## 20. Example End-to-End Scenario

Consider the following product:

```text
Product:
Organic Cotton T-Shirt

Current Price:
₹28.74

Stock:
103

Reorder Threshold:
15

Demand:
17 units/day
```

### Step 1 — Signal Detection

Because:

```text
demandVelocity > 10
```

the system detects:

```text
DEMAND_SPIKE
```

### Step 2 — Gemini Recommendation

Gemini generates:

```text
Recommended Price:
₹33.99

Recommended Reorder:
407 units

Confidence:
88%
```

### Step 3 — Human Approval

The merchandiser approves both recommendations.

### Step 4 — Business Update

The database becomes:

```text
Current Price:
₹33.99

Stock:
510
```

### Step 5 — Inventory Dashboard

The Inventory page immediately reflects the updated database values.

This demonstrates the complete:

```text
Signal
→ AI Recommendation
→ Human Decision
→ Business Update
→ Live Inventory
```

---

## 21. Why Human Approval?

The system follows a human-in-the-loop architecture.

AI provides:

```text
Recommendation
+
Reasoning
+
Confidence
```

The merchandiser provides:

```text
Final Decision
```

This prevents autonomous AI decisions from directly modifying business-critical pricing or inventory.

It also makes recommendations explainable and auditable.

---

## 22. Running Locally

### Backend

```bash
cd backend
npm install
node server.js
```

Backend:

```text
http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:3000
```

---

## 23. Environment Variables

Create:

```text
backend/.env
```

Example:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
```

Never commit `.env`.

---

## 24. Complete System Flow

```mermaid
flowchart TD

    ORDER[Customer Order]
    INVENTORY[Inventory Update]
    SIGNAL[Signal Detection]
    RECOMMEND[AI / Rule Recommendation]
    DECISION[Human Decision]
    UPDATE[Business Update]
    DB[(MongoDB)]
    UI[Dashboard]

    ORDER --> INVENTORY
    INVENTORY --> SIGNAL
    SIGNAL --> RECOMMEND
    RECOMMEND --> DECISION
    DECISION --> UPDATE
    UPDATE --> DB
    DB --> UI
```

---

## 25. Core Design Principle

```text
                    ONE SIGNAL
                        │
             ┌──────────┴──────────┐
             │                     │
             ▼                     ▼
       PRICING ACTION        REORDER ACTION
             │                     │
             ▼                     ▼
       AI / RULE ENGINE      AI / RULE ENGINE
             │                     │
             ▼                     ▼
       HUMAN DECISION        HUMAN DECISION
             │                     │
             └──────────┬──────────┘
                        ▼
                  BUSINESS UPDATE
```

### Detect → Recommend → Explain → Decide → Execute

---

## 26. Hackathon USP

> **AI Commerce Advisor converts a single inventory signal into two explainable, actionable business decisions — pricing and replenishment — while maintaining a deterministic fallback and human approval layer.**

The system is designed not merely to predict inventory problems, but to convert them into explainable business actions while keeping the final decision with the human merchandiser.
