import type { Dict } from "./types";
import { getHomeFaq } from "./faq";

const en: Dict = {
  locale: "en",
  meta: {
    title: "TS — AI workspaces for your business",
    description:
      "Give each client, project, or department its own workspace. TS keeps the context and includes AI, with no extra AI subscription needed.",
  },
  nav: {
    features: "Features",
    demos: "Demos",
    pricing: "Pricing",
    affiliates: "Affiliates",
    download: "Download",
    signIn: "Sign in",
  },
  hero: {
    eyebrow: "For people with problems to solve, not code to write.",
    titlePre: "Turn your ideas into ",
    titleHighlight: "real tools",
    titlePost: " by talking to AI.",
    subtitle:
      "Describe what you need. Your AI team builds it, maintains it, and never forgets your business.",
    rotating: [
      "Your AI never forgets your business.",
      "When one AI stops, another continues.",
      "Your office fits in any computer.",
      "Go from one AI to a team of AIs.",
      "Install specialists for marketing, sales and ops.",
    ],
    ctaPrimary: "Start free",
    ctaSecondary: "See how it works",
    trustLine: "No install · No context loss · Works on any computer · Encrypted secrets & conversations · Your files in YOUR cloud",
    nextUp: {
      eyebrow: "Latest",
      body: "Anywhere Access via Cloudflare Tunnel — open your session from your phone with zero install. Unified multi-AI workflow: Claude and Codex sharing the same context. Per-workspace secrets vault.",
    },
    mockup: {
      appName: "TS",
      statusOk: "Everything safe and synced",
      bannerTitle: "Your AI ready in seconds",
      bannerBody: "We set everything up for you — just open and start asking.",
      bannerCta: "Install Claude Code",
      session1: "Market research",
      session2: "Writing assistant",
      session3: "Sales analysis",
      live: "LIVE",
    },
  },
  demos: {
    title: "Three ‘wow’ moments",
    subtitle:
      "Why people who try TS drop their old tools within 30 seconds.",
    items: {
      context: {
        kicker: "Demo · Persistence",
        title: "Close everything. Your AI keeps working on its own.",
        body: "The internet drops, your computer restarts, you close the app by accident — your AIs don't stop. When you come back, everything is exactly where you left it.",
      },
      install: {
        kicker: "Demo · Any device",
        title: "Generate a link, open your session from your phone.",
        body: "Tap 'Mobile', get a secure link, and open your same desktop in your phone's browser, your tablet, or any borrowed computer. Same context, same conversations.",
      },
      shield: {
        kicker: "Demo · Privacy",
        title: "Sensitive data travels encrypted. Your files, in YOUR cloud.",
        body: "Your secrets, credentials and AI conversations are encrypted (AES-256) on your computer before upload — neither Google nor we can read them. Your project files live in your own cloud, under your account: they never touch our servers, and you can open them from Drive anytime.",
      },
    },
  },
  memory: {
    eyebrow: "Persistent memory · included",
    badge: "Included",
    title: "Your business remembers. Every decision, every client, every process.",
    subtitle: "It's not AI memory: it's your company's knowledge, and it never gets lost.",
    recallsLead: "It remembers:",
    recalls: [
      "how you work",
      "what tools you use",
      "how you organize your projects",
      "what decisions you've already made",
    ],
    closing: {
      outcome:
        "By day 30 it understands your flow better than someone new joining your team.",
      reassurance: "All local, encrypted, and portable. Zero configuration.",
    },
    pillars: [
      {
        title: "100% yours, 100% private",
        body: "It lives on your own computer, not our servers. No one else can read it. If you want it on all your machines, we sync it encrypted to your own cloud.",
      },
      {
        title: "One memory, across every workspace",
        body: "What your business learns in one workspace it knows in all of them. You don't repeat it for each one.",
      },
      {
        title: "Finds what matters",
        body: "Ask in your own words and it brings back the decisions, the agreements, and the reasons — not just exact text matches.",
      },
    ],
    timeline: {
      heading: "Without persistent memory vs. with persistent memory",
      withoutLabel: "Without TS Memory",
      withLabel: "With TS Memory",
      withoutItems: [
        { when: "Day 1", line: "You explain how your business works and how you like to work." },
        { when: "Day 3", line: "“What do you do again?” — you explain it all over." },
        { when: "Day 14", line: "Again, from scratch. It gets old." },
        { when: "Day 30", line: "You stop explaining and accept generic answers." },
      ],
      withItems: [
        { when: "Day 1", line: "You explain how your business works and how you like to work." },
        { when: "Day 3", line: "“Since your tone is warm, I'll write it like this.”" },
        { when: "Day 14", line: "“Following your rules for new clients…”" },
        { when: "Day 30", line: "Understands your business better than a new hire." },
      ],
    },
    cta: {
      heading: "Try persistent memory today",
      body: "Active from your first session. No extra install, no technical setup, no server of ours in the middle.",
      button: "Download free",
    },
  },
  multiAI: {
    eyebrow: "Your digital team",
    title: "Your business, directed by you. Executed by your digital team.",
    subtitle:
      "For the first time you can grow your company's capacity without hiring more people. You decide and approve; your digital team executes in parallel. And if one specialist stops, another continues.",
    problem: {
      title: "Without TS",
      items: [
        "One AI in one window",
        "Another in another",
        "Context doesn't travel between them",
        "You repeat yourself all the time",
        "Every AI switch = starting over",
        "Your work stops constantly",
      ],
    },
    solution: {
      title: "With TS",
      items: [
        "One place to work",
        "Shared context",
        "Your AI team working together",
        "Project memory that follows you",
        "No repeating, no switching, no friction",
        "Your work never stops",
      ],
    },
    useCases: {
      title: "Your AI team. One computer. All in sync.",
      cards: [
        {
          tool: "Claude",
          verb: "to think",
          body: "Analysis, planning and writing. It already knows your business.",
        },
        {
          tool: "Codex",
          verb: "to execute",
          body: "Creates and automates the work. Same context, another specialist.",
        },
        {
          tool: "Gemini",
          verb: "for long documents",
          body: "Reads and understands whole PDFs, images and videos. Free, nothing to set up.",
        },
      ],
    },
  },
  benefits: {
    title: "Your agent is never left alone",
    subtitle:
      "Three guarantees no workspace — and no AI vendor — gives you: real persistence, access from anywhere, and a system that pings you before you have to ask.",
    items: {
      uninterrupted: {
        title: "Uninterrupted Work",
        body: "Your work is bulletproof: if the internet drops, your agent (Claude/Codex) does NOT stop. The workspace keeps running in the background and we notify you the moment connectivity returns or the task finishes.",
      },
      anywhere: {
        title: "Anywhere Access",
        body: "'Mobile' button up top → generates an HTTPS link to open this exact session from your phone or any browser. Same state, same context, no reconfiguring.",
      },
      notifications: {
        title: "Automatic Notifications",
        body: "Pings via Email, WhatsApp or Telegram when your task finishes or the agent needs your input. No more staring at a screen waiting on a Y/n.",
      },
    },
  },
  toolBreakdown: {
    eyebrow: "Per-tool coverage",
    title: "Here's what travels with you",
    subtitle:
      "What's working today and what's still on the public roadmap. No vague promises — all trackable on GitHub.",
    upcomingLabel: "Coming soon",
    tools: {
      claudeCode: {
        name: "Claude Code",
        tagline: "Your AI agent with everything you set up",
        live: [
          "MCP servers (Notion, GitHub, etc) travel with your account",
          "Your personal Claude configuration",
          "Per-project memory (CLAUDE.md and conversations)",
          "Custom skills",
          "Plugins auto-reinstall on any Mac",
          "Conversation alive when you reopen (via session resurrection)",
        ],
        upcoming: [],
      },
      gemini: {
        name: "Gemini CLI",
        tagline: "Google's open-source AI agent",
        live: [
          "1M token context window — the largest on the market",
          "Native multimodal: text, images, PDFs, video",
          "Generous free tier (60 req/min, 1,000/day) without access key",
          "Sign in with your Google account directly from the app",
          "Apache 2.0 — open source, no lock-in",
          "Sub-agents and settings roam encrypted across your Macs",
        ],
        upcoming: [],
      },
      codex: {
        name: "Codex",
        tagline: "Your OpenAI agent ready on any device",
        live: [
          "Encrypted tokens and authentication",
          "Full Codex configuration",
          "Global state of your sessions",
          "Skills and plugins auto-reinstalled",
          "AI picker — pick Claude or Codex per workspace",
          "Conversation alive when you reopen (via session resurrection)",
        ],
        upcoming: [],
      },
    },
  },
  beforeAfter: {
    eyebrow: "The real change",
    title: "How your business changes",
    subtitle:
      "Before: lost mornings and conversations that start from scratch. After: your company's work picks up right where you left it, no matter what you're doing.",
    before: {
      heading: "Without TS",
      items: [
        "Close the app and your work is gone",
        "Every conversation starts by explaining your business from scratch",
        "Your keys sit in scattered files on your computer",
        "Switch computers, start everything from zero",
        "Stare at the screen waiting for the AI to reply",
      ],
    },
    after: {
      heading: "With TS",
      items: [
        "Close everything, reopen, and the work continues where it was",
        "Every area keeps its own context: you never explain from scratch",
        "Your keys live in an encrypted vault",
        "Your account and settings follow you to any device",
        "It alerts you by WhatsApp, email or Telegram when it finishes or needs you",
      ],
    },
  },
  midCta: {
    eyebrow: "Try it free",
    title: "Stop staring at the screen waiting on your AI.",
    body: "Every new user gets 7 days with all features, free. No charge during the trial. After 7 days, choose a plan to continue.",
    ctaPrimary: "Download free",
    ctaSecondary: "See pricing",
  },
  faq: {
    eyebrow: "Frequently asked",
    title: "What people ask first",
    subtitle: "Still got questions? Email support@terminalsync.ai",
    items: getHomeFaq("en").map(({ question, answer }) => ({ q: question, a: answer })),
    more: "See more questions",
    less: "See less",
  },
  comparison: {
    eyebrow: "The honest comparison",
    title: "What no other AI does for you",
    subtitle:
      "Stacked against the tools you're already using every day. If something is partial or still in progress, the table says so.",
    pitch:
      "AIs on their own (Claude, Codex, Gemini) are powerful but forgetful: every time you close them they lose context, they don't follow you between computers, they don't keep your keys safe, and they don't tell you when they get stuck. TS adds memory, privacy and mobility — without paying for the cloud and without handing your work to anyone.",
    columns: {
      feature: "Feature",
      terminalSync: "TS",
      vercel: "ChatGPT (web)",
      claudeCode: "Claude Code",
      codex: "Codex CLI",
      gemini: "Gemini CLI",
    },
    rows: {
      persistentMemory: "Memory across sessions (your AI remembers)",
      resurrection: "Picks up where you left off (close it all, comes back the same)",
      multiModel: "Several AIs together (Claude + Codex + Gemini)",
      responsiveNotifications: "Alerts you via email and Telegram",
      webMobileMirror: "The same session on browser or phone",
      offlineLocal: "Works without internet",
      aes256: "Strong encryption · not even we can read your content",
      secretsVault: "Built-in key vault",
      internetImmunity: "Keeps going if the internet drops",
      aiConversationSync: "Conversations synced between computers",
      replyInjection: "Reply from your phone",
      whatsAppContinue: "Continue your work from WhatsApp and Telegram",
      noVendorLockIn: "No lock-in — your files in your own cloud",
      zeroRuntime: "No server cost (runs on your computer)",
      zeroStorage: "No storage cost (uses your own cloud)",
      deviceRoaming: "Follows you between devices",
      multipleSessions: "Several sessions at once",
    },
    legend: { yes: "Yes", no: "No", partial: "Partial", soon: "Coming soon" },
    footnote:
      "Comparison based on each tool's public information. Your files never pass through our servers — they go straight to your own cloud; your secrets and conversations travel encrypted.",
    calculator: {
      eyebrow: "Crunch your savings",
      title: "How much do you save by orchestrating all 3 AIs?",
      subtitle:
        "Drag the sliders to your reality. We compute how much extra you pay if you stick to one AI instead of routing each task to the cheapest one that handles it well.",
      inputs: {
        rate: {
          label: "Your hourly rate",
          help: "What you bill clients per hour, or what your employer pays you per worked hour.",
        },
        hoursPerDay: { label: "AI hours/day", suffix: "h/day" },
        daysPerMonth: { label: "Working days/month", suffix: "days/mo" },
        taskMix: {
          label: "Task mix",
          help: "Heavy tasks (architecture, complex debugging, design decisions) push up the cost when you stick to one AI. The mix shields you by routing each task to the right model.",
          lightLabel: "Simple code",
          heavyLabel: "Heavy reasoning",
        },
      },
      results: {
        soloLabel: "Single AI only",
        soloHint: "You pay for long context and tools you don't always need.",
        withTsLabel: "With TS",
        withTsHint: "Each task goes to the cheapest model that handles it well.",
        savingsLabel: "You save",
        perYear: "/yr",
        roiLabel: "ROI",
        roiSuffix: "× your Pro subscription",
      },
      breakdown: {
        heading: "How we compute it",
        hoursYear: "AI hours per year",
        apiCostSolo: "API cost solo (≈ $10/h)",
        apiCostMix: "API cost mixed (≈ $1.50/h)",
        devTimeSolo: "Your time at full rate",
        devTimeWithTs: "Your time, 25% fewer hours",
        subscription: "TS Pro (12 × $34 = $408)",
        timeSaving:
          "The 25% time savings come from skipping rate limits, not swapping context between tools, and routing each task to the cheapest, fastest model.",
      },
      caveat:
        "Estimate based on Anthropic / OpenAI / Google public list prices as of 2026-05-07 and on tool-mixing productivity studies (conservative range 15%, optimistic 40%).",
      cta: "Try it free",
    },
    tooltips: {
      persistentMemory:
        "Your AI agent remembers context, decisions, and files seen across sessions. You don't have to re-explain everything when you open a new conversation.",
      resurrection:
        "If you close the app, lose power, or reboot your computer, when you come back you're exactly where you left off — half-typed command, agent output, everything intact.",
      multiModel:
        "One interface for Claude Code, Codex, and Gemini CLI. Switch models without losing context and use the best one for each task.",
      responsiveNotifications:
        "When your agent finishes something, fails, or needs a call from you, it pings you via email and Telegram. Reply from wherever you are.",
      webMobileMirror:
        "Your active session looks and feels the same from your computer, a browser, or your phone. Same workspace, same context, same agent.",
      offlineLocal:
        "Works without internet. Your computer is the source of truth — cloud sync is asynchronous and never blocks your work.",
      aes256:
        "Your secrets, credentials and AI conversations are encrypted on your computer before they leave, with a master key only you hold, protected by your secret phrase. Your files go straight to your own cloud — they never pass through our servers.",
      secretsVault:
        "Built-in vault for access keys, tokens, and credentials. Available to your workspaces as environment variables — never written to plain files.",
      internetImmunity:
        "If your internet drops while an agent is running, it keeps working locally. When you're back online, it syncs on its own.",
      aiConversationSync:
        "Your agent conversations sync across your Macs and devices. Start on the MacBook, continue on the Mac mini without pasting context.",
      replyInjection:
        "From your phone, inject replies into an agent that's waiting for input on your computer. Perfect for unblocking a command while you're out.",
      whatsAppContinue:
        "The same conversation you started in TS continues in WhatsApp or Telegram. You reply from the chat and your AIs keep working, without opening the app or browser.",
      noVendorLockIn:
        "Your files live in your own Google Drive (iCloud, S3, Dropbox coming soon). If you leave TS, you take everything with you. No export fee.",
      zeroRuntime:
        "We don't run your agents on our servers. Everything runs on your computer, so runtime cost is zero — you only pay the AI provider you choose.",
      zeroStorage:
        "Your own Drive is the storage. We don't charge per GB. If you already have Google One or iCloud+, you just use it.",
      deviceRoaming:
        "Switch computers (office, home, travel) and your session, files, and context follow. No re-installing agents, no re-pasting access keys.",
      multipleSessions:
        "Multiple workspaces running in parallel, each with its own agent, context, and folder. Hop between them with a click.",
    },
  },
  personas: {
    title: "Is this for you?",
    subtitle:
      "Three profiles who don't get how they worked without TS.",
    items: {
      nomad: {
        title: "Lives in their AI agent",
        body: "You spend hours with Claude or Codex shipping projects. When the app freezes, internet drops, or you accidentally close it, you lose all the context. With TS your agent keeps running and you come back exactly where you left off.",
        tag: "AI Power User",
      },
      beginner: {
        title: "Switches devices often",
        body: "MacBook + Mac mini, or office + home, or you're traveling. You even want to keep going from your phone while your agent processes something. Your account and your session follow you wherever you are.",
        tag: "Multi-device",
      },
      agency: {
        title: "Handles sensitive data",
        body: "You work with access keys, client credentials, contracts, private data. Your credentials and secrets are encrypted with AES-256 before they leave your computer — not even we can open them — and your files live in YOUR cloud, not a vendor's.",
        tag: "Privacy-first",
      },
    },
  },
  pricing: {
    title: "Simple, as it should be",
    subtitle:
      "Start free. Every new user gets 7 days with all features at no charge. After 7 days, choose a plan to continue. AIs run on your own subscription (or their free plans): TS doesn't resell you tokens.",
    perMonth: "/mo",
    free: "Free",
    trial: {
      eyebrow: "7 days free with all features",
      explainer:
        "Every new user gets 7 days with all features at no charge. After the trial, choose a plan to continue. You won't be charged during the trial.",
    },
    quiz: {
      cta: "Which plan do I need?",
      title: "Let's help you pick",
      subtitle: "Three quick questions and we'll tell you which plan fits you.",
      back: "Back",
      next: "Next",
      seePlan: "See my plan",
      startOver: "Start over",
      resultTitle: "We recommend {{plan}}",
      resultWhy: "Because you told us that:",
      resultCta: "Start with {{plan}}",
      questions: [
        {
          id: "role",
          text: "What do you do most on your computer?",
          options: [
            { value: "creator", label: "Chat with AI, write, research" },
            { value: "developer", label: "Build or code things" },
            { value: "team", label: "Lead a team of several people who code" },
            { value: "idk", label: "Not sure / a bit of everything" },
          ],
        },
        {
          id: "pain",
          text: "If you lost your computer tomorrow, what would hurt the most?",
          options: [
            { value: "chats", label: "My AI chats, notes, and documents" },
            { value: "projects", label: "My code projects (whole folders with all the config)" },
            { value: "shared", label: "What I share with my team" },
            { value: "idk", label: "Not sure" },
          ],
        },
        {
          id: "volume",
          text: "How many computers do you normally work on?",
          options: [
            { value: "one", label: "Just one" },
            { value: "two", label: "Two or three" },
            { value: "many", label: "More than three, or I switch often" },
            { value: "idk", label: "Not sure" },
          ],
        },
      ],
    },
    plans: {
      starter: {
        name: "Free",
        badge: "",
        price: "$0",
        priceNote: "forever",
        tagline: "For anyone starting to organize their business with AI.",
        features: [
          "3 active workspaces with real persistence",
          "AES-256 · not even we can read it",
          "Google Drive sync (your account)",
          "2 linked devices",
        ],
        cta: "Download free",
      },
      pro: {
        name: "Pro",
        badge: "7 days free",
        price: "$34",
        priceNote: "/mo",
        priceCop: "$139,000",
        priceNoteCop: "COP/mo",
        tagline: "The AI comes included — no account to connect.",
        features: [
          "TerminalSync AI included — nothing to set up",
          "Personal data protected: the AI sees codes, not IDs, emails or phone numbers",
          "10 workspaces with persistence + resurrection",
          "Your business remembers everything — explain it once",
          "Per-project key vault",
          "Session on any device (mobile + browser)",
          "Continue your work from WhatsApp and Telegram",
          "Alerts via email / Telegram",
          "Chrome Extension Pro included",
        ],
        cta: "Start your 7-day all-feature trial",
      },
      max: {
        name: "Max",
        badge: "Most popular",
        price: "$54",
        priceNote: "/mo",
        priceCop: "$219,000",
        priceNoteCop: "COP/mo",
        tagline: "Pro, with unlimited workspaces and synced tools.",
        features: [
          "Everything in Pro, plus:",
          "Unlimited workspaces",
          "Up to 10 devices",
          "Your tools and commands, synced across all your devices",
          "Pair programming (read-only)",
          "Priority email support",
        ],
        cta: "Start your 7-day all-feature trial",
      },
      team: {
        name: "Team",
        badge: "7 days free",
        price: "$59",
        priceNote: "USD/employee/mo",
        tagline: "Real collaboration across accounts. Pro and Max stay unchanged.",
        features: [
          "Shared spaces for team collaboration",
          "For teams of 1–64 people",
          "Each person keeps their own workspace",
          "Sharing answers or documents requires approval before sending",
          "Personal data protected: the AI sees codes, not IDs, emails or phone numbers",
          "Every new account automatically starts a full 7-day (168-hour) Team trial, no card required",
          "When the trial ends you choose whether to continue; no automatic charge",
          "Team billing is Stripe-only",
        ],
        cta: "Try Team free · 7 days",
      },
    },
  },
  chromeExtension: {
    eyebrow: "Also on Chrome",
    title: "All 3 AIs side by side, straight from your browser",
    subtitle:
      "Nothing to install on your Mac. Paste your 3 API keys (BYOK), open the popup, and ask Claude, Codex, and Gemini the same prompt in parallel from any tab.",
    bullets: [
      "BYOK: use your own keys, pay each provider directly",
      "Multi-turn chat with per-provider memory",
      "Per-AI model picker + live cost meter",
      "Full markdown + one-click copy",
    ],
    status: "In review — available very soon",
    primaryCta: "Add to Chrome",
    primaryHref: "https://chromewebstore.google.com/detail/fbbeeghjdjopcadipcjiabcjefbpihpb",
    secondaryCta: "Compare with the desktop app",
    secondaryHref: "#pricing",
  },
  trust: {
    title: "Your files are yours. Full stop.",
    body: "Your secrets, settings, memory and AI conversations are encrypted on your computer before leaving. Everything goes to YOUR cloud, not ours — your files never pass through our servers.",
    guarantee: "Every new user gets 7 days with all features at no charge. After 7 days, choose a plan to continue.",
    features: {
      e2ee: "AES-256 on everything sensitive",
      keychain: "Keys only on your device",
      opensource: "Your files, always in YOUR cloud",
      noVendor: "No provider lock-in",
    },
  },
  affiliates: {
    kicker: "Affiliate Program",
    title: "Recommend privacy and persistence",
    body: "If you produce AI, automation, or productivity content, earn 30% recurring for life every time someone signs up via your link. As long as they pay, you get paid.",
    cta: "Sign up as Affiliate",
    perks: {
      recurring: "30% recurring",
      lifetime: "Lifetime payouts",
      assets: "Ready-to-use assets",
    },
  },
  footer: {
    product: "Product",
    company: "Company",
    legal: "Legal",
    links: {
      features: "Features",
      demos: "Demos",
      pricing: "Pricing",
      download: "Download",
      marketplace: "Marketplace",
      connectors: "Connectors",
      skills: "Skills",
      about: "About",
      blog: "Blog",
      contact: "Contact",
      affiliates: "Affiliates",
      publishers: "Publish a connector",
      affiliateTerms: "Affiliate terms",
      privacy: "Privacy",
      terms: "Terms",
      security: "Security",
      dataDeletion: "Delete my data",
      cookies: "Cookie policy",
      legalNotice: "Legal notice",
      subprocessors: "Subprocessors",
      cookieSettings: "Cookie settings",
    },
    tagline: "Separate your work from your machine.",
    copyright: "© {{year}} TS. All rights reserved.",
  },
  windowsEarlyAccess: {
    title: "TS for Windows — coming soon",
    body: "We detected you're on Windows. The Mac app ships now; the Windows version is in development. Drop your email and we'll let you know the day it's ready.",
    cta: "Notify me",
    ctaSubmitting: "Saving…",
    emailPlaceholder: "you@email.com",
    successTitle: "You're on the list",
    successBody: "We'll email you the moment the signed Windows installer is ready to download.",
    privacyNote: "We only email when it's ready. No spam, no third-party sharing.",
    errorPrefix: "Something went wrong:",
  },
  theme: {
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  agent: {
    open: "Open assistant",
    name: "TS Assistant",
    tagline: "Sales & support · Online",
    close: "Close",
    greeting:
      "Hi! I'm your TS assistant. I can help with workspaces, memory, connectors, plans or technical issues. What are you trying to do?",
    placeholder: "Type your message…",
    send: "Send",
    you: "You",
    typing: "typing…",
    quickReplies: [
      { id: "install", label: "How do I start?" },
      { id: "pricing", label: "Pricing" },
      { id: "security", label: "How secure is it?" },
    ],
    replies: {
      install:
        "Download TS and create a workspace: the AI is included and ready, nothing to choose and nothing to connect. In Integrations you can configure connectors, skills and workspace tools. Tell me your use case and I can recommend the best starting point.",
      pricing:
        "There are plans for trying the product, power users and technical users/teams. Starter is for getting started; Pro adds advanced capabilities like memory/integrations; Max is for Git-native sync, secrets vault and our most complete workflows. Check Pricing for the current details. Want me to recommend a plan for your use case?",
      security:
        "Your secrets, credentials and AI conversations are encrypted with AES-256 on your computer BEFORE uploading to Drive — neither we nor Google can read them, and only you hold the master key, protected by your secret phrase. Your project files go straight to your own cloud: they never pass through our servers. And before anything goes to the included AI, people's ID numbers, emails and phone numbers are swapped for codes that your computer turns back into the real data.",
      fallback:
        "Thanks for your message. A human on the team will reach out shortly. In the meantime, want to check our FAQ or download the app?",
    },
  },
  video: {
    title: "How it works in 60 seconds",
    close: "Close video",
    comingSoon: "Video in production",
    comingSoonBody:
      "We're finishing the demo recording. Meanwhile, download the app and try it — takes 2 minutes.",
    ctaMeanwhile: "Download free",
  },
  legal: {
    affiliates: {
      pageTitle: "Partner Agreement",
      title: "Partner Agreement",
      subtitle:
        "Terms and conditions for joining the TS Affiliate Program.",
      updated: "Last updated: April 22, 2026",
      intro:
        "This agreement describes the terms and conditions for joining the TS Affiliate Program. By signing up, you agree to the following:",
      readFullTerms: "Read full terms",
      back: "Back to Affiliates",
      acceptance:
        "By checking the \"I have read and accept the terms\" box on the signup form, you confirm that you have read, understood and accepted this agreement in full.",
      sections: {
        commissions: {
          heading: "1. Commissions and payouts",
          items: {
            percent: {
              label: "Percentage",
              body: "You'll earn a recurring 30% commission on the net value of every TS Pro subscription referred through your unique link.",
            },
            recurring: {
              label: "Recurrence",
              body: "Commissions are paid monthly for as long as the referred user keeps their subscription active and in good standing.",
            },
            threshold: {
              label: "Payout threshold",
              body: "Payouts are processed once your accumulated balance reaches $50 USD or more.",
            },
            cycle: {
              label: "Payout cycle",
              body: "Payouts are issued within the first 10 days of each calendar month.",
            },
            hold: {
              label: "Hold period",
              body: "There is a 15-day security period after the customer's payment before a commission is marked as \"Available\", to manage potential refunds or disputes.",
            },
          },
        },
        attribution: {
          heading: "2. Attribution system (cookies)",
          items: {
            duration: {
              label: "Duration",
              body: "We use tracking cookies with a 30-day lifetime.",
            },
            lastClick: {
              label: "Last click",
              body: "Attribution follows the \"Last Click\" model: the last affiliate link the user clicks before purchasing is the one that earns the commission.",
            },
          },
        },
        material: {
          heading: "3. Promotional material and brand",
          items: {
            authorized: {
              label: "Authorized use",
              body: "TS grants a limited license to use our logos, screenshots and marketing material available in the Affiliate Dashboard exclusively to promote the software.",
            },
            restriction: {
              label: "Brand restriction",
              body: "You may not buy domains containing the word \"TerminalSync\" nor run ad campaigns (Google Ads / Facebook Ads) using the brand name directly to compete with the official site.",
            },
          },
        },
        responsibilities: {
          heading: "4. Partner responsibilities",
          items: {
            ethics: {
              label: "Ethics",
              body: "Spam, misleading advertising or any practice that could damage TS's reputation is strictly prohibited.",
            },
            transparency: {
              label: "Transparency",
              body: "You must honestly disclose that you are an affiliate and that you receive compensation for recommended sales.",
            },
            selfReferral: {
              label: "Self-referrals",
              body: "Using your own affiliate link to obtain discounts on personal subscriptions is not allowed. Such commissions will be automatically voided.",
            },
          },
        },
        changes: {
          heading: "5. Modifications and termination",
          items: {
            modifications: {
              label: "Changes",
              body: "TS reserves the right to adjust commission rates or the terms of service by notifying partners 30 days in advance.",
            },
            termination: {
              label: "Termination",
              body: "Either party may end the relationship at any time. In case of proven fraud, the account will be closed and pending commissions forfeited.",
            },
          },
        },
      },
    },
  },
  checkout: {
    loading: "Opening secure checkout…",
    errorTitle: "We couldn't open checkout",
    success: {
      eyebrow: "You're in!",
      title: "Welcome to TS Pro",
      body: "You've got full access now. We sent you an email with the receipt and instructions to install the app.",
      ctaDownload: "Download the app",
      ctaHome: "Back to home",
      receipt: "Session ID: {{id}}",
      extensionLink: {
        heading: "Using the Chrome extension?",
        lead: "Paste this code to unlock Pro in the extension (no caps).",
        expiresIn: "Expires in 24 hours",
        copyHint:
          "Open the extension → Options → \"Already paid Pro\" → paste the code.",
        copyButton: "Copy code",
        copied: "Copied",
        skipHint:
          "Not using the extension? Skip this — the desktop app is already active.",
      },
    },
    cancel: {
      eyebrow: "Payment canceled",
      title: "No worries, your free plan is still on",
      body: "You canceled the payment — nothing was charged. Try again whenever, or reach out if you need a hand.",
      ctaRetry: "Try again",
      ctaContact: "Talk to the team",
    },
  },
  landingB: {
    announceBar: {
      badge: "NEW",
      text: "You can now connect Facebook, Instagram, and Meta Ads.",
      cta: "See how it works →",
      ctaHref: "#meta",
    },
    header: {
      talk: "Talk to us",
      download: "Download",
    },
    hero: {
      eyebrow: "AI for your business",
      title: "Your digital office, with AI already included.",
      titlePre: "Your digital office, with",
      titleHighlight: "AI already included",
      titlePost: ".",
      subtitle:
        "TS brings your files, conversations, and tools together so the AI can help you work without starting from scratch.",
      ctaPrimary: "↓ Download for Mac",
      ctaSecondary: "See it in action",
      ctaSecondaryHref: "#demos",
      trustLine: "macOS · Free to start",
    },
    subNav: {
      demos: "How it works",
      integrations: "Integrations",
      meta: "Meta",
      files: "Your files",
      pricing: "Pricing",
    },
    demos: {
      eyebrow: "An AI designed for how you work",
      title: "See how TS\nchanges your day",
      subtitle:
        "Pick the scenario closest to what you do and see how it works in practice.",
      items: [
        { title: "Your workspace at a glance", src: "/demos/demo-home.html" },
        { title: "Switch AI without losing context", src: "/demos/demo-cambio-ia.html" },
        { title: "Connect your tools", src: "/demos/demo-conectores.html" },
        { title: "Messaging in your workspace", src: "/demos/demo-mensajeria.html" },
        { title: "Sync across devices", src: "/demos/demo-sync-dispositivos.html" },
        { title: "Results in seconds", src: "/demos/demo-resultados.html" },
        { title: "Assistant with your prompts", src: "/demos/demo-asistente-prompts.html" },
        { title: "AI as your team director", src: "/demos/demo-ai-director.html" },
      ],
    },
    integrations: {
      eyebrow: "Integrations",
      title: "Connect the services\nyou already use",
      subtitle:
        "TS connects with your business tools so the AI has the context it needs, without you having to copy anything manually.",
    },
    meta: {
      eyebrow: "Meta for business",
      title: "Facebook, Instagram, and WhatsApp\ninside your workspace",
      subtitle:
        "Handle messages, review campaigns, and create content without leaving where you work.",
    },
    files: {
      eyebrow: "Your files",
      title: "Your information always\nin the right place",
      subtitle:
        "Upload documents, connect folders, and let the AI use them when you need them — no more searching.",
    },
    finalCta: {
      eyebrow: "Start today",
      title: "Your AI work,\norganized at last",
      subtitle:
        "Download TS and create your first workspace in under two minutes.",
      ctaTalk: "Talk to us",
      ctaDownload: "Download for Mac",
    },
  },
};

export default en;
