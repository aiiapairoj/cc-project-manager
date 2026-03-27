import { useState, useEffect, useCallback, useRef } from "react";

/* ════════════════════════════════════════════════════════════════════════
   DEFAULT DATA — Claude Code Project Structure (from Cheat Sheet)
   ════════════════════════════════════════════════════════════════════════ */
const DEFAULT_SECTIONS = [
  {
    id: "project-overview", icon: "📦", title: "Project Overview",
    description: "Complete Claude Code workspace with Hooks, MCP Servers, Subagents, and Plugins",
    items: [
      { id: "po-1", title: "CLAUDE.md", desc: "Project memory — conventions, style guide, architecture overview", code: "", tags: ["core", "config"] },
      { id: "po-2", title: ".claude/", desc: "Config & extensions directory — settings, commands, skills", code: "", tags: ["core", "directory"] },
      { id: "po-3", title: "commands/", desc: "Slash commands — review.md, deploy.md, test-sll.md, bootstrap.md", code: "", tags: ["commands"] },
      { id: "po-4", title: "skills/", desc: "Auto-activated skills — code-review, text-writer, security-audit, refactor", code: "", tags: ["skills"] },
      { id: "po-5", title: ".mcp.json", desc: "MCP server configuration — GitHub, PostgresDB, etc.", code: "", tags: ["config", "mcp"] },
      { id: "po-6", title: "agents/", desc: "Subagent definitions — code-reviewer.yml, test-writer.yml, security-auditor.yml, devops-sre.yml", code: "", tags: ["agents"] },
    ],
  },
  {
    id: "key-components", icon: "🔑", title: "Key Components",
    description: "หน่วยหลักที่ประกอบกันเป็น project",
    items: [
      { id: "kc-1", title: "CLAUDE.md → Project Memory", desc: "ไฟล์หลักที่ Claude อ่านเป็นอันดับแรก เก็บ conventions, stack, rules", code: "", tags: ["core"] },
      { id: "kc-2", title: ".claude/ → Config & Extensions", desc: "โฟลเดอร์ settings, slash commands, skills ทั้งหมด", code: "", tags: ["config"] },
      { id: "kc-3", title: "commands/ → Slash Commands", desc: "คำสั่งลัดที่ใช้ใน Claude Code เช่น /review, /deploy", code: "", tags: ["commands"] },
      { id: "kc-4", title: "skills/ → Auto-activated Skills", desc: "ชุด automation ที่ทำงานอัตโนมัติเมื่อ match กับ task", code: "", tags: ["skills"] },
      { id: "kc-5", title: ".mcp.json → MCP Server Config", desc: "กำหนด MCP servers ที่เชื่อมต่อ เช่น GitHub, PostgresDB", code: "", tags: ["mcp"] },
      { id: "kc-6", title: "agents/ → Subagent Definitions", desc: "กำหนด parallel workers เช่น code-reviewer, test-writer", code: "", tags: ["agents"] },
    ],
  },
  {
    id: "claude-md-essentials", icon: "📋", title: "CLAUDE.md Essentials",
    description: "สิ่งที่ต้องมีใน CLAUDE.md",
    items: [
      { id: "ce-1", title: "Project Conventions & Style Guide", desc: "กำหนด coding style, naming conventions, folder structure", code: "## Conventions\n- Use conventional commits\n- Run lint + typecheck before PR", tags: ["conventions"] },
      { id: "ce-2", title: "Tech Stack & Architecture Overview", desc: "ระบุ framework, database, libraries ที่ใช้ทั้งหมด", code: "## Tech Stack\n- Next.js 14, TypeScript, Tailwind\n- Supabase for auth & database", tags: ["architecture"] },
      { id: "ce-3", title: "Testing Requirements & Patterns", desc: "กำหนดว่าต้อง test อะไรบ้าง unit/integration/e2e", code: "## Testing\n- Always write tests before code\n- Min 80% coverage", tags: ["testing"] },
      { id: "ce-4", title: "Git Workflow & Branch Strategy", desc: "กำหนด branching model เช่น trunk-based, gitflow", code: "## Git Workflow\n- Never commit directly to main\n- Feature branches: feat/xxx", tags: ["git"] },
      { id: "ce-5", title: "Security & Compliance Rules", desc: "กฎด้าน security ที่ต้องปฏิบัติตาม", code: "## Security\n- No secrets in code or logs\n- Use parameterized queries only", tags: ["security"] },
      { id: "ce-6", title: "File Naming & Folder Conventions", desc: "กำหนดรูปแบบชื่อไฟล์และโฟลเดอร์", code: "## File Naming\n- Components: PascalCase\n- Utils: camelCase", tags: ["conventions"] },
      { id: "ce-7", title: "Review Checklist Before Commits", desc: "สิ่งที่ต้อง check ก่อน commit ทุกครั้ง", code: "## Pre-commit Checklist\n- [ ] Tests pass\n- [ ] No console.log\n- [ ] Types correct", tags: ["review"] },
    ],
  },
  {
    id: "extension-types", icon: "🧩", title: "Extension Types",
    description: "ประเภทของ extension ที่ใช้ได้ใน Claude Code",
    items: [
      { id: "et-1", title: "Skills", desc: "Auto-activate on task match — executable automation ที่ทำงานเมื่อ pattern ตรง", code: "", tags: ["skills"] },
      { id: "et-2", title: "Hooks", desc: "Lifecycle event scripts — PreToolUse, PostToolUse, SessionStart, etc.", code: "", tags: ["hooks"] },
      { id: "et-3", title: "MCP", desc: "External tool connections — เชื่อมต่อ GitHub, Slack, PostgresDB", code: "", tags: ["mcp"] },
      { id: "et-4", title: "Subagents", desc: "Installed parallel workers — ทำงาน parallel กับ main agent", code: "", tags: ["agents"] },
      { id: "et-5", title: "Agent Teams", desc: "Multi-agent coordination — หลาย agent ทำงานร่วมกัน", code: "", tags: ["agents"] },
      { id: "et-6", title: "Plugins", desc: "Bundled distributable setups — package ที่แจกจ่ายได้", code: "", tags: ["plugins"] },
    ],
  },
  {
    id: "hook-events", icon: "🪝", title: "Hook Events",
    description: "Lifecycle hooks ที่ใช้ควบคุมพฤติกรรม Claude Code",
    items: [
      { id: "he-1", title: "PreToolUse", desc: "Block before execution — ตรวจสอบก่อนที่ tool จะทำงาน", code: '{\n  "matcher": "book",\n  "hooks": [\n    { "type": "command", "command": "sbck-safety.sh" }\n  ]\n}', tags: ["pre", "security"] },
      { id: "he-2", title: "PostToolUse", desc: "Auto lint after writes — ทำ lint อัตโนมัติหลัง write file", code: '{\n  "matcher": "write",\n  "hooks": [\n    { "type": "command", "command": "npm run lint" }\n  ]\n}', tags: ["post", "quality"] },
      { id: "he-3", title: "SessionStart", desc: "Load content on launch — โหลดข้อมูลเมื่อเริ่ม session", code: "", tags: ["session"] },
      { id: "he-4", title: "SessionEnd", desc: "Save session summaries — บันทึก summary เมื่อจบ session", code: "", tags: ["session"] },
      { id: "he-5", title: "PreCommit", desc: "Secret detection — ตรวจจับ secrets ก่อน commit", code: "", tags: ["pre", "security"] },
      { id: "he-6", title: "Notification", desc: "Slack/webhook alerts — ส่ง alert ไปยัง Slack หรือ webhook", code: "", tags: ["notification"] },
    ],
  },
  {
    id: "skill-structure", icon: "🛠", title: "Skill Structure",
    description: "โครงสร้างไฟล์ของ Skill",
    items: [
      { id: "ss-1", title: "SKILL.md", desc: "Instructions & metadata — คำอธิบาย skill, trigger conditions, behavior rules", code: "---\nname: my-skill\ndescription: |\n  What this skill does\n---\n\n# Skill Name\n\nInstructions here...", tags: ["core"] },
      { id: "ss-2", title: "scripts/", desc: "Executable automation — shell scripts, node scripts ที่ skill เรียกใช้", code: "#!/bin/bash\nnpm run lint\nnpm run test", tags: ["automation"] },
      { id: "ss-3", title: "references/", desc: "Docs loaded on demand — เอกสารอ้างอิงที่โหลดเมื่อต้องใช้", code: "", tags: ["docs"] },
      { id: "ss-4", title: "assets/", desc: "Templates & static files — template files, config samples", code: "", tags: ["templates"] },
    ],
  },
  {
    id: "popular-mcp-servers", icon: "🌐", title: "Popular MCP Servers",
    description: "MCP Servers ยอดนิยมที่ใช้กับ Claude Code",
    items: [
      { id: "ms-1", title: "GitHub", desc: "PRs, issues, repos — จัดการ pull requests, issues, repositories", code: '"github": {\n  "type": "stdio",\n  "command": "npx",\n  "args": ["-y", "@anthropic/mcp-github"],\n  "env": { "GITHUB_TOKEN": "${GITHUB_TOKEN}" }\n}', tags: ["git", "essential"] },
      { id: "ms-2", title: "JIRA / Linear", desc: "Ticket workflows — จัดการ tickets, sprints, boards", code: "", tags: ["project-management"] },
      { id: "ms-3", title: "Slack", desc: "Notifications & search — ส่ง notifications, ค้นหา messages", code: "", tags: ["communication"] },
      { id: "ms-4", title: "PostgresDB", desc: "Direct queries — เชื่อมต่อ database query ตรง", code: '"postgres": {\n  "type": "stdio",\n  "command": "npx",\n  "args": ["-y", "@anthropic/mcp-postgres"],\n  "env": { "DATABASE_URL": "${DATABASE_URL}" }\n}', tags: ["database", "essential"] },
      { id: "ms-5", title: "Playwright", desc: "Browser automation — ทดสอบ browser อัตโนมัติ", code: "", tags: ["testing"] },
      { id: "ms-6", title: "Filesystem", desc: "Scoped file access — จำกัดการเข้าถึงไฟล์ใน scope ที่กำหนด", code: "", tags: ["filesystem"] },
    ],
  },
  {
    id: "best-practices", icon: "✅", title: "Best Practices",
    description: "แนวทางปฏิบัติที่ดีสำหรับ Claude Code",
    items: [
      { id: "bp-1", title: "Iterative Development", desc: "Start small, test frequently — เริ่มเล็กๆ ทดสอบบ่อยๆ", code: "", tags: ["development"] },
      { id: "bp-2", title: "Clear Skill Documentation", desc: "Describe skill purpose & usage — เขียนอธิบาย skill ให้ชัดเจน", code: "", tags: ["documentation"] },
      { id: "bp-3", title: "Modular Skill Design", desc: "Break down complex tasks — แยก task ใหญ่เป็นชิ้นเล็กๆ", code: "", tags: ["design"] },
      { id: "bp-4", title: "Secure Secret Handling", desc: "Use environment variables, not code — ใช้ env vars ไม่ฝัง secrets ใน code", code: '"env": {\n  "GITHUB_TOKEN": "${GITHUB_TOKEN}",\n  "DATABASE_URL": "${DATABASE_URL}"\n}', tags: ["security"] },
      { id: "bp-5", title: "Regular Testing & Auditing", desc: "Ensure skills remain reliable — ทดสอบ skills สม่ำเสมอ", code: "", tags: ["testing"] },
    ],
  },
  {
    id: "settings-json", icon: "⚙️", title: "settings.json",
    description: "โครงสร้าง settings.json สำหรับ Claude Code",
    items: [
      { id: "sj-1", title: "permissions", desc: "allow/deny lists — กำหนดสิ่งที่อนุญาตและไม่อนุญาต", code: '"permissions": {\n  "allow": [ "Edit", "Bash(npm run *)" ],\n  "deny": [ "Bash(rm -rf *)" ]\n}', tags: ["permissions"] },
      { id: "sj-2", title: "hooks.PreToolUse", desc: "Hook ก่อน tool ทำงาน — matcher + command", code: '"PreToolUse": [{\n  "matcher": "book",\n  "hooks": [{ "type": "command", "command": "sbck-safety.sh" }]\n}]', tags: ["hooks"] },
      { id: "sj-3", title: "hooks.PostToolUse", desc: "Hook หลัง tool ทำงาน — auto lint, format", code: '"PostToolUse": [{\n  "matcher": "write",\n  "hooks": [{ "type": "command", "command": "npm run lint" }]\n}]', tags: ["hooks"] },
      { id: "sj-4", title: "env", desc: "Environment variables — MAX_THINKING_TOKENS, CLAUDE_AUTOCOMPACT_PCT_OVERRIDE", code: '"env": {\n  "MAX_THINKING_TOKENS": "10000",\n  "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE": "50"\n}', tags: ["env"] },
    ],
  },
  {
    id: "mcp-json", icon: "📡", title: ".mcp.json",
    description: "โครงสร้าง .mcp.json สำหรับเชื่อมต่อ MCP Servers",
    items: [
      { id: "mj-1", title: "GitHub MCP Server", desc: "เชื่อมต่อ GitHub สำหรับ PRs, issues, repos", code: '"github": {\n  "type": "stdio",\n  "command": "npx",\n  "args": ["-y", "@anthropic/mcp-github"],\n  "env": {\n    "GITHUB_TOKEN": "${GITHUB_TOKEN}"\n  }\n}', tags: ["github"] },
      { id: "mj-2", title: "PostgresDB MCP Server", desc: "เชื่อมต่อ PostgreSQL สำหรับ direct queries", code: '"postgres": {\n  "type": "stdio",\n  "command": "npx",\n  "args": ["-y", "@anthropic/mcp-postgres"],\n  "env": {\n    "DATABASE_URL": "${DATABASE_URL}"\n  }\n}', tags: ["database"] },
    ],
  },
  {
    id: "getting-started", icon: "🚀", title: "Getting Started",
    description: "ขั้นตอนเริ่มต้นใช้งาน Claude Code",
    items: [
      { id: "gs-1", title: "Step 1: Install Claude Code", desc: "npm i -g @anthropic-ai/claude-code", code: "npm i -g @anthropic-ai/claude-code", tags: ["install"] },
      { id: "gs-2", title: "Step 2: Navigate & Launch", desc: "cd your project && claude", code: "cd my_project && claude", tags: ["launch"] },
      { id: "gs-3", title: "Step 3: Create CLAUDE.md", desc: "สร้าง CLAUDE.md พร้อม commands และ conventions", code: "touch CLAUDE.md", tags: ["setup"] },
      { id: "gs-4", title: "Step 4: Add Slash Commands", desc: "เพิ่ม slash commands ใน .claude/commands/", code: "mkdir -p .claude/commands\ntouch .claude/commands/review.md", tags: ["commands"] },
      { id: "gs-5", title: "Step 5: Configure MCP", desc: "ตั้งค่า MCP servers ใน .mcp.json", code: "echo '{ \"mcpServers\": {} }' > .mcp.json", tags: ["mcp"] },
      { id: "gs-6", title: "Step 6: Add Skills", desc: "เพิ่ม skills ตาม workflows ที่ต้องการ", code: "mkdir -p .claude/skills/my-skill\ntouch .claude/skills/my-skill/SKILL.md", tags: ["skills"] },
    ],
  },
  {
    id: "context-management", icon: "📊", title: "Context Management",
    description: "การจัดการ context window ให้มีประสิทธิภาพ",
    items: [
      { id: "cm-1", title: "0–60% — Work Normally", desc: "ทำงานปกติ ไม่ต้องกังวล context", code: "", tags: ["normal"] },
      { id: "cm-2", title: "50–70% — Monitor Usage", desc: "เริ่มสังเกตการใช้ context อาจต้อง compact เร็วๆ นี้", code: "", tags: ["monitor"] },
      { id: "cm-3", title: "70–80% — Run Compact", desc: "รัน /compact เพื่อลด context ที่ไม่จำเป็น", code: "/compact", tags: ["compact"] },
      { id: "cm-4", title: "80%+ — Clear Mandatory", desc: "ต้อง clear context ทันที ก่อนจะเกิดปัญหา", code: "/clear", tags: ["critical"] },
    ],
  },
  {
    id: "claude-md-template", icon: "📝", title: "CLAUDE.md Template",
    description: "Template พร้อมใช้สำหรับ CLAUDE.md",
    items: [
      { id: "ct-1", title: "Tech Stack Section", desc: "ระบุ framework, database, libraries ทั้งหมด", code: "## Tech Stack\n- Next.js 14, TypeScript, Tailwind\n- Supabase for auth & database\n- Prisma ORM, tRPC API layer", tags: ["stack"] },
      { id: "ct-2", title: "Conventions Section", desc: "กำหนด coding standards และ rules", code: "## Conventions\n- Always write tests before code\n- Use conventional commits\n- Never commit directly to main\n- Run lint + typecheck before PR", tags: ["conventions"] },
      { id: "ct-3", title: "Architecture Section", desc: "อธิบายโครงสร้างโฟลเดอร์หลัก", code: "## Architecture\n- src/components → React components\n- src/services → Business logic\n- src/utils → Shared helpers", tags: ["architecture"] },
      { id: "ct-4", title: "Security Section", desc: "กฎด้าน security ที่ต้องปฏิบัติ", code: "## Security\n- No secrets in code or logs\n- Validate all user inputs\n- Use parameterized queries only", tags: ["security"] },
    ],
  },
];

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const EMOJIS = ["📦","🔑","📋","🧩","🪝","🛠","🌐","✅","⚙️","📡","🚀","📊","📝","🔒","📁","💡","🎯","🔧","📌","🗂","🧪","📎","🏗","🔍","💾","⚡","🎨","📐","🧰","🤖"];
const STORE_KEY = "ccps-mgr-v2";

async function loadStore() { try { const r = await window.storage.get(STORE_KEY); return r ? JSON.parse(r.value) : null; } catch { return null; } }
async function saveStore(d) { try { await window.storage.set(STORE_KEY, JSON.stringify(d)); } catch {} }

/* ═══════════════════════ MAIN APP ═══════════════════════ */
export default function App() {
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [activeId, setActiveId] = useState(DEFAULT_SECTIONS[0].id);
  const [search, setSearch] = useState("");
  const [globalSearch, setGlobalSearch] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [isMobile, setIsMobile] = useState(false);
  const [itemModal, setItemModal] = useState(null);
  const [sectionModal, setSectionModal] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [showImport, setShowImport] = useState(false);
  const [showGenerate, setShowGenerate] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => { const c = () => setIsMobile(window.innerWidth < 800); c(); window.addEventListener("resize", c); return () => window.removeEventListener("resize", c); }, []);
  useEffect(() => { (async () => { const d = await loadStore(); if (d?.sections) { setSections(d.sections); if (d.viewMode) setViewMode(d.viewMode); } setLoaded(true); })(); }, []);
  useEffect(() => { if (loaded) saveStore({ sections, viewMode }); }, [sections, viewMode, loaded]);

  const toast = useCallback((msg, type = "ok") => { const id = uid(); setToasts(p => [...p, { id, msg, type }]); setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 2800); }, []);
  const copyClip = async (text) => { try { await navigator.clipboard.writeText(text); toast("Copied!"); } catch { toast("Copy failed", "err"); } };

  const curSec = sections.find(s => s.id === activeId);
  const totalItems = sections.reduce((n, s) => n + s.items.length, 0);

  // Search
  const getFiltered = () => {
    const q = search.toLowerCase().trim();
    if (globalSearch) {
      const all = sections.flatMap(s => s.items.map(i => ({ ...i, _sec: s })));
      return q ? all.filter(i => i.title.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q) || i.tags.some(t => t.includes(q))) : all;
    }
    const items = curSec?.items || [];
    return q ? items.filter(i => i.title.toLowerCase().includes(q) || i.desc.toLowerCase().includes(q) || i.tags.some(t => t.includes(q))) : items;
  };
  const filtered = getFiltered();

  // Item CRUD
  const addItem = () => setItemModal({ sectionId: activeId, item: { id: "", title: "", desc: "", code: "", tags: [] } });
  const editItem = (item, secId) => setItemModal({ sectionId: secId || activeId, item: { ...item, tags: [...item.tags] } });
  const saveItem = (secId, item) => {
    setSections(p => p.map(s => { if (s.id !== secId) return s; const ex = s.items.find(i => i.id === item.id); if (ex) return { ...s, items: s.items.map(i => i.id === item.id ? item : i) }; return { ...s, items: [...s.items, { ...item, id: uid() }] }; }));
    setItemModal(null); toast(item.id ? "อัพเดทเรียบร้อย" : "เพิ่มรายการใหม่");
  };
  const delItem = (secId, itemId) => setConfirmModal({ msg: "ลบรายการนี้?", onOk: () => { setSections(p => p.map(s => s.id === secId ? { ...s, items: s.items.filter(i => i.id !== itemId) } : s)); toast("ลบเรียบร้อย"); setConfirmModal(null); } });
  const dupItem = (secId, item) => { setSections(p => p.map(s => s.id === secId ? { ...s, items: [...s.items, { ...item, id: uid(), title: item.title + " (copy)", tags: [...item.tags] }] } : s)); toast("Duplicate เรียบร้อย"); };
  const moveItem = (secId, itemId, dir) => { setSections(p => p.map(s => { if (s.id !== secId) return s; const i = s.items.findIndex(x => x.id === itemId); const n = i + dir; if (n < 0 || n >= s.items.length) return s; const a = [...s.items]; [a[i], a[n]] = [a[n], a[i]]; return { ...s, items: a }; })); };

  // Section CRUD
  const addSec = () => setSectionModal({ id: "", icon: "📁", title: "", description: "", items: [] });
  const editSec = (s) => setSectionModal({ ...s });
  const saveSec = (sec) => { setSections(p => { const ex = p.find(s => s.id === sec.id); if (ex) return p.map(s => s.id === sec.id ? { ...s, icon: sec.icon, title: sec.title, description: sec.description } : s); const ns = { ...sec, id: uid(), items: [] }; setActiveId(ns.id); return [...p, ns]; }); setSectionModal(null); toast(sec.id ? "อัพเดท Section" : "เพิ่ม Section ใหม่"); };
  const delSec = (id) => { const s = sections.find(x => x.id === id); setConfirmModal({ msg: `ลบ "${s?.title}"? (${s?.items.length} items)`, onOk: () => { setSections(p => { const f = p.filter(x => x.id !== id); if (activeId === id && f.length) setActiveId(f[0].id); return f; }); toast("ลบ Section เรียบร้อย"); setConfirmModal(null); } }); };
  const moveSec = (id, dir) => { setSections(p => { const i = p.findIndex(s => s.id === id); const n = i + dir; if (n < 0 || n >= p.length) return p; const a = [...p]; [a[i], a[n]] = [a[n], a[i]]; return a; }); };

  // Export / Import
  const expJSON = () => { const b = new Blob([JSON.stringify(sections, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "claude-code-project.json"; a.click(); toast("Export JSON สำเร็จ!"); };
  const expMD = () => {
    let md = "# Claude Code Project Structure\n\n";
    sections.forEach(s => { md += `## ${s.icon} ${s.title}\n\n> ${s.description}\n\n`; s.items.forEach(it => { md += `### ${it.title}\n\n${it.desc}\n\n`; if (it.code) md += "```\n" + it.code + "\n```\n\n"; if (it.tags.length) md += `Tags: ${it.tags.map(t => "`" + t + "`").join(", ")}\n\n`; }); md += "---\n\n"; });
    const b = new Blob([md], { type: "text/markdown" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "claude-code-project.md"; a.click(); toast("Export MD สำเร็จ!");
  };
  const doImport = (e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = (ev) => { try { const d = JSON.parse(ev.target.result); if (Array.isArray(d) && d[0]?.items) { setSections(d); setActiveId(d[0].id); toast(`Import ${d.length} sections สำเร็จ!`); setShowImport(false); } else toast("รูปแบบไม่ถูกต้อง", "err"); } catch { toast("อ่านไฟล์ไม่ได้", "err"); } }; r.readAsText(f); e.target.value = ""; };
  const doReset = () => setConfirmModal({ msg: "Reset ทั้งหมด? ข้อมูลที่เพิ่มเองจะหายไป", onOk: () => { setSections(DEFAULT_SECTIONS); setActiveId(DEFAULT_SECTIONS[0].id); toast("Reset เรียบร้อย"); setConfirmModal(null); } });

  // Generate
  const genClaude = () => { const s = sections.find(x => x.id === "claude-md-template"); let md = "# Project: My App\n\n"; (s?.items || []).forEach(i => { if (i.code) md += i.code + "\n\n"; }); return md; };
  const genMcp = () => { const s = sections.find(x => x.id === "mcp-json"); let sv = {}; (s?.items || []).forEach(i => { if (i.code) try { Object.assign(sv, JSON.parse("{" + i.code + "}")); } catch {} }); return JSON.stringify({ mcpServers: sv }, null, 2); };
  const genSettings = () => { const s = sections.find(x => x.id === "settings-json"); let o = {}; (s?.items || []).forEach(i => { if (i.code) try { Object.assign(o, JSON.parse("{" + i.code + "}")); } catch {} }); return JSON.stringify(o, null, 2); };
  const dlFile = (c, n) => { const b = new Blob([c], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; a.click(); toast(`Download ${n} สำเร็จ`); };

  return (
    <div style={{ minHeight: "100vh", fontFamily: "'Prompt',sans-serif", color: "#e8e4df", background: "linear-gradient(160deg,#08080d,#0e0e16 40%,#0a0a12)", display: "flex", position: "relative" }}>
      <link href="https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <div style={{ position: "fixed", inset: 0, opacity: .025, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(245,158,11,.4) 1px,transparent 1px),linear-gradient(90deg,rgba(245,158,11,.4) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />

      {/* Mobile overlay */}
      {sideOpen && isMobile && <div onClick={() => setSideOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.55)", zIndex: 60 }} />}

      {/* ═══ SIDEBAR ═══ */}
      <aside style={{ width: 268, height: "100vh", position: "fixed", left: 0, top: 0, zIndex: 70, background: "rgba(12,12,18,.97)", borderRight: "1px solid rgba(245,158,11,.07)", display: "flex", flexDirection: "column", backdropFilter: "blur(20px)", transition: "transform .3s", ...(isMobile ? { transform: sideOpen ? "translateX(0)" : "translateX(-100%)" } : {}) }}>
        <div style={{ padding: "14px 12px 10px", borderBottom: "1px solid rgba(245,158,11,.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#f59e0b,#ea580c)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", fontFamily: "'JetBrains Mono'", boxShadow: "0 0 16px rgba(245,158,11,.25)", flexShrink: 0 }}>CC</div>
            <div><div style={{ fontWeight: 600, fontSize: 13.5, color: "#f5f0eb" }}>Claude Code</div><div style={{ fontSize: 10.5, color: "#6a6560" }}>Project Structure Manager</div></div>
          </div>
          <div style={{ marginTop: 8, padding: "4px 8px", borderRadius: 6, background: "rgba(245,158,11,.06)", fontSize: 10.5, color: "#a08a6a", display: "flex", gap: 8 }}>
            <span>{sections.length} Sections</span><span style={{ color: "#3a3530" }}>•</span><span>{totalItems} Items</span>
          </div>
        </div>

        <nav style={{ flex: 1, overflow: "auto", padding: "4px 5px" }}>
          {sections.map((s, idx) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center" }}>
              <button onClick={() => { setActiveId(s.id); setSideOpen(false); setSearch(""); setGlobalSearch(false); }}
                style={{ display: "flex", alignItems: "center", gap: 7, width: "100%", padding: "8px 9px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12, fontFamily: "inherit", textAlign: "left", transition: ".15s", background: activeId === s.id ? "rgba(245,158,11,.12)" : "transparent", color: activeId === s.id ? "#f5b556" : "#8a8580", borderLeft: activeId === s.id ? "3px solid #f59e0b" : "3px solid transparent", fontWeight: activeId === s.id ? 500 : 400 }}>
                <span style={{ fontSize: 14, width: 20, textAlign: "center", flexShrink: 0 }}>{s.icon}</span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</span>
                <span style={{ fontSize: 9.5, padding: "1px 6px", borderRadius: 8, fontWeight: 500, background: activeId === s.id ? "rgba(245,158,11,.2)" : "rgba(255,255,255,.04)", color: activeId === s.id ? "#f5b556" : "#555" }}>{s.items.length}</span>
              </button>
              {activeId === s.id && <div style={{ display: "flex", flexDirection: "column", gap: 1, marginRight: 3 }}>
                {idx > 0 && <Micro icon="▲" onClick={() => moveSec(s.id, -1)} />}
                {idx < sections.length - 1 && <Micro icon="▼" onClick={() => moveSec(s.id, 1)} />}
              </div>}
            </div>
          ))}
          <button onClick={addSec} style={{ display: "flex", alignItems: "center", gap: 7, width: "100%", padding: "8px 9px", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 12, fontFamily: "inherit", textAlign: "left", color: "#4a4a4a", background: "transparent", borderLeft: "3px solid transparent", marginTop: 3 }}>
            <span style={{ fontSize: 14, width: 20, textAlign: "center" }}>➕</span><span>เพิ่ม Section</span>
          </button>
        </nav>

        <div style={{ padding: "8px 8px 10px", borderTop: "1px solid rgba(245,158,11,.06)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
            <FBtn l="📥 JSON" o={expJSON} /><FBtn l="📄 MD" o={expMD} />
            <FBtn l="📤 Import" o={() => setShowImport(true)} /><FBtn l="🔄 Reset" o={doReset} />
            <button onClick={() => setShowGenerate(true)} style={{ gridColumn: "1/-1", padding: "7px", borderRadius: 6, border: "1px solid rgba(245,158,11,.15)", background: "rgba(245,158,11,.06)", color: "#c8a050", cursor: "pointer", fontSize: 11, fontFamily: "inherit", transition: ".2s" }}>⚡ Generate Files</button>
          </div>
          <div style={{ marginTop: 6, textAlign: "center", fontSize: 9.5, color: "#2a2520" }}>BUGpairoj / AI Pairoj</div>
        </div>
      </aside>

      {/* ═══ MAIN ═══ */}
      <main style={{ flex: 1, minHeight: "100vh", marginLeft: isMobile ? 0 : 268, position: "relative", zIndex: 1 }}>
        <header style={{ position: "sticky", top: 0, zIndex: 30, padding: "9px 16px", background: "rgba(8,8,13,.9)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(245,158,11,.04)", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
            {isMobile && <button onClick={() => setSideOpen(true)} style={{ background: "none", border: "none", color: "#e8e4df", fontSize: 20, cursor: "pointer", padding: 2 }}>☰</button>}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <h1 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "#f5f0eb" }}>
                  {globalSearch ? "🔍 ค้นหาทั้งหมด" : <>{curSec?.icon} {curSec?.title}</>}
                </h1>
                {curSec && !globalSearch && <>
                  <button onClick={() => editSec(curSec)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, opacity: .5 }} title="แก้ไข Section">✏️</button>
                  {sections.length > 1 && <button onClick={() => delSec(curSec.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, opacity: .4 }} title="ลบ Section">🗑</button>}
                </>}
              </div>
              <p style={{ margin: "1px 0 0", fontSize: 11, color: "#5a5550" }}>{globalSearch ? `${filtered.length} รายการ` : curSec?.description}</p>
            </div>
          </div>

          <div style={{ position: "relative", width: isMobile ? "100%" : 200, flexShrink: 0 }}>
            <span style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", fontSize: 12, opacity: .35 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder={globalSearch ? "ค้นหาทุก section..." : "ค้นหา..."} style={{ width: "100%", padding: "6px 28px 6px 28px", borderRadius: 7, background: "rgba(255,255,255,.035)", border: "1px solid rgba(255,255,255,.06)", color: "#e8e4df", fontSize: 12, fontFamily: "inherit", outline: "none" }} />
            {search && <button onClick={() => setSearch("")} style={{ position: "absolute", right: 7, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#6a6560", cursor: "pointer", fontSize: 11 }}>✕</button>}
          </div>

          <div style={{ display: "flex", gap: 5, alignItems: "center", flexShrink: 0 }}>
            <button onClick={() => { setGlobalSearch(!globalSearch); setSearch(""); }} title="ค้นหาทุก section" style={{ width: 32, height: 32, borderRadius: 7, border: "1px solid rgba(255,255,255,.06)", background: globalSearch ? "rgba(245,158,11,.12)" : "rgba(255,255,255,.03)", color: globalSearch ? "#f5b556" : "#6a6560", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>🌐</button>
            <button onClick={() => setViewMode(v => v === "grid" ? "list" : "grid")} title="สลับมุมมอง" style={{ width: 32, height: 32, borderRadius: 7, border: "1px solid rgba(255,255,255,.06)", background: "rgba(255,255,255,.03)", color: "#6a6560", cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{viewMode === "grid" ? "☰" : "⊞"}</button>
            {!globalSearch && <button onClick={addItem} style={{ padding: "6px 14px", borderRadius: 7, border: "none", cursor: "pointer", background: "linear-gradient(135deg,#f59e0b,#ea580c)", color: "#fff", fontWeight: 600, fontSize: 12.5, fontFamily: "inherit", boxShadow: "0 2px 10px rgba(245,158,11,.25)", display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}>+ {!isMobile && "เพิ่มรายการ"}</button>}
          </div>
        </header>

        <div style={{ padding: isMobile ? "14px 10px" : "18px 20px" }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px 20px", color: "#3a3530" }}>
              <div style={{ fontSize: 44, marginBottom: 10, opacity: .2 }}>📭</div>
              <div style={{ fontSize: 13 }}>{search ? `ไม่พบ "${search}"` : "ยังไม่มีรายการ"}</div>
              {!search && !globalSearch && <button onClick={addItem} style={{ marginTop: 14, padding: "8px 20px", borderRadius: 7, border: "none", background: "linear-gradient(135deg,#f59e0b,#ea580c)", color: "#fff", fontWeight: 600, fontSize: 12.5, fontFamily: "inherit", cursor: "pointer" }}>+ เพิ่มรายการแรก</button>}
            </div>
          ) : viewMode === "grid" ? (
            <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fill,minmax(${isMobile ? "280px" : "350px"},1fr))`, gap: 10 }}>
              {filtered.map((item, i) => <Card key={item.id + (item._sec?.id || "")} item={item} i={i} sid={item._sec?.id || activeId} showSec={globalSearch} onEdit={() => editItem(item, item._sec?.id)} onDel={() => delItem(item._sec?.id || activeId, item.id)} onDup={() => dupItem(item._sec?.id || activeId, item)} onUp={() => moveItem(item._sec?.id || activeId, item.id, -1)} onDown={() => moveItem(item._sec?.id || activeId, item.id, 1)} onCopy={copyClip} />)}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {filtered.map((item, i) => <Row key={item.id + (item._sec?.id || "")} item={item} i={i} showSec={globalSearch} onEdit={() => editItem(item, item._sec?.id)} onDel={() => delItem(item._sec?.id || activeId, item.id)} onDup={() => dupItem(item._sec?.id || activeId, item)} onCopy={copyClip} />)}
            </div>
          )}
        </div>
      </main>

      {/* ═══ MODALS ═══ */}
      {itemModal && <ItemMdl d={itemModal} secs={sections} onSave={saveItem} onClose={() => setItemModal(null)} />}
      {sectionModal && <SecMdl d={sectionModal} onSave={saveSec} onClose={() => setSectionModal(null)} />}
      {confirmModal && <Overlay oc={() => setConfirmModal(null)}><div style={MS.box} onClick={e => e.stopPropagation()}>
        <h2 style={{ ...MS.title, color: "#ef4444" }}>⚠️ {confirmModal.msg}</h2>
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 16 }}>
          <button onClick={() => setConfirmModal(null)} style={MS.cancel}>ยกเลิก</button>
          <button onClick={confirmModal.onOk} style={{ ...MS.primary, background: "linear-gradient(135deg,#ef4444,#dc2626)" }}>ยืนยัน</button>
        </div>
      </div></Overlay>}
      {showImport && <Overlay oc={() => setShowImport(false)}><div style={{ ...MS.box, maxWidth: 400 }} onClick={e => e.stopPropagation()}>
        <h2 style={MS.title}>📤 Import JSON</h2>
        <p style={{ fontSize: 12, color: "#7a756f", margin: "0 0 14px" }}>เลือกไฟล์ JSON ที่ export ไว้</p>
        <input type="file" accept=".json" onChange={doImport} style={{ fontSize: 12, color: "#e8e4df" }} />
        <div style={{ marginTop: 16, textAlign: "right" }}><button onClick={() => setShowImport(false)} style={MS.cancel}>ปิด</button></div>
      </div></Overlay>}
      {showGenerate && <GenMdl onDl={dlFile} onCopy={copyClip} claude={genClaude()} mcp={genMcp()} settings={genSettings()} onClose={() => setShowGenerate(false)} />}

      {/* Toasts */}
      <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 9999, display: "flex", flexDirection: "column", gap: 6 }}>
        {toasts.map(t => <div key={t.id} style={{ padding: "8px 16px", borderRadius: 8, fontSize: 12.5, fontWeight: 500, fontFamily: "Prompt", background: t.type === "err" ? "rgba(220,38,38,.92)" : "rgba(16,16,24,.95)", color: t.type === "err" ? "#fff" : "#f5b556", border: `1px solid ${t.type === "err" ? "rgba(220,38,38,.4)" : "rgba(245,158,11,.2)"}`, boxShadow: "0 6px 24px rgba(0,0,0,.4)", animation: "ti .25s ease" }}>{t.type === "err" ? "✕" : "✓"} {t.msg}</div>)}
      </div>

      <style>{`
        @keyframes ti{from{transform:translateY(12px)scale(.97);opacity:0}}
        @keyframes fu{from{transform:translateY(8px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes mi{from{transform:scale(.97);opacity:0}}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(245,158,11,.1);border-radius:2px}
        input:focus,textarea:focus,select:focus{border-color:rgba(245,158,11,.4)!important;outline:none}
        button{font-family:'Prompt',sans-serif}
      `}</style>
    </div>
  );
}

/* ═══ GRID CARD ═══ */
function Card({ item, i, sid, showSec, onEdit, onDel, onDup, onUp, onDown, onCopy }) {
  const [open, setOpen] = useState(false);
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: hov ? "rgba(255,255,255,.032)" : "rgba(255,255,255,.015)", border: `1px solid ${hov ? "rgba(245,158,11,.16)" : "rgba(255,255,255,.045)"}`, borderRadius: 10, overflow: "hidden", transition: ".2s", animation: `fu .3s ease ${i * .025}s both` }}>
      {showSec && item._sec && <div style={{ padding: "3px 12px", background: "rgba(245,158,11,.05)", fontSize: 9.5, color: "#8a7a5a", borderBottom: "1px solid rgba(255,255,255,.025)" }}>📂 {item._sec.title}</div>}
      <div style={{ padding: "12px 12px 6px", display: "flex", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#f5f0eb", fontFamily: "'JetBrains Mono',monospace", wordBreak: "break-word" }}>{item.title}</h3>
          <p style={{ margin: "4px 0 0", fontSize: 11.5, color: "#7a756f", lineHeight: 1.5 }}>{item.desc}</p>
        </div>
        {hov && <div style={{ display: "flex", gap: 2, flexShrink: 0, animation: "fu .12s ease" }}>
          <Tb i="✏️" o={onEdit} /><Tb i="📋" o={onDup} /><Tb i="🗑" o={onDel} c="rgba(220,38,38,.12)" />
        </div>}
      </div>
      {item.tags.length > 0 && <div style={{ padding: "0 12px 6px", display: "flex", gap: 3, flexWrap: "wrap" }}>
        {item.tags.map(t => <span key={t} style={{ fontSize: 9.5, padding: "1px 6px", borderRadius: 4, background: "rgba(245,158,11,.06)", color: "#a08a5a", border: "1px solid rgba(245,158,11,.08)" }}>{t}</span>)}
      </div>}
      {item.code && <>
        <button onClick={() => setOpen(!open)} style={{ width: "100%", padding: "4px 12px", background: "rgba(245,158,11,.025)", border: "none", borderTop: "1px solid rgba(255,255,255,.025)", color: "#7a6a4a", fontSize: 10.5, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ transform: open ? "rotate(90deg)" : "rotate(0)", transition: ".15s", display: "inline-block" }}>▶</span>{open ? "ซ่อน" : "ดู Code"}
        </button>
        {open && <div style={{ padding: "8px 12px 10px", background: "rgba(0,0,0,.22)", borderTop: "1px solid rgba(255,255,255,.02)" }}>
          <pre style={{ margin: 0, fontSize: 10.5, lineHeight: 1.6, fontFamily: "'JetBrains Mono',monospace", color: "#c0a880", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{item.code}</pre>
          <button onClick={() => onCopy(item.code)} style={{ marginTop: 5, padding: "2px 8px", borderRadius: 4, background: "rgba(245,158,11,.07)", border: "1px solid rgba(245,158,11,.12)", color: "#a08a5a", fontSize: 9.5, cursor: "pointer", fontFamily: "inherit" }}>📋 Copy</button>
        </div>}
      </>}
      {hov && !showSec && <div style={{ display: "flex", justifyContent: "center", gap: 3, padding: "2px 0 4px" }}>
        <Micro icon="▲" onClick={onUp} /><Micro icon="▼" onClick={onDown} />
      </div>}
    </div>
  );
}

/* ═══ LIST ROW ═══ */
function Row({ item, i, showSec, onEdit, onDel, onDup, onCopy }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", borderRadius: 8, background: hov ? "rgba(255,255,255,.028)" : "rgba(255,255,255,.01)", border: `1px solid ${hov ? "rgba(245,158,11,.12)" : "rgba(255,255,255,.035)"}`, transition: ".2s", animation: `fu .25s ease ${i * .015}s both` }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: "#f5f0eb", fontFamily: "'JetBrains Mono',monospace" }}>{item.title}</span>
          {showSec && item._sec && <span style={{ fontSize: 9, color: "#5a5550", background: "rgba(255,255,255,.03)", padding: "1px 5px", borderRadius: 3 }}>📂 {item._sec.title}</span>}
          {item.tags.map(t => <span key={t} style={{ fontSize: 8.5, padding: "0px 5px", borderRadius: 3, background: "rgba(245,158,11,.05)", color: "#8a7a5a" }}>{t}</span>)}
        </div>
        <p style={{ margin: "1px 0 0", fontSize: 11, color: "#6a6560", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.desc}</p>
      </div>
      {item.code && <button onClick={() => onCopy(item.code)} style={{ padding: "2px 6px", borderRadius: 4, background: "rgba(245,158,11,.06)", border: "1px solid rgba(245,158,11,.1)", color: "#a08a5a", fontSize: 9.5, cursor: "pointer" }}>📋</button>}
      <div style={{ display: "flex", gap: 2, opacity: hov ? 1 : 0, transition: ".15s" }}>
        <Tb i="✏️" o={onEdit} /><Tb i="📋" o={onDup} /><Tb i="🗑" o={onDel} c="rgba(220,38,38,.12)" />
      </div>
    </div>
  );
}

/* ═══ ITEM MODAL ═══ */
function ItemMdl({ d, secs, onSave, onClose }) {
  const [f, setF] = useState({ ...d.item, tagsStr: d.item.tags.join(", ") });
  const [sec, setSec] = useState(d.sectionId);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const save = () => { if (!f.title.trim()) return; onSave(sec, { ...f, tags: f.tagsStr.split(",").map(t => t.trim()).filter(Boolean) }); };
  return (
    <Overlay oc={onClose}><div style={{ ...MS.box, maxWidth: 520 }} onClick={e => e.stopPropagation()}>
      <h2 style={MS.title}>{f.id ? "✏️ แก้ไขรายการ" : "➕ เพิ่มรายการใหม่"}</h2>
      <Fl l="Section"><select value={sec} onChange={e => setSec(e.target.value)} style={MS.inp}>{secs.map(s => <option key={s.id} value={s.id}>{s.icon} {s.title}</option>)}</select></Fl>
      <Fl l="ชื่อ (Title) *"><input ref={ref} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="เช่น CLAUDE.md, PreToolUse..." style={MS.inp} /></Fl>
      <Fl l="คำอธิบาย"><textarea value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} placeholder="อธิบายรายการนี้..." rows={3} style={{ ...MS.inp, resize: "vertical" }} /></Fl>
      <Fl l="Code / Config"><textarea value={f.code} onChange={e => setF({ ...f, code: e.target.value })} placeholder="code snippet, config, command..." rows={5} style={{ ...MS.inp, resize: "vertical", fontFamily: "'JetBrains Mono',monospace", fontSize: 11.5 }} /></Fl>
      <Fl l="Tags (comma separated)"><input value={f.tagsStr} onChange={e => setF({ ...f, tagsStr: e.target.value })} placeholder="core, config, security" style={MS.inp} /></Fl>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <button onClick={onClose} style={MS.cancel}>ยกเลิก</button>
        <button onClick={save} disabled={!f.title.trim()} style={{ ...MS.primary, opacity: f.title.trim() ? 1 : .4 }}>💾 บันทึก</button>
      </div>
    </div></Overlay>
  );
}

/* ═══ SECTION MODAL ═══ */
function SecMdl({ d, onSave, onClose }) {
  const [f, setF] = useState({ ...d });
  const save = () => { if (f.title.trim()) onSave(f); };
  return (
    <Overlay oc={onClose}><div style={{ ...MS.box, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
      <h2 style={MS.title}>{f.id ? "✏️ แก้ไข Section" : "📁 เพิ่ม Section ใหม่"}</h2>
      <Fl l="Icon">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {EMOJIS.map(e => <button key={e} onClick={() => setF({ ...f, icon: e })} style={{ width: 34, height: 34, borderRadius: 7, border: `2px solid ${f.icon === e ? "#f59e0b" : "rgba(255,255,255,.05)"}`, background: f.icon === e ? "rgba(245,158,11,.12)" : "rgba(255,255,255,.02)", fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>{e}</button>)}
        </div>
      </Fl>
      <Fl l="ชื่อ Section *"><input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="My Section" style={MS.inp} autoFocus /></Fl>
      <Fl l="คำอธิบาย"><input value={f.description} onChange={e => setF({ ...f, description: e.target.value })} placeholder="อธิบายสั้นๆ" style={MS.inp} /></Fl>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 18 }}>
        <button onClick={onClose} style={MS.cancel}>ยกเลิก</button>
        <button onClick={save} disabled={!f.title.trim()} style={{ ...MS.primary, opacity: f.title.trim() ? 1 : .4 }}>💾 บันทึก</button>
      </div>
    </div></Overlay>
  );
}

/* ═══ GENERATE MODAL ═══ */
function GenMdl({ onDl, onCopy, claude, mcp, settings, onClose }) {
  const [tab, setTab] = useState("claude");
  const tabs = [{ id: "claude", l: "📋 CLAUDE.md" }, { id: "mcp", l: "📡 .mcp.json" }, { id: "settings", l: "⚙️ settings.json" }];
  const content = tab === "claude" ? claude : tab === "mcp" ? mcp : settings;
  const fname = tab === "claude" ? "CLAUDE.md" : tab === "mcp" ? ".mcp.json" : "settings.json";
  return (
    <Overlay oc={onClose}><div style={{ ...MS.box, maxWidth: 600 }} onClick={e => e.stopPropagation()}>
      <h2 style={MS.title}>⚡ Generate Config Files</h2>
      <p style={{ fontSize: 11, color: "#6a6560", margin: "-6px 0 14px" }}>สร้างไฟล์จากข้อมูลใน sections — พร้อมใช้จริง</p>
      <div style={{ display: "flex", gap: 3, marginBottom: 12 }}>
        {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, padding: "7px 0", borderRadius: 7, border: "none", cursor: "pointer", fontSize: 11.5, fontFamily: "inherit", background: tab === t.id ? "rgba(245,158,11,.12)" : "rgba(255,255,255,.025)", color: tab === t.id ? "#f5b556" : "#6a6560", fontWeight: tab === t.id ? 600 : 400 }}>{t.l}</button>)}
      </div>
      <div style={{ background: "rgba(0,0,0,.28)", borderRadius: 8, padding: 14, maxHeight: 260, overflow: "auto", border: "1px solid rgba(255,255,255,.04)" }}>
        <pre style={{ margin: 0, fontSize: 11, fontFamily: "'JetBrains Mono',monospace", color: "#c0a880", whiteSpace: "pre-wrap", lineHeight: 1.55 }}>{content}</pre>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
        <button onClick={() => onCopy(content)} style={{ ...MS.cancel, flex: 1 }}>📋 Copy</button>
        <button onClick={() => onDl(content, fname)} style={{ ...MS.primary, flex: 1 }}>💾 Download {fname}</button>
      </div>
      <div style={{ marginTop: 10, textAlign: "right" }}><button onClick={onClose} style={{ ...MS.cancel, fontSize: 11 }}>ปิด</button></div>
    </div></Overlay>
  );
}

/* ═══ SHARED ═══ */
function Overlay({ children, oc }) { return <div onClick={oc} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 14, backdropFilter: "blur(3px)" }}>{children}</div>; }
function Fl({ l, children }) { return <div style={{ marginBottom: 12 }}><label style={{ display: "block", marginBottom: 5, fontSize: 11.5, fontWeight: 500, color: "#8a8580" }}>{l}</label>{children}</div>; }
function Tb({ i, o, c }) { return <button onClick={o} style={{ width: 26, height: 26, borderRadius: 5, border: "1px solid rgba(255,255,255,.05)", background: c || "rgba(255,255,255,.03)", cursor: "pointer", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>{i}</button>; }
function Micro({ icon, onClick }) { return <button onClick={onClick} style={{ width: 16, height: 14, borderRadius: 2, border: "none", background: "rgba(255,255,255,.05)", cursor: "pointer", fontSize: 7, color: "#6a6560", display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</button>; }
function FBtn({ l, o }) { return <button onClick={o} style={{ padding: "6px", borderRadius: 5, border: "1px solid rgba(255,255,255,.05)", background: "rgba(255,255,255,.02)", color: "#6a6560", cursor: "pointer", fontSize: 10.5, fontFamily: "inherit" }}>{l}</button>; }

const MS = {
  box: { background: "linear-gradient(180deg,#16161f,#111118)", borderRadius: 14, padding: 22, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", border: "1px solid rgba(245,158,11,.08)", boxShadow: "0 16px 50px rgba(0,0,0,.5)", animation: "mi .2s ease" },
  title: { margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#f5b556" },
  inp: { width: "100%", padding: "8px 11px", borderRadius: 7, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", color: "#e8e4df", fontSize: 12.5, fontFamily: "'Prompt',sans-serif", lineHeight: 1.5 },
  cancel: { padding: "8px 18px", borderRadius: 7, border: "1px solid rgba(255,255,255,.07)", background: "transparent", color: "#8a8578", cursor: "pointer", fontSize: 12.5, fontFamily: "inherit" },
  primary: { padding: "8px 22px", borderRadius: 7, border: "none", background: "linear-gradient(135deg,#f59e0b,#ea580c)", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 12.5, fontFamily: "inherit", boxShadow: "0 2px 10px rgba(245,158,11,.22)" },
};