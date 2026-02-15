import { FileNode, SystemConcept, Scenario, SetupSection } from './types';

export const STUDENT_GUIDE_MD = `# TinyClaw: A Student's Guide to Multi-Agent AI Architecture

## 🎯 What You're Looking At

TinyClaw is a **production-ready, multi-agent AI orchestration system** that teaches you how to build scalable, 24/7 AI assistants. Think of it as a "backend for AI agents" that handles messaging, routing, persistence, and team collaboration.

**Key Learning Outcomes:**
- Building distributed systems with message queues
- Managing multiple AI agents with isolated contexts
- Implementing real-time communication across platforms (Discord, Telegram, WhatsApp)
- Designing actor-model architectures for AI collaboration
- Handling file storage, session management, and error recovery

---

## 🏗️ Architecture Overview

### The Big Picture

\`\`\`
┌─────────────────────────────────────────────────────┐
│                 USER INTERFACES                      │
│  Discord  │  Telegram  │  WhatsApp  │  Heartbeat   │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│              FILE-BASED QUEUE SYSTEM                 │
│                                                      │
│  incoming/  →  processing/  →  outgoing/            │
│  - New msgs    - In flight      - Ready to send     │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│            QUEUE PROCESSOR (Brain)                   │
│                                                      │
│  • Routes messages to agents                        │
│  • Manages team conversations                       │
│  • Handles parallel processing                      │
└────────────────────┬────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────┐
│                AGENT WORKERS                         │
│                                                      │
│  @coder  │  @writer  │  @reviewer  │  @assistant   │
│  ─────────────────────────────────────────────      │
│  Each has:                                          │
│  • Isolated workspace                               │
│  • Own conversation history                         │
│  • Custom configuration                             │
│  • AI provider (Claude/GPT)                        │
└─────────────────────────────────────────────────────┘
\`\`\`

---

## 📂 Project Structure (What Goes Where)

\`\`\`
tinyclaw/
├── 🚀 tinyclaw.sh              # Main entry point - CLI command router
├── 📦 package.json             # Node.js dependencies
│
├── 🔧 lib/                     # Bash utilities (daemon, agents, teams)
│   ├── daemon.sh              # Start/stop/restart logic
│   ├── agents.sh              # Agent CRUD operations
│   ├── teams.sh               # Team management
│   ├── messaging.sh           # Message utilities
│   └── setup-wizard.sh        # Interactive first-run setup
│
├── 🧠 src/                     # TypeScript core logic
│   ├── queue-processor.ts     # ⭐ THE BRAIN - routes & processes all messages
│   │
│   ├── channels/              # Platform integrations
│   │   ├── discord-client.ts
│   │   ├── telegram-client.ts
│   │   └── whatsapp-client.ts
│   │
│   └── lib/                   # Shared logic modules
│       ├── config.ts          # Settings loader
│       ├── invoke.ts          # Calls Claude/GPT APIs
│       ├── routing.ts         # @agent and @team parsing
│       ├── pairing.ts         # Sender authentication
│       └── types.ts           # TypeScript interfaces
│
├── 🎨 docs/                    # Markdown documentation
├── 📜 scripts/                 # Install/uninstall/bundle
└── ⚙️ .tinyclaw/              # Runtime data (created at startup)
    ├── settings.json          # User configuration
    ├── queue/                 # Message queue files
    │   ├── incoming/
    │   ├── processing/
    │   └── outgoing/
    ├── logs/                  # All system logs
    ├── files/                 # Uploaded media
    ├── chats/                 # Team conversation history
    └── pairing.json          # Approved senders list
\`\`\`

---

## 🔑 Main Entry Point: \`tinyclaw.sh\`

This is the **command dispatcher** - think of it as your API gateway.

### How It Works

\`\`\`bash
# User types:
tinyclaw start

# Flow:
1. tinyclaw.sh receives "start" command
2. Sources lib/common.sh (utilities)
3. Sources lib/daemon.sh (lifecycle management)
4. Calls start_daemon()
5. start_daemon():
   - Loads settings from .tinyclaw/settings.json
   - Builds TypeScript (if needed)
   - Validates channel tokens
   - Creates tmux session with panes:
     * Discord client
     * Telegram client  
     * WhatsApp client
     * Queue processor ⭐
     * Heartbeat monitor
     * Logs viewer
\`\`\`

**Why tmux?**
- Keeps processes running after terminal closes (24/7 operation)
- Easy to attach/detach (\`tmux attach -t tinyclaw\`)
- Visual separation of concerns (one pane per service)

---

## 🧠 The Brain: \`queue-processor.ts\`

This is where **ALL the magic happens**. It's a continuous loop that:

### 1. Reads Messages from Queue

\`\`\`typescript
// Every 1 second, scan incoming queue
const files = fs.readdirSync(QUEUE_INCOMING)
    .filter(f => f.endsWith('.json'))
    .sort((a, b) => a.time - b.time); // Oldest first
\`\`\`

### 2. Routes to Agents

\`\`\`typescript
// Parse "@agent_id message" or "@team_id message"
const routing = parseAgentRouting(rawMessage, agents, teams);

// Examples:
"@coder fix bug"     → agent: "coder"
"@dev help"          → team: "dev" → leader: "coder"
"hello"              → agent: "default"
\`\`\`

### 3. Invokes AI Provider

\`\`\`typescript
// For Claude (Anthropic)
await runCommand('claude', [
    '--dangerously-skip-permissions',
    '--model', 'claude-sonnet-4-5',
    '-c',  // Continue conversation
    '-p', message
], agentWorkingDirectory);

// For OpenAI Codex
await runCommand('codex', [
    'exec', 'resume', '--last',
    '--model', 'gpt-5.3-codex',
    '--json', message
], agentWorkingDirectory);
\`\`\`

### 4. Handles Team Collaboration

\`\`\`typescript
// If response contains [@teammate: message] tags:
const mentions = extractTeammateMentions(response);

// Enqueue new messages for each mentioned teammate
for (const mention of mentions) {
    enqueueInternalMessage(
        conversationId,
        fromAgent: 'coder',
        targetAgent: 'reviewer',
        message: mention.message
    );
}

// Wait for all branches to complete
if (conversation.pending === 0) {
    completeConversation(conversation);
}
\`\`\`

### 5. Writes Response to Queue

\`\`\`typescript
const responseData = {
    channel: 'discord',
    sender: 'Alice',
    message: aiResponse,
    files: ['/path/to/attachment.png']
};

fs.writeFileSync(
    path.join(QUEUE_OUTGOING, \`discord_\${messageId}.json\`),
    JSON.stringify(responseData)
);
\`\`\`

---

## 🔄 Message Flow (Step-by-Step)

Let's trace a real message through the system:

### Example: User sends "fix the auth bug" on Discord

\`\`\`
1. DISCORD CLIENT (discord-client.ts)
   ├─ User: "fix the auth bug"
   ├─ Downloads any attachments to ~/.tinyclaw/files/
   ├─ Creates queue file:
   │   {
   │     "channel": "discord",
   │     "sender": "Alice",
   │     "message": "fix the auth bug",
   │     "messageId": "1234_abc",
   │     "timestamp": 1707739200000
   │   }
   └─ Writes to: ~/.tinyclaw/queue/incoming/discord_1234_abc.json

2. QUEUE PROCESSOR (queue-processor.ts)
   ├─ Scans incoming/ every 1 second
   ├─ Finds discord_1234_abc.json
   ├─ Moves to processing/
   ├─ Routes to agent: "default" (no @prefix)
   ├─ Checks for reset flag
   └─ Invokes agent:
       $ cd ~/tinyclaw-workspace/default
       $ claude -c -p "fix the auth bug"

3. AGENT EXECUTION (external process)
   ├─ Claude reads context from workspace
   ├─ Analyzes code, finds bug
   ├─ Generates response (5-30 seconds)
   └─ Returns: "I found the issue in auth.ts:42..."

4. QUEUE PROCESSOR (continued)
   ├─ Receives response from Claude
   ├─ Extracts any [send_file: ...] tags
   ├─ Creates response file:
   │   {
   │     "channel": "discord",
   │     "sender": "Alice",
   │     "message": "I found the issue...",
   │     "messageId": "1234_abc",
   │     "files": ["/path/to/fix.patch"]
   │   }
   └─ Writes to: ~/.tinyclaw/queue/outgoing/discord_1234_abc.json

5. DISCORD CLIENT (outgoing loop)
   ├─ Scans outgoing/ every 1 second
   ├─ Finds discord_1234_abc.json
   ├─ Sends message to Discord API
   ├─ Attaches files (if any)
   ├─ Deletes outgoing file
   └─ Alice receives response in Discord!
\`\`\`

**Total latency:** ~1-3 seconds (queue polling) + AI inference time

---

## 🎭 Multi-Agent Architecture

### Agent Isolation

Each agent is **completely isolated**:

\`\`\`
~/tinyclaw-workspace/
├── coder/
│   ├── .claude/              # Claude CLI config
│   ├── heartbeat.md          # Proactive check prompt
│   ├── AGENTS.md             # Agent instructions
│   ├── reset_flag            # Touch to reset conversation
│   └── [your code files]
│
├── writer/
│   ├── .claude/
│   ├── heartbeat.md
│   └── [your docs]
│
└── assistant/
    └── [separate context]
\`\`\`

**Why isolation matters:**
- Different projects/codebases
- Different system prompts
- Independent conversation histories
- Different AI models (Claude vs GPT)

### Parallel Processing

\`\`\`typescript
// Per-agent promise chains ensure:
// 1. Messages to SAME agent = sequential (preserves conversation)
// 2. Messages to DIFFERENT agents = parallel (no blocking)

const agentProcessingChains = new Map<string, Promise<void>>();

// When message arrives for @coder:
const chain = agentProcessingChains.get('coder') || Promise.resolve();
const newChain = chain.then(() => processMessage(msg));
agentProcessingChains.set('coder', newChain);
\`\`\`

**Performance gain:**
- Sequential: 3 messages × 20s each = 60s total
- Parallel: 3 agents × 1 message = 20s total (3x faster!)

---

## 🤝 Team Collaboration (Actor Model)

Teams use **message passing** (like Erlang/Akka):

### How It Works

\`\`\`
User: "@dev fix the auth bug"
           ↓
   [Team: @dev, Leader: coder]
           ↓
   @coder processes message
           ↓
   @coder responds: "Fixed! [@reviewer: please check my changes]"
           ↓
   Queue processor detects [@reviewer: ...]
           ↓
   Creates new message: "internal_dev_reviewer_..."
           ↓
   @reviewer processes message
           ↓
   @reviewer responds: "LGTM!"
           ↓
   All branches complete → aggregate responses
           ↓
   User receives:
   """
   @coder: Fixed the bug in auth.ts...
   ---
   @reviewer: Changes look good, approved!
   """
\`\`\`

---

## 🔐 Security & Access Control

### Sender Pairing (Anti-Spam)

\`\`\`typescript
// First message from unknown sender:
const pairing = ensureSenderPaired(
    pairingFile,
    channel: 'discord',
    senderId: '123456',
    sender: 'Alice'
);

if (!pairing.approved) {
    // Generate code: "ABCD1234"
    // Send to user: "Ask owner to run: tinyclaw pairing approve ABCD1234"
    // Block message
    return;
}

// After approval: all future messages allowed
\`\`\`

---

## 🛠️ Key Design Patterns

### 1. File-Based Queue (Why Not Redis?)

**Pros:**
- ✅ No external dependencies
- ✅ Atomic operations (filesystem guarantees)
- ✅ Easy to debug (just \`ls\` the queue)
- ✅ Automatic persistence (crash recovery)

**Cons:**
- ❌ Single-machine only (can't distribute)
- ❌ No transaction guarantees across operations
- ❌ File I/O overhead (fine for < 1000 msgs/sec)

**Trade-off:** Simplicity > Scale (perfect for personal/team use)

---

**Questions? Dive into the code!** 🦞
`;

export const PROJECT_STRUCTURE: FileNode = {
  name: "tinyclaw",
  type: "directory",
  children: [
    {
      name: ".tinyclaw",
      type: "directory",
      description: "Runtime data storage (The Brain)",
      children: [
        { name: "queue", type: "directory", description: "File-based message queue. The 'central nervous system' where all state lives." },
        { 
          name: "settings.json", 
          type: "file", 
          description: "Main configuration file defining agent capabilities and API keys.",
          content: `{
  "system": {
    "tickRate": 1000,
    "maxConcurrentAgents": 5,
    "logLevel": "info"
  },
  "apiKeys": {
    "gemini": "env:GEMINI_API_KEY",
    "discord": "env:DISCORD_TOKEN"
  },
  "agents": {
    "triage": {
      "model": "gemini-1.5-flash",
      "cwd": "./agents/triage",
      "capabilities": ["classify_intent", "spam_filter"],
      "systemPrompt": "You are a triage officer. Output JSON only."
    },
    "policy": {
      "model": "gemini-1.5-flash",
      "cwd": "./agents/policy",
      "capabilities": ["check_rules", "read_knowledge_base"],
      "access": ["read_only"]
    },
    "writer": {
      "model": "gemini-1.5-pro",
      "cwd": "./agents/writer",
      "capabilities": ["draft_email", "reply_chat"],
      "temperature": 0.7
    }
  }
}`
        },
        { name: "logs", type: "directory", description: "System logs for debugging and audit trails." }
      ]
    },
    {
      name: "Dockerfile",
      type: "file",
      description: "Container configuration for deployment.",
      content: `# Use Node.js 18 on minimal Linux
FROM node:18-bullseye-slim

# Install system dependencies
# tmux: used by daemon.sh to keep agents alive
# jq: useful for bash-based JSON processing
RUN apt-get update && apt-get install -y \\
    tmux \\
    jq \\
    curl \\
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Node dependencies
COPY package*.json ./
RUN npm install

# Copy application source
COPY . .

# Create required runtime directories (The "Brain")
# We use /root/.tinyclaw inside the container
RUN mkdir -p /root/.tinyclaw/queue/incoming \\
    /root/.tinyclaw/queue/processing \\
    /root/.tinyclaw/queue/outgoing \\
    /root/.tinyclaw/logs

# Compile TypeScript
RUN npm run build

# Expose any monitoring ports (optional)
EXPOSE 3000

# Start the orchestration daemon
# This script sets up the tmux session and starts the heartbeat
CMD ["./lib/daemon.sh"]`
    },
    {
      name: "src",
      type: "directory",
      children: [
        { 
          name: "queue-processor.ts", 
          type: "file", 
          description: "The core engine (Heart). Polls file queue, routes to agents.",
          content: `// The Heart of TinyClaw: queue-processor.ts
// This script runs infinitely. It is the only thing that actually executes agent logic.

import fs from 'fs';

// 1. The Pulse: Check for new work every 1000ms
setInterval(processQueue, 1000);

async function processMessage(file) {
  // 2. Atomicity: Move to 'processing' so no other processor touches it
  // If the system crashes here, the file stays in 'processing' (Debuggable!)
  fs.renameSync(file, processingPath);
  
  // 3. Routing: Read the content. Is it for @coder or @support?
  const message = JSON.parse(fs.readFileSync(processingPath));
  const agentConfig = determineAgent(message.content);
  
  // 4. Isolation: Invoke the AI in a specific folder (cwd)
  // This prevents Agent A from reading Agent B's secrets.
  const response = await invokeAI({
    model: agentConfig.model,
    cwd: agentConfig.workingDirectory, // e.g., ./workspace/support-agent
    prompt: message.content
  });
  
  // 5. Response: Write the AI's reply to the outgoing queue
  writeToOutgoing(response);
}`
        },
        {
          name: "channels",
          type: "directory",
          children: [
            { 
                name: "discord-client.ts", 
                type: "file", 
                description: "Discord bot interface (The Ears).",
                content: `// The Ears: discord-client.ts
// Note: This file DOES NOT import any AI libraries.
// It effectively just copies text from Discord to a JSON file.

client.on('messageCreate', (msg) => {
    // 1. Decoupling: Don't process logic here. Just save the data.
    const payload = {
        user: msg.author.username,
        content: msg.content,
        channelId: msg.channelId,
        timestamp: Date.now()
    };
    
    // 2. Fire and Forget: Write to the queue and go back to listening.
    fs.writeFileSync(
        \`~/.tinyclaw/queue/incoming/discord_\${Date.now()}.json\`, 
        JSON.stringify(payload)
    );
});

// 3. The Mouth: Poll outgoing queue for replies to send back to Discord
setInterval(() => {
    const replies = fs.readdirSync('~/.tinyclaw/queue/outgoing');
    for (const reply of replies) {
        if (reply.includes('discord')) {
            const data = JSON.parse(fs.readFileSync(reply));
            client.channels.get(data.channelId).send(data.text);
            fs.unlinkSync(reply); // Consumption complete
        }
    }
}, 1000);`
            },
            { name: "telegram-client.ts", type: "file", description: "Telegram bot interface" },
            { name: "whatsapp-client.ts", type: "file", description: "WhatsApp web client" }
          ]
        },
        {
          name: "lib",
          type: "directory",
          children: [
            { name: "routing.ts", type: "file", description: "Logic for @agent parsing and intent detection." },
            { name: "invoke.ts", type: "file", description: "Spawns CLI processes for AI models (Gemini/Claude)." }
          ]
        }
      ]
    },
    {
      name: "lib",
      type: "directory",
      description: "Bash scripts for system management",
      children: [
        { name: "daemon.sh", type: "file", description: "Manages the tmux session, ensuring processes stay alive." },
        { name: "heartbeat-cron.sh", type: "file", description: "Proactive agent check-ins to prevent zombie processes." }
      ]
    },
    {
      name: "tinyclaw.sh",
      type: "file",
      description: "Main entry point CLI wrapper to start/stop the system."
    }
  ]
};

export const SYSTEM_CONCEPTS: SystemConcept[] = [
    {
        title: "Feedback Loops",
        description: "A system where outputs are circled back as inputs to correct errors or improve quality.",
        analogy: "Like a thermostat: It measures temperature (input), turns on heat (action), measures again (feedback), and turns off.",
        application: "In TinyClaw, if an agent generates broken code, a 'Test Agent' picks it up, fails the test, and sends an error report back to the 'Coding Agent' queue. The Coding Agent tries again. The loop closes when the test passes.",
        iconName: 'RefreshCcw'
    },
    {
        title: "Emergent Properties",
        description: "Complex behaviors that arise from the interaction of simple parts, which the parts do not possess on their own.",
        analogy: "A single ant is simple, but an ant colony builds bridges and wages war. The 'intelligence' is in the interaction.",
        application: "TinyClaw has no central 'God Brain'. The 'Support System' capability emerges from the interaction of a Router (simple regex), a Database Agent (SQL lookup), and a Response Writer (LLM).",
        iconName: 'Sparkles'
    },
    {
        title: "Interconnectedness",
        description: "How components influence one another, often in non-linear ways. In distributed systems, we manage this with buffers (queues).",
        analogy: "A restaurant kitchen (backend) and waiters (frontend). If the kitchen is slow, waiters don't stop taking orders; they queue tickets.",
        application: "The Discord Client and AI Engine are interconnected but decoupled. If the AI crashes, Discord keeps accepting messages (queuing them). When the AI restarts, it crunches the backlog. The system is resilient.",
        iconName: 'Network'
    }
];

export const SETUP_DATA: SetupSection[] = [
    {
        title: "Technology Stack",
        items: [
            { label: "Node.js (v18+)", desc: "Runtime for the queue processor and API clients.", iconName: "Server" },
            { label: "TypeScript", desc: "Static typing for robust message interfaces.", iconName: "Code" },
            { label: "Bash/Shell", desc: "Daemon management and process supervision.", iconName: "Terminal" },
        { label: "LLM API Provider (choose one)", desc: "Use one provider for model access: OpenRouter, Azure OpenAI, OpenAI, Anthropic Claude, or Google Gemini.", iconName: "Cpu" }
        ]
    },
    {
      title: "Hardware Requirements",
      items: [
        { label: "CPU", desc: "4+ cores recommended for concurrent agent workloads.", iconName: "Server" },
        { label: "Memory", desc: "8 GB RAM minimum, 16 GB recommended for smoother parallel execution.", iconName: "Activity" },
        { label: "Storage", desc: "5+ GB free SSD space for queues, logs, dependencies, and local workspaces.", iconName: "FileCode" },
        { label: "Network", desc: "Stable internet required for cloud model APIs and channel integrations.", iconName: "Monitor" }
      ]
    },
    {
        title: "OS Environment",
        items: [
            { label: "Linux / macOS", desc: "Native support for file locks and cron jobs.", iconName: "Monitor" },
            { label: "WSL2 (Windows)", desc: "Required for Windows users to run bash scripts.", iconName: "Monitor" }
        ]
    },
    {
        title: "Development Tools",
        items: [
            { label: "VS Code", desc: "Recommended IDE with ESLint and Prettier.", iconName: "FileCode" },
            { label: "tmux", desc: "Terminal multiplexer to keep agents running 24/7.", iconName: "Layout" },
            { label: "htop", desc: "For monitoring agent memory usage.", iconName: "Activity" }
        ]
    }
];

export const SCENARIOS: Scenario[] = [
    {
        id: "support",
        title: "Enterprise Support Swarm",
        domain: "Customer Service",
        description: "A multi-agent team that handles refunds, technical issues, and escalations automatically.",
        steps: [
            { role: "Triage Agent", action: "Reads incoming ticket, classifies as 'Refund', 'Tech', or 'Spam'.", iconName: "Filter" },
            { role: "Policy Agent", action: "Checks 'Refund' rules in knowledge base. Is user eligible?", iconName: "Book" },
            { role: "Action Agent", action: "Executes SQL query to process refund if eligible.", iconName: "Database" },
            { role: "Response Agent", action: "Drafts a polite email confirming the action.", iconName: "Mail" }
        ],
        prd: `# Product Requirements Document (PRD)
## Enterprise Support Swarm

### 1. Overview
The **Enterprise Support Swarm** is an autonomous multi-agent system designed to reduce human support volume by 60%. It intercepts incoming tickets from Discord/Email, classifies them, and resolves common requests (refunds, status checks) without human intervention.

### 2. User Stories
* **As a User**, I want to request a refund via chat and get an immediate decision, so I don't have to wait 2 days for an email.
* **As a Support Manager**, I want the system to escalate angry users to a human immediately, so we don't churn VIPs.
* **As a Dev**, I want audit logs of every AI decision (Refund Approved/Denied), so I can debug policy errors.

### 3. Functional Requirements
* **Input Channel**: Discord Channel #support-tickets.
* **Triage**: Must classify intents: \`REFUND\`, \`TECH_ISSUE\`, \`BILLING_Q\`.
* **Policy Check**: Refunds < $50 are auto-approved if purchase date < 7 days.
* **Output**: Reply to Discord thread + Log to PostgreSQL.

### 4. Non-Functional Requirements
* **Latency**: Response < 5 seconds.
* **Reliability**: If Database Agent fails, queue request for retry (do not drop).
* **Cost**: < $0.05 per ticket resolution.`,

        trd: `# Technical Reference Document (TRD)
## Enterprise Support Swarm Architecture

### 1. System Components
* **Triage Agent (@triage)**
  * **Model**: Gemini 1.5 Flash (Low latency).
  * **Prompt**: "Analyze the following text. JSON Output: { intent: 'REFUND' | 'OTHER', sentiment: 'POSITIVE' | 'NEGATIVE' }"
* **Policy Agent (@policy)**
  * **Access**: Read-only access to \`/knowledge-base/refund-policy.md\`.
  * **Logic**: if (amount < 50 && days < 7) return APPROVED.
* **Action Agent (@db)**
  * **Tools**: PostgreSQL connection.
  * **Safety**: Parameterized queries ONLY. No raw SQL generation.

### 2. Data Flow
1. **Ingest**: \`discord-client\` writes \`ticket_123.json\` to \`~/.tinyclaw/queue/incoming\`.
2. **Router**: \`queue-processor\` detects file, sends to \`~/.tinyclaw/agents/triage/inbox\`.
3. **Triage**: Reads inbox, determines \`REFUND\`, writes to \`~/.tinyclaw/agents/policy/inbox\`.
4. **Policy**: Checks rules, writes \`APPROVED\` to \`~/.tinyclaw/agents/action/inbox\`.
5. **Action**: Executes DB update, writes result to \`~/.tinyclaw/queue/outgoing\`.

### 3. Failure Modes
* **DB Down**: Action Agent throws error. File remains in \`processing\` folder. Watchdog script alerts admin after 5 min.
* **Hallucination**: Response Agent has \`temperature: 0.2\` to minimize creative writing risks.`
    },
    {
        id: "content",
        title: "24/7 Newsroom",
        domain: "Media & Content",
        description: "A pipeline that monitors RSS feeds and publishes summarized articles to social media.",
        steps: [
            { role: "Monitor Agent", action: "Polls RSS feeds every 5 min. Detects new high-impact URLs.", iconName: "Radio" },
            { role: "Reader Agent", action: "Scrapes website content, extracts main text, removes ads.", iconName: "Eye" },
            { role: "Writer Agent", action: "Summarizes text into a LinkedIn post and a Tweet.", iconName: "PenTool" },
            { role: "Compliance Agent", action: "Checks for sensitive keywords or bias before publishing.", iconName: "ShieldCheck" }
        ],
        prd: `# Product Requirements Document (PRD)
## 24/7 Autonomous Newsroom

### 1. Overview
The **Newsroom** monitors 50+ tech industry RSS feeds, identifies breaking news, and publishes summaries to Twitter and LinkedIn. The goal is to establish the brand as a thought leader with zero manual effort.

### 2. User Stories
* **As a Follower**, I want unbiased summaries of TechCrunch articles, so I can save time reading.
* **As a Brand Manager**, I want to ensure no competitor names are mentioned, so we don't give free PR.

### 3. Functional Requirements
* **Sources**: TechCrunch, Verge, HackerNews RSS.
* **Filtering**: Only process articles with > 500 upvotes or "Breaking" tag.
* **Formats**:
  * Twitter: Thread format (3 tweets max).
  * LinkedIn: Professional tone, bullet points.
* **Safety**: Human-in-the-loop switch (optional) for sensitive topics.

### 4. Constraints
* **Rate Limits**: Respect Twitter API V2 limits.
* **Copyright**: Always attribute source URL. Never copy-paste full article.`,

        trd: `# Technical Reference Document (TRD)
## Newsroom Pipeline Architecture

### 1. Agents
* **@monitor**: A simple cron script (not LLM) that checks RSS XMLs. Deduplicates via Redis/File hash.
* **@reader**: Uses \`puppeteer\` or \`cheerio\` to fetch HTML.
  * **Model**: Gemini 1.5 Flash to strip boilerplate (navbars, ads).
* **@writer**:
  * **Model**: Gemini 1.5 Pro (Better reasoning/writing).
  * **Context**: Loaded with "Brand Voice Guidelines.txt".
* **@compliance**:
  * **Model**: Gemini 1.5 Flash.
  * **Prompt**: "You are a legal reviewer. Fail if text contains [competitor list]."

### 2. Orchestration Sequence
1. \`monitor.js\` -> \`new_url_hash.json\` in queue.
2. \`queue-processor\` routes to **@reader**.
3. **@reader** output -> **@writer**.
4. **@writer** output (draft) -> **@compliance**.
5. **@compliance** (pass) -> \`twitter-client\` folder.

### 3. Error Handling
* **Paywall**: @reader detects login form. Aborts workflow. Logs "Skipped: Paywall".
* **Rate Limit**: Twitter client sees 429. Backs off 15 minutes. File stays in queue.`
    },
    {
        id: "healthcare",
        title: "Medical Triage & Appointment Bot",
        domain: "Healthcare",
        description: "A HIPAA-aware system that screens patient symptoms via SMS and schedules appointments with the correct specialist.",
        steps: [
            { role: "Intake Agent", action: "Collects patient symptoms and history via secure chat.", iconName: "MessageSquare" },
            { role: "Nurse Agent", action: "Analyzes severity. Flags 'Red' for ER, 'Yellow' for Urgent Care.", iconName: "Activity" },
            { role: "Scheduler", action: "Checks doctor availability in EMR system.", iconName: "Calendar" },
            { role: "Notifier", action: "Sends confirmation SMS with preparation instructions.", iconName: "Bell" }
        ],
        prd: `# Product Requirements Document (PRD)
## Automated Medical Triage System

### 1. Overview
A text-based triage system to reduce call center load. It assesses patient symptoms using clinical protocols and routes them to Emergency (call 911), Urgent Care, or Next-Day Appointment.

### 2. User Stories
* **As a Patient**, I want to know if my fever requires a hospital visit immediately.
* **As a Clinic Admin**, I want to automatically fill cancelled slots with urgent patients.

### 3. Functional Requirements
* **Privacy**: All PII (Name, DOB) must be redacted before sending to LLM.
* **Protocol**: Use "Schmitt-Thompson" triage protocols (clinical standard).
* **Escalation**: If user mentions "chest pain" or "difficulty breathing", immediate override to 911 advice.

### 4. Non-Functional Requirements
* **Compliance**: HIPAA compliant logs (local storage only, encrypted).
* **Uptime**: 99.99% availability.`,
        trd: `# Technical Reference Document (TRD)
## Triage System Architecture

### 1. PII Redaction Layer (Pre-Processing)
* **Component**: \`src/middleware/pii-redactor.ts\`
* **Logic**: Regex replacement for SSN, Phone, Email. 
* **Model**: Dedicated local model (BERT-tiny) for named entity recognition to strip names BEFORE sending to Gemini/Claude.

### 2. Decision Engine (@nurse)
* **Model**: Gemini 1.5 Pro (High reasoning).
* **System Prompt**: "You are a triage nurse. You DO NOT diagnose. You assess urgency levels 1 (Critical) to 5 (Routine)."
* **Tools**: \`protocol_lookup(symptom)\` function.

### 3. Scheduling (@scheduler)
* **Integration**: HL7 / FHIR standard API to Electronic Medical Record (EMR).
* **Concurrency**: Must use file locking on the 'appointment_slots.json' file to prevent double booking.

### 4. Emergency Circuit Breaker
* **Mechanism**: Regex pre-check on \`queue-processor.ts\`.
* **Keywords**: "heart attack", "stroke", "bleeding", "unconscious".
* **Action**: Bypass all agents, trigger immediate SMS response: "CALL 911 IMMEDIATELY."`
    },
    {
        id: "smarthome",
        title: "IoT Home Orchestrator",
        domain: "IoT & Automation",
        description: "Manages smart devices, optimizes energy usage, and handles security alerts locally.",
        steps: [
            { role: "Sensor Hub", action: "Aggregates MQTT messages from temperature, motion, and door sensors.", iconName: "Wifi" },
            { role: "Energy Agent", action: "Predicts solar output vs consumption. Turns off HVAC if peak pricing.", iconName: "Zap" },
            { role: "Security Agent", action: "Analyzes camera frames for unknown persons.", iconName: "Video" },
            { role: "Controller", action: "Sends commands to smart plugs and locks.", iconName: "ToggleRight" }
        ],
        prd: `# Product Requirements Document (PRD)
## Local-First Smart Home Brain

### 1. Overview
A privacy-focused home automation controller that runs 100% locally. It optimizes energy costs and provides intelligent security monitoring without sending video to the cloud.

### 2. User Stories
* **As a Homeowner**, I want my AC to pre-cool the house when solar power is abundant.
* **As a Parent**, I want to be notified if the garage door opens after 10 PM.

### 3. Functional Requirements
* **Inputs**: MQTT Broker (Zigbee2MQTT), RTSP Video Streams.
* **Logic**: "If solar > 3kW AND battery > 80%, run dishwasher."
* **Latency**: Motion detect -> Light on < 200ms.

### 4. Constraints
* **Hardware**: Must run on Raspberry Pi 5 (8GB RAM).
* **Network**: Must function without Internet access.`,
        trd: `# Technical Reference Document (TRD)
## IoT Orchestrator Architecture

### 1. Message Bus (MQTT to File Bridge)
* **Component**: \`mqtt-client.ts\`
* **Action**: Subscribes to \`home/#\`. Writes changes to \`~/.tinyclaw/state/current_state.json\` (Ramdisk for speed).

### 2. Vision Processing (@security)
* **Model**: Gemini 1.5 Flash (via API) or YOLOv8 (Local).
* **Optimization**: Only analyze frames when motion sensor triggers.
* **Output**: Text description "Person at front door" -> Queue.

### 3. Energy Logic (@energy)
* **Input**: \`solar_production.json\`, \`grid_pricing_schedule.csv\`.
* **Algorithm**: Simple linear regression for production forecast.
* **Agent**: Uses LLM only for complex queries ("Why is my bill high?").

### 4. Latency Management
* **Fast Path**: Simple automation (Motion -> Light) handled by \`rule-engine.js\` (no LLM).
* **Slow Path**: Complex reasoning (Energy optimization) handled by TinyClaw file queue.`
    },
    {
        id: "finance",
        title: "Personal Finance Sentinel",
        domain: "FinTech",
        description: "An agent team that aggregates bank transactions, detects anomalies, and drafts weekly budget reports.",
        steps: [
            { role: "Connector", action: "Polls banking APIs (Plaid) for new transactions.", iconName: "Link" },
            { role: "Analyst", action: "Categorizes 'Starbucks' as 'Dining'. Flags unusual amounts.", iconName: "PieChart" },
            { role: "Advisor", action: "Compares spending against monthly goals. Suggests cuts.", iconName: "TrendingUp" },
            { role: "Notifier", action: "Sends daily digest via secure Telegram chat.", iconName: "Send" }
        ],
        prd: `# Product Requirements Document (PRD)
## Personal Finance Sentinel

### 1. Overview
A proactive financial assistant that helps users stick to their budget by monitoring transactions in real-time and providing actionable advice, rather than just passive dashboards.

### 2. User Stories
* **As a Saver**, I want to know immediately if a subscription price increases.
* **As a User**, I want "Spend less on dining" advice to be specific (e.g., "You spent $200 at Starbucks this month").

### 3. Functional Requirements
* **Ingestion**: Daily sync with Plaid/Yodlee APIs.
* **Categorization**: Multi-shot classification using LLM for ambiguous merchants.
* **Reporting**: Weekly "Wealth Pulse" PDF generation.

### 4. Privacy & Security
* **Zero-Knowledge**: Transaction data stored in encrypted local JSON.
* **LLM Sanitation**: Merchant names allowed, but account numbers stripped before sending to LLM.`,
        trd: `# Technical Reference Document (TRD)
## Finance System Architecture

### 1. Data Ingestion (@connector)
* **Tool**: \`plaid-node\` client.
* **Output**: Writes \`transactions_2023_10_27.json\` to \`~/.tinyclaw/agents/analyst/inbox\`.
* **Security**: API Keys stored in environment variables, never logged.

### 2. Transaction Logic (@analyst)
* **Model**: Gemini 1.5 Flash (Fast, cheap).
* **Prompt**: "Category list: [Groceries, Rent, Dining, Transport]. Map merchant 'Uber *Trip' to category."
* **Memory**: Maintains \`merchant_map.json\` for learned mappings (simple caching).

### 3. Advisory Engine (@advisor)
* **Model**: Gemini 1.5 Pro (Reasoning).
* **Context**: Loads \`budget_goals.md\`.
* **Trigger**: Runs every Sunday at 8:00 PM via cron.

### 4. Alerting
* **Channel**: Telegram Client.
* **Threshold**: If spending > 90% of category limit, trigger "High Spend Alert" immediately.`
    },
    {
        id: "research",
        title: "Academic Research Assistant",
        domain: "Education",
        description: "Automates the literature review process by finding papers, summarizing them, and managing citations.",
        steps: [
            { role: "Librarian", action: "Searches ArXiv, PubMed for keywords. Downloads PDFs.", iconName: "Search" },
            { role: "Reader", action: "Parses PDF text. Extracts methodology and results.", iconName: "BookOpen" },
            { role: "Synthesizer", action: "Writes a comparative summary of 5 top papers.", iconName: "PenTool" },
            { role: "Biblio", action: "Formats citations into BibTeX/APA.", iconName: "FileText" }
        ],
        prd: `# Product Requirements Document (PRD)
## ScholarSync Research Assistant

### 1. Overview
Accelerates academic research by autonomously gathering and synthesizing relevant papers. It turns a 10-hour literature search into a 5-minute review reading.

### 2. User Stories
* **As a PhD Student**, I want to find the latest papers on "Prompt Injection" and get a 1-paragraph summary of each.
* **As a Researcher**, I need valid BibTeX entries for every paper found to avoid manual formatting.

### 3. Functional Requirements
* **Sources**: ArXiv API, Semantic Scholar Open Research Corpus.
* **Input**: "Topic: Multi-agent RL".
* **Output**: A Markdown report with summaries and links.
* **Constraint**: Must identify and flag retracted papers.

### 4. Performance
* **Throughput**: Process 20 papers in < 5 minutes.`,
        trd: `# Technical Reference Document (TRD)
## ScholarSync Architecture

### 1. Search Agent (@librarian)
* **Tools**: \`curl\` to ArXiv API.
* **Logic**: Filter by date > 2023. Sort by citations.
* **Output**: List of PDF URLs -> \`~/.tinyclaw/agents/reader/inbox\`.

### 2. Consumption Agent (@reader)
* **Dependency**: \`pdftotext\` (poppler-utils).
* **Process**: Convert PDF to raw text. Chunk text (10k tokens).
* **Model**: Gemini 1.5 Pro (Large context window is critical here).

### 3. Synthesis (@synthesizer)
* **Prompt**: "Compare and contrast the methodologies of these 5 papers. Highlight contradictions."
* **Iterative Refinement**: If summary is too generic, the @reviewer agent (optional) rejects it and requests more detail.

### 4. Bibliography (@biblio)
* **Logic**: Deterministic regex parsing (no LLM needed) for standard headers.
* **Validation**: Cross-check DOIs against CrossRef API.`
    },
    {
        id: "devops",
        title: "DevOps Incident Commander",
        domain: "Infrastructure",
        description: "Monitors system health, investigates outages by reading logs, and performs safe remediation.",
        steps: [
            { role: "Watchdog", action: "Receives PagerDuty webhook or Prometheus alert.", iconName: "AlertTriangle" },
            { role: "Investigator", action: "Greps error logs. Correlates timestamps.", iconName: "Search" },
            { role: "Medic", action: "Executes remediation scripts (e.g., restart pod).", iconName: "Activity" },
            { role: "Scribe", action: "Updates status page and writes post-mortem draft.", iconName: "FileText" }
        ],
        prd: `# Product Requirements Document (PRD)
## AutoSRE Incident Commander

### 1. Overview
Reduces Mean Time To Recovery (MTTR) by automating the "Detection -> Investigation -> Initial Fix" loop for known infrastructure issues.

### 2. User Stories
* **As an On-call Engineer**, I want the system to restart the web server automatically if it freezes, so I don't wake up at 3 AM.
* **As a CTO**, I want a timeline of events generated automatically for the post-mortem.

### 3. Functional Requirements
* **Triggers**: Webhook from Datadog/NewRelic.
* **Safety**: "Medic" agent can only run commands from a whitelist (e.g., \`systemctl restart nginx\`). No \`rm -rf\`.
* **Escalation**: If remediation fails twice, page the human.

### 4. Integrations
* Slack (Incident channel).
* Jira (Ticket creation).`,
        trd: `# Technical Reference Document (TRD)
## AutoSRE Architecture

### 1. Event Ingestion (@watchdog)
* **Listener**: Simple Express server running on localhost:3000 exposed via Tunnel.
* **Action**: Formats JSON alert -> \`alert_123.json\` in queue.

### 2. Diagnosis (@investigator)
* **Tools**: \`grep\`, \`tail\`, \`awk\`.
* **Access**: Read-only mount of \`/var/log\`.
* **Model**: Gemini 1.5 Flash (Pattern matching errors).

### 3. Remediation (@medic)
* **Sandbox**: Runs as \`tinyclaw-medic\` user with restricted sudoers permissions.
* **Logic**: 
  \`\`\`bash
  if (recommendation == "restart_db") {
     sudo /usr/local/bin/safe_restart_db.sh
  }
  \`\`\`

### 4. Communication (@scribe)
* **Role**: Keeps humans in the loop.
* **Action**: Posts to Slack: "Investigating High CPU...", "Attempting restart...", "Success. CPU normal."`
    }
];
