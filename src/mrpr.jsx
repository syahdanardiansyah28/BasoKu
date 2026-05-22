import React, { useState, useMemo, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend
} from "recharts";

const fmt = (v) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v);
const fmtShort = (v) => v >= 1_000_000 ? `${(v/1_000_000).toFixed(1)}jt` : v >= 1_000 ? `${(v/1_000).toFixed(0)}rb` : v;
const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ags","Sep","Okt","Nov","Des"];

// Kategori khusus usaha baso
const CAT_IN  = ["Penjualan Baso","Penjualan Minuman","Catering/Pesanan","Delivery Online","Lainnya"];
const CAT_OUT = ["Daging & Bahan Baso","Sayuran & Bumbu","Mie & Kulit","Gas & Bahan Bakar","Kemasan & Plastik","Gaji Karyawan","Sewa Tempat","Transport","Pemasaran","Lainnya"];

const PIE_COLORS = ["#E53E3E","#DD6B20","#D69E2E","#38A169","#3182CE","#805AD5","#D53F8C"];
const R = "#E53E3E", RD = "#C53030", Y = "#F6AD55";

// ── SVG Icons ──
const BasoLogo = ({size=40}) => (
  <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
    <defs>
      <linearGradient id="bGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FC4444"/>
        <stop offset="100%" stopColor="#C53030"/>
      </linearGradient>
      <filter id="bShadow">
        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#E53E3E" floodOpacity="0.45"/>
      </filter>
    </defs>
    {/* Background pill */}
    <rect width="44" height="44" rx="14" fill="url(#bGrad)" filter="url(#bShadow)"/>
    {/* Bowl shape */}
    <path d="M10 20 Q10 32 22 32 Q34 32 34 20 Z" fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.55)" strokeWidth="1.2"/>
    {/* Steam lines */}
    <path d="M16 16 Q17 13 16 10" stroke="rgba(255,255,255,.7)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M22 15 Q23 12 22 9" stroke="rgba(255,255,255,.85)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M28 16 Q29 13 28 10" stroke="rgba(255,255,255,.7)" strokeWidth="1.5" strokeLinecap="round"/>
    {/* Baso balls */}
    <circle cx="17" cy="24" r="3" fill="rgba(255,255,255,.85)"/>
    <circle cx="22" cy="23" r="3.5" fill="white"/>
    <circle cx="27" cy="24" r="3" fill="rgba(255,255,255,.85)"/>
    {/* Bottom stripe */}
    <rect x="9" y="37" width="26" height="3" rx="1.5" fill="rgba(255,255,255,.3)"/>
  </svg>
);

const Ic = {
  wallet: ({s=20,c="#1a1a1a"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="14" rx="3" stroke={c} strokeWidth="1.8" fill={`rgba(229,62,62,.1)`}/><path d="M2 10h20" stroke={c} strokeWidth="1.8"/><path d="M6 6V4a2 2 0 012-2h8a2 2 0 012 2v2" stroke={c} strokeWidth="1.8"/><circle cx="17" cy="15" r="1.5" fill={c}/></svg>,
  up: ({s=18,c="#38A169"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17 6 23 6 23 12" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  down: ({s=18,c="#E53E3E"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><polyline points="17 18 23 18 23 12" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  plus: ({s=18,c="#fff"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke={c} strokeWidth="2.4" strokeLinecap="round"/></svg>,
  target: ({s=16,c="#555"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke={c} strokeWidth="1.8"/><circle cx="12" cy="12" r="6" stroke={c} strokeWidth="1.8"/><circle cx="12" cy="12" r="2" fill={c}/></svg>,
  download: ({s=16,c="#555"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><polyline points="7 10 12 15 17 10" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  search: ({s=16,c="#aaa"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke={c} strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke={c} strokeWidth="2" strokeLinecap="round"/></svg>,
  edit: ({s=15,c="#555"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  trash: ({s=15,c="#E53E3E"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M10 11v6M14 11v6" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  cal: ({s=14,c="#bbb"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke={c} strokeWidth="1.8"/><path d="M16 2v4M8 2v4M3 10h18" stroke={c} strokeWidth="1.8" strokeLinecap="round"/></svg>,
  chart: ({s=16,c="#888"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><rect x="3" y="12" width="4" height="9" rx="1" fill={c}/><rect x="10" y="7" width="4" height="14" rx="1" fill={c}/><rect x="17" y="3" width="4" height="18" rx="1" fill={c}/></svg>,
  list: ({s=16,c="#888"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M9 6h11M9 12h11M9 18h11" stroke={c} strokeWidth="2" strokeLinecap="round"/><circle cx="4" cy="6" r="1.5" fill={c}/><circle cx="4" cy="12" r="1.5" fill={c}/><circle cx="4" cy="18" r="1.5" fill={c}/></svg>,
  pie: ({s=16,c="#888"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M21.21 15.89A10 10 0 118.11 2.79" stroke={c} strokeWidth="2" strokeLinecap="round"/><path d="M22 12A10 10 0 0012 2v10z" fill={c} opacity=".4"/></svg>,
  tag: ({s=16,c="#888"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" stroke={c} strokeWidth="1.8" strokeLinejoin="round"/><circle cx="7" cy="7" r="1.5" fill={c}/></svg>,
  bowl: ({s=20,c="#38A169"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M4 12 Q4 20 12 20 Q20 20 20 12 Z" stroke={c} strokeWidth="1.8" fill={`rgba(56,161,105,.1)`}/><path d="M8 13.5a2 2 0 004 0M16 14" stroke={c} strokeWidth="1.5" strokeLinecap="round"/><path d="M4 12h16" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M9 9 Q9.5 7 9 5M12 8 Q12.5 6 12 4M15 9 Q15.5 7 15 5" stroke={c} strokeWidth="1.3" strokeLinecap="round"/></svg>,
  receipt: ({s=20,c="#E53E3E"}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16l3-2 2 2 2-2 2 2 2-2 3 2V4a2 2 0 00-2-2z" stroke={c} strokeWidth="1.7" fill={`rgba(229,62,62,.07)`} strokeLinejoin="round"/><path d="M9 9h6M9 13h4" stroke={c} strokeWidth="1.6" strokeLinecap="round"/></svg>,
};

const SEED = [
  {id:1,type:"pemasukan",amount:850000,category:"Penjualan Baso",note:"Jualan pagi hari",date:"2026-05-01"},
  {id:2,type:"pengeluaran",amount:320000,category:"Daging & Bahan Baso",note:"Beli daging sapi 2kg",date:"2026-05-01"},
  {id:3,type:"pemasukan",amount:1100000,category:"Penjualan Baso",note:"Jualan siang + malam",date:"2026-05-03"},
  {id:4,type:"pengeluaran",amount:85000,category:"Sayuran & Bumbu",note:"Beli daun bawang, seledri",date:"2026-05-04"},
  {id:5,type:"pemasukan",amount:450000,category:"Delivery Online",note:"Order GoFood",date:"2026-05-06"},
  {id:6,type:"pengeluaran",amount:150000,category:"Gas & Bahan Bakar",note:"Isi gas LPG 2 tabung",date:"2026-05-07"},
  {id:7,type:"pemasukan",amount:2200000,category:"Catering/Pesanan",note:"Pesanan arisan 50 porsi",date:"2026-05-09"},
  {id:8,type:"pengeluaran",amount:1200000,category:"Gaji Karyawan",note:"Gaji 2 karyawan",date:"2026-05-10"},
  {id:9,type:"pemasukan",amount:780000,category:"Penjualan Baso",note:"Jualan weekend",date:"2026-05-11"},
  {id:10,type:"pengeluaran",amount:95000,category:"Kemasan & Plastik",note:"Beli plastik & styrofoam",date:"2026-05-12"},
  {id:11,type:"pemasukan",amount:520000,category:"Penjualan Minuman",note:"Es teh & minuman",date:"2026-05-14"},
  {id:12,type:"pengeluaran",amount:180000,category:"Mie & Kulit",note:"Beli mie kuning",date:"2026-05-15"},
  {id:13,type:"pemasukan",amount:1650000,category:"Penjualan Baso",note:"Jualan ramai",date:"2026-05-18"},
  {id:14,type:"pengeluaran",amount:75000,category:"Pemasaran",note:"Cetak brosur",date:"2026-05-19"},
  {id:15,type:"pemasukan",amount:930000,category:"Penjualan Baso",note:"Jualan pagi",date:"2026-05-22"},
];

function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 2500); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", background:"#1a1a1a", color:"#fff", borderRadius:14, padding:"13px 26px", fontSize:14, fontWeight:600, zIndex:999, boxShadow:"0 8px 32px rgba(0,0,0,.2)", display:"flex", alignItems:"center", gap:10, whiteSpace:"nowrap" }}>
      <span style={{ background:R, color:"#fff", borderRadius:"50%", width:22, height:22, display:"flex", alignItems:"center", justifyContent:"center" }}>
        <svg width="12" height="12" viewBox="0 0 12 12"><polyline points="1 6 4 9 11 2" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
      </span>
      {msg}
    </div>
  );
}

export default function BasoKu() {
  const [txs, setTxs] = useState(() => { try { const s = localStorage.getItem("basoku_txs"); return s ? JSON.parse(s) : SEED; } catch { return SEED; } });
  const [tab, setTab] = useState("dashboard");
  const [filterMonth, setFilterMonth] = useState(String(new Date().getMonth()+1).padStart(2,"0"));
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [delId, setDelId] = useState(null);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ type:"pemasukan", amount:"", category:"", note:"", date: new Date().toISOString().slice(0,10) });
  const [budgetModal, setBudgetModal] = useState(false);
  const [budget, setBudget] = useState(() => { try { return Number(localStorage.getItem("basoku_budget"))||0; } catch { return 0; } });
  const [budgetInput, setBudgetInput] = useState("");

  useEffect(() => { try { localStorage.setItem("basoku_txs", JSON.stringify(txs)); } catch {} }, [txs]);
  useEffect(() => { try { localStorage.setItem("basoku_budget", String(budget)); } catch {} }, [budget]);

  const filtered = useMemo(() => {
    let list = filterMonth === "all" ? txs : txs.filter(t => t.date.slice(5,7) === filterMonth);
    if (search.trim()) list = list.filter(t => t.note.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [txs, filterMonth, search]);

  const totalIn  = filtered.filter(t=>t.type==="pemasukan").reduce((s,t)=>s+t.amount,0);
  const totalOut = filtered.filter(t=>t.type==="pengeluaran").reduce((s,t)=>s+t.amount,0);
  const saldo    = totalIn - totalOut;
  const budgetUsed = budget > 0 ? Math.min((totalOut/budget)*100, 100) : 0;

  const chartData = useMemo(() => {
    const map = {};
    filtered.forEach(t => { if (!map[t.date]) map[t.date] = { date:t.date, pemasukan:0, pengeluaran:0 }; map[t.date][t.type] += t.amount; });
    return Object.values(map).sort((a,b)=>a.date.localeCompare(b.date)).map(d=>({ ...d, label: d.date.slice(8,10)+"/"+d.date.slice(5,7) }));
  }, [filtered]);

  const pieDataOut = useMemo(() => {
    const map = {};
    filtered.filter(t=>t.type==="pengeluaran").forEach(t => { map[t.category] = (map[t.category]||0) + t.amount; });
    return Object.entries(map).map(([name,value])=>({name,value}));
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const map = {};
    txs.forEach(t => { const m = t.date.slice(0,7); if (!map[m]) map[m] = { month:m, pemasukan:0, pengeluaran:0 }; map[m][t.type] += t.amount; });
    return Object.values(map).sort((a,b)=>a.month.localeCompare(b.month)).slice(-6).map(d=>({ ...d, label: MONTHS[Number(d.month.slice(5,7))-1] }));
  }, [txs]);

  const topCategory = useMemo(() => {
    const map = {};
    filtered.forEach(t => { if (!map[t.category]) map[t.category]={name:t.category,total:0,type:t.type,count:0}; map[t.category].total+=t.amount; map[t.category].count++; });
    return Object.values(map).sort((a,b)=>b.total-a.total).slice(0,8);
  }, [filtered]);

  const openForm = (tx=null) => {
    if (tx) { setForm({ type:tx.type, amount:String(tx.amount), category:tx.category, note:tx.note, date:tx.date }); setEditId(tx.id); }
    else { setForm({ type:"pemasukan", amount:"", category:"", note:"", date: new Date().toISOString().slice(0,10) }); setEditId(null); }
    setShowForm(true);
  };

  const saveForm = () => {
    if (!form.amount || !form.category || !form.date) return;
    if (editId !== null) { setTxs(p=>p.map(t=>t.id===editId?{...t,...form,amount:Number(form.amount)}:t)); setToast("Transaksi berhasil diperbarui!"); }
    else { setTxs(p=>[...p,{...form,id:Date.now(),amount:Number(form.amount)}]); setToast("Transaksi berhasil disimpan!"); }
    setShowForm(false); setEditId(null);
  };

  const deleteOk = () => { setTxs(p=>p.filter(t=>t.id!==delId)); setDelId(null); setToast("Transaksi dihapus."); };

  const exportCSV = () => {
    const rows = [["Tanggal","Tipe","Kategori","Catatan","Jumlah"], ...filtered.map(t=>[t.date,t.type,t.category,t.note,t.amount])];
    const a = document.createElement("a"); a.href = "data:text/csv;charset=utf-8,"+encodeURIComponent(rows.map(r=>r.join(",")).join("\n")); a.download = "basoku-export.csv"; a.click();
    setToast("Data berhasil diekspor!");
  };

  const inp = { width:"100%", background:"#fff", border:"1.5px solid #fcd5d5", borderRadius:12, padding:"11px 14px", fontSize:14, color:"#1a1a1a", outline:"none", fontFamily:"inherit", transition:"border .2s" };

  const TABS = [
    {k:"dashboard",label:"Dashboard",I:"chart"},
    {k:"transaksi",label:"Transaksi",I:"list"},
    {k:"grafik",label:"Grafik",I:"pie"},
    {k:"kategori",label:"Kategori",I:"tag"},
  ];

  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", background:"#FFF8F8", minHeight:"100vh", color:"#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Fraunces:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#fff8f8}::-webkit-scrollbar-thumb{background:#fcd5d5;border-radius:3px}
        .bc{background:#fff;border:1.5px solid #fce8e8;border-radius:20px;box-shadow:0 2px 14px rgba(229,62,62,.06);}
        .bbtn{background:${R};color:#fff;font-weight:700;border:none;border-radius:12px;padding:11px 20px;cursor:pointer;font-size:14px;transition:all .18s;font-family:inherit;display:flex;align-items:center;gap:7px;}
        .bbtn:hover{background:${RD};transform:translateY(-1px);box-shadow:0 4px 18px rgba(229,62,62,.35);}
        .bbtn-g{background:transparent;border:1.5px solid #fce8e8;color:#666;border-radius:12px;padding:9px 16px;cursor:pointer;font-size:13px;transition:all .18s;font-family:inherit;display:flex;align-items:center;gap:6px;}
        .bbtn-g:hover{border-color:${R};color:${R};background:#fff5f5;}
        .btab{padding:8px 16px;border-radius:10px;cursor:pointer;font-size:13px;font-weight:600;transition:all .18s;border:none;background:transparent;color:#999;font-family:inherit;display:flex;align-items:center;gap:6px;}
        .btab.on{background:${R};color:#fff;box-shadow:0 2px 10px rgba(229,62,62,.3);}
        .btab:hover:not(.on){color:#1a1a1a;background:#fff0f0;}
        .badge-in{background:#f0fdf4;color:#16a34a;border-radius:8px;padding:3px 10px;font-size:12px;font-weight:600;}
        .badge-out{background:#fff5f5;color:${R};border-radius:8px;padding:3px 10px;font-size:12px;font-weight:600;}
        .tx-row{border-bottom:1.5px solid #fef2f2;transition:background .13s;}
        .tx-row:hover{background:#fff8f8;}
        .tx-row:last-child{border-bottom:none;}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.38);z-index:50;display:flex;align-items:center;justify-content:center;padding:20px;}
        .modal{background:#fff;border:2px solid #fce8e8;border-radius:24px;width:100%;max-width:460px;padding:32px;box-shadow:0 20px 60px rgba(229,62,62,.12);}
        @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
        .fade-up{animation:fadeUp .35s ease forwards;}
        input:focus,select:focus{border-color:${R}!important;box-shadow:0 0 0 3px rgba(229,62,62,.13)!important;}
        .stat-hero{border-radius:22px;padding:26px;position:relative;overflow:hidden;}
        .stat-hero::before{content:'';position:absolute;right:-24px;top:-24px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.13);}
        .stat-hero::after{content:'';position:absolute;right:40px;bottom:-30px;width:70px;height:70px;border-radius:50%;background:rgba(255,255,255,.08);}
        .progress-bar{height:9px;background:#fce8e8;border-radius:99px;overflow:hidden;margin-top:10px;}
        .progress-fill{height:100%;border-radius:99px;transition:width .5s ease;}
        select option{background:#fff;color:#1a1a1a;}
      `}</style>

      {/* ── Header ── */}
      <div style={{ background:"#fff", borderBottom:"2px solid #fce8e8", padding:"0 24px", position:"sticky", top:0, zIndex:40, boxShadow:"0 2px 16px rgba(229,62,62,.08)" }}>
        <div style={{ maxWidth:1040, margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", height:70 }}>

          {/* Brand */}
          <div style={{ display:"flex", alignItems:"center", gap:13 }}>
            <BasoLogo size={44}/>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span style={{ fontFamily:"'Fraunces',serif", fontSize:25, fontWeight:900, color:"#1a1a1a", letterSpacing:"-0.5px", lineHeight:1 }}>BasoKu</span>
                <span style={{ fontSize:10, background:`linear-gradient(135deg,${R},${RD})`, color:"#fff", borderRadius:6, padding:"2px 8px", fontWeight:800, letterSpacing:".06em" }}>USAHA</span>
              </div>
              <div style={{ fontSize:11, color:"#bbb", marginTop:2 }}>🍜 Pembukuan Warung Baso</div>
            </div>
          </div>

          {/* Owner card */}
          <div style={{ display:"flex", alignItems:"center", gap:10, background:"#fff8f8", border:"1.5px solid #fce8e8", borderRadius:14, padding:"8px 16px" }}>
            <div style={{ width:36, height:36, borderRadius:10, background:`linear-gradient(135deg,${R},${RD})`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:14, color:"#fff", flexShrink:0 }}>SA</div>
            <div style={{ lineHeight:1.35 }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#1a1a1a" }}>Syahdan Ardiansyah</div>
              <div style={{ fontSize:11, color:"#bbb" }}>Pemilik Warung Baso</div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display:"flex", gap:8 }}>
            <button className="bbtn-g" onClick={()=>setBudgetModal(true)}><Ic.target s={15} c={R}/> Target</button>
            <button className="bbtn-g" onClick={exportCSV}><Ic.download s={15} c={R}/> Export</button>
            <button className="bbtn" onClick={()=>openForm()}><Ic.plus s={16} c="#fff"/> Catat</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth:1040, margin:"0 auto", padding:"28px 24px 80px" }}>

        {/* Tab + Filter */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:26, flexWrap:"wrap", gap:12 }}>
          <div style={{ display:"flex", gap:4, background:"#fff0f0", borderRadius:14, padding:4 }}>
            {TABS.map(({k,label,I})=>(
              <button key={k} className={`btab${tab===k?" on":""}`} onClick={()=>setTab(k)}>
                {React.createElement(Ic[I], {s:15, c: tab===k?"#fff":"#aaa"})} {label}
              </button>
            ))}
          </div>
          <select style={{ ...inp, width:"auto", paddingRight:30, cursor:"pointer", fontSize:13, borderColor:"#fce8e8" }} value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}>
            <option value="all">Semua Bulan</option>
            {MONTHS.map((m,i)=><option key={m} value={String(i+1).padStart(2,"0")}>{m} 2026</option>)}
          </select>
        </div>

        {/* ── DASHBOARD ── */}
        {tab==="dashboard" && (
          <div className="fade-up">
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:16, marginBottom:22 }}>
              <div className="stat-hero" style={{ background:`linear-gradient(135deg,${R} 0%,#B91C1C 100%)` }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10, position:"relative", zIndex:1 }}>
                  <div style={{ background:"rgba(255,255,255,.25)", borderRadius:9, padding:6 }}><Ic.wallet s={18} c="#fff"/></div>
                  <span style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".08em", color:"rgba(255,255,255,.7)" }}>Laba Bersih</span>
                </div>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:30, fontWeight:900, color:"#fff", position:"relative", zIndex:1 }}>{fmt(saldo)}</div>
                <div style={{ fontSize:12, color:"rgba(255,255,255,.7)", marginTop:5, fontWeight:600, position:"relative", zIndex:1 }}>
                  {saldo>=0 ? "Warung baso kamu untung!" : "Pengeluaran melebihi pemasukan"}
                </div>
              </div>
              <div className="bc" style={{ padding:22 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                  <div style={{ background:"#f0fdf4", borderRadius:9, padding:6 }}><Ic.up s={17}/></div>
                  <span style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".08em", color:"#bbb" }}>Pemasukan</span>
                </div>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:25, fontWeight:900, color:"#16a34a" }}>{fmt(totalIn)}</div>
                <div style={{ fontSize:12, color:"#bbb", marginTop:5 }}>{filtered.filter(t=>t.type==="pemasukan").length} transaksi masuk</div>
              </div>
              <div className="bc" style={{ padding:22 }}>
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
                  <div style={{ background:"#fff5f5", borderRadius:9, padding:6 }}><Ic.down s={17}/></div>
                  <span style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:".08em", color:"#bbb" }}>Pengeluaran</span>
                </div>
                <div style={{ fontFamily:"'Fraunces',serif", fontSize:25, fontWeight:900, color:R }}>{fmt(totalOut)}</div>
                <div style={{ fontSize:12, color:"#bbb", marginTop:5 }}>{filtered.filter(t=>t.type==="pengeluaran").length} transaksi keluar</div>
              </div>
            </div>

            {/* Quick stats baso */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12, marginBottom:22 }}>
              {[
                { label:"Porsi Terjual (est.)", val: Math.round(filtered.filter(t=>t.category==="Penjualan Baso").reduce((s,t)=>s+t.amount,0)/15000)+" porsi", color:"#16a34a", bg:"#f0fdf4" },
                { label:"Rata-rata/Hari", val: chartData.length>0 ? fmt(Math.round(totalIn/chartData.length)) : "Rp 0", color:R, bg:"#fff5f5" },
                { label:"Total Transaksi", val: filtered.length+" transaksi", color:"#7c3aed", bg:"#f5f3ff" },
                { label:"Hari Aktif", val: chartData.length+" hari", color:"#0369a1", bg:"#f0f9ff" },
              ].map(s=>(
                <div key={s.label} className="bc" style={{ padding:"16px 18px" }}>
                  <div style={{ fontSize:11, color:"#bbb", fontWeight:600, textTransform:"uppercase", letterSpacing:".06em", marginBottom:6 }}>{s.label}</div>
                  <div style={{ fontFamily:"'Fraunces',serif", fontSize:18, fontWeight:900, color:s.color }}>{s.val}</div>
                </div>
              ))}
            </div>

            {/* Budget */}
            {budget>0 && (
              <div className="bc" style={{ padding:22, marginBottom:22 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}><Ic.target s={16} c={R}/><span style={{ fontWeight:700, fontSize:14 }}>Target Pengeluaran Bulanan</span></div>
                  <span style={{ fontSize:13, color:budgetUsed>85?R:"#bbb", fontWeight:600 }}>{fmt(totalOut)} / {fmt(budget)}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width:`${budgetUsed}%`, background:budgetUsed>85?R:budgetUsed>60?"#F59E0B":"#16a34a" }}/>
                </div>
                <div style={{ fontSize:12, color:"#bbb", marginTop:6 }}>{budgetUsed.toFixed(0)}% terpakai {budgetUsed>85?"— hampir habis!":"— masih aman ✓"}</div>
              </div>
            )}

            {/* Area chart */}
            <div className="bc" style={{ padding:24, marginBottom:22 }}>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:17, marginBottom:20, display:"flex", alignItems:"center", gap:8 }}>
                <Ic.pie s={18} c={R}/> Arus Kas Harian
              </div>
              {chartData.length===0 ? <div style={{ textAlign:"center", color:"#bbb", padding:"40px 0" }}>Belum ada data</div> : (
                <ResponsiveContainer width="100%" height={230}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#16a34a" stopOpacity={.2}/><stop offset="95%" stopColor="#16a34a" stopOpacity={0}/></linearGradient>
                      <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={R} stopOpacity={.18}/><stop offset="95%" stopColor={R} stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#fce8e8"/>
                    <XAxis dataKey="label" tick={{ fill:"#ccc", fontSize:11 }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fill:"#ccc", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={fmtShort}/>
                    <Tooltip contentStyle={{ background:"#fff", border:"1.5px solid #fce8e8", borderRadius:12, fontSize:13 }} formatter={v=>fmt(v)}/>
                    <Legend wrapperStyle={{ fontSize:13 }}/>
                    <Area type="monotone" dataKey="pemasukan" name="Pemasukan" stroke="#16a34a" fill="url(#gIn)" strokeWidth={2.5} dot={false}/>
                    <Area type="monotone" dataKey="pengeluaran" name="Pengeluaran" stroke={R} fill="url(#gOut)" strokeWidth={2.5} dot={false}/>
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Recent */}
            <div className="bc" style={{ overflow:"hidden" }}>
              <div style={{ padding:"18px 22px 14px", borderBottom:"1.5px solid #fef2f2", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <span style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:16, display:"flex", alignItems:"center", gap:8 }}>
                  <Ic.list s={17} c={R}/> Transaksi Terbaru
                </span>
                <button className="bbtn-g" style={{ padding:"5px 13px", fontSize:12 }} onClick={()=>setTab("transaksi")}>Lihat Semua</button>
              </div>
              {[...filtered].reverse().slice(0,5).map(t=>(
                <div key={t.id} className="tx-row" style={{ display:"flex", alignItems:"center", padding:"13px 22px", gap:13 }}>
                  <div style={{ width:40, height:40, borderRadius:12, background:t.type==="pemasukan"?"#f0fdf4":"#fff5f5", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {t.type==="pemasukan" ? <Ic.bowl s={20}/> : <Ic.receipt s={20}/>}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:600, fontSize:14, marginBottom:3 }}>{t.note||t.category}</div>
                    <span className={t.type==="pemasukan"?"badge-in":"badge-out"}>{t.category}</span>
                  </div>
                  <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:15, color:t.type==="pemasukan"?"#16a34a":R }}>
                    {t.type==="pemasukan"?"+":"-"}{fmt(t.amount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TRANSAKSI ── */}
        {tab==="transaksi" && (
          <div className="fade-up">
            <div style={{ position:"relative", marginBottom:18 }}>
              <div style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)" }}><Ic.search s={16}/></div>
              <input style={{ ...inp, paddingLeft:40 }} placeholder="Cari transaksi..." value={search} onChange={e=>setSearch(e.target.value)}/>
            </div>
            <div className="bc" style={{ overflow:"hidden" }}>
              {filtered.length===0 ? (
                <div style={{ textAlign:"center", padding:"60px 20px", color:"#bbb" }}>
                  <div style={{ fontSize:42, marginBottom:12 }}>🍜</div>
                  <div style={{ fontWeight:600 }}>Tidak ada transaksi</div>
                </div>
              ) : [...filtered].reverse().map(t=>(
                <div key={t.id} className="tx-row" style={{ display:"flex", alignItems:"center", padding:"14px 20px", gap:13 }}>
                  <div style={{ width:42, height:42, borderRadius:13, background:t.type==="pemasukan"?"#f0fdf4":"#fff5f5", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {t.type==="pemasukan" ? <Ic.bowl s={21}/> : <Ic.receipt s={21}/>}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:600, fontSize:14, marginBottom:3 }}>{t.note||t.category}</div>
                    <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                      <span className={t.type==="pemasukan"?"badge-in":"badge-out"}>{t.category}</span>
                      <span style={{ fontSize:12, color:"#ccc", display:"flex", alignItems:"center", gap:4 }}><Ic.cal s={12}/> {t.date}</span>
                    </div>
                  </div>
                  <div style={{ textAlign:"right", flexShrink:0 }}>
                    <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:15, color:t.type==="pemasukan"?"#16a34a":R, marginBottom:6 }}>
                      {t.type==="pemasukan"?"+":"-"}{fmt(t.amount)}
                    </div>
                    <div style={{ display:"flex", gap:6, justifyContent:"flex-end" }}>
                      <button className="bbtn-g" style={{ padding:"4px 11px" }} onClick={()=>openForm(t)}><Ic.edit s={13}/></button>
                      <button className="bbtn-g" style={{ padding:"4px 11px", borderColor:"#fcd5d5" }} onClick={()=>setDelId(t.id)}><Ic.trash s={13}/></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── GRAFIK ── */}
        {tab==="grafik" && (
          <div className="fade-up" style={{ display:"grid", gap:20 }}>
            <div className="bc" style={{ padding:24 }}>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:17, marginBottom:20, display:"flex", alignItems:"center", gap:8 }}>
                <Ic.chart s={17} c={R}/> Tren 6 Bulan Terakhir
              </div>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={monthlyTrend} barGap={4} barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#fce8e8" vertical={false}/>
                  <XAxis dataKey="label" tick={{ fill:"#ccc", fontSize:12 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill:"#ccc", fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={fmtShort}/>
                  <Tooltip contentStyle={{ background:"#fff", border:"1.5px solid #fce8e8", borderRadius:12 }} formatter={v=>fmt(v)}/>
                  <Legend wrapperStyle={{ fontSize:13 }}/>
                  <Bar dataKey="pemasukan" name="Pemasukan" fill="#16a34a" radius={[8,8,0,0]}/>
                  <Bar dataKey="pengeluaran" name="Pengeluaran" fill={R} radius={[8,8,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="bc" style={{ padding:24 }}>
              <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:17, marginBottom:20, display:"flex", alignItems:"center", gap:8 }}>
                <Ic.pie s={17} c={R}/> Komposisi Pengeluaran
              </div>
              {pieDataOut.length===0 ? <div style={{ textAlign:"center", color:"#bbb", padding:"40px 0" }}>Belum ada pengeluaran</div> : (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieDataOut} cx="50%" cy="50%" innerRadius={58} outerRadius={95} paddingAngle={3} dataKey="value">
                      {pieDataOut.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                    </Pie>
                    <Tooltip formatter={v=>fmt(v)} contentStyle={{ background:"#fff", border:"1.5px solid #fce8e8", borderRadius:12 }}/>
                    <Legend wrapperStyle={{ fontSize:12 }}/>
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        )}

        {/* ── KATEGORI ── */}
        {tab==="kategori" && (
          <div className="fade-up">
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))", gap:14 }}>
              {topCategory.length===0 ? <div style={{ textAlign:"center", color:"#bbb", padding:"60px", gridColumn:"1/-1" }}>Belum ada data</div>
              : topCategory.map((c,i)=>(
                <div key={c.name} className="bc" style={{ padding:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:36, height:36, borderRadius:10, background:c.type==="pemasukan"?"#f0fdf4":"#fff5f5", display:"flex", alignItems:"center", justifyContent:"center" }}>
                        {c.type==="pemasukan"?<Ic.up s={17}/>:<Ic.down s={17}/>}
                      </div>
                      <div>
                        <div style={{ fontWeight:700, fontSize:13 }}>{c.name}</div>
                        <span className={c.type==="pemasukan"?"badge-in":"badge-out"} style={{ fontSize:11 }}>{c.type}</span>
                      </div>
                    </div>
                    <div style={{ textAlign:"right" }}>
                      <div style={{ fontFamily:"'Fraunces',serif", fontWeight:800, fontSize:15, color:c.type==="pemasukan"?"#16a34a":R }}>{fmt(c.total)}</div>
                      <div style={{ fontSize:11, color:"#bbb" }}>{c.count}x</div>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width:`${(c.total/topCategory[0].total)*100}%`, background:c.type==="pemasukan"?"#16a34a":PIE_COLORS[i%PIE_COLORS.length] }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Form Modal ── */}
      {showForm && (
        <div className="overlay" onClick={e=>{ if(e.target===e.currentTarget) setShowForm(false); }}>
          <div className="modal fade-up">
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22 }}>
              <div style={{ background:"#fff5f5", borderRadius:10, padding:8 }}>
                {editId!==null ? <Ic.edit s={19} c={R}/> : <Ic.plus s={19} c={R}/>}
              </div>
              <span style={{ fontFamily:"'Fraunces',serif", fontSize:21, fontWeight:900 }}>{editId!==null?"Edit Transaksi":"Catat Transaksi"}</span>
            </div>
            <div style={{ display:"flex", gap:6, marginBottom:20, background:"#fff0f0", padding:4, borderRadius:14 }}>
              {["pemasukan","pengeluaran"].map(t=>(
                <button key={t} onClick={()=>setForm(f=>({...f,type:t,category:""}))}
                  style={{ flex:1, padding:"10px", borderRadius:10, border:"none", cursor:"pointer", fontWeight:700, fontSize:14, fontFamily:"inherit", transition:"all .18s", display:"flex", alignItems:"center", justifyContent:"center", gap:7,
                    background:form.type===t?(t==="pemasukan"?"#16a34a":R):"transparent",
                    color:form.type===t?"#fff":"#aaa", boxShadow:form.type===t?"0 2px 8px rgba(0,0,0,.12)":"none" }}>
                  {t==="pemasukan"?<Ic.up s={16} c={form.type===t?"#fff":"#aaa"}/>:<Ic.down s={16} c={form.type===t?"#fff":"#aaa"}/>}
                  {t==="pemasukan"?"Pemasukan":"Pengeluaran"}
                </button>
              ))}
            </div>
            <div style={{ display:"grid", gap:14 }}>
              <div>
                <label style={{ display:"block", fontSize:11, color:"#aaa", textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, fontWeight:700 }}>Jumlah (Rp)</label>
                <input style={inp} type="number" placeholder="Contoh: 150000" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/>
                {form.amount&&<div style={{ fontSize:12, color:R, marginTop:4, fontWeight:600 }}>= {fmt(Number(form.amount))}</div>}
              </div>
              <div>
                <label style={{ display:"block", fontSize:11, color:"#aaa", textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, fontWeight:700 }}>Kategori</label>
                <select style={inp} value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>
                  <option value="">Pilih kategori...</option>
                  {(form.type==="pemasukan"?CAT_IN:CAT_OUT).map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:"block", fontSize:11, color:"#aaa", textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, fontWeight:700 }}>Tanggal</label>
                <input style={inp} type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/>
              </div>
              <div>
                <label style={{ display:"block", fontSize:11, color:"#aaa", textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, fontWeight:700 }}>Catatan (opsional)</label>
                <input style={inp} type="text" placeholder="Contoh: Jualan pagi 30 porsi" value={form.note} onChange={e=>setForm(f=>({...f,note:e.target.value}))}/>
              </div>
            </div>
            <div style={{ display:"flex", gap:10, marginTop:22 }}>
              <button className="bbtn-g" style={{ flex:1, justifyContent:"center" }} onClick={()=>{setShowForm(false);setEditId(null);}}>Batal</button>
              <button className="bbtn" style={{ flex:2, justifyContent:"center" }} onClick={saveForm}>{editId!==null?"Simpan Perubahan":"Simpan Transaksi"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      {delId && (
        <div className="overlay" onClick={e=>{ if(e.target===e.currentTarget) setDelId(null); }}>
          <div className="modal fade-up" style={{ maxWidth:360, textAlign:"center" }}>
            <div style={{ display:"flex", justifyContent:"center", marginBottom:16 }}>
              <div style={{ width:64, height:64, borderRadius:18, background:"#fff5f5", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Ic.trash s={28}/>
              </div>
            </div>
            <div style={{ fontFamily:"'Fraunces',serif", fontWeight:900, fontSize:20, marginBottom:8 }}>Hapus Transaksi?</div>
            <div style={{ color:"#bbb", fontSize:14, marginBottom:24 }}>Data yang dihapus tidak bisa dikembalikan.</div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="bbtn-g" style={{ flex:1, justifyContent:"center" }} onClick={()=>setDelId(null)}>Batal</button>
              <button style={{ flex:1, background:R, color:"#fff", border:"none", borderRadius:12, padding:"11px", cursor:"pointer", fontWeight:700, fontSize:14, fontFamily:"inherit" }} onClick={deleteOk}>Hapus</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Budget Modal ── */}
      {budgetModal && (
        <div className="overlay" onClick={e=>{ if(e.target===e.currentTarget) setBudgetModal(false); }}>
          <div className="modal fade-up" style={{ maxWidth:380 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
              <div style={{ background:"#fff5f5", borderRadius:10, padding:8 }}><Ic.target s={19} c={R}/></div>
              <span style={{ fontFamily:"'Fraunces',serif", fontSize:21, fontWeight:900 }}>Target Pengeluaran</span>
            </div>
            <div style={{ color:"#bbb", fontSize:13, marginBottom:20 }}>Set batas pengeluaran bulanan supaya warung baso tetap untung.</div>
            <label style={{ display:"block", fontSize:11, color:"#aaa", textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, fontWeight:700 }}>Batas Pengeluaran (Rp)</label>
            <input style={inp} type="number" placeholder="Contoh: 3000000" value={budgetInput} onChange={e=>setBudgetInput(e.target.value)}/>
            {budgetInput&&<div style={{ fontSize:12, color:R, marginTop:4, fontWeight:600 }}>= {fmt(Number(budgetInput))}</div>}
            <div style={{ display:"flex", gap:10, marginTop:22 }}>
              <button className="bbtn-g" style={{ flex:1, justifyContent:"center" }} onClick={()=>setBudgetModal(false)}>Batal</button>
              <button className="bbtn" style={{ flex:1, justifyContent:"center" }} onClick={()=>{setBudget(Number(budgetInput));setBudgetModal(false);setBudgetInput("");setToast("Target pengeluaran disimpan!");}}>Simpan</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast} onClose={()=>setToast("")}/>}
    </div>
  );
}
