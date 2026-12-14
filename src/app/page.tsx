"use client";
import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function IdeaVault() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [baseValue, setBaseValue] = useState(100);
  const [inflationRate, setInflationRate] = useState(5);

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

  const addIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await supabase.from("ideas").insert([
      { title, description, base_value: Number(baseValue), inflation_rate: Number(inflationRate) },
    ]);
    setTitle("");
    setDescription("");
    loadIdeas();
  };

  const inflateIdea = async (idea: any) => {
    await supabase
      .from("ideas")
      .update({ boosts: (idea.boosts || 0) + 1 })
      .eq("id", idea.id);
    loadIdeas();
  };

  const calculateInflatedValue = (idea: any) => {
    const daysElapsed = Math.max(
      0,
      (Date.now() - new Date(idea.created_at).getTime()) / (1000 * 60 * 60 * 24)
    );
    const periods = daysElapsed + (idea.boosts || 0);
    return (idea.base_value * Math.pow(1 + idea.inflation_rate / 100, periods)).toFixed(2);
  };

  return (
    <main className="max-w-3xl mx-auto p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Idea Vault Inflation</h1>
        <p className="text-gray-500">Store ideas and watch their value compound over time and boosts.</p>
      </header>

      <form onSubmit={addIdea} className="p-4 border rounded-lg space-y-3">
        <input
          className="w-full p-2 border rounded"
          placeholder="Idea title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          className="w-full p-2 border rounded"
          placeholder="Describe your idea..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="flex gap-4">
          <label className="flex-1 text-sm">
            Starting Value ($)
            <input
              type="number"
              className="w-full p-2 border rounded mt-1"
              value={baseValue}
              onChange={(e) => setBaseValue(Number(e.target.value))}
            />
          </label>
          <label className="flex-1 text-sm">
            Inflation Rate (%)
            <input
              type="number"
              className="w-full p-2 border rounded mt-1"
              value={inflationRate}
              onChange={(e) => setInflationRate(Number(e.target.value))}
            />
          </label>
        </div>
        <button type="submit" className="px-4 py-2 bg-black text-white rounded">
          Lock Into Vault
        </button>
      </form>

      <div className="space-y-4">
        {ideas.map((idea) => (
          <div key={idea.id} className="p-4 border rounded-lg flex justify-between items-center">
            <div>
              <h2 className="font-semibold text-lg">{idea.title}</h2>
              <p className="text-sm text-gray-600">{idea.description}</p>
              <p className="text-xs text-gray-400 mt-1">
                Base: ${idea.base_value} • Rate: {idea.inflation_rate}% • Boosts: {idea.boosts || 0}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-green-600">${calculateInflatedValue(idea)}</div>
              <button
                onClick={() => inflateIdea(idea)}
                className="mt-2 px-3 py-1 text-sm border rounded hover:bg-gray-100"
              >
                + Inflate Value
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
