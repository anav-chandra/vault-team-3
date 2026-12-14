"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const SLIDES = [
  "1. Vault Overview",
  "2. Lock New Idea",
  "3. Live Vault",
  "4. Top Ideas",
  "5. Simulator",
  "6. Vault Rules",
];

export default function IdeaVaultSlides() {
  const [slide, setSlide] = useState(0);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [baseValue, setBaseValue] = useState(100);
  const [inflationRate, setInflationRate] = useState(5);
  const [simBase, setSimBase] = useState(500);
  const [simRate, setSimRate] = useState(8);
  const [simPeriods, setSimPeriods] = useState(10);

  const loadIdeas = async () => {
    const { data } = await supabase
      .from("ideas")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setIdeas(data);
  };

  useEffect(() => {
    loadIdeas();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") setSlide((s) => Math.min(5, s + 1));
      if (e.key === "ArrowLeft") setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await supabase.from("ideas").insert([
      { title, description, base_value: Number(baseValue), inflation_rate: Number(inflationRate) },
    ]);
    setTitle("");
    setDescription("");
    await loadIdeas();
    setSlide(2);
  };

  const inflateIdea = async (idea: any) => {
    await supabase
      .from("ideas")
      .update({ boosts: (idea.boosts || 0) + 1 })
      .eq("id", idea.id);
    loadIdeas();
  };

  const calcValue = (idea: any) => {
    const days = Math.max(0, (Date.now() - new Date(idea.created_at).getTime()) / 86400000);
    return idea.base_value * Math.pow(1 + idea.inflation_rate / 100, days + (idea.boosts || 0));
  };

  const totalVaultValue = ideas.reduce((sum, item) => sum + calcValue(item), 0);
  const sortedIdeas = [...ideas].sort((a, b) => calcValue(b) - calcValue(a));
  const simResult = (simBase * Math.pow(1 + simRate / 100, simPeriods)).toFixed(2);

  return (
    <main className="min-h-screen flex flex-col justify-between max-w-4xl mx-auto p-6">
      <nav className="flex flex-wrap gap-2 border-b pb-4">
        {SLIDES.map((label, i) => (
          <button
            key={label}
            onClick={() => setSlide(i)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              slide === i ? "bg-black text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      <section className="my-8 flex-1 flex flex-col justify-center">
        {slide === 0 && (
          <div className="text-center space-y-6 py-10">
            <span className="px-3 py-1 text-xs font-semibold bg-green-100 text-green-800 rounded-full">
              SLIDE 1 OF 6 • WELCOME
            </span>
            <h1 className="text-4xl font-bold">Idea Vault Inflation</h1>
            <p className="text-gray-600 max-w-xl mx-auto">
              Lock your best ideas into the vault and watch their valuation compound over time and community boosts.
            </p>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-4">
              <div className="p-4 border rounded-xl">
                <div className="text-sm text-gray-500">Total Locked Ideas</div>
                <div className="text-2xl font-bold mt-1">{ideas.length}</div>
              </div>
              <div className="p-4 border rounded-xl">
                <div className="text-sm text-gray-500">Total Vault Value</div>
                <div className="text-2xl font-bold text-green-600 mt-1">₹{totalVaultValue.toFixed(2)}</div>
              </div>
            </div>
            <button onClick={() => setSlide(1)} className="px-6 py-3 bg-black text-white rounded-lg">
              Start Locking Ideas →
            </button>
          </div>
        )}

        {slide === 1 && (
          <div className="max-w-xl mx-auto w-full space-y-4">
            <span className="text-xs font-semibold text-gray-400">SLIDE 2 OF 6 • CREATE</span>
            <h2 className="text-2xl font-bold">Lock a New Idea Into the Vault</h2>
            <form onSubmit={addIdea} className="p-5 border rounded-xl space-y-4">
              <input
                className="w-full p-2.5 border rounded-lg"
                placeholder="Idea title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <textarea
                className="w-full p-2.5 border rounded-lg"
                rows={3}
                placeholder="Describe your idea..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <div className="flex gap-4">
                <label className="flex-1 text-sm">
                  Starting Value (₹)
                  <input
                    type="number"
                    className="w-full p-2 border rounded-lg mt-1"
                    value={baseValue}
                    onChange={(e) => setBaseValue(Number(e.target.value))}
                  />
                </label>
                <label className="flex-1 text-sm">
                  Inflation Rate (%)
                  <input
                    type="number"
                    className="w-full p-2 border rounded-lg mt-1"
                    value={inflationRate}
                    onChange={(e) => setInflationRate(Number(e.target.value))}
                  />
                </label>
              </div>
              <button type="submit" className="w-full py-2.5 bg-black text-white rounded-lg font-medium">
                Lock Into Vault
              </button>
            </form>
          </div>
        )}

        {slide === 2 && (
          <div className="space-y-4">
            <span className="text-xs font-semibold text-gray-400">SLIDE 3 OF 6 • LIVE VAULT</span>
            <h2 className="text-2xl font-bold">All Vaulted Ideas ({ideas.length})</h2>
            {ideas.length === 0 ? (
              <p className="text-gray-500">No ideas yet. Go to Slide 2 to add your first idea!</p>
            ) : (
              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                {ideas.map((idea) => (
                  <div key={idea.id} className="p-4 border rounded-xl flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">{idea.title}</h3>
                      <p className="text-sm text-gray-600">{idea.description}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Base: ₹{idea.base_value} • Rate: {idea.inflation_rate}% • Boosts: {idea.boosts || 0}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-green-600">₹{calcValue(idea).toFixed(2)}</div>
                      <button
                        onClick={() => inflateIdea(idea)}
                        className="mt-2 px-3 py-1 text-sm border rounded-lg hover:bg-gray-100"
                      >
                        + Inflate Value
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {slide === 3 && (
          <div className="space-y-4">
            <span className="text-xs font-semibold text-gray-400">SLIDE 4 OF 6 • LEADERBOARD</span>
            <h2 className="text-2xl font-bold">Highest Inflated Ideas</h2>
            <div className="space-y-3">
              {sortedIdeas.slice(0, 5).map((idea, idx) => (
                <div key={idea.id} className="p-4 border rounded-xl flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">
                      #{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold">{idea.title}</h3>
                      <p className="text-xs text-gray-500">{idea.boosts || 0} boosts • {idea.inflation_rate}% rate</p>
                    </div>
                  </div>
                  <div className="text-lg font-bold text-green-600">₹{calcValue(idea).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {slide === 4 && (
          <div className="max-w-xl mx-auto w-full space-y-5">
            <span className="text-xs font-semibold text-gray-400">SLIDE 5 OF 6 • SIMULATOR</span>
            <h2 className="text-2xl font-bold">Idea Inflation Calculator</h2>
            <div className="p-5 border rounded-xl space-y-4">
              <label className="block text-sm">
                Starting Value: <strong>₹{simBase}</strong>
                <input
                  type="range"
                  min={50}
                  max={5000}
                  step={50}
                  value={simBase}
                  onChange={(e) => setSimBase(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>
              <label className="block text-sm">
Inflation Rate: {simRate}%
<input
type="range"
min={1}
max={25}
value={simRate}
onChange={(e) => setSimRate(Number(e.target.value))}
className="w-full mt-1"
/>
Days + Boosts: {simPeriods}
Projected Inflated Valuation
₹{simResult}



)}
{slide === 5 && (

SLIDE 6 OF 6 • HOW IT WORKS
Vault Inflation Mechanics
• Every day an idea stays locked in the vault, its valuation grows by its inflation rate.
• Clicking + Inflate Value adds an instant compounding period to that idea.
Value = Base × (1 + Rate/100)^(Days + Boosts)
)}
<button
onClick={() => setSlide((s) => Math.max(0, s - 1))}
disabled={slide === 0}
className="px-4 py-2 border rounded-lg disabled:opacity-40"
>
← Previous

Slide {slide + 1} of 6 (Use ← → arrow keys)
<button
onClick={() => setSlide((s) => Math.min(5, s + 1))}
disabled={slide === 5}
className="px-4 py-2 bg-black text-white rounded-lg disabled:opacity-40"
>
