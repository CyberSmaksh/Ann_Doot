"use client";

import { useEffect, useMemo, useState } from "react";

type Listing = {
  id: string; food: string; category: string; quantity: number; unit: string;
  location: string; readyAt: string; deadline: string; preparedAt: string;
  storage: string; status: "Available" | "Matched" | "Assigned" | "Picked up" | "Delivered" | "Blocked";
  ngo?: string; vehicle?: string; image?: string; note?: string;
};
const seed: Listing[] = [
  { id: "AD-104", food: "Vegetable pulao", category: "Cooked meal", quantity: 24, unit: "meals", location: "Campus Mess 2", readyAt: "Ready now", deadline: "Today, 8:30 PM", preparedAt: "Today, 5:00 PM", storage: "Hot-held; provider confirmation pending", status: "Available" },
  { id: "AD-103", food: "Fresh bananas", category: "Fruit", quantity: 18, unit: "portions", location: "Campus Cafe", readyAt: "Ready now", deadline: "Today, 8:00 PM", preparedAt: "Today, 4:30 PM", storage: "Room temperature; provider confirmation pending", status: "Matched", ngo: "Seva Community Kitchen" }
];
const ngos = [
  { name: "Seva Community Kitchen", need: "Cooked meals", capacity: 40, distance: "1.8 km" },
  { name: "Umeed Outreach Centre", need: "Fruit & snacks", capacity: 25, distance: "3.2 km" },
  { name: "Helping Hands Shelter", need: "Any meal", capacity: 60, distance: "4.5 km" }
];

export default function Home() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [food, setFood] = useState("Vegetable meal");
  const [quantity, setQuantity] = useState("20");
  const [location, setLocation] = useState("Campus Mess 1");
  const [preparedAt, setPreparedAt] = useState("");
  const [storage, setStorage] = useState("Unknown");
  const [deadline, setDeadline] = useState("Today, 8:00 PM");
  const [image, setImage] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [tab, setTab] = useState<"overview" | "provider" | "network" | "transport">("overview");

  useEffect(() => {
    const saved = localStorage.getItem("aandoot-listings");
    setListings(saved ? JSON.parse(saved) : seed);
  }, []);
  useEffect(() => {
    if (listings.length) localStorage.setItem("aandoot-listings", JSON.stringify(listings));
  }, [listings]);

  const delivered = listings.filter(x => x.status === "Delivered").reduce((sum, x) => sum + x.quantity, 0);
  const active = listings.filter(x => !["Delivered", "Blocked"].includes(x.status)).length;
  const safeToMatch = (x: Listing) => x.preparedAt.trim().length > 0 && x.storage !== "Unknown";
  const available = useMemo(() => listings.filter(x => x.status === "Available"), [listings]);

  async function analyseImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setAnalysis("Please choose an image file."); return; }
    const reader = new FileReader();
    reader.onload = async () => {
      const data = String(reader.result);
      setImage(data);
      setAnalysis("Asking Gemini to identify visible food…");
      try {
        const response = await fetch("/api/analyze-food", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ imageData: data }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Analysis failed");
        setFood(result.name || "Food item");
        setAnalysis(`${result.category || "Food"} · ${result.description || ""} ${Array.isArray(result.flags) ? "Provider to verify: " + result.flags.join(", ") : ""} ${result.note || ""}`);
      } catch (e) { setAnalysis(e instanceof Error ? e.message : "Analysis unavailable."); }
    };
    reader.readAsDataURL(file);
  }

  function addListing(e: React.FormEvent) {
    e.preventDefault();
    const item: Listing = {
      id: `AD-${Math.floor(100 + Math.random() * 900)}`, food, category: "Food listing",
      quantity: Math.max(1, Number(quantity) || 1), unit: "meals", location,
      readyAt: "Ready now", deadline, preparedAt, storage, status: "Available",
      image: image || undefined, note: analysis || undefined
    };
    setListings(current => [item, ...current]);
    setTab("network");
    setAnalysis("Listing created. Handling details must be verified before matching.");
    setImage("");
  }
  function update(id: string, patch: Partial<Listing>) {
    setListings(current => current.map(x => x.id === id ? { ...x, ...patch } : x));
  }
  function match(id: string) {
    const item = listings.find(x => x.id === id);
    if (!item) return;
    if (!safeToMatch(item)) { update(id, { status: "Blocked", note: "Safety not verified: preparation time and storage conditions are required." }); return; }
    const ngo = item.category.toLowerCase().includes("fruit") ? ngos[1] : ngos[0];
    update(id, { status: "Matched", ngo: ngo.name });
  }
  function assign(id: string) {
    update(id, { status: "Assigned", vehicle: "Campus Shuttle · Demo vehicle 01" });
    setTab("transport");
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brandmark">A</span><span>AAN <b>DOOT</b><small>FOOD RESCUE NETWORK</small></span></a>
        <nav>{(["overview", "provider", "network", "transport"] as const).map(t => <button key={t} className={tab === t ? "nav active" : "nav"} onClick={() => setTab(t)}>{t === "overview" ? "Overview" : t === "provider" ? "List food" : t === "network" ? "NGO network" : "Transport"}</button>)}</nav>
        <span className="demo-pill"><i/> LIVE DEMO</span>
      </header>

      <section className="hero">
        <div><p className="eyebrow">LESS WASTE. MORE MEALS.</p><h1>Good food deserves<br/><em>a second destination.</em></h1><p className="hero-copy">A campus-powered network turning surplus food into timely support for communities.</p><div className="hero-actions"><button className="primary" onClick={() => setTab("provider")}>＋ List surplus food</button><button className="secondary" onClick={() => setTab("network")}>Explore food network ↗</button></div></div>
        <div className="hero-art"><div className="orbit orbit1"/><div className="orbit orbit2"/><div className="plate"><span>🥗</span></div><div className="float-card"><b>Food rescued</b><strong>{delivered} <small>meals</small></strong><span>Confirmed deliveries</span></div><div className="leaf leaf1">✳</div><div className="leaf leaf2">✳</div></div>
      </section>

      <section className="stats">
        <div><span className="stat-icon">♧</span><p>Confirmed meals delivered</p><strong>{delivered}</strong><small>Only marked delivered</small></div>
        <div><span className="stat-icon">↗</span><p>Active food listings</p><strong>{active}</strong><small>Across the demo network</small></div>
        <div><span className="stat-icon">⌂</span><p>NGO partners</p><strong>03</strong><small>Illustrative demo partners</small></div>
        <div><span className="stat-icon">◷</span><p>Transport tasks</p><strong>{listings.filter(x => x.vehicle).length}</strong><small>Simulated campus vehicles</small></div>
      </section>

      {tab === "overview" && <section className="content-grid">
        <div className="panel"><div className="section-head"><div><p className="eyebrow">THE WORKFLOW</p><h2>One simple chain of care</h2></div><span className="tag">01 — 04</span></div><div className="steps"><div><b>01</b><span>🍲</span><h3>Provider lists</h3><p>Surplus food, quantity and handling details are recorded.</p></div><div><b>02</b><span>✦</span><h3>AI assists</h3><p>Gemini describes visible food; people verify ingredients and safety.</p></div><div><b>03</b><span>♡</span><h3>NGO matched</h3><p>Listings are matched against recipient needs and capacity.</p></div><div><b>04</b><span>🚌</span><h3>Pickup routed</h3><p>A simulated campus transport task tracks collection and delivery.</p></div></div></div>
        <div className="panel impact"><p className="eyebrow">WHY AAN DOOT</p><h2>Rescue the meal.<br/><em>Respect the clock.</em></h2><p>Food handling information matters. Unknown storage conditions are not treated as safe.</p><div className="impact-line"><span>Safety-first screening</span><b>●</b></div><div className="impact-line"><span>Human-verified handoff</span><b>●</b></div><div className="impact-line"><span>Traceable delivery status</span><b>●</b></div></div>
      </section>}

      {tab === "provider" && <section className="panel form-panel"><p className="eyebrow">PROVIDER PORTAL</p><h2>List surplus food</h2><p className="muted">Share the details so a nearby community partner can assess the pickup.</p><form onSubmit={addListing} className="food-form">
        <label>Food name<input value={food} onChange={e => setFood(e.target.value)} required placeholder="e.g. Vegetable pulao"/></label>
        <label>Quantity (meals)<input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} required/></label>
        <label>Pickup location<input value={location} onChange={e => setLocation(e.target.value)} required/></label>
        <label>Collection deadline<input value={deadline} onChange={e => setDeadline(e.target.value)} required/></label>
        <label>Prepared at<input type="text" value={preparedAt} onChange={e => setPreparedAt(e.target.value)} placeholder="e.g. Today, 4:30 PM" required/></label>
        <label>Storage / holding conditions<select value={storage} onChange={e => setStorage(e.target.value)}><option>Unknown</option><option>Hot-held (provider confirmed)</option><option>Refrigerated (provider confirmed)</option><option>Room temperature (provider confirmed)</option></select></label>
        <label className="upload">Food photo (optional)<input type="file" accept="image/*" onChange={e => analyseImage(e.target.files?.[0])}/><small>AI can describe the image, not certify food safety.</small></label>
        {image && <img className="preview" src={image} alt="Selected food"/>}
        {analysis && <p className="analysis">{analysis}</p>}
        <button className="primary" type="submit">Create food listing →</button>
      </form></section>}

      {tab === "network" && <section className="panel"><div className="section-head"><div><p className="eyebrow">MATCHING BOARD</p><h2>Food looking for a destination</h2></div><button className="primary small" onClick={() => setTab("provider")}>＋ Add listing</button></div><div className="ngo-strip">{ngos.map(n => <div key={n.name}><span>♡ NGO PARTNER</span><b>{n.name}</b><small>{n.need} · capacity {n.capacity} · {n.distance}</small></div>)}</div><div className="listing-list">{listings.map(x => <article className="listing" key={x.id}><div className="food-emoji">{x.category.toLowerCase().includes("fruit") ? "🍌" : "🍛"}</div><div className="listing-main"><span className="id">{x.id} · {x.location}</span><h3>{x.food}</h3><p>{x.quantity} {x.unit} · {x.deadline}</p>{x.ngo && <small>Matched to {x.ngo}</small>}<small className={safeToMatch(x) ? "ok" : "warning"}>{safeToMatch(x) ? "Handling details entered — verify before handoff" : "Safety not verified — missing handling details"}</small></div><div className="listing-actions"><span className={`status ${x.status.toLowerCase().replace(" ", "-")}`}>{x.status}</span>{x.status === "Available" && <button className="secondary small" onClick={() => match(x.id)}>Find NGO match</button>}{x.status === "Matched" && <button className="primary small" onClick={() => assign(x.id)}>Assign transport</button>}</div></article>)}</div></section>}

      {tab === "transport" && <section className="panel"><p className="eyebrow">CAMPUS MOBILITY</p><h2>Transport task board</h2><p className="muted">Simulation only — no real LPU buses or drivers are connected.</p><div className="listing-list">{listings.filter(x => x.vehicle || ["Matched", "Assigned", "Picked up"].includes(x.status)).map(x => <article className="listing" key={x.id}><div className="food-emoji">🚌</div><div className="listing-main"><span className="id">{x.id} · {x.location}</span><h3>{x.food} → {x.ngo || "NGO pending"}</h3><p>{x.quantity} meals · deadline {x.deadline}</p><small>{x.vehicle || "Awaiting vehicle assignment"}</small></div><div className="listing-actions"><span className={`status ${x.status.toLowerCase().replace(" ", "-")}`}>{x.status}</span>{x.status === "Assigned" && <button className="secondary small" onClick={() => update(x.id, {status:"Picked up"})}>Mark picked up</button>}{x.status === "Picked up" && <button className="primary small" onClick={() => update(x.id, {status:"Delivered"})}>Confirm delivery</button>}</div></article>)}</div><div className="notice">Real deployment needs university approval, driver consent, route feasibility and appropriate food-safe transport.</div></section>}

      <footer><span>AAN DOOT <b>✳</b> FOOD RESCUE NETWORK</span><span>Built for HackDays LPU · Gemini-powered prototype</span><span>Demo data · No live dispatch</span></footer>
    </main>
  );
}
