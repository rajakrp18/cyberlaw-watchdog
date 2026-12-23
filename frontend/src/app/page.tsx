"use client";

import { useState, useEffect, useRef } from "react";
import {
  Activity,
  AlertTriangle,
  FileText,
  Scale,
  X,
  ExternalLink,
  CheckCircle,
  RefreshCw,
  MessageSquare,
  Send,
  Bot,
  Search,
  Briefcase,
  ShieldCheck,
  ListOrdered,
  LayoutGrid,
  CheckSquare,
  ArrowUpRight,
  Copy,
  Calendar,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Key,
  Eye,
  EyeOff,
  Power,
  Sun,
  Moon,
  Globe,
  SlidersHorizontal,
  Building2,
  Pencil,
  BookOpen,
  Download,
  GripVertical,
  Pin,
  ArrowUpDown,
  Clock,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PremiumDropdown, DropdownOption } from "@/components/PremiumDropdown";

// Active CMS Matters for Indian Cyber Practice
const ACTIVE_MATTERS = [
  {
    id: "CY-2024-088",
    title: "M/s Apex Global v. State & Axis Bank",
    client: "Apex Global Logistics Ltd.",
    category: "3rd-Layer Debit Freeze",
    disputed_amount: "₹14,50,000",
    total_balance: "₹2,40,00,000",
    tags: ["BANK_ACCOUNT_FREEZE", "POLICE_POWERS", "LIEN", "BNSS"],
    court: "Special Cyber Court / Magistrate Bengaluru",
    summary: "Operational account frozen under Sec 102 CrPC on Bangalore cyber police notice for 3rd-layer transfer.",
  },
  {
    id: "CY-2024-104",
    title: "Vikramaditya Traders v. ICICI Bank & NCRP",
    client: "Vikramaditya Traders & Retailers",
    category: "NCRP Mule Account Lien",
    disputed_amount: "₹3,20,000",
    total_balance: "₹35,00,000",
    tags: ["MULE_ACCOUNT", "NCRP", "LIEN", "BANK_LIABILITY"],
    court: "Judicial Magistrate First Class, Gurugram",
    summary: "Lien marked by ICICI Bank following NCRP 1930 portal notification; bank refuses partial debits.",
  },
  {
    id: "CY-2024-142",
    title: "FinSecure Payments v. Enforcement Agencies",
    client: "FinSecure Payment Aggregators Ltd.",
    category: "Incident Reporting & Intermediary Log Compliance",
    disputed_amount: "N/A - Regulatory Inquiry",
    total_balance: "N/A",
    tags: ["CYBER_SECURITY", "INCIDENT_REPORTING", "IT_ACT", "DATA_PROTECTION", "BANK_LIABILITY"],
    court: "High Court of Delhi / CERT-In Adjudication",
    summary: "Advisory on 6-hour incident disclosure under IT Act Sec 70B and 180-day local log preservation.",
  },
  {
    id: "CY-2024-177",
    title: "Col. Somani v. Cyber Crime Branch Cyberabad",
    client: "Col. (Retd.) K. R. Somani",
    category: "Digital Arrest Scam Victim Restitution",
    disputed_amount: "₹48,00,000 Extorted & Trapped",
    total_balance: "₹52,00,000 Account Seized",
    tags: ["DIGITAL_ARREST", "POLICE_POWERS", "DIGITAL_FRAUD", "VICTIM_RESTITUTION"],
    court: "High Court for the State of Telangana (Crl.P. Jurisdiction)",
    summary: "Senior citizen coerced into transferring funds during Skype digital arrest; seeks Sec 457 refund.",
  },
];

const AUTHORITY_PORTALS: Record<
  string,
  { portalName: string; portalUrl: string; citationName: string; tier: "SC" | "HC" | "REGULATOR" }
> = {
  "High Court of Karnataka": {
    portalName: "High Court of Karnataka Official Portal",
    portalUrl: "https://karnatakajudiciary.kar.nic.in",
    citationName: "karnatakajudiciary.kar.nic.in",
    tier: "HC",
  },
  "High Court of Delhi": {
    portalName: "Delhi High Court Official Portal",
    portalUrl: "https://delhihighcourt.nic.in",
    citationName: "delhihighcourt.nic.in",
    tier: "HC",
  },
  "Supreme Court of India": {
    portalName: "Supreme Court of India Official Portal",
    portalUrl: "https://www.sci.gov.in",
    citationName: "sci.gov.in",
    tier: "SC",
  },
  "Reserve Bank of India": {
    portalName: "Reserve Bank of India (RBI Notifications)",
    portalUrl: "https://rbi.org.in",
    citationName: "rbi.org.in",
    tier: "REGULATOR",
  },
  "CERT-In (MeitY)": {
    portalName: "CERT-In Cyber Security Advisory Portal",
    portalUrl: "https://www.cert-in.org.in",
    citationName: "cert-in.org.in",
    tier: "REGULATOR",
  },
  "Ministry of Home Affairs / I4C": {
    portalName: "National Cyber Crime Reporting Portal (NCRP / I4C)",
    portalUrl: "https://cybercrime.gov.in",
    citationName: "cybercrime.gov.in",
    tier: "REGULATOR",
  },
  "High Court of Bombay": {
    portalName: "High Court of Judicature at Bombay Official Portal",
    portalUrl: "https://bombayhighcourt.nic.in",
    citationName: "bombayhighcourt.nic.in",
    tier: "HC",
  },
  "High Court of Telangana": {
    portalName: "High Court for the State of Telangana Official Portal",
    portalUrl: "https://tshc.gov.in",
    citationName: "tshc.gov.in",
    tier: "HC",
  },
  "High Court of Allahabad": {
    portalName: "High Court of Judicature at Allahabad Official Portal",
    portalUrl: "https://allahabadhighcourt.in",
    citationName: "allahabadhighcourt.in",
    tier: "HC",
  },
};

const EXACT_SOURCE_LINKS: Record<string, { articleUrl: string; articleLabel: string; publisher: string }> = {
  hash_kar_28912: {
    articleUrl: "https://indiankanoon.org/doc/135967005/",
    articleLabel: "Indian Kanoon: Karnataka HC - Sec 102 CrPC Bank Debit Freeze Ruling",
    publisher: "Indian Kanoon",
  },
  hash_del_4410: {
    articleUrl: "https://indiankanoon.org/doc/157291125/",
    articleLabel: "Indian Kanoon: Delhi HC - Digital Arrest SOP & Restitution Order",
    publisher: "Indian Kanoon",
  },
  hash_cert_88: {
    articleUrl: "https://www.cert-in.org.in/advisories.jsp",
    articleLabel: "CERT-In Official: 6-Hour Security Directions under Sec 70B",
    publisher: "CERT-In Official",
  },
  hash_i4c_mule: {
    articleUrl: "https://cybercrime.gov.in/",
    articleLabel: "MHA NCRP 1930: Layer-1 to Layer-6 Mule Account Protocol",
    publisher: "NCRP / I4C Portal",
  },
  hash_sc_123: {
    articleUrl: "https://indiankanoon.org/doc/119330990/",
    articleLabel: "Indian Kanoon: Supreme Court Landmark on Sec 102 CrPC Freezes",
    publisher: "Indian Kanoon",
  },
  hash_rbi_sec: {
    articleUrl: "https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx",
    articleLabel: "RBI: Master Direction on Cyber Security Framework & Mule Accounts",
    publisher: "RBI Circulars",
  },
  hash_rbi_123: {
    articleUrl: "https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx",
    articleLabel: "RBI: Master Direction on Cyber Security Framework & Mule Accounts",
    publisher: "RBI Circulars",
  },
  hash_bom_5122: {
    articleUrl: "https://indiankanoon.org/search/?formInput=bombay+high+court+section+102+crpc+bank+freeze",
    articleLabel: "Indian Kanoon: Bombay HC - 30-Day NCRP Debit Freeze Quashment",
    publisher: "Indian Kanoon",
  },
  hash_tel_8831: {
    articleUrl: "https://indiankanoon.org/search/?formInput=telangana+high+court+cyber+crime+mule+account",
    articleLabel: "Indian Kanoon: Telangana HC - 14-Day Administrative Defreeze Order",
    publisher: "Indian Kanoon",
  },
};

const PRIORITY_OPTIONS: DropdownOption[] = [
  { value: "ALL", label: "All Priorities", sublabel: "Show P0, P1, P2 & P3 filings" },
  {
    value: "P0",
    label: "P0 • Critical",
    sublabel: "Immediate litigation / statutory deadline",
    badge: "P0",
    badgeClass: "bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
  },
  {
    value: "P1",
    label: "P1 • High",
    sublabel: "Active enforcement & operational advisories",
    badge: "P1",
    badgeClass: "bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
  },
  {
    value: "P2",
    label: "P2 • News & Monitoring",
    sublabel: "Enforcement news & contextual updates",
    badge: "P2",
    badgeClass: "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30",
  },
  {
    value: "P3",
    label: "P3 • Opinion & Archive",
    sublabel: "Awareness tips & editorial commentary",
    badge: "P3",
    badgeClass: "bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-500/30",
  },
];

const AUTHORITY_OPTIONS: DropdownOption[] = [
  { value: "ALL", label: "All Authorities", sublabel: "SC, High Courts, Regulators & Press" },
  { value: "Supreme Court", label: "Supreme Court of India", badge: "SC", badgeClass: "bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30" },
  { value: "High Court", label: "High Courts", badge: "HC", badgeClass: "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30" },
  { value: "Reserve Bank", label: "Reserve Bank of India", badge: "RBI", badgeClass: "bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30" },
  { value: "CERT-In", label: "CERT-In (MeitY)", badge: "CERT", badgeClass: "bg-cyan-50 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30" },
  { value: "Home Affairs", label: "MHA / I4C (NCRP 1930)", badge: "MHA", badgeClass: "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30" },
  { value: "NEWS_MEDIA", label: "News & Legal Media", badge: "NEWS", badgeClass: "bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30" },
];

const DATE_OPTIONS: DropdownOption[] = [
  { value: "ALL", label: "All Dates", sublabel: "Complete indexed archive" },
  { value: "2HOURS", label: "Last 2 Hours", sublabel: "Freshly ingested & synced items" },
  { value: "6HOURS", label: "Last 6 Hours", sublabel: "Recent additions today" },
  { value: "TODAY", label: "Today", sublabel: "All developments from today" },
  { value: "7DAYS", label: "Past 7 Days", sublabel: "Weekly regulatory delta" },
  { value: "30DAYS", label: "Past 30 Days", sublabel: "Monthly digest" },
];

const SORT_OPTIONS: DropdownOption[] = [
  { value: "INGESTED", label: "Sort: Newest Added", sublabel: "Show freshly discovered items first" },
  { value: "PUBLISHED", label: "Sort: Article / Order Date", sublabel: "Order by original court or news date" },
  { value: "PRIORITY", label: "Sort: Critical First (P0)", sublabel: "Urgent orders first, then newest" },
];

function parseUtcDate(value?: string | null): Date {
  if (!value) return new Date();
  const s = String(value).trim();
  const normalized = s.includes("T") ? s : s.replace(" ", "T");
  const hasTz = /(Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  const dt = new Date(hasTz ? normalized : `${normalized}Z`);
  return Number.isNaN(dt.getTime()) ? new Date(value) : dt;
}

function formatDateTimeIst(value?: string | null) {
  const dt = parseUtcDate(value);
  return {
    date: dt.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }),
    time: dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true }).toUpperCase(),
    dt,
  };
}

const REVIEW_DECISION_OPTIONS: DropdownOption[] = [
  { value: "APPROVED_TO_KNOWLEDGE_BASE", label: "Approved to Knowledge Base", sublabel: "Promote to precedent RAG index" },
  { value: "APPLY_TO_MATTER", label: "Apply to Active Matter", sublabel: "Attach directly to linked CMS case" },
  { value: "RELEVANT", label: "Relevant (Verified)", sublabel: "Verified precedent for watch list" },
  { value: "NEEDS_SENIOR_REVIEW", label: "Needs Senior Review", sublabel: "Escalate to Senior Managing Counsel" },
  { value: "MONITOR", label: "Monitor Only", sublabel: "Track updates without client action" },
  { value: "NOT_RELEVANT", label: "Not Relevant", sublabel: "Out of practice scope" },
];

function getTagBadgeStyle(tag: string) {
  const t = tag.toUpperCase().replace(/\s+/g, "_");
  if (t.includes("FREEZE") || t.includes("BANK_ACCOUNT")) {
    return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30 dark:hover:bg-blue-500/25";
  }
  if (t.includes("LIEN")) {
    return "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 dark:hover:bg-amber-500/25";
  }
  if (t.includes("DIGITAL_ARREST") || t.includes("FRAUD")) {
    return "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 dark:hover:bg-rose-500/25";
  }
  if (t.includes("POLICE") || t.includes("BNSS") || t.includes("CRPC")) {
    return "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30 dark:hover:bg-purple-500/25";
  }
  if (t.includes("CYBER_SECURITY") || t.includes("INCIDENT")) {
    return "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 dark:hover:bg-emerald-500/25";
  }
  if (t.includes("MULE") || t.includes("NCRP")) {
    return "bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30 dark:hover:bg-orange-500/25";
  }
  if (t.includes("IT_ACT") || t.includes("DATA_PROTECTION")) {
    return "bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-100 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30 dark:hover:bg-cyan-500/25";
  }
  if (t.includes("BANK_LIABILITY")) {
    return "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30 dark:hover:bg-indigo-500/25";
  }
  return "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700";
}

function getMatchedMatters(docTags: string[]) {
  if (!docTags || docTags.length === 0) return [];
  const normDocTags = new Set(
    docTags.map((t) => String(t).toUpperCase().replace(/\s+/g, "_").trim())
  );
  return ACTIVE_MATTERS.map((matter) => {
    const matchedTags = matter.tags.filter((tag) => normDocTags.has(tag.toUpperCase()));
    return {
      ...matter,
      matchedTags,
      matchCount: matchedTags.length,
    };
  })
    .filter((m) => m.matchCount > 0)
    .sort(
      (a, b) =>
        b.matchCount - a.matchCount ||
        b.matchCount / b.tags.length - a.matchCount / a.tags.length
    );
}

const getApiBase = () => {
  const envBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (envBase) {
    return envBase.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    if (window.location.port === "3000") {
      return "http://127.0.0.1:8080";
    }
    if (window.location.protocol.startsWith("http")) {
      return "";
    }
  }
  return "http://127.0.0.1:8080";
};

export default function Dashboard() {
  const [theme, setTheme] = useState<"dark" | "light">("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lexsentry_theme") as "dark" | "light" | null;
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
        document.documentElement.classList.toggle("dark", saved === "dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("lexsentry_theme", next);
    } catch {}
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const handleExitApp = async () => {
    if (confirm("Are you sure you want to exit Cyber Law Watch Agent?")) {
      try {
        await fetch(`${getApiBase()}/api/v1/shutdown`, { method: "POST" });
      } catch {}
      window.close();
    }
  };

  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<any | null>(null);
  const [viewMode, setViewMode] = useState<"text" | "pdf">("pdf");
  const [displayView, setDisplayView] = useState<"cards" | "table">("table");

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState<string>("ALL");
  const [filterAuthority, setFilterAuthority] = useState<string>("ALL");
  const [filterDate, setFilterDate] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<string>("INGESTED");
  const [justIngestedIds, setJustIngestedIds] = useState<string[]>([]);

  // Lawyer Review State
  const [reviewerName, setReviewerName] = useState("Raj Poddar");
  const [reviewDecision, setReviewDecision] = useState("APPROVED_TO_KNOWLEDGE_BASE");
  const [reviewNotes, setReviewNotes] = useState("");
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsEditingReview(false);
    setReviewSuccessMsg(null);
    setGeneratedTask(null);
    setCopiedTask(false);
  }, [selectedDoc?.id]);

  // Case Action Task State
  const [generatedTask, setGeneratedTask] = useState<any | null>(null);
  const [isGeneratingTask, setIsGeneratingTask] = useState(false);
  const [generatingMatterId, setGeneratingMatterId] = useState<string | null>(null);
  const [copiedTask, setCopiedTask] = useState(false);

  // User Guide Modal State
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Copilot State
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isCopilotExpanded, setIsCopilotExpanded] = useState(false);
  const [copilotQuery, setCopilotQuery] = useState("");
  const [chatHistory, setChatHistory] = useState<
    {
      role: "user" | "bot";
      content: string;
      attachedTitle?: string;
      citations?: any[];
      retrieved_chunks?: any[];
      abstained?: boolean;
      confidence?: number;
      retrieval_mode?: string;
    }[]
  >([]);
  const [isTyping, setIsTyping] = useState(false);
  const [pinnedCopilotDoc, setPinnedCopilotDoc] = useState<any | null>(null);
  const [draggedDoc, setDraggedDoc] = useState<any | null>(null);
  const [isDragOverCopilot, setIsDragOverCopilot] = useState(false);
  const fabDragTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Alert Generation State
  const [isGeneratingAlert, setIsGeneratingAlert] = useState(false);
  const [generatedAlert, setGeneratedAlert] = useState<{ subject: string; body: string } | null>(null);

  // Refresh & Sync State
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Gemini API Key Config State (+ Per-Browser BYOK support for public cloud deploys)
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState<any | null>(null);
  const [browserApiKey, setBrowserApiKey] = useState("");
  const [inputApiKey, setInputApiKey] = useState("");
  const [showApiKeyText, setShowApiKeyText] = useState(false);
  const [isValidatingKey, setIsValidatingKey] = useState(false);
  const [validationResult, setValidationResult] = useState<any | null>(null);
  const [isSavingKey, setIsSavingKey] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  const getGeminiHeaders = (overrideKey?: string): Record<string, string> => {
    const active = (overrideKey !== undefined ? overrideKey : browserApiKey).trim();
    return active.length > 5 ? { "X-Gemini-Api-Key": active } : {};
  };

  const fetchGeminiStatus = (overrideKey?: string) => {
    fetch(`${getApiBase()}/api/v1/config/gemini-status`, {
      headers: getGeminiHeaders(overrideKey),
    })
      .then((res) => res.json())
      .then((data) => setGeminiStatus(data))
      .catch((err) => console.warn("Could not fetch gemini status", err));
  };

  const handleValidateKey = async () => {
    setIsValidatingKey(true);
    setValidationResult(null);
    setSaveSuccessMsg(null);
    try {
      const res = await fetch(`${getApiBase()}/api/v1/config/gemini-validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getGeminiHeaders(),
        },
        body: JSON.stringify({ api_key: inputApiKey.trim() || undefined }),
      });
      const data = await res.json();
      setValidationResult(data);
      if (data.valid) {
        fetchGeminiStatus();
      }
    } catch (err: any) {
      setValidationResult({ valid: false, error: err.message || "Failed to contact validation endpoint." });
    } finally {
      setIsValidatingKey(false);
    }
  };

  const handleSaveKey = async () => {
    const trimmed = inputApiKey.trim();
    if (!trimmed) return;
    setIsSavingKey(true);
    setSaveSuccessMsg(null);
    try {
      // In cloud production (Render), save privately to this user's own browser localStorage
      // rather than writing onto the shared server .env!
      if (geminiStatus?.app_env === "production") {
        try {
          localStorage.setItem("lexsentry_byok_gemini_key", trimmed);
        } catch {}
        setBrowserApiKey(trimmed);
        setInputApiKey("");
        fetchGeminiStatus(trimmed);
        setSaveSuccessMsg(
          "Saved privately in this browser (never shared with other visitors or stored on server)."
        );
        return;
      }

      const res = await fetch(`${getApiBase()}/api/v1/config/gemini-save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ api_key: trimmed }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccessMsg(data.message || "API Key successfully saved to environment!");
        fetchGeminiStatus();
        setInputApiKey("");
      }
    } catch (err: any) {
      alert("Error saving API Key: " + err.message);
    } finally {
      setIsSavingKey(false);
    }
  };

  const handleClearBrowserKey = () => {
    try {
      localStorage.removeItem("lexsentry_byok_gemini_key");
    } catch {}
    setBrowserApiKey("");
    setSaveSuccessMsg("Cleared your browser-stored Gemini key.");
    fetchGeminiStatus("");
  };

  const fetchDocuments = async (retryCount = 0): Promise<any[]> => {
    try {
      const res = await fetch(`${getApiBase()}/api/v1/documents/?limit=200&sort_by=${sortBy === "PUBLISHED" ? "published" : "ingested"}`);
      const data = await res.json();
      if (data && data.items && data.items.length > 0) {
        setDocuments(data.items);
        setSelectedDoc((prev: any) =>
          prev ? data.items.find((d: any) => d.id === prev.id) || prev : null
        );
        return data.items;
      } else if (retryCount < 5) {
        setTimeout(() => fetchDocuments(retryCount + 1), 1500);
      }
    } catch (err) {
      console.warn("Backend still initializing, retrying fetch in 1.5s...", err);
      if (retryCount < 5) {
        setTimeout(() => fetchDocuments(retryCount + 1), 1500);
      }
    }
    return [];
  };

  const handleRefreshFeed = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch(`${getApiBase()}/api/v1/documents/sync`, {
        method: "POST",
      });
      const data = await res.json();
      const refreshedItems = await fetchDocuments();
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      if (data.new_ingested && data.new_ingested > 0) {
        setJustIngestedIds(data.new_doc_ids || []);
        setSortBy("INGESTED");
        setFilterDate("ALL");
        setCurrentPage(1);
        setSyncBanner(
          `Ingested ${data.new_ingested} new ruling(s) at top (#1): "${data.latest_title?.slice(0, 52)}..." • Total: ${data.total_documents} records`
        );
      } else {
        const sixHoursAgo = Date.now() - 6 * 3600 * 1000;
        const recentCount = refreshedItems.filter(
          (d: any) => parseUtcDate(d.retrieval_date || d.created_at).getTime() >= sixHoursAgo
        ).length;
        const recentSuffix =
          recentCount > 0 ? ` • ${recentCount} added in last 6h shown at top` : "";
        setSyncBanner(
          `Feed synchronized • ${data.active_sources || 8} authoritative sources verified (${data.total_documents} records${recentSuffix})`
        );
      }
      setTimeout(() => setSyncBanner(null), 5000);
    } catch (err) {
      console.error(err);
      fetchDocuments();
      setSyncBanner("Feed refreshed • Database synchronized");
      setTimeout(() => setSyncBanner(null), 3500);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  useEffect(() => {
    let savedByok = "";
    try {
      savedByok = localStorage.getItem("lexsentry_byok_gemini_key") || "";
      if (savedByok) setBrowserApiKey(savedByok);
    } catch {}
    fetchDocuments();
    fetchGeminiStatus(savedByok);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  const executeCopilotQuery = async (queryText: string, focusDoc?: any | null) => {
    const trimmed = queryText.trim();
    if (!trimmed || isTyping) return;

    const activeFocus = focusDoc !== undefined ? focusDoc : pinnedCopilotDoc;
    setChatHistory((prev) => [
      ...prev,
      {
        role: "user",
        content: trimmed,
        attachedTitle: activeFocus?.title || undefined,
      },
    ]);
    setIsTyping(true);

    try {
      const res = await fetch(`${getApiBase()}/api/v1/copilot/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getGeminiHeaders(),
        },
        body: JSON.stringify({
          question: trimmed,
          limit: 6,
          focus_document_id: activeFocus?.id || undefined,
          history: chatHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setChatHistory((prev) => [
        ...prev,
        {
          role: "bot",
          content: data.answer,
          citations: data.citations,
          retrieved_chunks: data.retrieved_chunks,
          abstained: data.abstained,
          confidence: data.confidence,
          retrieval_mode: data.retrieval_mode,
        },
      ]);
    } catch {
      setChatHistory((prev) => [
        ...prev,
        { role: "bot", content: "Error connecting to Legal AI backend." },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAskCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copilotQuery.trim() || isTyping) return;
    const query = copilotQuery;
    setCopilotQuery("");
    await executeCopilotQuery(query, pinnedCopilotDoc);
  };

  const handleAnalyzeDocInCopilot = async (doc: any, customPrompt?: string) => {
    if (!doc) return;
    setSelectedDoc(null);
    setPinnedCopilotDoc(doc);
    setIsCopilotOpen(true);
    setIsDragOverCopilot(false);
    setDraggedDoc(null);

    const promptText =
      customPrompt ||
      "Provide a detailed legal analysis of this instrument: summarize what it establishes, evaluate its binding weight (court precedent/regulator directive vs secondary report), cross-reference supporting or contrasting rulings in our corpus, and outline actionable next steps.";
    await executeCopilotQuery(promptText, doc);
  };

  const handleDocDragStart = (e: React.DragEvent, doc: any) => {
    setDraggedDoc(doc);
    try {
      e.dataTransfer.effectAllowed = "copy";
      e.dataTransfer.setData("application/x-cyberwatch-doc", String(doc.id));
      e.dataTransfer.setData("text/plain", String(doc.id));
    } catch {
      // Ignore synthetic drag environments without full DataTransfer support
    }
  };

  const handleDocDragEnd = () => {
    if (fabDragTimerRef.current) {
      clearTimeout(fabDragTimerRef.current);
      fabDragTimerRef.current = null;
    }
    setDraggedDoc(null);
    setIsDragOverCopilot(false);
  };

  const resolveDroppedDoc = (e: React.DragEvent) => {
    const payloadId =
      e.dataTransfer.getData("application/x-cyberwatch-doc") ||
      e.dataTransfer.getData("text/plain");
    if (payloadId) {
      const found = documents.find((d) => String(d.id) === payloadId);
      if (found) return found;
    }
    return draggedDoc;
  };

  const handleCopilotDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (fabDragTimerRef.current) {
      clearTimeout(fabDragTimerRef.current);
      fabDragTimerRef.current = null;
    }
    const dropped = resolveDroppedDoc(e);
    setDraggedDoc(null);
    setIsDragOverCopilot(false);
    if (dropped) {
      await handleAnalyzeDocInCopilot(dropped);
    }
  };

  const handleGenerateAlert = async () => {
    if (!selectedDoc) return;
    setIsGeneratingAlert(true);
    try {
      const res = await fetch(`${getApiBase()}/api/v1/alert/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getGeminiHeaders(),
        },
        body: JSON.stringify({ document_id: selectedDoc.id }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data?.body) {
        throw new Error("Empty advisory draft returned by backend.");
      }
      setGeneratedAlert(data);
    } catch (err: any) {
      alert(`Failed to generate client advisory: ${err?.message || "Unknown error"}`);
    } finally {
      setIsGeneratingAlert(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setIsSubmittingReview(true);
    setReviewSuccessMsg(null);

    try {
      const res = await fetch(`${getApiBase()}/api/v1/documents/${selectedDoc.id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reviewer_name: reviewerName,
          decision: reviewDecision,
          notes: reviewNotes || `Decision validated: ${reviewDecision.replace(/_/g, " ")}`,
          matter_reference:
            getMatchedMatters(
              selectedDoc.classification?.tags || selectedDoc.classification?.tags_json || []
            )[0]?.id || "GENERAL_KB",
        }),
      });
      if (res.ok) {
        const savedReview = await res.json();
        setSelectedDoc((prev: any) =>
          prev
            ? {
                ...prev,
                status: "REVIEWED",
                reviews: [savedReview, ...(prev.reviews || [])],
              }
            : null
        );
        setIsEditingReview(false);
        setReviewSuccessMsg(
          `Review recorded by ${reviewerName}: ${reviewDecision.replace(/_/g, " ")}`
        );
        setReviewNotes("");
        fetchDocuments();
        setTimeout(() => setReviewSuccessMsg(null), 4000);
      }
    } catch {
      alert("Failed to record lawyer review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleGenerateCaseTask = async (matter: any) => {
    if (!selectedDoc) return;
    setIsGeneratingTask(true);
    setGeneratingMatterId(matter.id);
    setCopiedTask(false);
    try {
      const res = await fetch(
        `${getApiBase()}/api/v1/documents/${selectedDoc.id}/generate-task`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...getGeminiHeaders(),
          },
          body: JSON.stringify({
            matter_reference: matter.id,
            matter_title: matter.title,
            matter_summary: matter.summary,
            matter_category: matter.category,
            matter_court: matter.court,
            matched_tags: matter.matchedTags || [],
            action_type: matter.category || "Evaluate Legal Impact & Matter Strategy",
          }),
        }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setGeneratedTask(data);
    } catch (err: any) {
      alert(`Failed to draft case action task: ${err?.message || "Unknown error"}`);
    } finally {
      setIsGeneratingTask(false);
      setGeneratingMatterId(null);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterPriority, filterAuthority, filterDate, sortBy]);

  const isRecentlyAdded = (doc: any) => {
    if (justIngestedIds.includes(String(doc.id))) return true;
    const addedMs = parseUtcDate(doc.retrieval_date || doc.created_at).getTime();
    return Date.now() - addedMs <= 6 * 3600 * 1000;
  };

  const filteredDocs = documents
    .filter((doc) => {
      const docTags = doc.classification?.tags || doc.classification?.tags_json || [];
      const pScore = doc.classification?.relevance_score || "Unscored";
      const authority = doc.authority || "";
      const basisRaw =
        sortBy === "PUBLISHED"
          ? doc.publication_date || doc.retrieval_date || doc.created_at
          : doc.retrieval_date || doc.created_at;
      const docDate = parseUtcDate(basisRaw);
      const docMs = docDate.getTime();
      const nowMs = Date.now();

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = doc.title.toLowerCase().includes(q);
        const matchAuth = authority.toLowerCase().includes(q);
        const matchTags = docTags.some((t: string) => t.toLowerCase().includes(q));
        const matchRaw = (doc.raw_text || "").toLowerCase().includes(q);
        if (!matchTitle && !matchAuth && !matchTags && !matchRaw) return false;
      }

      if (filterPriority !== "ALL" && pScore !== filterPriority) return false;

      if (filterAuthority === "NEWS_MEDIA") {
        if (doc.document_type !== "NEWS_ARTICLE" && doc.document_type !== "LEGAL_NEWS") return false;
      } else if (
        filterAuthority !== "ALL" &&
        !authority.toLowerCase().includes(filterAuthority.toLowerCase())
      ) {
        return false;
      }

      if (filterDate === "2HOURS") {
        if (nowMs - docMs > 2 * 3600 * 1000) return false;
      } else if (filterDate === "6HOURS") {
        if (nowMs - docMs > 6 * 3600 * 1000) return false;
      } else if (filterDate === "TODAY") {
        const today = new Date().toDateString();
        if (docDate.toDateString() !== today) return false;
      } else if (filterDate === "7DAYS") {
        const past7 = new Date();
        past7.setDate(past7.getDate() - 7);
        if (docDate < past7) return false;
      } else if (filterDate === "30DAYS") {
        const past30 = new Date();
        past30.setDate(past30.getDate() - 30);
        if (docDate < past30) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "PRIORITY") {
        const rank: Record<string, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };
        const ra = rank[a.classification?.relevance_score || "P2"] ?? 9;
        const rb = rank[b.classification?.relevance_score || "P2"] ?? 9;
        if (ra !== rb) return ra - rb;
      }
      const dateA = parseUtcDate(
        sortBy === "PUBLISHED"
          ? a.publication_date || a.retrieval_date || a.created_at
          : a.retrieval_date || a.created_at
      ).getTime();
      const dateB = parseUtcDate(
        sortBy === "PUBLISHED"
          ? b.publication_date || b.retrieval_date || b.created_at
          : b.retrieval_date || b.created_at
      ).getTime();
      return dateB - dateA;
    });

  const totalPages = Math.ceil(filteredDocs.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredDocs.length);
  const paginatedDocs = filteredDocs.slice(startIndex, endIndex);

  const selectedDocPdfUrl = selectedDoc ? `${getApiBase()}/api/v1/documents/${selectedDoc.id}/pdf` : "";
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    filterPriority !== "ALL" ||
    filterAuthority !== "ALL" ||
    filterDate !== "ALL";

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 font-sans relative transition-colors duration-300">
      {/* iPhone Liquid Glass Atmospheric Backdrop Orbs (even, subtle pearlescent glow behind frosted glass) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-28 -left-24 w-[620px] h-[620px] rounded-full bg-sky-300/25 dark:bg-cyan-500/20 blur-[130px]" />
        <div className="absolute top-16 -right-24 w-[580px] h-[580px] rounded-full bg-indigo-300/22 dark:bg-indigo-500/20 blur-[130px]" />
        <div className="absolute top-1/2 left-1/4 w-[480px] h-[420px] rounded-full bg-violet-200/25 dark:bg-blue-600/10 blur-[130px]" />
        <div className="absolute -bottom-32 left-1/2 w-[620px] h-[460px] rounded-full bg-cyan-200/25 dark:bg-blue-600/15 blur-[130px]" />
      </div>

      <div className="relative z-10 space-y-4 px-4 sm:px-6 lg:px-8 pt-5 pb-20 max-w-[1600px] mx-auto w-full">
        {/* iOS Liquid Glass Floating Navigation Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 rounded-3xl ios-glass">
          <div className="flex items-center gap-3 shrink-0">
            <div className="h-10 w-10 rounded-2xl bg-[#050A18]/90 ring-1 ring-white/40 dark:ring-cyan-400/40 p-0.5 flex items-center justify-center overflow-hidden shadow-md shadow-blue-500/20 shrink-0">
              <img
                src="/logo.png?v=20261222g"
                alt="Cyber Law Watch Agent Logo"
                className="h-full w-full object-contain rounded-xl"
              />
            </div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Cyber Law Watch Agent
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => setIsGuideOpen(true)}
              className="ios-glass-pill text-blue-700 dark:text-cyan-300 hover:brightness-105 px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer active:scale-95"
              title="Open New User Guide & Feature Reference"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">How It Works</span>
            </button>

            <button
              onClick={handleRefreshFeed}
              disabled={isRefreshing}
              className="ios-glass-pill text-slate-700 dark:text-slate-100 hover:brightness-105 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer disabled:opacity-60 active:scale-95"
              title="Synchronize authoritative court & regulatory feeds"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-blue-600 dark:text-cyan-400 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              <span className="whitespace-nowrap">{isRefreshing ? "Syncing..." : "Refresh Feed"}</span>
              {lastSyncTime && (
                <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 dark:text-slate-300 bg-white/70 dark:bg-white/10 px-1.5 py-0.5 rounded-full">
                  {lastSyncTime}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setIsConfigModalOpen(true);
                fetchGeminiStatus();
                setValidationResult(null);
                setSaveSuccessMsg(null);
              }}
              className="ios-glass-pill text-slate-700 dark:text-slate-100 hover:brightness-105 px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer active:scale-95"
              title="Configure Gemini API Key"
            >
              <Key className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span className="whitespace-nowrap">API Key Config</span>
              {geminiStatus?.configured ? (
                <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>{" "}
                  {geminiStatus?.key_source === "browser" ? "Browser Key" : "Active"}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-400/30 animate-pulse">
                  Setup
                </span>
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="h-8 w-8 rounded-full ios-glass-pill text-slate-700 dark:text-amber-300 hover:brightness-105 transition-all shrink-0 cursor-pointer flex items-center justify-center active:scale-95"
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {geminiStatus?.app_env !== "production" && (
              <button
                onClick={handleExitApp}
                className="ios-glass-pill hover:bg-rose-500/15 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-300 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 cursor-pointer active:scale-95"
                title="Exit Cyber Law Watch Agent"
              >
                <Power className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <span>Exit</span>
              </button>
            )}
          </div>
        </header>

        {/* Sync Banner */}
        {syncBanner && (
          <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-200 text-xs font-bold px-4 py-2 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{syncBanner}</span>
            </div>
            <button onClick={() => setSyncBanner(null)} className="opacity-70 hover:opacity-100 p-0.5 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Compact Luxury KPI Telemetry Strip (Shorter & Tighter Alignment) */}
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Ingested"
            value={documents.length.toString()}
            subtitle="Judgments, Circulars & Media"
            accent="blue"
            icon={<FileText className="h-4 w-4 text-blue-600 dark:text-cyan-400" />}
          />
          <StatCard
            title="Critical P0 Alerts"
            value={documents.filter((d) => d.classification?.relevance_score === "P0").length.toString()}
            subtitle="Immediate Action Required"
            accent="rose"
            icon={<AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400" />}
          />
          <StatCard
            title="Matched to Matters"
            value={documents
              .filter(
                (d) => getMatchedMatters(d.classification?.tags || d.classification?.tags_json || []).length > 0
              )
              .length.toString()}
            subtitle="Linked to Firm CMS Files"
            accent="indigo"
            icon={<Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />}
          />
          <StatCard
            title="Pending Validation"
            value={documents.filter((d) => d.status !== "REVIEWED").length.toString()}
            subtitle="Awaiting Advocate Sign-off"
            accent="amber"
            icon={<CheckSquare className="h-4 w-4 text-amber-600 dark:text-amber-400" />}
          />
        </div>

        {/* Elevated Liquid Glass Command Filter Bar */}
        <div className="relative z-30 ios-glass px-3.5 py-2.5 rounded-3xl flex flex-col lg:flex-row gap-2.5 justify-between items-stretch lg:items-center">
          <div className="flex flex-1 items-center gap-2 lg:max-w-md">
            <div className="relative w-full">
              <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search rulings, Sec 102 CrPC, BNSS 106, RBI, CERT-In..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-14 py-2 ios-glass-sub rounded-full text-xs font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/35 dark:focus:ring-cyan-400/40 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white ios-glass-pill px-2 py-0.5 rounded-full cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-between lg:justify-end">
            <div className="flex items-center gap-2 flex-wrap">
              <PremiumDropdown
                value={filterPriority}
                onChange={setFilterPriority}
                options={PRIORITY_OPTIONS}
                icon={<SlidersHorizontal className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" />}
              />

              <PremiumDropdown
                value={filterAuthority}
                onChange={setFilterAuthority}
                options={AUTHORITY_OPTIONS}
                icon={<Building2 className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />}
                className="min-w-[185px]"
              />

              <PremiumDropdown
                value={filterDate}
                onChange={setFilterDate}
                options={DATE_OPTIONS}
                icon={<Calendar className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
                align="right"
              />

              <PremiumDropdown
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
                icon={<ArrowUpDown className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />}
                align="right"
              />

              {(hasActiveFilters || sortBy !== "INGESTED") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setFilterPriority("ALL");
                    setFilterAuthority("ALL");
                    setFilterDate("ALL");
                    setSortBy("INGESTED");
                  }}
                  className="text-[11px] font-bold text-rose-600 dark:text-rose-300 ios-glass-pill hover:bg-rose-500/15 px-3 py-1.5 rounded-full transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>

            <div className="flex ios-glass-sub p-1 rounded-full shrink-0">
              <button
                onClick={() => setDisplayView("cards")}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  displayView === "cards"
                    ? "ios-glass-pill text-blue-700 dark:text-cyan-300"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Cards
              </button>
              <button
                onClick={() => setDisplayView("table")}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  displayView === "table"
                    ? "ios-glass-pill text-blue-700 dark:text-cyan-300"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <ListOrdered className="h-3.5 w-3.5" /> Audit Ledger
              </button>
            </div>
          </div>
        </div>

        {/* Main Workspace Content */}
        {displayView === "cards" ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-7">
            {/* Live Regulatory Stream */}
            <div className="lg:col-span-4 rounded-3xl ios-glass overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-white/50 dark:border-white/10 bg-white/30 dark:bg-white/[0.03] flex flex-wrap justify-between items-center gap-2">
                <div>
                  <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    Live Regulatory & Case Law Stream
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Showing {filteredDocs.length} cyber law instruments.
                  </p>
                </div>

                <div className="flex gap-1.5 items-center ios-glass-pill px-2.5 py-1 rounded-full text-[10px] font-bold">
                  <span className="text-rose-700 dark:text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded-full">
                    P0: CRITICAL
                  </span>
                  <span className="text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full">
                    P1: HIGH
                  </span>
                  <span className="text-blue-700 dark:text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                    P2: INFO
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 space-y-3 max-h-[780px] overflow-y-auto">
                {filteredDocs.map((doc, idx) => {
                  const tags = doc.classification?.tags || doc.classification?.tags_json || [];
                  const matched = getMatchedMatters(tags);
                  return (
                    <div
                      key={doc.id}
                      draggable
                      onDragStart={(e) => handleDocDragStart(e, doc)}
                      onDragEnd={handleDocDragEnd}
                      onClick={() => {
                        setSelectedDoc(doc);
                        setViewMode("pdf");
                      }}
                      className={`cursor-pointer transition-opacity ${
                        draggedDoc?.id === doc.id ? "opacity-60" : ""
                      }`}
                      title="Click to inspect, or drag onto Copilot for deep AI analysis"
                    >
                      <EnhancedFeedItem
                        doc={doc}
                        tags={tags}
                        matchedMatters={matched}
                        index={idx + 1}
                        isNew={isRecentlyAdded(doc)}
                        onAnalyzeInCopilot={(d) => handleAnalyzeDocInCopilot(d)}
                      />
                    </div>
                  );
                })}
                {filteredDocs.length === 0 && (
                  <div className="text-center p-10 bg-white dark:bg-[#10182B] rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                      No developments match your search criteria.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setFilterPriority("ALL");
                        setFilterAuthority("ALL");
                        setFilterDate("ALL");
                      }}
                      className="mt-2 text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
                    >
                      Reset filters
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Active Matters Impact Map */}
            <div className="lg:col-span-3 rounded-3xl ios-glass overflow-hidden flex flex-col">
              <div className="px-5 py-3.5 border-b border-white/50 dark:border-white/10 bg-white/30 dark:bg-white/[0.03]">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Active Matters Impact Map
                  </h2>
                  <span className="text-[10px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-extrabold px-2.5 py-0.5 rounded-full border border-indigo-400/30">
                    CMS Live Sync
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Authoritative rulings mapped to active client files.
                </p>
              </div>

              <div className="p-4 space-y-3.5 flex-1 overflow-y-auto max-h-[780px]">
                {ACTIVE_MATTERS.map((matter) => {
                  const matchingDocs = documents.filter((d) => {
                    const dTags = d.classification?.tags || d.classification?.tags_json || [];
                    return matter.tags.some((t) => dTags.includes(t));
                  });

                  return (
                    <div
                      key={matter.id}
                      className="ios-glass-card rounded-2xl p-4 hover:border-blue-400/50 dark:hover:border-cyan-400/40 transition-all"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-500/30 px-2 py-0.5 rounded-md">
                            {matter.id}
                          </span>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1.5">
                            {matter.title}
                          </h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                            {matter.client} • {matter.court}
                          </p>
                        </div>
                        <span className="text-[11px] font-extrabold text-slate-800 dark:text-cyan-200 bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-lg shrink-0 tabular-nums">
                          {matter.disputed_amount}
                        </span>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                          <span>Matched Rulings ({matchingDocs.length})</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">Action Ready</span>
                        </p>
                        <div className="space-y-1.5">
                          {matchingDocs.slice(0, 2).map((mdoc) => (
                            <div
                              key={`m-${mdoc.id}`}
                              onClick={() => {
                                setSelectedDoc(mdoc);
                                setViewMode("pdf");
                              }}
                              className="text-xs p-2 bg-slate-50 dark:bg-[#0B1120] rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-[#14203B] hover:border-blue-300 dark:hover:border-cyan-500/40 cursor-pointer flex items-center justify-between group transition-colors"
                            >
                              <span className="truncate font-semibold text-slate-800 dark:text-slate-200 pr-2 group-hover:text-blue-700 dark:group-hover:text-cyan-300">
                                {mdoc.title}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded shrink-0 ${
                                  (mdoc.classification?.relevance_score || "P0") === "P0"
                                    ? "bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300"
                                    : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300"
                                }`}
                              >
                                {mdoc.classification?.relevance_score || "P1"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Structured iOS Liquid Glass Audit Ledger Table */
          <div className="ios-glass rounded-3xl overflow-hidden">
            <div className="px-5 py-3.5 bg-white/35 dark:bg-white/[0.03] border-b border-white/60 dark:border-white/10 flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-blue-600 to-cyan-400 shadow-xs shadow-cyan-400/50"></span>
                <h3 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-white tracking-tight">
                  Regulatory & Precedent Audit Ledger
                </h3>
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium tabular-nums ios-glass-pill px-3 py-1 rounded-full">
                Showing{" "}
                <strong className="text-slate-900 dark:text-white">
                  {filteredDocs.length === 0 ? 0 : startIndex + 1}–{endIndex}
                </strong>{" "}
                of <strong className="text-slate-900 dark:text-white">{filteredDocs.length}</strong> records (Page{" "}
                {currentPage} of {totalPages})
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/40 dark:bg-white/[0.03] text-slate-500 dark:text-slate-300 font-bold uppercase tracking-wider text-[10px] border-b border-white/60 dark:border-white/10">
                  <tr>
                    <th className="py-2.5 pl-4 w-10 text-center">#</th>
                    <th className="py-2.5 px-3">Title & Legal Instrument</th>
                    <th className="py-2.5 px-3">Authority & Registry</th>
                    <th className="py-2.5 px-3">Doc Type</th>
                    <th className="py-2.5 px-3">
                      {sortBy === "PUBLISHED" ? "Published Date" : "Added (Date & Time)"}
                    </th>
                    <th className="py-2.5 px-3">Topic Tags</th>
                    <th className="py-2.5 px-3 text-center">Priority</th>
                    <th className="py-2.5 px-3">Matched Matters</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pr-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-medium text-slate-700 dark:text-slate-300">
                  {paginatedDocs.map((doc, idx) => {
                    const tags = doc.classification?.tags || doc.classification?.tags_json || [];
                    const matched = getMatchedMatters(tags);
                    const isReviewed = doc.status === "REVIEWED";
                    const addedFmt = formatDateTimeIst(doc.retrieval_date || doc.created_at);
                    const pubFmt = doc.publication_date ? formatDateTimeIst(doc.publication_date) : null;
                    const primaryFmt = sortBy === "PUBLISHED" && pubFmt ? pubFmt : addedFmt;
                    const showPubSub = Boolean(pubFmt && pubFmt.date !== addedFmt.date);
                    const isNewItem = isRecentlyAdded(doc);
                    const docPdfUrl = `${getApiBase()}/api/v1/documents/${doc.id}/pdf`;

                    return (
                      <tr
                        key={`tbl-${doc.id}`}
                        draggable
                        onDragStart={(e) => handleDocDragStart(e, doc)}
                        onDragEnd={handleDocDragEnd}
                        className={`hover:bg-blue-50/40 dark:hover:bg-cyan-950/20 transition-colors cursor-grab active:cursor-grabbing ${
                          draggedDoc?.id === doc.id ? "opacity-55 bg-blue-50/60 dark:bg-cyan-950/30" : ""
                        }`}
                        title="Drag row onto Cyber Watch Copilot to pin & run deep AI case analysis"
                      >
                        <td className="py-2.5 pl-3 text-center font-bold text-slate-400 dark:text-slate-500 tabular-nums">
                          <div className="inline-flex items-center gap-1">
                            <GripVertical
                              className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{startIndex + idx + 1}</span>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100 max-w-[300px]">
                          <div className="flex items-center gap-1.5">
                            {isNewItem && (
                              <span
                                className="px-1.5 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/40 shrink-0"
                                title={`Newly added on ${addedFmt.date} at ${addedFmt.time}`}
                              >
                                NEW
                              </span>
                            )}
                            <div
                              className="truncate cursor-pointer hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
                              onClick={() => {
                                setSelectedDoc(doc);
                                setViewMode("pdf");
                              }}
                              title={doc.title}
                            >
                              {doc.title}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <a
                              href={docPdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              draggable={false}
                              className="text-[10px] font-bold text-blue-600 dark:text-cyan-300 hover:underline flex items-center gap-0.5 bg-blue-50 dark:bg-cyan-500/10 px-1.5 py-0.5 rounded border border-blue-200 dark:border-cyan-500/25 shrink-0"
                              title="Open certified PDF brief in new tab"
                            >
                              <FileText className="h-2.5 w-2.5" /> PDF
                            </a>
                            {doc.original_url && doc.original_url.startsWith("http") && (
                              <a
                                href={doc.original_url}
                                target="_blank"
                                rel="noreferrer"
                                draggable={false}
                                className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline flex items-center gap-0.5 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/25 shrink-0"
                                title={`Open original source URL: ${doc.original_url}`}
                              >
                                <Globe className="h-2.5 w-2.5" /> Source
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAnalyzeDocInCopilot(doc);
                              }}
                              className="text-[10px] font-bold text-indigo-700 dark:text-cyan-200 bg-indigo-50 dark:bg-cyan-500/15 hover:bg-indigo-100 dark:hover:bg-cyan-500/25 px-1.5 py-0.5 rounded border border-indigo-200 dark:border-cyan-500/30 flex items-center gap-0.5 shrink-0 cursor-pointer transition-colors"
                              title="Pin this case into Cyber Watch Copilot for deep AI analysis"
                            >
                              <Sparkles className="h-2.5 w-2.5" /> Ask AI
                            </button>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                            {doc.document_type === "NEWS_ARTICLE" || doc.document_type === "LEGAL_NEWS" ? (
                              <span className="bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide">
                                NEWS
                              </span>
                            ) : doc.authority.includes("Supreme") ? (
                              <span className="bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide">
                                SC
                              </span>
                            ) : doc.authority.includes("High Court") ? (
                              <span className="bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide">
                                HC
                              </span>
                            ) : (
                              <span className="bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[9px] px-1.5 py-0.5 rounded font-black tracking-wide">
                                REG
                              </span>
                            )}
                            <span className="text-xs truncate" title={doc.authority}>
                              {doc.authority}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 mt-1">
                            {AUTHORITY_PORTALS[doc.authority] && (
                              <a
                                href={AUTHORITY_PORTALS[doc.authority].portalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5 truncate"
                              >
                                <ExternalLink className="h-2.5 w-2.5 shrink-0" />{" "}
                                {AUTHORITY_PORTALS[doc.authority].citationName}
                              </a>
                            )}
                            {EXACT_SOURCE_LINKS[doc.content_hash] && (
                              <a
                                href={EXACT_SOURCE_LINKS[doc.content_hash].articleUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 hover:underline bg-indigo-50 dark:bg-indigo-500/15 px-1.5 py-0.2 rounded border border-indigo-200 dark:border-indigo-500/30 shrink-0"
                              >
                                Kanoon ↗
                              </a>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-bold border uppercase ${
                              doc.document_type === "NEWS_ARTICLE" || doc.document_type === "LEGAL_NEWS"
                                ? "bg-violet-50/80 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {(doc.document_type || "DOCUMENT").replace(/_/g, " ")}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] tabular-nums">
                          <div className="text-slate-700 dark:text-slate-200 font-semibold">
                            {primaryFmt.date}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="h-2.5 w-2.5 opacity-75 shrink-0" />
                            <span>{primaryFmt.time}</span>
                            {showPubSub && sortBy !== "PUBLISHED" && (
                              <span
                                className="ml-1 text-[9px] bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 px-1 rounded"
                                title={`Original article / order date: ${pubFmt?.date}`}
                              >
                                Pub {pubFmt?.date.slice(0, 5)}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap items-center gap-1 max-w-[210px]">
                            {tags.slice(0, 2).map((t: string) => (
                              <span
                                key={t}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSearchQuery(t.replace(/_/g, " "));
                                }}
                                className={`text-[9px] font-bold tracking-wide uppercase px-1.5 py-0.5 rounded border transition-colors cursor-pointer whitespace-nowrap ${getTagBadgeStyle(
                                  t
                                )}`}
                                title={`Filter by tag: ${t.replace(/_/g, " ")}`}
                              >
                                {t.replace(/_/g, " ")}
                              </span>
                            ))}
                            {tags.length > 2 && (
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDoc(doc);
                                  setViewMode("pdf");
                                }}
                                className="text-[9px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 rounded cursor-pointer whitespace-nowrap"
                                title={tags
                                  .slice(2)
                                  .map((t: string) => t.replace(/_/g, " "))
                                  .join(", ")}
                              >
                                +{tags.length - 2} more
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              doc.classification?.relevance_score === "P0"
                                ? "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30"
                                : doc.classification?.relevance_score === "P2"
                                ? "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30"
                                : doc.classification?.relevance_score === "P3"
                                ? "bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-500/30"
                                : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                            }`}
                          >
                            {doc.classification?.relevance_score || "P1"}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {matched.length > 0 ? (
                            <div
                              onClick={() => {
                                setSelectedDoc(doc);
                                setViewMode("pdf");
                              }}
                              className="cursor-pointer group/matter inline-block"
                              title={`Best match: ${matched[0].id} (${matched[0].title}) • Matched tags: ${matched[0].matchedTags
                                .map((t: string) => t.replace(/_/g, " "))
                                .join(", ")}`}
                            >
                              <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 px-2 py-0.5 rounded group-hover/matter:bg-indigo-100 dark:group-hover/matter:bg-indigo-500/25 transition-colors inline-flex items-center gap-1.5">
                                {matched[0].id}
                                <span className="bg-indigo-200/70 dark:bg-indigo-500/30 text-indigo-900 dark:text-indigo-200 px-1 rounded text-[9px] font-black">
                                  {matched.length}
                                </span>
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 dark:text-slate-500 text-[10px]">None</span>
                          )}
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {isReviewed ? (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                              <CheckCircle className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> Reviewed
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-2 py-0.5 rounded">
                              Pending
                            </span>
                          )}
                        </td>

                        <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedDoc(doc);
                              setViewMode("pdf");
                            }}
                            className="ios-btn-primary text-white px-3.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer active:scale-95"
                          >
                            Inspect & Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredDocs.length > 0 && (
              <div className="px-5 py-3 bg-white/35 dark:bg-white/[0.03] border-t border-white/60 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="text-slate-600 dark:text-slate-300 font-medium tabular-nums">
                    Showing <span className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</span>–
                    <span className="font-bold text-slate-900 dark:text-white">{endIndex}</span> of{" "}
                    <span className="font-bold text-slate-900 dark:text-white">{filteredDocs.length}</span> records
                  </div>
                  <div className="flex items-center gap-1 ios-glass-sub rounded-full p-0.5 text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold px-2">Rows:</span>
                    {[10, 20, 50].map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setItemsPerPage(size);
                          setCurrentPage(1);
                        }}
                        className={`px-2.5 py-0.5 rounded-full font-bold transition-all cursor-pointer tabular-nums ${
                          itemsPerPage === size
                            ? "ios-glass-pill text-blue-700 dark:text-cyan-300"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 rounded-full ios-glass-pill text-slate-700 dark:text-slate-200 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all cursor-pointer"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                    .map((p, idx, arr) => (
                      <span key={p} className="flex items-center">
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span className="px-1 text-slate-400">...</span>
                        )}
                        <button
                          onClick={() => setCurrentPage(p)}
                          className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            currentPage === p
                              ? "ios-btn-primary text-white"
                              : "ios-glass-pill text-slate-700 dark:text-slate-200 hover:brightness-105"
                          }`}
                        >
                          {p}
                        </button>
                      </span>
                    ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 rounded-full ios-glass-pill text-slate-700 dark:text-slate-200 hover:brightness-105 disabled:opacity-40 disabled:cursor-not-allowed font-semibold transition-all cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dragging Hint Pill (shown when Copilot is closed while dragging a row/card) */}
      {draggedDoc && !isCopilotOpen && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
            setIsDragOverCopilot(true);
            if (!fabDragTimerRef.current) {
              fabDragTimerRef.current = setTimeout(() => {
                setIsCopilotOpen(true);
              }, 380);
            }
          }}
          onDragLeave={() => {
            setIsDragOverCopilot(false);
            if (fabDragTimerRef.current) {
              clearTimeout(fabDragTimerRef.current);
              fabDragTimerRef.current = null;
            }
          }}
          onDrop={handleCopilotDrop}
          className={`fixed bottom-24 right-6 z-40 px-4 py-2.5 rounded-2xl border-2 border-dashed shadow-xl backdrop-blur-md transition-all flex items-center gap-2 text-xs font-bold ${
            isDragOverCopilot
              ? "bg-blue-600/95 dark:bg-cyan-600/95 text-white border-white scale-105"
              : "bg-white/95 dark:bg-[#0D1322]/95 text-blue-700 dark:text-cyan-300 border-blue-400 dark:border-cyan-400"
          }`}
        >
          <Sparkles className="h-4 w-4 animate-pulse shrink-0" />
          <span>Drop Case onto Copilot for Deep AI Analysis</span>
        </div>
      )}

      {/* Floating Liquid Glass Copilot FAB */}
      <button
        onClick={() => setIsCopilotOpen(!isCopilotOpen)}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
          setIsDragOverCopilot(true);
          if (!isCopilotOpen && !fabDragTimerRef.current) {
            fabDragTimerRef.current = setTimeout(() => {
              setIsCopilotOpen(true);
            }, 350);
          }
        }}
        onDragLeave={() => setIsDragOverCopilot(false)}
        onDrop={handleCopilotDrop}
        className={`fixed bottom-6 right-6 w-14 h-14 ios-btn-primary text-white rounded-full shadow-2xl shadow-blue-500/35 hover:scale-105 active:scale-95 transition-all z-40 flex items-center justify-center cursor-pointer ${
          draggedDoc
            ? "ring-4 ring-cyan-300 dark:ring-cyan-400 scale-110 animate-pulse"
            : "ring-2 ring-white/75 dark:ring-white/25"
        }`}
        title={isCopilotOpen ? "Close Copilot" : "Open or Drop a Case onto Cyber Watch Copilot"}
        aria-label="Toggle Cyber Watch Copilot"
      >
        {isCopilotOpen ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </button>

      {/* Floating iOS Liquid Glass Copilot Window */}
      {isCopilotOpen && (
        <div
          data-testid="copilot-dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
            if (!isDragOverCopilot) setIsDragOverCopilot(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsDragOverCopilot(false);
            }
          }}
          onDrop={handleCopilotDrop}
          className={`fixed bottom-20 right-6 ${
            isCopilotExpanded ? "w-[920px] max-w-[96vw]" : "w-[660px] max-w-[calc(100vw-2rem)]"
          } ios-glass-floating rounded-3xl z-40 flex flex-col overflow-hidden h-[660px] max-h-[86vh] transition-all duration-200 ${
            isDragOverCopilot ? "ring-2 ring-blue-500 dark:ring-cyan-400" : ""
          }`}
        >
          <div className="px-4 py-3.5 bg-gradient-to-r from-blue-600/85 via-indigo-600/85 to-cyan-500/85 dark:from-cyan-500/20 dark:via-blue-600/25 dark:to-indigo-600/25 backdrop-blur-2xl text-white flex justify-between items-center border-b border-white/25 dark:border-white/10 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="bg-white/20 dark:bg-white/10 p-1.5 rounded-xl ring-1 ring-white/30 dark:ring-white/20 backdrop-blur-md">
                <Bot className="h-5 w-5 text-white dark:text-cyan-200" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Cyber Watch Copilot</h3>
                <p className="text-[10px] text-white/85 dark:text-cyan-200/80 font-medium tracking-wide">
                  HYBRID RAG • STATUTORY & JUDICIAL COUNSEL
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setChatHistory([]);
                  setCopilotQuery("");
                  setPinnedCopilotDoc(null);
                }}
                className="text-white/85 hover:text-white p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                title="Reset Consultation"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsCopilotExpanded(!isCopilotExpanded)}
                className="text-white/85 hover:text-white p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                title={isCopilotExpanded ? "Standard Width" : "Expand Width"}
              >
                {isCopilotExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setIsCopilotOpen(false)}
                className="text-white/85 hover:text-white p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="bg-white/40 dark:bg-white/[0.03] border-b border-white/50 dark:border-white/10 px-4 py-1.5 flex items-center justify-between text-[11px] backdrop-blur-md">
            <span className="flex items-center gap-1.5 text-blue-900 dark:text-cyan-300 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              {chatHistory.length > 0 ? (
                <span>Active Consultation • Turn {Math.ceil(chatHistory.length / 2)}</span>
              ) : (
                <span>FTS5 BM25 + Gemini Dense Hybrid RAG</span>
              )}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-300 font-medium hidden sm:inline">
                SC & HC • CERT-In • RBI
              </span>
              {chatHistory.length > 0 && (
                <button
                  onClick={() => {
                    setChatHistory([]);
                    setCopilotQuery("");
                    setPinnedCopilotDoc(null);
                  }}
                  className="text-[10px] text-blue-700 dark:text-cyan-300 hover:underline font-bold cursor-pointer"
                >
                  New Session
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/25 dark:bg-black/20 relative">
            {isDragOverCopilot && (
              <div className="sticky top-0 z-20 mb-2 p-5 rounded-2xl border-2 border-dashed border-blue-500 dark:border-cyan-400 bg-blue-50/95 dark:bg-[#0E1B36]/95 backdrop-blur-sm text-center shadow-lg">
                <div className="flex items-center justify-center gap-2 text-blue-700 dark:text-cyan-300 font-extrabold text-sm">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  Drop Case Here for Deep RAG Analysis
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                  Pins all chunks of this case + retrieves supporting High Court / Supreme Court / RBI precedents.
                </p>
              </div>
            )}

            {chatHistory.length === 0 && (
              <div className="text-center mt-2">
                <div className="bg-blue-100 dark:bg-cyan-500/15 border border-blue-200 dark:border-cyan-500/30 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2.5">
                  <Scale className="h-5 w-5 text-blue-700 dark:text-cyan-300" />
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Verified Statutory & Precedent Counsel
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-[400px] mx-auto">
                  Drag any case from the dashboard into this panel (or click <strong>Ask AI</strong> on any row) for
                  focused analysis, or ask a cross-corpus legal question below.
                </p>
                <div className="mt-4 flex flex-col gap-1.5 text-left">
                  {[
                    {
                      label: "Sec 102 CrPC vs BNSS 106:",
                      text: "Can police freeze an entire bank account under Sec 102 CrPC or BNSS 106?",
                      sub: "Can police freeze an entire operational account?",
                    },
                    {
                      label: "Karnataka HC W.P. 28912/2024:",
                      text: "In Karnataka HC W.P. 28912/2024, what exact disputed amount and operational balance release did the court order for Dr. Kavita Rao's account?",
                      sub: "Exact lien amount & operational balance release",
                    },
                    {
                      label: "SC SLP(Crl) 4419/2026:",
                      text: "What interim bank restitution percentage and filing deadline did the Supreme Court order in SLP(Crl) 4419/2026 for Digital Arrest victims?",
                      sub: "Mandatory 50% bank restitution & filing deadline",
                    },
                    {
                      label: "RBI Zero Liability:",
                      text: "Under RBI Advisory RBI/2026-27/92, within how many hours must a customer report an unauthorized UPI exploit for zero liability?",
                      sub: "Fast UPI exploit notification window",
                    },
                  ].map((item, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => setCopilotQuery(item.text)}
                      className="text-[11px] bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-cyan-500/50 hover:bg-blue-50/40 dark:hover:bg-[#152038] font-medium text-left transition-all shadow-2xs cursor-pointer"
                    >
                      <strong className="text-slate-900 dark:text-cyan-300">{item.label}</strong> {item.sub}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatHistory.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[94%] rounded-2xl p-4 ${
                    msg.role === "user"
                      ? "ios-btn-primary text-white rounded-tr-sm"
                      : "ios-glass-card text-slate-800 dark:text-slate-100 rounded-tl-sm"
                  }`}
                >
                  {msg.role === "user" ? (
                    <div className="space-y-1.5">
                      {msg.attachedTitle && (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold bg-white/15 border border-white/25 px-2 py-0.5 rounded-md w-fit max-w-full">
                          <Pin className="h-3 w-3 shrink-0" />
                          <span className="truncate">Focused Case: {msg.attachedTitle}</span>
                        </div>
                      )}
                      <div className="text-xs font-semibold text-white leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs leading-relaxed prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-200">
                      <ReactMarkdown
                        components={{
                          a: ({ node, ...props }) => (
                            <a
                              {...props}
                              className="text-blue-600 dark:text-cyan-400 hover:underline font-bold"
                              target="_blank"
                              rel="noreferrer"
                            />
                          ),
                          p: ({ node, ...props }) => (
                            <p {...props} className="mb-2 last:mb-0 leading-relaxed" />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul {...props} className="list-disc pl-4 mb-2 space-y-1" />
                          ),
                          code: ({ node, className, children, ...props }) => {
                            const isInline = !className;
                            return isInline ? (
                              <code
                                {...props}
                                className="bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-cyan-300 px-1 py-0.5 rounded text-[11px] font-mono border border-slate-200 dark:border-slate-700 font-semibold"
                              >
                                {children}
                              </code>
                            ) : (
                              <code {...props} className={className}>
                                {children}
                              </code>
                            );
                          },
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  )}

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3.5 pt-3 bg-blue-50/70 dark:bg-[#0A1324] p-3 rounded-xl border border-blue-100 dark:border-cyan-500/20">
                      <p className="text-[10px] font-black text-blue-900 dark:text-cyan-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" /> Certified Judicial PDF
                        Sources:
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {msg.citations.map((cit, cidx) => {
                          const targetHref = cit.pdf_url
                            ? `${getApiBase()}${cit.pdf_url}`
                            : cit.original_url?.startsWith("/")
                            ? `${getApiBase()}${cit.original_url}`
                            : cit.original_url;
                          return (
                            <a
                              key={cidx}
                              href={targetHref}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] bg-white dark:bg-[#111B33] border border-blue-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-cyan-400/60 p-2 rounded-lg flex items-center justify-between gap-2 text-slate-800 dark:text-slate-100 font-semibold group transition"
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span className="bg-blue-600 dark:bg-cyan-600 text-white text-[10px] px-1.5 py-0.5 rounded font-black shrink-0">
                                  [{cidx + 1}]
                                </span>
                                <span className="truncate">{cit.title}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-blue-700 dark:text-cyan-300 font-bold shrink-0 ml-1">
                                <span className="bg-blue-100 dark:bg-cyan-500/20 text-blue-800 dark:text-cyan-200 px-1.5 py-0.5 rounded text-[9px] font-mono">
                                  {(cit.relevance_score * 100).toFixed(0)}%
                                </span>
                                <span>PDF</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {msg.role === "bot" && msg.retrieved_chunks && msg.retrieved_chunks.length > 0 && (
                    <details className="mt-2.5 text-[10px] bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 rounded-lg p-2">
                      <summary className="cursor-pointer font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white select-none flex items-center justify-between">
                        <span>
                          Inspect Retrieved Evidence ({msg.retrieved_chunks.length} chunks •{" "}
                          {msg.retrieval_mode || "hybrid"}
                          {msg.abstained ? " • ABSTAINED" : ""})
                        </span>
                        {typeof msg.confidence === "number" && (
                          <span className="font-mono text-slate-500 dark:text-cyan-300">
                            conf={msg.confidence.toFixed(2)}
                          </span>
                        )}
                      </summary>
                      <div className="mt-2 space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {msg.retrieved_chunks.map((ch: any, chIdx: number) => (
                          <div
                            key={ch.chunk_id || chIdx}
                            className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded p-2 text-[10px]"
                          >
                            <div className="flex items-center justify-between gap-2 font-bold text-slate-800 dark:text-slate-100">
                              <span className="truncate">
                                [E{chIdx + 1}] {ch.title}
                              </span>
                              <span className="font-mono text-[9px] text-blue-700 dark:text-cyan-300 shrink-0">
                                rrf={ch.rrf_score} | cos={ch.dense_score ?? "—"} | bm25={ch.bm25_score ?? "—"}
                              </span>
                            </div>
                            <div className="text-[9px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                              {ch.section_title} • chars {ch.char_start}–{ch.char_end}
                            </div>
                            <p className="text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{ch.excerpt}</p>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-sm p-3.5 shadow-sm flex items-center space-x-2">
                  <div className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-cyan-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                  <span className="text-xs text-slate-500 dark:text-slate-300 font-medium ml-1">
                    Running hybrid retrieval & synthesis...
                  </span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {pinnedCopilotDoc && (
            <div className="px-3 py-2 bg-indigo-50/90 dark:bg-[#0B162C] border-t border-indigo-200/80 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Pin className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-400 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-cyan-300 shrink-0">
                    Pinned Case:
                  </span>
                  <span
                    className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate"
                    title={pinnedCopilotDoc.title}
                  >
                    {pinnedCopilotDoc.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPinnedCopilotDoc(null)}
                  className="text-[10px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white px-1.5 py-0.5 rounded hover:bg-indigo-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  title="Unpin focused case"
                >
                  Unpin ✕
                </button>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  {
                    label: "Counter-Arguments & Caveats",
                    prompt:
                      "What legal limitations, counter-arguments, or evidentiary gaps exist in this pinned case before citing it in court?",
                  },
                  {
                    label: "Compare Precedents",
                    prompt:
                      "How does this pinned document compare against binding High Court / Supreme Court orders and RBI circulars in our corpus?",
                  },
                  {
                    label: "Litigation / Relief Plan",
                    prompt:
                      "Draft concise Section 457 CrPC / BNSS representation arguments grounded in this pinned case and supporting corpus precedents.",
                  },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    disabled={isTyping}
                    onClick={() => executeCopilotQuery(chip.prompt, pinnedCopilotDoc)}
                    className="text-[10px] font-bold bg-white dark:bg-[#111B33] hover:bg-indigo-100 dark:hover:bg-cyan-500/20 text-indigo-700 dark:text-cyan-200 border border-indigo-200 dark:border-cyan-500/30 px-2 py-0.5 rounded-md transition cursor-pointer disabled:opacity-50"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form
            onSubmit={handleAskCopilot}
            className="p-3 bg-white/45 dark:bg-white/[0.03] border-t border-white/60 dark:border-white/10 backdrop-blur-xl flex items-center gap-2"
          >
            <input
              type="text"
              value={copilotQuery}
              onChange={(e) => setCopilotQuery(e.target.value)}
              placeholder={
                pinnedCopilotDoc
                  ? "Ask a follow-up about the pinned case..."
                  : "Ask multi-statutory query, or drag any case here..."
              }
              className="flex-1 ios-glass-sub rounded-full px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/35 dark:focus:ring-cyan-400/40 focus:outline-none"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={isTyping || !copilotQuery.trim()}
              className="ios-btn-primary text-white p-2.5 rounded-full disabled:opacity-50 transition-all cursor-pointer active:scale-95"
              title="Send Legal Query"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Document Inspection & Lawyer Review Modal (iOS Liquid Glass Sheet) */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 dark:bg-black/70 backdrop-blur-md p-2 md:p-6 overflow-y-auto">
          <div className="ios-glass-floating w-full max-w-[1460px] h-[94vh] overflow-hidden flex flex-col rounded-3xl my-auto">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-white/60 dark:border-white/10 flex justify-between items-start bg-white/40 dark:bg-white/[0.03] shrink-0">
              <div className="space-y-1 pr-6 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30">
                    {(selectedDoc.document_type || "LEGAL DOCUMENT").replace(/_/g, " ")}
                  </span>
                  <span
                    className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                      (selectedDoc.classification?.relevance_score || "P1") === "P0"
                        ? "bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30"
                        : selectedDoc.classification?.relevance_score === "P2"
                        ? "bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30"
                        : selectedDoc.classification?.relevance_score === "P3"
                        ? "bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-500/30"
                        : "bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                    }`}
                  >
                    Priority: {selectedDoc.classification?.relevance_score || "P1"}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                    • {selectedDoc.authority}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                  {selectedDoc.title}
                </h2>
                <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400 pt-1.5 flex-wrap">
                  {(() => {
                    const mAdded = formatDateTimeIst(selectedDoc.retrieval_date || selectedDoc.created_at);
                    const mPub = selectedDoc.publication_date
                      ? formatDateTimeIst(selectedDoc.publication_date)
                      : null;
                    return (
                      <span className="flex items-center gap-2 flex-wrap">
                        <span>
                          Added: {mAdded.date} • {mAdded.time}
                        </span>
                        {mPub && mPub.date !== mAdded.date && (
                          <span className="text-slate-400 dark:text-slate-500">
                            (Article Date: {mPub.date})
                          </span>
                        )}
                      </span>
                    );
                  })()}

                  <a
                    href={selectedDocPdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-blue-600 dark:bg-cyan-600 text-white hover:bg-blue-700 dark:hover:bg-cyan-500 px-3 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all shadow-xs"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Certified Brief PDF</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-80" />
                  </a>

                  {selectedDoc.original_url && selectedDoc.original_url.startsWith("http") && (
                    <a
                      href={selectedDoc.original_url}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Original Source Article</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}

                  {AUTHORITY_PORTALS[selectedDoc.authority] && (
                    <a
                      href={AUTHORITY_PORTALS[selectedDoc.authority].portalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Portal: {AUTHORITY_PORTALS[selectedDoc.authority].citationName}</span>
                    </a>
                  )}

                  {EXACT_SOURCE_LINKS[selectedDoc.content_hash] && (
                    <a
                      href={EXACT_SOURCE_LINKS[selectedDoc.content_hash].articleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-indigo-50 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 border border-indigo-200 dark:border-indigo-500/30 px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <span>{EXACT_SOURCE_LINKS[selectedDoc.content_hash].publisher}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAnalyzeDocInCopilot(selectedDoc)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                    title="Pin this case into Cyber Watch Copilot and run deep AI + precedent analysis"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Analyze in Copilot</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedDoc(null);
                  setGeneratedTask(null);
                }}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full p-2 shadow-sm transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 min-h-0 overflow-hidden p-4 sm:p-5 bg-white/15 dark:bg-black/15">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 h-full min-h-0">
                {/* Left Column: Certified Evidence PDF / Extracted Text Viewer */}
                <div className="flex flex-col h-full min-h-0 ios-glass-card rounded-2xl overflow-hidden">
                  <div className="p-3 border-b border-white/60 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] flex justify-between items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-2 px-1">
                      <FileText className="h-4 w-4 text-blue-600 dark:text-cyan-400" />
                      <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                        Source Evidence Viewer
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={selectedDocPdfUrl}
                        download
                        className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1322] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-lg transition-colors"
                        title="Download certified legal brief PDF"
                      >
                        <Download className="h-3 w-3" /> Download
                      </a>
                      <a
                        href={selectedDocPdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-blue-700 dark:text-cyan-300 bg-blue-50 dark:bg-cyan-500/15 hover:bg-blue-100 dark:hover:bg-cyan-500/25 border border-blue-200 dark:border-cyan-500/30 px-2.5 py-1 rounded-lg transition-colors"
                      >
                        <FileText className="h-3 w-3" /> Open PDF ↗
                      </a>
                      <div className="flex bg-slate-200 dark:bg-[#070B14] rounded-lg p-0.5 text-xs border border-slate-300/60 dark:border-slate-800">
                        <button
                          onClick={() => setViewMode("pdf")}
                          className={`px-3 py-1 font-bold rounded-md transition-all cursor-pointer ${
                            viewMode === "pdf"
                              ? "bg-white dark:bg-[#16213A] text-slate-900 dark:text-cyan-300 shadow-xs"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          Official PDF
                        </button>
                        <button
                          onClick={() => setViewMode("text")}
                          className={`px-3 py-1 font-bold rounded-md transition-all cursor-pointer ${
                            viewMode === "text"
                              ? "bg-white dark:bg-[#16213A] text-slate-900 dark:text-cyan-300 shadow-xs"
                              : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          Extracted Text
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 overflow-hidden bg-slate-100 dark:bg-[#070B14] relative flex flex-col">
                    {viewMode === "text" && (
                      <div className="bg-slate-100 dark:bg-[#0E1930] border-b border-slate-200 dark:border-slate-800 px-3 py-1.5 flex items-center justify-between text-xs text-slate-700 dark:text-slate-300 font-medium shrink-0">
                        <span className="text-[11px] font-bold">
                          Extracted Transcript • {selectedDoc.raw_text?.length || 0} chars
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedDoc.raw_text || "");
                            alert("Extracted text copied to clipboard!");
                          }}
                          className="text-blue-700 dark:text-cyan-300 font-bold text-[11px] flex items-center gap-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 px-2 py-0.5 rounded cursor-pointer"
                        >
                          <Copy className="h-3 w-3" /> Copy Text
                        </button>
                      </div>
                    )}
                    <div className="flex-1 relative overflow-hidden">
                      {viewMode === "pdf" ? (
                        <iframe
                          key={`pdf-${selectedDoc.id}`}
                          src={selectedDocPdfUrl}
                          className="w-full h-full border-0 absolute inset-0 bg-white"
                          title="Certified Legal Document PDF"
                        />
                      ) : (
                        <div className="p-5 text-xs text-slate-800 dark:text-slate-200 font-mono leading-relaxed whitespace-pre-wrap h-full overflow-y-auto bg-slate-50 dark:bg-[#070B14] select-text">
                          {selectedDoc.raw_text || "No text could be extracted."}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column: AI Analysis + CMS Matching + Advocate Sign-off */}
                <div className="h-full min-h-0 space-y-4 overflow-y-auto pr-1 pb-4">
                  {/* AI Impact & Analysis */}
                  <div className="ios-glass-card rounded-2xl overflow-hidden">
                    <div className="p-3.5 border-b border-white/60 dark:border-white/10 bg-blue-500/10 dark:bg-cyan-500/10 flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="h-4 w-4 text-blue-700 dark:text-cyan-400" /> AI Impact & Practical Analysis
                      </h3>
                      <span className="text-[11px] font-extrabold text-blue-800 dark:text-cyan-300 bg-blue-100 dark:bg-cyan-500/15 border border-blue-200 dark:border-cyan-500/30 px-2 py-0.5 rounded-md">
                        Confidence: {Math.round((selectedDoc.classification?.confidence || 0.92) * 100)}%
                      </span>
                    </div>

                    <div className="p-4 space-y-3.5 text-xs text-slate-700 dark:text-slate-200">
                      {selectedDoc.impact_note ? (
                        <>
                          <div className="space-y-1">
                            <span className="block font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              What Happened
                            </span>
                            <p className="leading-relaxed ios-glass-sub p-3 rounded-xl text-slate-800 dark:text-slate-200 font-medium">
                              {selectedDoc.impact_note.what_happened}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <span className="block font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Legal Status
                              </span>
                              <div className="p-2.5 ios-glass-sub rounded-xl font-bold text-blue-900 dark:text-cyan-300 text-[11px]">
                                {selectedDoc.impact_note.legal_status || "Binding Precedent"}
                              </div>
                            </div>
                            <div className="space-y-1">
                              <span className="block font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Authority Detail
                              </span>
                              <div
                                className="p-2.5 ios-glass-sub rounded-xl font-bold text-slate-800 dark:text-slate-200 text-[11px] truncate"
                                title={selectedDoc.impact_note.authority_detail}
                              >
                                {selectedDoc.impact_note.authority_detail || selectedDoc.authority}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <span className="block font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              What Changed (Legal Position Shift)
                            </span>
                            <p className="leading-relaxed bg-blue-50/60 dark:bg-blue-950/35 p-3 rounded-xl border border-blue-200/80 dark:border-blue-500/30 text-blue-950 dark:text-blue-100 font-medium">
                              {selectedDoc.impact_note.what_changed ||
                                "Clarifies statutory boundaries for cyber freeze and lien orders."}
                            </p>
                          </div>

                          <div className="space-y-1">
                            <span className="block font-bold text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Practical Relevance
                            </span>
                            <p className="leading-relaxed ios-glass-sub p-3 rounded-xl text-slate-800 dark:text-slate-200 font-medium">
                              {selectedDoc.impact_note.practical_relevance}
                            </p>
                          </div>

                          <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 p-3 rounded-xl">
                            <span className="text-amber-900 dark:text-amber-300 flex items-center font-bold text-xs">
                              <AlertTriangle className="h-4 w-4 mr-1.5 text-amber-600 dark:text-amber-400" /> Caution &
                              Statutory Caveats:
                            </span>
                            <p className="text-amber-900/90 dark:text-amber-200/90 mt-1 leading-relaxed font-medium">
                              {selectedDoc.impact_note.caution}
                            </p>
                          </div>
                        </>
                      ) : (
                        <p className="text-slate-500 dark:text-slate-400 italic p-5 text-center bg-slate-50 dark:bg-[#080D1A] rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                          Impact note is not yet recorded for this instrument.
                        </p>
                      )}

                      <div className="pt-1">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-1.5">
                          Topic Classification
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(selectedDoc.classification?.tags || selectedDoc.classification?.tags_json || []).map(
                            (t: string) => (
                              <span
                                key={t}
                                className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-md border ${getTagBadgeStyle(
                                  t
                                )}`}
                              >
                                {t.replace(/_/g, " ")}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Matched Firm Matters */}
                  <div className="ios-glass-card rounded-2xl overflow-hidden">
                    <div className="p-3.5 border-b border-white/60 dark:border-white/10 bg-indigo-500/10 dark:bg-indigo-500/15 flex justify-between items-start gap-2">
                      <div>
                        <h3 className="text-xs font-bold text-indigo-950 dark:text-white flex items-center gap-1.5">
                          <Briefcase className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> Matched Client
                          Matters
                        </h3>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Firm cases linked by shared legal topic tags — draft an associate action memo below.
                        </p>
                      </div>
                      <span className="text-[10px] bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded font-bold shrink-0">
                        {
                          getMatchedMatters(
                            selectedDoc.classification?.tags || selectedDoc.classification?.tags_json || []
                          ).length
                        }{" "}
                        Matches
                      </span>
                    </div>

                    <div className="p-3.5 space-y-2.5">
                      {getMatchedMatters(
                        selectedDoc.classification?.tags || selectedDoc.classification?.tags_json || []
                      ).map((matter) => (
                        <div
                          key={matter.id}
                          className="p-3 ios-glass-sub rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-black bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 px-1.5 py-0.5 rounded border border-indigo-200/70 dark:border-indigo-500/30">
                                Case File: {matter.id}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                  matter.matchCount >= 2
                                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
                                    : "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
                                }`}
                                title={`Shares ${matter.matchCount} of ${matter.tags.length} tags configured for this case`}
                              >
                                {matter.matchCount >= 2 ? "Strong Match" : "Topic Overlap"} ({matter.matchCount}/
                                {matter.tags.length} tags)
                              </span>
                              <span className="font-bold text-xs text-slate-900 dark:text-white">
                                {matter.title}
                              </span>
                            </div>
                            <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                              Client: {matter.client} • {matter.court}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {matter.summary}
                            </p>
                            <div className="flex items-center gap-1.5 flex-wrap mt-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                Matched on:
                              </span>
                              {matter.matchedTags.map((tag: string) => (
                                <span
                                  key={`${matter.id}-${tag}`}
                                  className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border ${getTagBadgeStyle(
                                    tag
                                  )}`}
                                >
                                  {tag.replace(/_/g, " ")}
                                </span>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={() => handleGenerateCaseTask(matter)}
                            disabled={isGeneratingTask}
                            className="shrink-0 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3 py-1.5 rounded-lg transition shadow-sm cursor-pointer disabled:opacity-50"
                            title={`Analyze how this ruling impacts ${matter.id} and draft an associate action memo`}
                          >
                            {generatingMatterId === matter.id ? "Drafting..." : "Draft Case Action"}
                          </button>
                        </div>
                      ))}
                      {getMatchedMatters(
                        selectedDoc.classification?.tags || selectedDoc.classification?.tags_json || []
                      ).length === 0 && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 italic text-center p-2">
                          No active client matters linked for this tag set.
                        </p>
                      )}
                    </div>
                  </div>

                  {generatedTask && (
                    <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-700/60 rounded-xl p-4 shadow-sm space-y-2">
                      <div className="flex justify-between items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
                          <CheckCircle className="h-4 w-4 shrink-0" /> Proposed Case Action Drafted
                          <span className="text-[10px] font-semibold bg-white/80 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700/50 px-1.5 py-0.5 rounded">
                            {generatedTask.generation_mode === "gemini" ? "AI-Tailored" : "Template Fallback"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded">
                            {generatedTask.task_code} • Pending Approval
                          </span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(
                                `${generatedTask.title}\nTask ID: ${generatedTask.task_code}\n\n${generatedTask.description}`
                              );
                              setCopiedTask(true);
                              setTimeout(() => setCopiedTask(false), 2000);
                            }}
                            className="text-[11px] font-bold flex items-center gap-1 bg-white dark:bg-emerald-900/70 hover:bg-emerald-100 dark:hover:bg-emerald-800 text-emerald-800 dark:text-emerald-100 border border-emerald-300 dark:border-emerald-600/60 px-2 py-0.5 rounded-md transition cursor-pointer"
                            title="Copy associate action memo to clipboard"
                          >
                            <Copy className="h-3 w-3" /> {copiedTask ? "Copied!" : "Copy Action"}
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-950 dark:text-emerald-100 font-medium leading-relaxed whitespace-pre-line">
                        {generatedTask.description}
                      </p>
                    </div>
                  )}

                  {/* Lawyer Validation Form */}
                  {(() => {
                    const sortedReviews = selectedDoc.reviews?.length
                      ? [...selectedDoc.reviews].sort(
                          (a: any, b: any) =>
                            new Date(b.reviewed_at).getTime() - new Date(a.reviewed_at).getTime()
                        )
                      : [];
                    const latestReview = sortedReviews[0] || null;
                    const showForm = !latestReview || isEditingReview;

                    return (
                      <div className="ios-glass-card p-4 sm:p-5 rounded-2xl">
                        <div className="flex items-center justify-between pb-3 border-b border-white/60 dark:border-white/10 mb-3.5">
                          <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wider">
                            <Scale className="h-4 w-4 text-blue-700 dark:text-cyan-400" /> Lawyer Validation & Audit
                            Sign-Off
                          </h3>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500">
                            {sortedReviews.length > 1
                              ? `Human Review Gate • ${sortedReviews.length} revisions`
                              : "Human Review Gate"}
                          </span>
                        </div>

                        {latestReview && (
                          <div className="mb-3.5 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-200 rounded-xl text-xs space-y-1">
                            <div className="font-bold flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5">
                                <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                Validated Sign-Off: {latestReview.reviewer_name}
                              </span>
                              <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                                {new Date(latestReview.reviewed_at).toLocaleDateString("en-IN")}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium">
                              <strong>Decision:</strong> {latestReview.decision?.replace(/_/g, " ")}
                            </p>
                            {latestReview.notes && (
                              <p className="text-[11px] bg-white/80 dark:bg-[#080D1A] p-2 rounded-lg border border-emerald-100 dark:border-slate-800">
                                &ldquo;{latestReview.notes}&rdquo;
                              </p>
                            )}
                          </div>
                        )}

                        {reviewSuccessMsg && (
                          <div className="mb-3.5 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700/50 text-emerald-800 dark:text-emerald-200 rounded-lg text-xs font-bold flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />{" "}
                            {reviewSuccessMsg}
                          </div>
                        )}

                        {!showForm ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewerName(latestReview.reviewer_name || "Raj Poddar");
                                setReviewDecision(latestReview.decision || "APPROVED_TO_KNOWLEDGE_BASE");
                                setReviewNotes(latestReview.notes || "");
                                setIsEditingReview(true);
                              }}
                              className="w-full bg-slate-100 dark:bg-[#131C33] hover:bg-slate-200 dark:hover:bg-[#1A2542] text-slate-800 dark:text-slate-100 py-2.5 rounded-xl font-bold text-xs transition border border-slate-300 dark:border-slate-700 shadow-sm flex justify-center items-center gap-1.5 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" /> Edit Sign-Off
                            </button>
                            <button
                              type="button"
                              onClick={handleGenerateAlert}
                              disabled={isGeneratingAlert}
                              className="w-full bg-blue-600 dark:bg-cyan-600 hover:bg-blue-700 dark:hover:bg-cyan-500 text-white py-2.5 rounded-xl font-bold text-xs transition shadow-sm flex justify-center items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                            >
                              {isGeneratingAlert ? (
                                <>
                                  <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Drafting...
                                </>
                              ) : (
                                <>
                                  <Send className="h-3.5 w-3.5" /> Draft Client Advisory
                                </>
                              )}
                            </button>
                          </div>
                        ) : (
                          <form onSubmit={handleSubmitReview} className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                                  Reviewer Name
                                </label>
                                <input
                                  type="text"
                                  value={reviewerName}
                                  onChange={(e) => setReviewerName(e.target.value)}
                                  className="w-full bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:bg-white dark:focus:bg-[#0B1222] focus:outline-none"
                                  required
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                                  Validation Decision
                                </label>
                                <PremiumDropdown
                                  value={reviewDecision}
                                  onChange={setReviewDecision}
                                  options={REVIEW_DECISION_OPTIONS}
                                  fullWidth
                                  align="right"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase block mb-1">
                                Review Notes & Instructions
                              </label>
                              <textarea
                                rows={2}
                                value={reviewNotes}
                                onChange={(e) => setReviewNotes(e.target.value)}
                                placeholder="Add instructions for associates, citations, or caveats..."
                                className="w-full bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#0B1222] focus:outline-none"
                              />
                            </div>

                            <div className="flex flex-wrap gap-2.5 pt-1">
                              <button
                                type="submit"
                                disabled={isSubmittingReview}
                                className="flex-1 min-w-[160px] bg-blue-600 dark:bg-cyan-600 hover:bg-blue-700 dark:hover:bg-cyan-500 text-white py-2.5 px-3 rounded-xl font-bold text-xs transition shadow-sm flex justify-center items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                              >
                                <CheckCircle className="h-4 w-4" />{" "}
                                {isEditingReview ? "Update Sign-Off" : "Record Lawyer Sign-Off"}
                              </button>
                              {isEditingReview && (
                                <button
                                  type="button"
                                  onClick={() => setIsEditingReview(false)}
                                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl font-bold text-xs transition border border-slate-300 dark:border-slate-700 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={handleGenerateAlert}
                                disabled={isGeneratingAlert}
                                className="flex-1 min-w-[160px] bg-white dark:bg-[#131C33] hover:bg-slate-50 dark:hover:bg-[#1A2542] text-slate-800 dark:text-slate-100 py-2.5 px-3 rounded-xl font-bold text-xs transition border border-slate-300 dark:border-slate-700 shadow-sm flex justify-center items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                              >
                                {isGeneratingAlert ? (
                                  <>
                                    <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Drafting...
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3.5 w-3.5 text-blue-600 dark:text-cyan-400" /> Draft Client
                                    Advisory
                                  </>
                                )}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Client Advisory Email Modal */}
      {generatedAlert && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 dark:bg-black/70 backdrop-blur-md p-4">
          <div className="ios-glass-floating w-full max-w-3xl overflow-hidden flex flex-col rounded-3xl">
            <div className="p-4 border-b border-white/60 dark:border-white/10 bg-blue-500/10 dark:bg-cyan-500/10 flex justify-between items-center">
              <h3 className="font-bold text-blue-900 dark:text-white text-sm flex items-center gap-2">
                <Send className="h-4 w-4 text-blue-600 dark:text-cyan-400" /> Client Advisory Draft
              </h3>
              <button
                onClick={() => setGeneratedAlert(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 bg-slate-50 dark:bg-[#070B14] overflow-y-auto max-h-[70vh]">
              <div className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Subject Line
                  </label>
                  <p className="text-slate-900 dark:text-white font-bold text-sm mt-0.5">
                    {generatedAlert.subject}
                  </p>
                </div>
                <hr className="border-slate-100 dark:border-slate-800" />
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Advisory Body
                  </label>
                  <div className="mt-2 text-xs leading-relaxed prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#080D1A] p-4 rounded-lg border border-slate-100 dark:border-slate-800">
                    <ReactMarkdown>{generatedAlert.body}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2 bg-white dark:bg-[#0D1322]">
              <button
                onClick={() => setGeneratedAlert(null)}
                className="px-3.5 py-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Discard
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `Subject: ${generatedAlert.subject}\n\n${generatedAlert.body}`
                  );
                  alert("Client advisory copied to clipboard!");
                }}
                className="px-4 py-1.5 text-xs font-bold bg-blue-600 dark:bg-cyan-600 text-white hover:bg-blue-700 dark:hover:bg-cyan-500 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" /> Copy to Clipboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gemini API Key Configuration Modal */}
      {isConfigModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 dark:bg-black/70 backdrop-blur-md p-4">
          <div className="ios-glass-floating w-full max-w-2xl overflow-hidden flex flex-col rounded-3xl">
            <div className="p-5 border-b border-white/60 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] text-slate-900 dark:text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500/15 p-2.5 rounded-xl border border-amber-400/30">
                  <Key className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">Gemini API Key & Deployment Setup</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Live AI Diagnostics & Zero-Downtime Key Configuration
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 bg-slate-50/70 dark:bg-[#090E1B] max-h-[75vh] overflow-y-auto">
              <div className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Current Deployment Status
                  </span>
                  {geminiStatus?.configured ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-500/30">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active & Configured
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-500/30">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span> Unconfigured
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-slate-50 dark:bg-[#080D1A] p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">
                      {geminiStatus?.key_source === "browser" ? "Browser Key (Private)" : "Stored Key"}
                    </span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {geminiStatus?.masked_key || "None configured (Offline FTS5 Active)"}
                    </span>
                  </div>
                  <div className="bg-slate-50 dark:bg-[#080D1A] p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">RAG Target Model</span>
                    <span className="font-semibold text-slate-800 dark:text-cyan-300">
                      {geminiStatus?.model || "gemini-3.5-flash-lite"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <label className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center justify-between">
                  <span>
                    {geminiStatus?.app_env === "production"
                      ? "Enter Your Own Gemini API Key (Private Browser Mode)"
                      : "Enter / Rotate Gemini API Key"}
                  </span>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 dark:text-cyan-400 hover:underline flex items-center gap-1 text-[11px] font-semibold"
                  >
                    Google AI Studio <ExternalLink className="h-3 w-3" />
                  </a>
                </label>

                {geminiStatus?.app_env === "production" && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    Your key is stored <strong>only in your browser</strong> and sent securely per request—it is never
                    saved on the server or shared with other visitors.
                  </p>
                )}

                <div className="relative">
                  <input
                    type={showApiKeyText ? "text" : "password"}
                    value={inputApiKey}
                    onChange={(e) => setInputApiKey(e.target.value)}
                    placeholder={
                      geminiStatus?.configured
                        ? "Leave blank to test current key, or paste your Gemini key..."
                        : "Paste your Google AI Studio Gemini API key..."
                    }
                    className="w-full font-mono text-xs pr-10 pl-3.5 py-2.5 bg-slate-50 dark:bg-[#080D1A] border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-[#0B1222] focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKeyText(!showApiKeyText)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  >
                    {showApiKeyText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleValidateKey}
                    disabled={isValidatingKey}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isValidatingKey ? "animate-spin" : ""}`} />
                    {isValidatingKey ? "Validating..." : "Test & Validate Key"}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveKey}
                    disabled={isSavingKey || !inputApiKey.trim()}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    {isSavingKey
                      ? "Saving..."
                      : geminiStatus?.app_env === "production"
                      ? "Save for This Browser"
                      : "Save to Environment"}
                  </button>

                  {browserApiKey && (
                    <button
                      type="button"
                      onClick={handleClearBrowserKey}
                      className="bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-300 border border-slate-200 dark:border-slate-700 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      Clear Browser Key
                    </button>
                  )}
                </div>

                {validationResult && (
                  <div
                    className={`mt-2 p-3.5 rounded-xl border text-xs leading-relaxed ${
                      validationResult.valid
                        ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/50 text-emerald-900 dark:text-emerald-200"
                        : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-700/50 text-rose-900 dark:text-rose-200"
                    }`}
                  >
                    <strong className="block text-sm">
                      {validationResult.valid ? "Gemini API Key Verified" : "Validation Failed"}
                    </strong>
                    <p className="mt-0.5">{validationResult.message || validationResult.error}</p>
                    {validationResult.valid && (
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] font-bold">
                        <span>Latency: {validationResult.latency_ms} ms</span>
                        <span>•</span>
                        <span>Model: {validationResult.model}</span>
                      </div>
                    )}
                  </div>
                )}

                {saveSuccessMsg && (
                  <div className="p-3 bg-blue-50 dark:bg-cyan-950/40 border border-blue-200 dark:border-cyan-700/50 text-blue-900 dark:text-cyan-200 rounded-xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-blue-600 dark:text-cyan-400" />
                    <span>{saveSuccessMsg}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-[#0D1322] border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setIsConfigModalOpen(false)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-5 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive New User Guide & Workflow Modal */}
      {isGuideOpen && (
        <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/50 dark:bg-black/70 backdrop-blur-md p-4">
          <div className="ios-glass-floating w-full max-w-4xl max-h-[88vh] overflow-hidden flex flex-col rounded-3xl">
            <div className="p-5 border-b border-white/60 dark:border-white/10 bg-white/40 dark:bg-white/[0.03] flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/15 dark:bg-cyan-500/15 p-2.5 rounded-xl border border-blue-300/40 dark:border-cyan-400/30">
                  <BookOpen className="h-5 w-5 text-blue-600 dark:text-cyan-400" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Platform Guide — How Cyber Law Watch Agent Works
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    End-to-end guide for legal triage, client case linking, Hybrid RAG Copilot, and human sign-off
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsGuideOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto bg-slate-50/70 dark:bg-[#090E1B] text-xs">
              {/* 4-Step End-to-End Flow */}
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-cyan-300 mb-3">
                  End-to-End Workflow (From Web Scrape to Legal Action)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                      <span className="h-5 w-5 rounded-md bg-blue-600 dark:bg-cyan-600 text-white text-[10px] font-black flex items-center justify-center">
                        1
                      </span>
                      Monitor & Store Articles (Newest First)
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Refresh Feed</strong> (and the hourly background monitor) scrapes High Court, Supreme Court,
                      RBI, CERT-In, and legal news RSS feeds. Articles are saved permanently in local SQLite sorted{" "}
                      <strong>newest-first</strong> and deduplicated by SHA-256 hash — older records are never deleted.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                      <span className="h-5 w-5 rounded-md bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center">
                        2
                      </span>
                      AI Triage & Vector Indexing (Gemini + FTS5)
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Gemini Flash</strong> assigns legal tags, priority (P0/P1/P2), and an{" "}
                      <strong>AI Impact Note</strong>. Then the indexer splits text into section chunks, adds them to{" "}
                      <strong>SQLite FTS5</strong> (exact citations), and stores{" "}
                      <strong>gemini-embedding-001</strong> vectors for semantic search.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                      <span className="h-5 w-5 rounded-md bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center">
                        3
                      </span>
                      Inspect, Link Cases & Lawyer Sign-Off
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Click <strong>Inspect &amp; Review</strong> on any row to view its certified PDF brief or original
                      article, match client files via <strong>Draft Case Action</strong>, generate an email with{" "}
                      <strong>Draft Client Advisory</strong>, and record advocate approval (editable via{" "}
                      <strong>Edit Sign-Off</strong>).
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-xs">
                      <span className="h-5 w-5 rounded-md bg-cyan-600 text-white text-[10px] font-black flex items-center justify-center">
                        4
                      </span>
                      Ask Cyber Watch Copilot (Hybrid RAG)
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      Drag any case row or card directly into the <strong>Cyber Watch Copilot</strong> (or click{" "}
                      <strong>Ask AI</strong>) to pin all of its sections and cross-reference supporting court/RBI
                      precedents, or open the bottom-right chat button for corpus-wide Hybrid RAG search.
                    </p>
                  </div>
                </div>
              </div>

              {/* Plain-English Glossary */}
              <div>
                <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-cyan-300 mb-3">
                  Quick Feature & Badge Reference
                </h4>
                <div className="bg-white dark:bg-[#10182B] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white sm:w-48 shrink-0">
                      Priority (P0 / P1 / P2 / P3)
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      <strong>P0</strong> = Binding Supreme/High Court precedent or mandatory RBI/CERT-In directive;{" "}
                      <strong>P1</strong> = High enforcement SOP or legal court news coverage;{" "}
                      <strong>P2</strong> = Police/fraud press monitoring; <strong>P3</strong> = Opinion &amp; awareness guides.
                    </span>
                  </div>
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white sm:w-48 shrink-0">
                      Case File IDs &amp; Draft Case Action
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      <strong>CY-2024-088 / 104 / 142 / 177</strong> are active firm sample matters auto-matched by
                      shared topic tags. Clicking <strong>Draft Case Action</strong> prepares a pending-approval follow-up
                      task for associates handling that client file.
                    </span>
                  </div>
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white sm:w-48 shrink-0">
                      Official PDF vs Original Article
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      External news sites block browser frame embedding, so <strong>Official PDF</strong> renders a clean
                      certified brief locally while <strong>Original Source Article</strong> opens the publisher link in
                      a new tab.
                    </span>
                  </div>
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white sm:w-48 shrink-0">
                      Lawyer Validation (HITL Safeguard)
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      Human-in-the-Loop gate ensuring every AI classification is verified by counsel before approval.
                      Once signed off, the form locks automatically and can be updated via{" "}
                      <strong>Edit Sign-Off</strong>.
                    </span>
                  </div>
                  <div className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white sm:w-48 shrink-0">
                      API Key Config
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      Validates and stores your Gemini API key (powers AI triage, vector embeddings, Copilot RAG, and
                      Client Advisory drafting). Offline keyword RAG search via SQLite FTS5 still works without a key.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-[#0D1322] border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                onClick={() => setIsGuideOpen(false)}
                className="bg-blue-600 dark:bg-cyan-600 hover:bg-blue-700 dark:hover:bg-cyan-500 text-white px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
              >
                Got It — Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  accent,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
  accent: "blue" | "rose" | "indigo" | "amber";
  icon: React.ReactNode;
}) {
  const iconStyles = {
    blue: "bg-blue-50/80 dark:bg-cyan-500/10 border-blue-200/80 dark:border-cyan-500/25",
    rose: "bg-rose-50/80 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/25",
    indigo: "bg-indigo-50/80 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-500/25",
    amber: "bg-amber-50/80 dark:bg-amber-500/10 border-amber-200/80 dark:border-amber-500/25",
  }[accent];

  const topLine = {
    blue: "border-l-[3px] border-l-blue-600 dark:border-l-cyan-400",
    rose: "border-l-[3px] border-l-rose-600 dark:border-l-rose-400",
    indigo: "border-l-[3px] border-l-indigo-600 dark:border-l-indigo-400",
    amber: "border-l-[3px] border-l-amber-500 dark:border-l-amber-400",
  }[accent];

  return (
    <div
      className={`rounded-3xl ios-glass-card ${topLine} hover:scale-[1.01] transition-all px-4 py-3.5 flex items-center justify-between gap-3`}
    >
      <div className="min-w-0">
        <span className="block tracking-wider text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase truncate">
          {title}
        </span>
        <div className="flex items-baseline gap-2 mt-0.5">
          <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight tabular-nums leading-none">
            {value}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate hidden sm:inline">
            {subtitle}
          </span>
        </div>
      </div>
      <div className={`p-2 rounded-xl border shrink-0 ${iconStyles}`}>{icon}</div>
    </div>
  );
}

function EnhancedFeedItem({
  doc,
  tags,
  matchedMatters,
  index,
  isNew = false,
  onAnalyzeInCopilot,
}: {
  doc: any;
  tags: string[];
  matchedMatters: any[];
  index: number;
  isNew?: boolean;
  onAnalyzeInCopilot?: (doc: any) => void;
}) {
  const score = doc.classification?.relevance_score || "P1";

  const getScoreBadge = (s: string) => {
    if (s === "P0")
      return "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30";
    if (s === "P1")
      return "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30";
    if (s === "P2")
      return "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-500/30";
    return "bg-slate-100 dark:bg-slate-500/20 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-500/30";
  };

  const whatChanged = doc.impact_note?.what_changed || doc.impact_note?.what_happened || "";
  const addedFmt = formatDateTimeIst(doc.retrieval_date || doc.created_at);

  return (
    <div className="p-4 rounded-2xl ios-glass-card hover:border-blue-400/60 dark:hover:border-cyan-400/50 transition-all space-y-2.5 group">
      <div className="flex justify-between items-start gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <GripVertical
            className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 cursor-grab shrink-0"
            aria-hidden="true"
          />
          <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">#{index}</span>
          {isNew && (
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/40">
              NEW
            </span>
          )}
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {(doc.document_type || "DOCUMENT").replace(/_/g, " ")}
          </span>
          {(doc.document_type === "NEWS_ARTICLE" || doc.document_type === "LEGAL_NEWS") && (
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30">
              NEWS
            </span>
          )}
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{doc.authority}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            • {addedFmt.date} {addedFmt.time}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onAnalyzeInCopilot && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAnalyzeInCopilot(doc);
              }}
              className="text-[10px] font-bold text-indigo-700 dark:text-cyan-200 bg-indigo-50 dark:bg-cyan-500/15 hover:bg-indigo-100 dark:hover:bg-cyan-500/25 px-2 py-0.5 rounded-md border border-indigo-200 dark:border-cyan-500/30 flex items-center gap-1 cursor-pointer transition-colors"
              title="Pin and analyze in Cyber Watch Copilot"
            >
              <Sparkles className="h-2.5 w-2.5" /> Ask AI
            </button>
          )}
          <span
            className={`px-2 py-0.5 text-[10px] font-black rounded-md border whitespace-nowrap ${getScoreBadge(
              score
            )}`}
          >
            Priority: {score}
          </span>
        </div>
      </div>

      <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base leading-snug group-hover:text-blue-700 dark:group-hover:text-cyan-300 transition-colors">
        {doc.title}
      </h3>

      {whatChanged && (
        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed bg-slate-50 dark:bg-[#080D1A] p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 font-medium">
          <strong className="text-slate-800 dark:text-cyan-200">Key Proposition:</strong> {whatChanged}
        </p>
      )}

      {matchedMatters.length > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-indigo-800 dark:text-indigo-200 bg-indigo-50/80 dark:bg-indigo-500/15 px-2.5 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-500/30 font-medium">
          <Briefcase className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <span className="truncate">
            <b>Impacts Active Matters:</b>{" "}
            {matchedMatters
              .map((m) => `${m.id} (${m.client.split(" ")[0]} • ${m.matchCount} tag${m.matchCount > 1 ? "s" : ""})`)
              .join(", ")}
          </span>
        </div>
      )}

      <div className="flex gap-1.5 flex-wrap pt-0.5">
        {tags.map((t: string) => (
          <span
            key={t}
            className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border ${getTagBadgeStyle(
              t
            )}`}
          >
            {t.replace(/_/g, " ")}
          </span>
        ))}
      </div>
    </div>
  );
}
