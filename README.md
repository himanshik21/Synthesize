## Synthesize (AI Summary Agent)

*Synthesize is an AI summary agent that turns almost anything into a clear summary: web articles, YouTube videos, Google Docs, GitHub repos, PDFs, Word files or your own lecture notes. Every summary comes in plain English and in technical depth, at the length you choose, with key points, glossary, action items and flashcards on request. You can then chat with the source and every summary is saved in MongoDB. The backend (Node.js / Express) handles extraction, summarizing, chat and history. The frontend (React + Vite) delivers a modern, minimal, light UI that works as an app on phones and a dashboard on desktop.*

## Full App Flow Inshort
A user pastes a link, drops a file or pastes notes and picks a length and audience. The backend works out what the source is, extracts clean text, condenses long sources in chunks, asks the LLM for a structured summary and saves it to MongoDB. The frontend shows it in tabs (Overview, Plain English, Technical, Key points, Glossary, Flashcards) and lets the user ask follow-up questions that are answered only from the source.

## Features
- Any source: web articles, YouTube (captions), public Google Docs, GitHub repos (README), PDF, DOCX, TXT, MD, SRT, VTT, or pasted text.
- Five lengths: TL;DR, Bullets, Short, One-pager and Full document.
- Two voices: Layman (no jargon, analogies) and Technical (precise terms), or both side by side.
- Extras: key points, glossary, action items and study flashcards.
- Focus prompt such as "focus on pricing" or "exam topics", and 14 output languages.
- Chat with the source: follow-up questions answered only from the source text, saved with the summary.
- History, saved summaries and search, with rename, save and delete.
- Regenerate the same source at a different length, audience or language.
- Export as Markdown, download `.md` or print to PDF.
- Long documents are split into chunks and condensed first, so big PDFs fit any model.
- Pluggable AI provider: Groq, OpenRouter, OpenAI, Gemini or Anthropic through one env variable.
- No login needed: history is kept per browser with an anonymous client id.
- Modern minimal UI: pastel tiles, pill controls, floating tab bar on phones, sidebar and two-column layout on desktop, a full-screen processing view and branded toasts and dialogs.
- Backend-driven options: lengths, audiences, extras and languages come from the API, not the UI code.

# App Architecture

```mermaid
flowchart TB
    F["Frontend (React + Vite)<br>Home | New | Summary | History | Saved | Settings"]
    API["API Layer (Express)<br>Meta | Summaries | Chat"]
    EX["Extractors<br>Web | YouTube | Google Docs | GitHub | PDF | DOCX | Text"]
    SUM["Summarizer<br>Chunk | Condense | Structured summary | Chat"]
    LLM["LLM Provider<br>Groq | OpenRouter | OpenAI | Gemini | Anthropic"]
    DB["Database (MongoDB)<br>Summaries with embedded chat"]

    F --> API
    API --> EX
    API --> SUM
    SUM --> LLM
    API --> DB
```

## Flow Summary
*Step-by-step application flow breakdown*

### `01` Entry Point
**`index.js`** connects to MongoDB and starts the Express app. **`app.js`** wires CORS, body parsing, routes and the error handler.

### `02` Identity

- **Client id:** the frontend creates a UUID once, stores it in `localStorage` and sends it as the `X-Client-Id` header
- **Middleware:** `requireClientId` reads it, and every summary query is scoped to it
- **No accounts:** there is nothing to sign up for, and history belongs to the browser

### `03` Extraction
`services/extractors/index.js` looks at the input and picks an extractor.

- **Web:** Mozilla Readability on the fetched page, with the free Jina Reader as a fallback for JavaScript-heavy pages
- **YouTube:** oEmbed for title and channel, plus the captions transcript
- **Google Docs:** the public plain-text export of the document
- **GitHub:** repository details and README from the public API
- **Files:** PDF through `pdf-parse`, DOCX through `mammoth`, plain text formats directly
- **Text:** pasted notes are cleaned and used as they are

### `04` Summarizing

- **Chunking:** sources longer than `CHUNK_CHARS` are split on paragraph boundaries and condensed in parallel into dense notes
- **Prompt:** `prompts.js` builds one prompt from the length, audience, language, focus and extras
- **Result:** the LLM returns structured JSON (`tldr`, `layman`, `technical`, `keyPoints`, `glossary`, `actionItems`, `flashcards`, `tags`) which is normalized before saving
- **Context:** the source text (or condensed notes) is kept so chat and regenerate work later

### `05` Chat and Regenerate
Chat sends the last turns plus the stored source context to the LLM and appends both messages to the summary. Regenerate re-runs the stored source with new options and replaces the result.

### `06` LLM Providers
`services/llm/index.js` has one small adapter per API shape (OpenAI-compatible, Anthropic, Gemini) behind a single `complete()` function. Groq, OpenRouter and OpenAI share the OpenAI-compatible adapter.

### `07` Backend-Driven Options
**`GET /api/meta`** returns every length, audience, extra and language plus the AI status, so the New and Settings screens build themselves from the server.

### `08` Data Layer
**Mongoose** model `Summary` with source details, options, result, source context and the chat array. Indexes on client and time, and a text index for search.

## Tech Stack
*Versions as used in this repository*

### Frontend
<table>
<tr>
<td>
<strong>React</strong><br>
<sub>18</sub>
</td>
<td>
<strong>Vite</strong><br>
<sub>5</sub>
</td>
<td>
<strong>Tailwind CSS</strong><br>
<sub>3.4</sub>
</td>
<td>
<strong>TanStack Query</strong><br>
<sub>5</sub>
</td>
</tr>
<tr>
<td>
<strong>React Router</strong><br>
<sub>6</sub>
</td>
<td>
<strong>react-markdown</strong><br>
<sub>Summary rendering</sub>
</td>
<td>
<strong>Sonner</strong><br>
<sub>Toasts</sub>
</td>
<td>
<strong>Lucide</strong><br>
<sub>Icons</sub>
</td>
</tr>
</table>

### Backend
<table>
<tr>
<td>
<strong>Node.js</strong><br>
<sub>20+</sub>
</td>
<td>
<strong>Express</strong><br>
<sub>4</sub>
</td>
<td>
<strong>Mongoose</strong><br>
<sub>8</sub>
</td>
<td>
<strong>MongoDB</strong><br>
<sub>Atlas or local</sub>
</td>
</tr>
<tr>
<td>
<strong>zod</strong><br>
<sub>Validation</sub>
</td>
<td>
<strong>Multer</strong><br>
<sub>File uploads</sub>
</td>
<td>
<strong>Readability + jsdom</strong><br>
<sub>Article extraction</sub>
</td>
<td>
<strong>pdf-parse + mammoth</strong><br>
<sub>PDF and DOCX</sub>
</td>
</tr>
</table>

### Free and open APIs used
<table>
<tr>
<th>Purpose</th>
<th>Service</th>
<th>Key needed</th>
</tr>
<tr><td>LLM</td><td>Groq (default), OpenRouter free models, Google Gemini</td><td>Yes (free)</td></tr>
<tr><td>JS-heavy pages</td><td>Jina Reader (<code>r.jina.ai</code>)</td><td>No</td></tr>
<tr><td>YouTube details</td><td>YouTube oEmbed</td><td>No</td></tr>
<tr><td>YouTube transcript</td><td><code>youtube-transcript</code></td><td>No</td></tr>
<tr><td>Google Docs</td><td>Public export endpoint</td><td>No</td></tr>
<tr><td>GitHub README</td><td>GitHub REST API</td><td>No</td></tr>
</table>

## Component Interaction Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as New Page
    participant Q as React Query
    participant API as Backend API
    participant X as Extractor
    participant S as Summarizer
    participant L as LLM
    participant DB as MongoDB
    participant SP as Summary Page

    U->>N: Pastes link, picks length and audience
    N->>Q: useCreateSummary
    Q->>API: POST /api/summaries (X-Client-Id)
    API->>X: Extract text from link, file or notes
    X-->>API: Clean text and source details
    API->>S: summarize(text, options)
    opt Long source
        S->>L: Condense each chunk
        L-->>S: Notes
    end
    S->>L: Structured summary prompt
    L-->>S: JSON summary
    S-->>API: Normalized result
    API->>DB: Save summary and source context
    API-->>Q: Summary
    Q-->>N: Navigate to /s/:id
    N->>SP: Open summary

    U->>SP: Asks a follow-up question
    SP->>API: POST /api/summaries/:id/chat
    API->>DB: Load context and history
    API->>L: Answer from the source only
    L-->>API: Reply
    API->>DB: Append both messages
    API-->>SP: Updated chat
```

## Frontend Architecture Flow

```mermaid
graph TD
    subgraph UI [" "]
        A["Pages: Home, New, Summary, History, Saved, Settings"]
        B["Layout: AppShell, DesktopNav, BottomNav"]
        C["Composer: SourcePicker, SourceField, OptionsPanel, ProcessingScreen"]
        D["Summary: SourceHeader, ResultTabs, ChatPanel, AdjustSheet"]
        E["UI Kit: Button, Tag, IconTile, PillTabs, Sheet, Menu, ConfirmDialog"]
    end

    subgraph HOOKS [" "]
        F["useDebounce"]
        G["useLocalStorage"]
        H["useConfirm"]
    end

    subgraph SERVICES [" "]
        I["api.js (fetch client)"]
        J["summaries.js (React Query hooks)"]
        K["exporters.js (Markdown, download)"]
    end

    subgraph EXT [" "]
        M["Backend API"]
        N["localStorage (client id, default options)"]
    end

    UI --> HOOKS
    UI --> SERVICES
    HOOKS --> SERVICES
    J --> I
    I --> M
    G --> N

    classDef uiLayer fill:#667eea,stroke:#764ba2,stroke-width:2px,color:#fff
    classDef hooksLayer fill:#f093fb,stroke:#f5576c,stroke-width:2px,color:#fff
    classDef serviceLayer fill:#4facfe,stroke:#00f2fe,stroke-width:2px,color:#fff
    classDef extLayer fill:#fa709a,stroke:#fee140,stroke-width:2px,color:#fff

    class A,B,C,D,E,UI uiLayer
    class F,G,H,HOOKS hooksLayer
    class I,J,K,SERVICES serviceLayer
    class M,N,EXT extLayer
```

## Backend Architecture Flow
*System architecture and component relationships*

```mermaid
graph TD
    A["index.js<br/>Connect DB, listen on 5001"] --> B["app.js<br/>CORS, JSON body, routes, errors"]

    B --> RMeta["/api/meta<br/>routes/index.js"]
    B --> RSum["/api/summaries<br/>routes/index.js"]

    RSum --> MId["middleware<br/>requireClientId"]
    RSum --> MVal["middleware<br/>validate (zod)"]
    RSum --> MUp["middleware<br/>upload (multer)"]

    RSum --> CSum["summary.controller.js<br/>create, list, get, update, remove, regenerate, chat"]
    RMeta --> Const["constants.js<br/>lengths, audiences, extras, languages"]

    CSum --> EX["services/extractors<br/>web, youtube, documents, special"]
    CSum --> Summ["services/summarizer.js<br/>chunk, condense, summarize, answer"]
    Summ --> Prompts["services/prompts.js"]
    Summ --> LLM["services/llm<br/>OpenAI-compatible, Anthropic, Gemini"]

    CSum --> Mongoose["models/Summary.js"]

    B --> Err["middleware<br/>stable error format"]

    classDef entry fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e40af
    classDef routes fill:#eef2ff,stroke:#6366f1,stroke-width:1px,color:#3730a3
    classDef ctrl fill:#dcfce7,stroke:#16a34a,stroke-width:1px,color:#065f46
    classDef db fill:#fff7ed,stroke:#f97316,stroke-width:1px,color:#7c2d12
    classDef helpers fill:#fff1f2,stroke:#ef4444,stroke-width:1px,color:#7f1d1d

    class A,B entry
    class RMeta,RSum routes
    class CSum ctrl
    class Mongoose db
    class MId,MVal,MUp,EX,Summ,Prompts,LLM,Const,Err helpers
```

## Backend Components (Detailed)

- Routes (`/src/routes`)
    - `index.js` — `/api/meta` plus every `/api/summaries` route: list, create, get, rename or save, delete, regenerate, chat and clear chat.

- Controllers (`/src/controllers`)
    - `summary.controller.js` holds the business logic and the zod schemas, and returns the standard response shape.

- Models (`/src/models`)
    - `Summary` with `source`, `options`, `result`, `context` (hidden by default) and the `chat` array.

- Middleware (`/src/middleware`)
    - `requireClientId` — reads `X-Client-Id` and scopes every query to it.
    - `validate` — runs a zod schema on the request and formats field errors.
    - `upload` — Multer in memory with the file size limit.
    - `notFound` and `errorHandler` — central error format.

- Services and Config
    - `extractors/` — `web.js`, `youtube.js`, `documents.js`, `special.js` (Google Docs, GitHub) and `index.js` (picks the right one).
    - `summarizer.js` — chunking, condensing, summary and chat answers.
    - `prompts.js` — all prompt text in one place.
    - `llm/index.js` — provider adapters behind one `complete()` call.
    - `config/env.js` reads environment variables and provider defaults; `constants.js` holds the options served to the UI.

## Project Structure
*Folder structure for backend and frontend*

```
AI-Article-Summarizer/
├── README.md
├── package.json
├── backend/
│   ├── package.json
│   ├── envsample.txt
│   ├── test/                (unit tests)
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── constants.js
│       ├── config/          (env)
│       ├── db/              (connection)
│       ├── middleware/      (client id, validate, upload, errors)
│       ├── models/          (Summary)
│       ├── controllers/     (summary)
│       ├── routes/          (index)
│       ├── services/        (summarizer, prompts, extractors/, llm/)
│       └── utils/           (ApiError, helpers, safeFetch)
└── frontend/
    ├── package.json
    ├── envsample.txt
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── pages/           Home, New, Summary, History (also Saved), Settings, NotFound
        ├── components/
        │   ├── ui/          Button, Tag, IconTile, Choice, PillTabs, Sheet, Menu, ConfirmDialog, Markdown…
        │   ├── layout/      AppShell, DesktopNav, BottomNav
        │   ├── common/      SummaryRow
        │   ├── composer/    SourcePicker, SourceField, OptionsPanel, ProcessingScreen
        │   └── summary/     SourceHeader, ResultTabs, ChatPanel, AdjustSheet
        ├── services/        API wrappers + React Query hooks (summaries.js)
        ├── hooks/           useDebounce, useLocalStorage
        └── lib/             api client, client id, formatters, exporters, tones, source meta
```

## Quick Start
*Get up and running in minutes*

### Prerequisites

<table>
<tr>
<td>
<strong>Node.js</strong><br>
<sub>v20 or higher</sub>
</td>
<td>
<strong>MongoDB</strong><br>
<sub>Atlas cluster or local server</sub>
</td>
<td>
<strong>LLM API key</strong><br>
<sub>Free key from Groq</sub>
</td>
</tr>
</table>

### `01` Get Your Credentials

1. **MongoDB:** create a free cluster at mongodb.com/atlas, add a database user, allow your IP and copy the connection string (without a database name). Or run MongoDB locally.
2. **LLM key:** sign up at console.groq.com and create an API key. OpenRouter, Gemini, OpenAI and Anthropic keys work too.

### `02` Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Setup environment variables
cp envsample.txt .env

# Start development server
npm run dev
```

#### Backend (.env)
```bash
# Server
PORT=5001
CORS_ORIGIN=http://localhost:5173

# Database (no database name in the URI)
MONGO_URI=mongodb://127.0.0.1:27017
DB_NAME=synthesize

# LLM provider: groq | openrouter | openai | gemini | anthropic
LLM_PROVIDER=groq
LLM_API_KEY=your-api-key

# Optional overrides (example: openai/gpt-oss-120b on Groq)
LLM_MODEL=
LLM_BASE_URL=

# Optional limits (defaults are tuned per provider; Groq's free tier allows
# about 8k tokens per minute, so long sources are summarized in small steps)
LLM_MAX_TOKENS=
LLM_CONCURRENCY=
MAX_INPUT_CHARS=400000
CHUNK_CHARS=
MAX_UPLOAD_MB=10
```

### `03` Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### Frontend (.env)
```bash
# Only needed when the backend is not on the same origin
# (in development Vite proxies /api to http://localhost:5001)
VITE_API_URL=
```

### Application URLs

**Backend API:** `http://localhost:5001` (health check at `/health`)  
**Frontend:** `http://localhost:5173`

> macOS note: port 5000 is used by AirPlay, which is why the API defaults to 5001.

### Tests

```bash
cd backend

# Chunking, JSON recovery and URL parsing
npm test
```

## API Reference
*RESTful endpoints. All responses use `{ statusCode, message, data, success }`; errors use `{ success: false, statusCode, message, errors }`.*

### GET Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>/health</code></td><td>Liveness check</td></tr>
<tr><td><code>/api/meta</code></td><td>Lengths, audiences, extras, languages and AI status</td></tr>
<tr><td><code>/api/summaries?q=&page=&limit=</code></td><td>Your summaries with search</td></tr>
<tr><td><code>/api/summaries/:id</code></td><td>One summary with its chat</td></tr>
</table>

### POST Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>/api/summaries</code></td><td>Create a summary. JSON <code>{ url | text, options }</code> or multipart <code>file</code> + <code>options</code></td></tr>
<tr><td><code>/api/summaries/:id/regenerate</code></td><td>Re-run the stored source with new options</td></tr>
<tr><td><code>/api/summaries/:id/chat</code></td><td>Ask a follow-up question about the source</td></tr>
</table>

### PATCH and DELETE Endpoints

<table>
<tr>
<th>Endpoint</th>
<th>Description</th>
</tr>
<tr><td><code>PATCH /api/summaries/:id</code></td><td>Rename or save a summary</td></tr>
<tr><td><code>DELETE /api/summaries/:id</code></td><td>Delete a summary</td></tr>
<tr><td><code>DELETE /api/summaries/:id/chat</code></td><td>Clear the chat</td></tr>
</table>

`options` looks like this:

```json
{ "length": "onepager", "audience": "both", "language": "English", "focus": "", "extras": ["keyPoints", "glossary"] }
```

> Note: every `/api/summaries` request needs an `X-Client-Id` header. The frontend creates it automatically and keeps it in `localStorage`.

## Database Schema
*Collection and how it is organized*

<table>
<tr>
<td>
<strong>summaries</strong><br>
<sub>One document per summary</sub>
</td>
<td>
<strong>source</strong><br>
<sub>Type, url, title, site, words</sub>
</td>
<td>
<strong>options + result</strong><br>
<sub>Length, audience, tldr, layman, technical, glossary, flashcards, tags</sub>
</td>
<td>
<strong>chat</strong><br>
<sub>Embedded follow-up messages</sub>
</td>
</tr>
</table>

*Key indexes: client and time for history, and a text index on title, tldr and tags for search.*

**Synthesize,**
*Read less, know more.*

*Made by Himanshi Khandelwal*
