# MongoDB Viewer - Complete Design Document

## Overview

A self-hosted web application that replicates MongoDB Compass functionality. Users run it locally via `npx mongo-viewer` and access it through their browser. All configuration (connection strings) stored client-side - no .env files needed.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Runtime** | Node.js 20+ | Server runtime |
| **Backend Framework** | Express.js + TypeScript | REST API + WebSocket server |
| **MongoDB Driver** | mongodb (official) | Database operations |
| **Frontend Framework** | React 18 + TypeScript | UI framework |
| **Build Tool** | Vite | Fast dev/build |
| **UI Components** | Shadcn/ui + Radix | Accessible component primitives |
| **Styling** | Tailwind CSS | Utility-first CSS |
| **Data Tables** | TanStack Table v8 | Complex table functionality |
| **Code/JSON Editor** | Monaco Editor | Document editing |
| **State Management** | TanStack Query v5 | Server state + caching |
| **Client State** | Zustand | UI state (sidebar, modals) |
| **WebSocket** | ws + socket.io-client | Real-time updates |
| **Forms** | React Hook Form + Zod | Form handling + validation |
| **Icons** | Lucide React | Icon set |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    React Application                       │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │  │
│  │  │ Connection  │ │ Database    │ │ Collection View     │  │  │
│  │  │ Manager     │ │ Explorer    │ │ (Table/JSON/Tree)   │  │  │
│  │  └─────────────┘ └─────────────┘ └─────────────────────┘  │  │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │  │
│  │  │ Query Bar   │ │ Aggregation │ │ Index Manager       │  │  │
│  │  │             │ │ Pipeline    │ │                     │  │  │
│  │  └─────────────┘ └─────────────┘ └─────────────────────┘  │  │
│  │                                                            │  │
│  │  localStorage: { connections: [...], preferences: {...} }  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                              │                                   │
│                              │ HTTP REST + WebSocket             │
└──────────────────────────────┼──────────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NODE.JS SERVER                              │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                     Express Application                      ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ ││
│  │  │ REST Routes  │ │ WebSocket    │ │ Connection Pool      │ ││
│  │  │ /api/*       │ │ Handler      │ │ Manager              │ ││
│  │  └──────────────┘ └──────────────┘ └──────────────────────┘ ││
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐ ││
│  │  │ Query        │ │ Aggregation  │ │ Schema Analyzer      │ ││
│  │  │ Executor     │ │ Builder      │ │                      │ ││
│  │  └──────────────┘ └──────────────┘ └──────────────────────┘ ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼ MongoDB Protocol
┌─────────────────────────────────────────────────────────────────┐
│                    USER'S MONGODB INSTANCES                      │
│         (localhost, Atlas, self-hosted, replica sets)            │
└─────────────────────────────────────────────────────────────────┘
```

---

## Feature List (MongoDB Compass Parity)

### 1. Connection Management
- [ ] Connection string input with validation
- [ ] Save multiple connections (localStorage)
- [ ] Connection favorites with custom names/colors
- [ ] SSH tunnel support
- [ ] TLS/SSL configuration
- [ ] Authentication methods (SCRAM, X.509, LDAP, Kerberos, AWS IAM)
- [ ] Connection status indicator
- [ ] Recent connections list
- [ ] Duplicate/edit/delete connections
- [ ] Test connection before saving

### 2. Database Explorer (Sidebar)
- [ ] Tree view: Connections → Databases → Collections
- [ ] Database stats (size, collections count, indexes)
- [ ] Create/drop database
- [ ] Collection stats (document count, size, indexes)
- [ ] Create/drop collection
- [ ] Rename collection
- [ ] Collection type badges (capped, timeseries, view)
- [ ] Search/filter in sidebar
- [ ] Refresh database list

### 3. Document Viewing
- [ ] Table view (spreadsheet-like)
- [ ] JSON view (raw document)
- [ ] Tree view (expandable nested objects)
- [ ] Toggle between views
- [ ] Pagination with configurable page size
- [ ] Document count display
- [ ] Expand/collapse nested documents
- [ ] Copy document as JSON
- [ ] Field type indicators (ObjectId, Date, etc.)

### 4. Query Bar
- [ ] Filter input with JSON validation
- [ ] Project (field selection)
- [ ] Sort specification
- [ ] Collation options
- [ ] Max time MS
- [ ] Skip and Limit
- [ ] Query history
- [ ] Favorite/saved queries
- [ ] Auto-complete for field names
- [ ] Syntax highlighting
- [ ] Query explain plan

### 5. Document Operations (CRUD)
- [ ] Insert document (single)
- [ ] Insert documents (bulk/multiple)
- [ ] Edit document in-place
- [ ] Clone document
- [ ] Delete document (with confirmation)
- [ ] Delete multiple documents
- [ ] Update document (replace or modify)
- [ ] Bulk operations

### 6. Aggregation Pipeline Builder
- [ ] Visual stage builder
- [ ] Stage palette ($match, $group, $project, $sort, etc.)
- [ ] Drag and drop stage reordering
- [ ] Stage preview (output at each stage)
- [ ] Auto-complete in stage editor
- [ ] Import/export pipeline as JSON
- [ ] Save aggregation pipelines
- [ ] All aggregation stages support:
  - $match, $group, $project, $sort, $limit, $skip
  - $unwind, $lookup, $graphLookup
  - $addFields, $set, $unset
  - $bucket, $bucketAuto
  - $facet, $sortByCount
  - $merge, $out
  - $sample, $count
  - $redact, $replaceRoot, $replaceWith

### 7. Index Management
- [ ] List all indexes
- [ ] Index details (keys, options, size, usage)
- [ ] Create index wizard
- [ ] Index types (single, compound, multikey, text, 2dsphere, hashed)
- [ ] Index options (unique, sparse, TTL, partial)
- [ ] Drop index
- [ ] Hide/unhide index
- [ ] Index usage statistics
- [ ] Suggested indexes (based on slow queries)

### 8. Schema Analysis
- [ ] Automatic schema detection (sample documents)
- [ ] Field type distribution
- [ ] Field presence percentage
- [ ] Value distribution charts
- [ ] Nested schema support
- [ ] Array element analysis
- [ ] Schema visualization

### 9. Validation Rules
- [ ] View collection validation rules
- [ ] Edit JSON Schema validator
- [ ] Validation level (strict, moderate)
- [ ] Validation action (error, warn)
- [ ] Test document against schema

### 10. Explain Plan / Performance
- [ ] Query explain output
- [ ] Visual explain tree
- [ ] Index usage highlighting
- [ ] Execution stats
- [ ] Slow query detection
- [ ] Performance advisor suggestions

### 11. Server Stats & Monitoring
- [ ] Server info (version, uptime, OS)
- [ ] Real-time operations (currentOp)
- [ ] Kill long-running operations
- [ ] Database stats
- [ ] Collection stats
- [ ] Replica set status
- [ ] Sharding status

### 12. Import/Export
- [ ] Export collection to JSON
- [ ] Export collection to CSV
- [ ] Export query results
- [ ] Import JSON documents
- [ ] Import CSV with field mapping
- [ ] Bulk import progress

### 13. User Management (if admin)
- [ ] List users
- [ ] Create user
- [ ] Edit user roles
- [ ] Delete user
- [ ] Role management

### 14. UI/UX Features
- [ ] Dark/light theme
- [ ] Keyboard shortcuts
- [ ] Command palette (Cmd/Ctrl + K)
- [ ] Resizable panels
- [ ] Tabs for multiple collections
- [ ] Breadcrumb navigation
- [ ] Context menus (right-click)
- [ ] Drag to resize columns
- [ ] Preferences panel
- [ ] Notification toasts

---

## Project Structure

```
mongo-viewer/
├── package.json                 # Monorepo root
├── tsconfig.json               # Shared TS config
├── turbo.json                  # Turborepo config (optional)
│
├── packages/
│   ├── server/                 # Backend
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts        # Entry point
│   │       ├── app.ts          # Express app setup
│   │       ├── routes/
│   │       │   ├── connections.ts
│   │       │   ├── databases.ts
│   │       │   ├── collections.ts
│   │       │   ├── documents.ts
│   │       │   ├── indexes.ts
│   │       │   ├── aggregation.ts
│   │       │   ├── schema.ts
│   │       │   ├── users.ts
│   │       │   └── server-stats.ts
│   │       ├── services/
│   │       │   ├── connection-pool.ts
│   │       │   ├── query-executor.ts
│   │       │   ├── schema-analyzer.ts
│   │       │   └── export-service.ts
│   │       ├── websocket/
│   │       │   ├── index.ts
│   │       │   └── handlers.ts
│   │       ├── middleware/
│   │       │   ├── connection.ts    # Extract conn string from header
│   │       │   ├── error-handler.ts
│   │       │   └── validation.ts
│   │       ├── utils/
│   │       │   ├── bson-helpers.ts
│   │       │   └── query-parser.ts
│   │       └── types/
│   │           └── index.ts
│   │
│   └── client/                 # Frontend
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── tailwind.config.js
│       ├── index.html
│       └── src/
│           ├── main.tsx
│           ├── App.tsx
│           ├── components/
│           │   ├── ui/              # Shadcn components
│           │   │   ├── button.tsx
│           │   │   ├── input.tsx
│           │   │   ├── dialog.tsx
│           │   │   ├── dropdown-menu.tsx
│           │   │   ├── tabs.tsx
│           │   │   ├── toast.tsx
│           │   │   ├── tree.tsx
│           │   │   └── ...
│           │   ├── layout/
│           │   │   ├── Sidebar.tsx
│           │   │   ├── Header.tsx
│           │   │   ├── TabBar.tsx
│           │   │   └── MainContent.tsx
│           │   ├── connection/
│           │   │   ├── ConnectionDialog.tsx
│           │   │   ├── ConnectionForm.tsx
│           │   │   ├── ConnectionList.tsx
│           │   │   └── ConnectionStatus.tsx
│           │   ├── explorer/
│           │   │   ├── DatabaseTree.tsx
│           │   │   ├── DatabaseNode.tsx
│           │   │   ├── CollectionNode.tsx
│           │   │   └── TreeSearch.tsx
│           │   ├── documents/
│           │   │   ├── DocumentView.tsx
│           │   │   ├── TableView.tsx
│           │   │   ├── JsonView.tsx
│           │   │   ├── TreeView.tsx
│           │   │   ├── DocumentEditor.tsx
│           │   │   └── BsonValue.tsx
│           │   ├── query/
│           │   │   ├── QueryBar.tsx
│           │   │   ├── FilterInput.tsx
│           │   │   ├── ProjectInput.tsx
│           │   │   ├── SortInput.tsx
│           │   │   └── QueryHistory.tsx
│           │   ├── aggregation/
│           │   │   ├── PipelineBuilder.tsx
│           │   │   ├── StageEditor.tsx
│           │   │   ├── StagePalette.tsx
│           │   │   ├── StagePreview.tsx
│           │   │   └── stages/
│           │   │       ├── MatchStage.tsx
│           │   │       ├── GroupStage.tsx
│           │   │       └── ...
│           │   ├── indexes/
│           │   │   ├── IndexList.tsx
│           │   │   ├── CreateIndexDialog.tsx
│           │   │   └── IndexDetails.tsx
│           │   ├── schema/
│           │   │   ├── SchemaView.tsx
│           │   │   ├── FieldCard.tsx
│           │   │   └── TypeDistribution.tsx
│           │   ├── import-export/
│           │   │   ├── ExportDialog.tsx
│           │   │   ├── ImportDialog.tsx
│           │   │   └── FieldMapper.tsx
│           │   └── settings/
│           │       ├── PreferencesDialog.tsx
│           │       └── ThemeToggle.tsx
│           ├── hooks/
│           │   ├── useConnection.ts
│           │   ├── useDatabases.ts
│           │   ├── useCollections.ts
│           │   ├── useDocuments.ts
│           │   ├── useQuery.ts
│           │   ├── useAggregation.ts
│           │   ├── useSchema.ts
│           │   ├── useWebSocket.ts
│           │   └── useKeyboardShortcuts.ts
│           ├── stores/
│           │   ├── connection-store.ts
│           │   ├── ui-store.ts
│           │   ├── query-store.ts
│           │   └── preferences-store.ts
│           ├── api/
│           │   ├── client.ts         # Axios/fetch setup
│           │   ├── connections.ts
│           │   ├── databases.ts
│           │   ├── collections.ts
│           │   ├── documents.ts
│           │   ├── indexes.ts
│           │   └── aggregation.ts
│           ├── lib/
│           │   ├── utils.ts          # cn() helper
│           │   ├── bson.ts           # BSON display helpers
│           │   ├── query-parser.ts
│           │   └── keyboard.ts
│           ├── types/
│           │   └── index.ts
│           └── styles/
│               └── globals.css
│
├── bin/
│   └── cli.js                  # npx entry point
│
└── README.md
```

---

## API Design

### Headers
All requests include:
```
X-Connection-String: mongodb://user:pass@host:27017/db
X-Connection-Id: <optional, for connection pooling>
```

### Endpoints

#### Connections
```
POST   /api/connect              # Test connection, return server info
DELETE /api/disconnect           # Close connection
GET    /api/server-info          # Server version, features
```

#### Databases
```
GET    /api/databases                        # List all databases
POST   /api/databases                        # Create database
DELETE /api/databases/:name                  # Drop database
GET    /api/databases/:name/stats            # Database stats
```

#### Collections
```
GET    /api/databases/:db/collections                    # List collections
POST   /api/databases/:db/collections                    # Create collection
DELETE /api/databases/:db/collections/:name              # Drop collection
PATCH  /api/databases/:db/collections/:name              # Rename collection
GET    /api/databases/:db/collections/:name/stats        # Collection stats
GET    /api/databases/:db/collections/:name/validation   # Get validation
PUT    /api/databases/:db/collections/:name/validation   # Set validation
```

#### Documents
```
GET    /api/databases/:db/collections/:coll/documents    # Find documents
       ?filter={}&sort={}&skip=0&limit=20&projection={}
POST   /api/databases/:db/collections/:coll/documents    # Insert document(s)
PUT    /api/databases/:db/collections/:coll/documents/:id    # Update document
DELETE /api/databases/:db/collections/:coll/documents/:id    # Delete document
DELETE /api/databases/:db/collections/:coll/documents        # Delete many
       ?filter={}
POST   /api/databases/:db/collections/:coll/count        # Count documents
       body: { filter: {} }
```

#### Aggregation
```
POST   /api/databases/:db/collections/:coll/aggregate    # Run pipeline
       body: { pipeline: [], options: {} }
POST   /api/databases/:db/collections/:coll/explain      # Explain query
       body: { filter: {}, type: 'queryPlanner' | 'executionStats' }
```

#### Indexes
```
GET    /api/databases/:db/collections/:coll/indexes      # List indexes
POST   /api/databases/:db/collections/:coll/indexes      # Create index
DELETE /api/databases/:db/collections/:coll/indexes/:name # Drop index
GET    /api/databases/:db/collections/:coll/indexes/stats # Index usage stats
```

#### Schema
```
GET    /api/databases/:db/collections/:coll/schema       # Analyze schema
       ?sampleSize=1000
```

#### Import/Export
```
GET    /api/databases/:db/collections/:coll/export       # Export (streaming)
       ?format=json|csv&filter={}
POST   /api/databases/:db/collections/:coll/import       # Import (multipart)
```

#### Users (Admin)
```
GET    /api/users                # List users
POST   /api/users                # Create user
PATCH  /api/users/:name          # Update user
DELETE /api/users/:name          # Delete user
GET    /api/roles                # List roles
```

#### Server Operations
```
GET    /api/operations           # currentOp
DELETE /api/operations/:opId     # Kill operation
GET    /api/replica-status       # Replica set status
GET    /api/sharding-status      # Sharding status
GET    /api/logs                 # Server logs
```

---

## WebSocket Events

### Client → Server
```typescript
{ type: 'subscribe', payload: { channel: 'collection:mydb.users' } }
{ type: 'unsubscribe', payload: { channel: 'collection:mydb.users' } }
{ type: 'watch', payload: { db: 'mydb', collection: 'users', pipeline: [] } }
```

### Server → Client
```typescript
{ type: 'change', payload: { operationType: 'insert', document: {...} } }
{ type: 'stats', payload: { ops: 150, connections: 3 } }
{ type: 'error', payload: { message: 'Connection lost' } }
```

---

## Implementation Phases

### Phase 1: Core Foundation (MVP)
**Goal:** Basic viewing and querying

1. **Project Setup**
   - Initialize monorepo (npm workspaces)
   - Configure TypeScript, ESLint, Prettier
   - Set up Vite for client
   - Set up Express for server
   - Configure Tailwind + Shadcn

2. **Connection Flow**
   - Connection string input form
   - Store connections in localStorage
   - Server-side connection testing
   - Connection pool manager

3. **Database Explorer**
   - Sidebar with tree view
   - List databases and collections
   - Basic navigation

4. **Document Viewer**
   - Table view with TanStack Table
   - JSON view with syntax highlighting
   - Pagination

5. **Basic Query**
   - Filter input
   - Sort, skip, limit
   - Execute queries

### Phase 2: Full CRUD + Indexes
**Goal:** Complete document operations

6. **Document Operations**
   - Insert document (Monaco editor)
   - Edit document in place
   - Delete with confirmation
   - Clone document

7. **Index Management**
   - List indexes
   - Create index wizard
   - Drop index

8. **Collection Operations**
   - Create collection
   - Drop collection
   - Collection stats

### Phase 3: Aggregation + Schema
**Goal:** Advanced query capabilities

9. **Aggregation Pipeline Builder**
   - Visual stage builder
   - Stage palette
   - Stage preview
   - Save pipelines

10. **Schema Analysis**
    - Sample-based schema detection
    - Field type visualization
    - Value distribution

11. **Query Enhancements**
    - Query history
    - Saved queries
    - Explain plan

### Phase 4: Polish + Advanced Features
**Goal:** Compass parity

12. **Import/Export**
    - JSON export
    - CSV export
    - Import with progress

13. **User Management**
    - List/create/edit users
    - Role assignment

14. **Real-time Features**
    - Change streams
    - Live stats
    - Operation monitoring

15. **UX Polish**
    - Dark mode
    - Keyboard shortcuts
    - Command palette
    - Tabs for multiple collections
    - Preferences

### Phase 5: Distribution
**Goal:** Easy installation

16. **CLI + Distribution**
    - `npx mongo-viewer` command
    - Auto-open browser
    - Port configuration
    - npm publish

---

## Key Technical Decisions

### 1. Connection String in Header (not body)
Every API request includes connection string in `X-Connection-String` header. This:
- Keeps REST endpoints clean
- Allows middleware to handle connection
- Supports multiple connections per session

### 2. Connection Pooling
Server maintains a Map of connection pools keyed by connection string hash:
```typescript
Map<connectionStringHash, { pool: MongoClient, lastUsed: Date }>
```
Pools auto-close after 5 minutes of inactivity.

### 3. BSON Handling
Extended JSON format for transport:
- `{ "$oid": "..." }` for ObjectId
- `{ "$date": "..." }` for Date
- `{ "$numberLong": "..." }` for Int64
Monaco editor validates this format.

### 4. Large Result Sets
- Default limit: 20 documents
- Maximum limit: 1000 documents
- Streaming for exports
- Virtual scrolling in table view

### 5. Security Considerations
- Server binds to localhost by default
- Optional `--host` flag for network access
- No auth on the viewer itself (trust local user)
- Connection strings never logged

---

## UI Mockup (ASCII)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  MongoDB Viewer                                    [🌙] [⚙️] [Cmd+K]        │
├──────────────────┬──────────────────────────────────────────────────────────┤
│ CONNECTIONS      │ mydb > users                    [Table] [JSON] [Tree]    │
│ ├─ 📊 Local      │──────────────────────────────────────────────────────────│
│ │  ├─ admin      │ Filter: { "status": "active" }  [Project] [Sort] [▶ Run] │
│ │  ├─ config     │──────────────────────────────────────────────────────────│
│ │  └─ mydb ←     │ Showing 1-20 of 1,234 documents      [< Prev] [Next >]   │
│ │     ├─ users ← │┌─────────┬────────────┬─────────┬──────────┬───────────┐│
│ │     ├─ posts   ││ _id     │ name       │ email   │ status   │ createdAt ││
│ │     └─ logs    │├─────────┼────────────┼─────────┼──────────┼───────────┤│
│ └─ 📊 Atlas      ││ 507f1.. │ John Doe   │ john@.. │ active   │ 2024-01.. ││
│                  ││ 507f2.. │ Jane Smith │ jane@.. │ active   │ 2024-01.. ││
│ [+ New Conn]     ││ 507f3.. │ Bob Wilson │ bob@... │ inactive │ 2024-01.. ││
│                  │└─────────┴────────────┴─────────┴──────────┴───────────┘│
│                  │──────────────────────────────────────────────────────────│
│  [Databases]     │ [Schema] [Indexes] [Aggregation] [Validation] [Export]   │
│  [Stats]         │                                                          │
└──────────────────┴──────────────────────────────────────────────────────────┘
```

---

## Commands

```bash
# Development
npm install                  # Install all dependencies
npm run dev                  # Start both server and client in dev mode

# Production
npm run build               # Build both packages
npm run start               # Start production server

# CLI (after npm publish)
npx mongo-viewer            # Start on default port 3000
npx mongo-viewer -p 8080    # Custom port
npx mongo-viewer --no-open  # Don't auto-open browser
```

---

## Dependencies

### Server (packages/server/package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongodb": "^6.3.0",
    "ws": "^8.16.0",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "zod": "^3.22.4",
    "nanoid": "^5.0.4",
    "open": "^10.0.3"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/express": "^4.17.21",
    "@types/ws": "^8.5.10",
    "@types/cors": "^2.8.17",
    "tsx": "^4.7.0",
    "nodemon": "^3.0.2"
  }
}
```

### Client (packages/client/package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.17.0",
    "@tanstack/react-table": "^8.11.0",
    "zustand": "^4.4.7",
    "@monaco-editor/react": "^4.6.0",
    "react-hook-form": "^7.49.2",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.4",
    "socket.io-client": "^4.7.4",
    "axios": "^1.6.5",
    "lucide-react": "^0.309.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-tabs": "^1.0.4",
    "@radix-ui/react-tooltip": "^1.0.7",
    "@radix-ui/react-context-menu": "^2.1.5",
    "@radix-ui/react-select": "^2.0.0",
    "cmdk": "^0.2.0",
    "sonner": "^1.3.1",
    "react-resizable-panels": "^1.0.9"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/react": "^18.2.47",
    "@types/react-dom": "^18.2.18",
    "vite": "^5.0.11",
    "@vitejs/plugin-react": "^4.2.1",
    "tailwindcss": "^3.4.1",
    "postcss": "^8.4.33",
    "autoprefixer": "^0.13.4"
  }
}
```

---

## Success Criteria

1. **One-command start:** `npx mongo-viewer` works out of the box
2. **No configuration files:** Everything set up via UI
3. **Compass feature parity:** All major features implemented
4. **Performance:** Handles 10k+ documents smoothly
5. **Responsive:** Works on laptop screens (1280px+)
6. **Reliable:** Proper error handling, no crashes
