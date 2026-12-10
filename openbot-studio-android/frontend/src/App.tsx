import React, { useEffect, useState } from "react";

const DEFAULT_API = (window as any).openbotDesktop?.apiBaseUrl || "http://127.0.0.1:8420";

type Agent = { id: string; name: string; role: string; provider: string; model: string };
type Task = { id: string; title: string; description: string; assigned_agent_id: string; status: string };
type Message = { id: string; agent_id: string; sender: string; content: string; created_at: string };
type Approval = { id: string; agent_id: string; tool_name: string; arguments_json: string; status: string };
type AuditLog = { id: string; actor: string; action: string; target: string; detail: string; created_at: string };

export default function App() {
  const [apiBase, setApiBase] = useState(() => localStorage.getItem("openbot_api_base") || DEFAULT_API);
  const [apiToken, setApiToken] = useState(() => localStorage.getItem("openbot_api_token") || "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "tasks" | "approvals" | "vault" | "audit" | "pairing">("chat");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [activeAgent, setActiveAgent] = useState<string>("chief-of-staff");
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [audits, setAudits] = useState<AuditLog[]>([]);
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState("gemini");
  const [apiKey, setApiKey] = useState("");
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  function authHeaders(extra: Record<string, string> = {}) {
    return apiToken ? { ...extra, "X-Api-Token": apiToken } : extra;
  }

  async function loadAll() {
    try {
      const opts = { headers: authHeaders() };
      const [a, t, m, ap, au] = await Promise.all([
        fetch(`${apiBase}/api/agents`, opts).then((r) => r.json()),
        fetch(`${apiBase}/api/tasks`, opts).then((r) => r.json()),
        fetch(`${apiBase}/api/messages`, opts).then((r) => r.json()),
        fetch(`${apiBase}/api/approvals`, opts).then((r) => r.json()),
        fetch(`${apiBase}/api/audit`, opts).then((r) => r.json()),
      ]);
      if (Array.isArray(a)) setAgents(a);
      if (Array.isArray(t)) setTasks(t);
      if (Array.isArray(m)) setMessages(m);
      if (Array.isArray(ap)) setApprovals(ap);
      if (Array.isArray(au)) setAudits(au);
    } catch {
      // Host unreachable until paired
    }
  }

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  useEffect(() => {
    loadAll();
    const es = new EventSource(`${apiBase}/api/events`);
    es.onmessage = () => loadAll();
    return () => es.close();
  }, [apiBase, apiToken]);

  async function submitTask(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    await fetch(`${apiBase}/api/tasks`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        title: prompt.slice(0, 60),
        description: prompt,
        assigned_agent_id: activeAgent,
      }),
    });
    setPrompt("");
    loadAll();
  }

  async function decideApproval(id: string, decision: "approved" | "rejected") {
    await fetch(`${apiBase}/api/approvals/${id}`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ decision }),
    });
    loadAll();
  }

  async function saveSecret(e: React.FormEvent) {
    e.preventDefault();
    await fetch(`${apiBase}/api/vault`, {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ provider, api_key: apiKey }),
    });
    setApiKey("");
    alert("Saved encrypted API key to Vault");
  }

  function savePairing(e: React.FormEvent) {
    e.preventDefault();
    localStorage.setItem("openbot_api_base", apiBase.trim());
    localStorage.setItem("openbot_api_token", apiToken.trim());
    loadAll();
    alert("Saved host pairing settings");
  }

  const visibleMessages = messages.filter((m) => m.agent_id === activeAgent);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0f172a", color: "#e2e8f0" }}>
      <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderBottom: "1px solid #1e293b" }}>
        <button onClick={() => setMenuOpen(!menuOpen)} style={{ padding: "6px 10px", background: "#1e293b", color: "#fff", border: "none", borderRadius: 6 }}>
          ☰ Menu
        </button>
        <strong>OpenBot Studio</strong>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {installPrompt && (
            <button
              onClick={async () => {
                installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
              style={{ padding: "5px 10px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 6, fontSize: 12, cursor: "pointer" }}
            >
              Install App
            </button>
          )}
          <span style={{ fontSize: 12, color: "#94a3b8" }}>{tab.toUpperCase()}</span>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>
        <aside
          style={{
            width: 250,
            borderRight: "1px solid #1e293b",
            padding: 14,
            background: "#0f172a",
            display: menuOpen || window.innerWidth >= 768 ? "block" : "none",
            overflowY: "auto",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
            {(["chat", "tasks", "approvals", "vault", "audit", "pairing"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setMenuOpen(false);
                }}
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  background: tab === t ? "#2563eb" : "#1e293b",
                  color: "#fff",
                }}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>AGENTS</div>
          {agents.map((ag) => (
            <div
              key={ag.id}
              onClick={() => {
                setActiveAgent(ag.id);
                setTab("chat");
                setMenuOpen(false);
              }}
              style={{
                padding: 10,
                borderRadius: 8,
                marginBottom: 8,
                cursor: "pointer",
                background: activeAgent === ag.id ? "#1e293b" : "transparent",
                border: "1px solid #334155",
              }}
            >
              <div style={{ fontWeight: 600, fontSize: 14 }}>{ag.name}</div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>{ag.provider} · {ag.model}</div>
            </div>
          ))}
        </aside>

        <main style={{ flex: 1, display: "flex", flexDirection: "column", padding: 16, overflow: "auto" }}>
          {tab === "chat" && (
            <>
              <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
                {visibleMessages.map((m) => (
                  <div key={m.id} style={{ padding: 12, borderRadius: 8, background: m.sender === "user" ? "#1e3a8a" : "#1e293b" }}>
                    <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>{m.sender}</div>
                    <div style={{ whiteSpace: "pre-wrap" }}>{m.content}</div>
                  </div>
                ))}
              </div>
              <form onSubmit={submitTask} style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="สั่งงาน Agent..."
                  style={{ flex: 1, padding: 12, borderRadius: 8, border: "1px solid #334155", background: "#020617", color: "#fff" }}
                />
                <button type="submit" style={{ padding: "0 18px", borderRadius: 8, background: "#2563eb", color: "#fff", border: "none" }}>
                  Send
                </button>
              </form>
            </>
          )}

          {tab === "tasks" && (
            <div>
              <h3>Task Queue</h3>
              {tasks.map((t) => (
                <div key={t.id} style={{ padding: 12, border: "1px solid #334155", borderRadius: 8, marginBottom: 8 }}>
                  <strong>{t.title}</strong> — <span>{t.status}</span> ({t.assigned_agent_id})
                </div>
              ))}
            </div>
          )}

          {tab === "approvals" && (
            <div>
              <h3>Human-in-the-Loop Approvals</h3>
              {approvals.map((ap) => (
                <div key={ap.id} style={{ padding: 12, border: "1px solid #334155", borderRadius: 8, marginBottom: 8 }}>
                  <div><strong>{ap.tool_name}</strong> ({ap.agent_id}) — {ap.status}</div>
                  <pre style={{ fontSize: 12, overflowX: "auto" }}>{ap.arguments_json}</pre>
                  {ap.status === "pending" && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => decideApproval(ap.id, "approved")}>Approve</button>
                      <button onClick={() => decideApproval(ap.id, "rejected")}>Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === "vault" && (
            <form onSubmit={saveSecret} style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
              <h3>Encrypted API Key Vault</h3>
              <select value={provider} onChange={(e) => setProvider(e.target.value)} style={{ padding: 8 }}>
                <option value="gemini">Gemini</option>
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste API Key"
                style={{ padding: 8 }}
              />
              <button type="submit" style={{ padding: 10, background: "#2563eb", color: "#fff", border: "none" }}>Save Key</button>
            </form>
          )}

          {tab === "audit" && (
            <div>
              <h3>Audit Log</h3>
              {audits.map((a) => (
                <div key={a.id} style={{ fontSize: 13, padding: 8, borderBottom: "1px solid #1e293b" }}>
                  [{a.created_at}] <strong>{a.actor}</strong> → {a.action} ({a.target}): {a.detail}
                </div>
              ))}
            </div>
          )}

          {tab === "pairing" && (
            <form onSubmit={savePairing} style={{ maxWidth: 420, display: "flex", flexDirection: "column", gap: 12 }}>
              <h3>Host Pairing (Desktop / Mobile)</h3>
              <input
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                placeholder="http://192.168.1.50:8420"
                style={{ padding: 10 }}
              />
              <input
                type="password"
                value={apiToken}
                onChange={(e) => setApiToken(e.target.value)}
                placeholder="OPENBOT_API_TOKEN"
                style={{ padding: 10 }}
              />
              <button type="submit" style={{ padding: 10, background: "#2563eb", color: "#fff", border: "none" }}>
                Save & Connect
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
