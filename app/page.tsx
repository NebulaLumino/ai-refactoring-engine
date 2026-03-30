"use client";

import { useState } from "react";

const ACCENT = "hsl(45, 70%, 55%)";

export default function Home() {
  const [code, setCode] = useState("");
  const [lang, setLang] = useState("auto");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError("Please paste code to refactor.");
      return;
    }
    setLoading(true);
    setError("");
    setOutput("");
    setCopied(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Refactoring failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-900 font-bold text-sm"
            style={{ background: ACCENT }}
          >
            RF
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">AI Refactoring Engine</h1>
            <p className="text-xs text-gray-400">Code smells detector &amp; cleaner code generator</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Code to Refactor
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Language</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 focus:outline-none focus:border-gray-500 transition-colors"
                >
                  <option value="auto">Auto-detect</option>
                  <option value="typescript">TypeScript</option>
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="rust">Rust</option>
                  <option value="go">Go</option>
                  <option value="java">Java</option>
                  <option value="csharp">C#</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5">
                  Code to Analyze &amp; Refactor
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={"Paste your code here...\n\nExample:\nfunction processUserData(data) {\n  let result = [];\n  for (let i = 0; i < data.length; i++) {\n    if (data[i].active === true) {\n      let user = {}\n      user.name = data[i].firstName + ' ' + data[i].lastName;\n      user.email = data[i].email;\n      user.isActive = true;\n      result.push(user);\n    }\n  }\n  return result;\n}"}
                  rows={10}
                  className="w-full bg-gray-800/60 border border-gray-700 rounded-lg px-3.5 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-gray-500 transition-colors resize-none font-mono"
                />
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-800/40 rounded-lg px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full font-semibold py-3 rounded-lg text-sm text-gray-900 transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: ACCENT }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Analyzing Code...
                  </span>
                ) : (
                  "Analyze &amp; Refactor"
                )}
              </button>
            </form>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
              Refactored Code &amp; Analysis
            </h2>
            <div className="bg-gray-800/40 border border-gray-700 rounded-xl overflow-hidden">
              {output ? (
                <div className="p-5 overflow-auto max-h-[600px]">
                  <pre className="text-sm text-gray-200 whitespace-pre-wrap font-mono leading-relaxed">
                    {output}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                  <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <p className="text-sm">Refactored code will appear here</p>
                </div>
              )}
            </div>

            {output && (
              <button
                onClick={handleCopy}
                className="mt-3 w-full border border-gray-700 text-gray-300 text-sm py-2 rounded-lg hover:bg-gray-800/60 transition-colors"
              >
                {copied ? "Copied!" : "Copy to Clipboard"}
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "🔍", label: "Code smells", desc: "Identifies long methods, duplicated code, tight coupling" },
            { icon: "♻️", label: "Clean refactor", desc: "Idiomatic code in the target language style" },
            { icon: "📝", label: "Inline explanations", desc: "Why each change was made" },
          ].map(({ icon, label, desc }) => (
            <div key={label} className="bg-gray-800/30 border border-gray-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{icon}</div>
              <div className="text-sm font-medium text-gray-200">{label}</div>
              <div className="text-xs text-gray-500 mt-0.5">{desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
