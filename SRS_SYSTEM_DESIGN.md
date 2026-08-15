# Software Requirements Specification (SRS) & System Design Document
## Project: Travio — Social Travel Platform
**Author:** Senior Full-Stack Architect & Product Designer
**Date:** August 6, 2026
**Status:** Draft / Proposed System Architecture

---

## 1. Product Vision & Goals

### Vision
**Travio** is a next-generation Social Travel platform designed to bridge the gap between traditional itinerary planners and modern social matchmaking networks. It aims to eliminate the friction of finding compatible travel mates, organizing group trips, managing split expenses, and getting hyper-personalized local recommendations. Ultimately, Travio serves as a community-driven travel engine that converts digital connections into real-world adventures.

### Core Goals
* **Social Synergy (Travel Match):** Introduce a gamified, compatibility-driven matching system (resembling swipe-based discovery) that helps travelers find partners based on destination, timeline, budget, interests, and matching personalities.
* **Intelligent Automation (AI Trip Planner):** Provide instant, multi-day itineraries tailormade to budget and travel preferences, backed by dynamic estimations.
* **Unified Utility (Expenses, Splitting & Chat):** Provide real-time communication channels (Socket.IO) and financial tracking tools (Splitwise-style ledger) built directly into the trip workspace, removing the need for external tooling.
* **Production-Grade Execution:** Achieve a highly secure, scalable, and responsive platform supporting thousands of concurrent operations, real-time message streams, and robust user roles.

---

## 2. User Personas

### Persona A: "The Solo Backpacker" (Ravi, 24)
* **Goal:** Explore budget destinations in Southeast Asia, meet new friends offline, and split costs.
* **Pain Point:** Travel group tours are overpriced; traveling completely alone feels isolating and planning safe budgets is tedious.
* **Travio Solution:** Ravi uses the *Travel Matcher* to pair with other budget-conscious travelers going to Manali/Bali during the same dates. They use the *Expense Splitter* to track shared stays.

### Persona B: "The Planning Enthusiast" (Sarah, 31)
* **Goal:** Organize a structured 5-day trip to Kyoto for an active hiking group.
* **Pain Point:** Tracking who owes what, collecting traveler requirements, and coordinating schedules over WhatsApp becomes messy and chaotic.
* **Travio Solution:** Sarah designs the Trip, publishes it as 'Public', invites co-travelers, embeds the *socket-chat* for real-time announcements, and locks the itinerary day-by-day.

---

## 3. Functional & Non-Functional Requirements

### Functional Requirements
1. **User Accounts & Social Registry:** Register with custom profiles (Age, Avatar, Bio, Interests, Travel Styles, Languages) using JWT / OAuth.
2. **AI Itinerary Engine:** Generate daily schedules, packing lists, and cost estimates using user-inputted prompt configurations.
3. **Trip Builder:** Create, edit, publish, or privatize trip cards with timeline dates, destinations, max members, and activity logs.
4. **Travel Match Engine:** Query matching travelers on the same destination and filters (budget, travel style) showing a compatibility score.
5. **Interactive Social Feed:** Share stories, travel updates, media, and track other users' activity.
6. **Real-time Engine:** Provide live direct messaging (DM), group chat, and instant push notifications when matching occurs.
7. **Collaborative Expense Splitter:** Log expenses, set unequal split distributions, and auto-settle balances between travel companions.

### Non-Functional Requirements
1. **Low Latency DMs:** Sub-100ms message delivery using persistent WebSocket connections with Socket.IO.
2. **Highly Available Storage:** Scalable document writes with MongoDB Atlas and caching for trip recommendations using Redis.
3. **Security First:** Dual-Token Auth (JWT Access in short-lived memory, Refresh in secure, HttpOnly, SameSite cookies) and strict CORS policies.
4. **Offline/Mobile First UX:** Responsive layout (Tailwind + fluid columns) targeting mobile usage since travelers plan trips on-the-go.
5. **Accessibility (A11y):** Screen reader friendliness, aria-labels, semantic HTML compliance.

---

## 4. Database Schema (Mongoose Models)

```
                          ┌───────────────┐
                          │     User      │◄────────────────┐
                          └──────┬────────┘                 │
                                 │                          │
           ┌─────────────────────┼─────────┬──────────────┐ │
           ▼                     ▼         ▼              ▼ │
     ┌───────────┐         ┌───────────┐ ┌───────────┐ ┌──┴─┴──────┐
     │   Trip    │◄───────►│  Expense  │ │ Review    │ │ SocialPost│
     └─────┬─────┘         └───────────┘ └───────────┘ └───────────┘
           │
           ▼
     ┌───────────┐
     │ChatRoom   │
     └─────┬─────┘
           │
           ▼
     ┌───────────┐
     │Message    │
     └───────────┘
```

### User Model
```typescript
interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  avatarUrl?: string;
  coverPhotoUrl?: string;
  bio?: string;
  gender?: 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';
  age?: number;
  languages: string[]; // ['English', 'Spanish']
  travelStyle: ('budget' | 'luxury' | 'backpacker' | 'adventure' | 'leisure')[];
  interests: string[]; // ['hiking', 'photography', 'foodie']
  verified: boolean;
  wishlist: string[]; // Array of Destination IDs
  travelHistory: string[]; // Visited Cities
  followers: Types.ObjectId[]; // Ref User
  following: Types.ObjectId[]; // Ref User
  refreshTokenHash?: string;
  createdAt: Date;
}
```

### Trip Model
```typescript
interface ITrip {
  _id: Types.ObjectId;
  creatorId: Types.ObjectId; // Ref User
  destination: string;
  startDate: Date;
  endDate: Date;
  budget: number;
  maxMembers: number;
  members: {
    userId: Types.ObjectId; // Ref User
    role: 'creator' | 'member' | 'pending';
  }[];
  description?: string;
  isPrivate: boolean;
  activities: {
    day: number;
    time?: string;
    description: string;
    estimatedCost?: number;
  }[];
  createdAt: Date;
}
```

### ChatRoom & Message Models
```typescript
interface IChatRoom {
  _id: Types.ObjectId;
  tripId?: Types.ObjectId; // Ref Trip (if group chat linked to a trip)
  isGroup: boolean;
  participants: Types.ObjectId[]; // Ref User
  lastMessageAt: Date;
}

interface IMessage {
  _id: Types.ObjectId;
  roomId: Types.ObjectId; // Ref ChatRoom
  senderId: Types.ObjectId; // Ref User
  content: string;
  messageType: 'text' | 'image' | 'voice';
  mediaUrl?: string;
  readBy: {
    userId: Types.ObjectId; // Ref User
    readAt: Date;
  }[];
  createdAt: Date;
}
```

### Expense Model
```typescript
interface IExpense {
  _id: Types.ObjectId;
  tripId: Types.ObjectId; // Ref Trip
  paidById: Types.ObjectId; // Ref User (who paid the bill)
  amount: number;
  description: string;
  currency: string;
  splitDetails: {
    userId: Types.ObjectId; // Ref User
    share: number; // Decimal (e.g. 0.25 for equal split of 4)
  }[];
  createdAt: Date;
}
```

---

## 5. API Contract (OpenAPI Specification Fragment)

```yaml
openapi: 3.0.3
info:
  title: Travio Backend API
  version: 1.0.0
paths:
  /api/v1/auth/register:
    post:
      summary: Register a new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password, name]
              properties:
                email: { type: string, format: email }
                password: { type: string, minLength: 8 }
                name: { type: string }
      responses:
        201:
          description: User registered successfully. Returns Access Token and Sets Refresh Cookie.

  /api/v1/trips:
    post:
      summary: Create a travel trip
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [destination, startDate, endDate, budget]
              properties:
                destination: { type: string }
                startDate: { type: string, format: date }
                endDate: { type: string, format: date }
                budget: { type: number }
                isPrivate: { type: boolean }
      responses:
        201:
          description: Trip created successfully.
    get:
      summary: List all trips based on filter (destination, budget range)
      responses:
        200:
          description: List of trips matching query parameters.

  /api/v1/match:
    get:
      summary: Get system recommendations on travel companions matching criteria
      security:
        - BearerAuth: []
      parameters:
        - name: destination
          in: query
          required: true
          schema: { type: string }
        - name: budget
          in: query
          schema: { type: number }
      responses:
        200:
          description: List of matched travelers with calculated compatibility metrics.
```

---

## 6. User Flows

```
[Landing Page] ──► [Auth (Log In / Sign Up)] ──► [Travel Match Dashboard]
                                                          │
          ┌───────────────────────┬───────────────────────┴───────────────────────┐
          ▼                       ▼                                               ▼
   [Plan/Create Trip]      [Swiping Travel Match]                         [Join Existing Trip]
          │                       │                                               │
          ▼                       ▼                                               ▼
 [Confirm Itinerary]   [Match Match! Link to Chat]                      [Send Request to Host]
          │                       │                                               │
          └───────────────────────┴───────────► [Socket Group Chat] ◄──────────────┘
                                                       │
                                                       ▼
                                            [Split Expenses Module]
```

---

## 7. Wireframes (Text Representation)

### Wireframe 1: Travel Match Dashboard (`/travel`)
```
+------------------------------------------------------------------------+
| [LOGO] Travio            Search Destinations...       (Avatar) [Sarah] |
+------------------------------------------------------------------------+
|                                                                        |
|  [ PLAN NEW TRIP ]           [ DETECT MATCHES ]       [ ACTIVE CHATS ] |
|                                                                        |
|  Explore Global Dest.       Swipe Companions          Split Expenses   |
|                                                                        |
|  +-----------------------+   +-----------------------+                 |
|  | Paris, France         |   | Kyoto, Japan          |                 |
|  | 5 planned itineraries |   | Cultural excursions   |                 |
|  | [View Details]        |   | [View Details]        |                 |
|  +-----------------------+   +-----------------------+                 |
|                                                                        |
|  Suggested Travel Partners (Matching Manali 20 Dec):                   |
|  +-----------------------+   +-----------------------+                 |
|  | Ravi, 24  ● Backpacker|   | John, 28  ● Adventure |                 |
|  | Compatibility: 94%    |   | Compatibility: 85%    |                 |
|  | [ Like ]    [ profile]|   | [ Like ]    [ profile]|                 |
|  +-----------------------+   +-----------------------+                 |
+------------------------------------------------------------------------+
```

---

## 8. Frontend React Component Hierarchy

```
App.tsx (Context Providers: QueryClientProvider, AuthProvider, SocketProvider)
├── Router
│   ├── PrivateRoute
│   │   ├── Layout (Sidebar / Bottom Navigation + Workspace Container)
│   │   │   ├── AuthPage (Login/Signup toggles)
│   │   │   ├── Dashboard (Default dashboard displaying active states)
│   │   │   ├── MatcherPage (Tinder-like UI workspace)
│   │   │   │   └── MatchCard (Framer Motion card swipes)
│   │   │   ├── PlannerPage (AI dynamic rendering itinerary input)
│   │   │   ├── TripDetailsPage (Main Trip dashboard)
│   │   │   │   ├── TripItineraryList
│   │   │   │   ├── MemberManagement (Invite / Roles)
│   │   │   │   └── LedgerSplitter (Calculations, unpaid items)
│   │   │   └── ChatPage (Standard list + active chat window)
│   │   │       ├── ChatList (Sidebar for desktop)
│   │   │       └── ChatWindow (Socket-driven direct message bubble stream)
```

---

## 9. Folder Structure (Feature-Based Monorepo)

```
kuchbhiwebd/Travio-travelapp/
├── docs/                      # Planning, system logs, architectures
├── shared/                    # Shared Types / Validation schemas using Zod
└── app@latest/                # Monorepo Workspace (unified package.json)
    ├── src/
    │   ├── api/               # API clients / tanstack query client setup
    │   ├── components/        # Shared presentation elements (Buttons, Inputs, Cards)
    │   ├── context/           # React contexts (Auth, Socket)
    │   ├── features/          # Feature slices (Separates UI from Logic)
    │   │   ├── auth/          # Hooks, Components & State relating to user sessions
    │   │   ├── match/         # Matching swipes, search profiles logic
    │   │   ├── trips/         # Trip plans, list views, schedules
    │   │   ├── expense/       # Splitting calculator, expense trackers
    │   │   └── chat/          # Real-time WebSocket handlers & Chat bubbles
    │   ├── pages/             # Page routes wrapper components
    │   ├── hooks/             # Utility custom hooks (e.g. useDebounce, useLocalStorage)
    │   ├── store/             # Zustand global stores (e.g. useNotificationStore)
    │   ├── utils/             # Formatting, math algorithms (split calc)
    │   └── App.tsx            # Routes, Styles, Layout Wrap
    └── server/                # Backend API Gateway & services
        ├── config/            # DB Connections, Cloudinary Config, Environment keys
        ├── controllers/       # Business code (authController, tripController)
        ├── middleware/        # Error handlers, JWT guards, Zod validators  
        ├── models/            # Mongoose Schemas (User, Trip, Message, Expense)
        ├── routes/            # Express routers
        ├── services/          # Dynamic utilities (AI openAI generation, socket managers)
        └── index.ts           # Server start point (Express App + HTTP Socket)
```

---

## 10. Authentication Access Flow

```
User (Browser)               Server (Auth Node)            MongoDB (DB Node)
     │                              │                              │
     │── 1. Enter Credentials ─────►│                              │
     │                              │── 2. Verify Email/Hash ─────►│
     │                              │◄── 3. Profile Info ──────────│
     │                              │                              │
     │◄── 4. Generate Core JWT ─────│ (Set Short-Live Access Token in state)
     │   & HTTPOnly Refresh Cookie ─│ (Set long-live refresh token to DB)
     │                              │                              │
     │── 5. Request Protected API ──► (Validate signature in header)
     │   (Bearer Authorization Token)│
     │◄── 6. Deliver Payload ───────│
```

---

## 11. Sequence Diagrams (Critical Features)

### A. Swiping & Matching
```
User A (Browser)            Signal Server (Socket)           User B (Browser)
     │                              │                               │
     │── 1. Swipes RIGHT on B ─────►│                               │
     │   (Save match to MongoDB)    │                               │
     │                              │── 2. Check B state ────────┐  │
     │                              │      Has B already liked A?│  │
     │                              │◄───────────────────────────┘  │
     │                              │                               │
     │◄── 3. Emit "MATCHED" ────────│──────── Emit "MATCHED" ──────►│
     │   (Triggers Match Screen)    │        (Triggers Match Screen)│
```

### B. Split Bills Settlement
```
User A (Browser)                Express Controller              MongoDB (Database)
     │                                 │                                │
     │── 1. Log ₹8000 (Ravi) ─────────►│                                │
     │   Split equally among 4         │── 2. Write Expense DB Record ─►│
     │                                 │◄── 3. Resolve status (OK) ─────│
     │                                 │                                │
     │◄── 4. recalculate ledger ───────│ (Recalculate: User B owes A ₹2000)
```

---

## 12. Deployment Architecture

* **Frontend Hosting:** Vercel or Netlify (highly responsive edge routing for assets).
* **Backend Node Compute Engine:** Render, Fly.io, or AWS ECS Fargate running scalable Node containers behind Nginx reverse proxy.
* **Storage Tier:**
  * **Database:** MongoDB Atlas (Global replication, auto-scaling document store).
  * **Cache/WebSocket Store:** Redis (managing Socket.IO sessions across nodes).
  * **Media Attachments:** Cloudinary (hosting avatars, trip photos).
* **CI/CD:** GitHub Actions building testing images and validating TypeScript compliance before auto-deploying tags.

---

## 13. Security Considerations
* **Transport Encryption:** Force HTTPS/WSS (TLS 1.3).
* **Injection / XSS:** Sanitize all parameters, HTML escape, and use parameterized MongoDB commands via Mongoose (eliminating NoSQL injections).
* **Access Control:** Middleware evaluating user roles (`member` vs `creator` vs `admin`) on every trip mutation.
* **Rate Limiting:** Implement API limiting via `express-rate-limit` to prevent brute force attacks on high-value routes (/auth/login).

---

## 14. Development Milestones
1. **Foundation (Setup & Shared specs):** Define linting rules, setup monorepo root package files, standard TS configurations, database initialization.
2. **Identity Portal:** Complete Register, Login, Refresh tokens, User schemas.
3. **Profiles module:** Travel portfolios, wishlist, followers tags.
4. **Destinations Explorer:** Create dynamic guides loaded with weather, maps and ratings.
5. **Interactive Itineraries:** AI generation tool + Manual visual scheduler.
6. **Matching Engine:** Swipes flow + proximity search algorithm + compatibility calculator.
7. **Social Loop:** Timeline feed posts, uploads, visual shares.
8. **Real-time Comms:** Socket.IO link, message indicators.
9. **Ledger System:** Expense logs, splitter solver logic.
10. **Bookings / Checkouts:** Stripe simulator checkout checkout.
11. **Supervision Panel:** Admin interface dashboards, analytics graphs.
12. **Production Optimization:** Asset optimization, performance test, indexing.
