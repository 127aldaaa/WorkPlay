const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
// Penyimpanan JSON lokal: tidak memerlukan compiler native seperti better-sqlite3.
const storePath = path.join(__dirname, "workplay-data.json");
let store = { users: [], assessments: [], runs: [], nextUserId: 1, nextAssessmentId: 1, nextRunId: 1 };
try { if (fs.existsSync(storePath)) store = { ...store, ...JSON.parse(fs.readFileSync(storePath, "utf8")) }; }
catch (error) { console.error("Data lokal tidak dapat dibaca; membuat penyimpanan baru.", error.message); }
const persist = () => fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
const safeUser = id => { const u = store.users.find(x => x.id === Number(id)); return u ? { id:u.id, name:u.name, email:u.email } : null; };
const findUserByEmail = email => store.users.find(x => x.email === email) || null;
const addUser = user => { const row = { id:store.nextUserId++, ...user, created_at:new Date().toISOString() }; store.users.push(row); persist(); return row; };
const addAssessment = row => { store.assessments.push({ id:store.nextAssessmentId++, ...row, created_at:new Date().toISOString() }); persist(); };
const userAssessments = id => store.assessments.filter(x => x.user_id === Number(id)).sort((a,b)=>b.id-a.id);
const addRun = row => { const saved = { id:store.nextRunId++, ...row, created_at:new Date().toISOString() }; store.runs.push(saved); persist(); return saved; };
const userRuns = id => store.runs.filter(x => x.user_id === Number(id)).sort((a,b)=>b.id-a.id);
app.use(express.json({limit:"1mb"}));
app.use(session({secret:process.env.SESSION_SECRET || "workplay-local-dev-change-this-secret",resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:"lax",secure:false,maxAge:1000*60*60*24}}));
app.use("/vendor/three", express.static(path.join(__dirname,"node_modules/three/build")));
app.use(express.static(path.join(__dirname,"public")));

const TRACKS = {
  uiux:{name:"UI/UX Designer",indicators:[
    {key:"structure",label:"Kesesuaian struktur antarmuka",weight:.30,target:85,lesson:"Information architecture & kebutuhan pengguna",detail:"Pelajari cara menerjemahkan kebutuhan pengguna menjadi struktur halaman.",learning:{objective:'Menerjemahkan kebutuhan pengguna menjadi susunan halaman yang logis.',topics:['User needs dan persona', 'Information architecture', 'Hierarki informasi'],practice:'Buat sitemap 3–5 halaman untuk aplikasi sederhana.',deliverable:'Sitemap dan alasan pengelompokan halaman.'}},
    {key:"navigation",label:"Ketepatan alur navigasi",weight:.30,target:85,lesson:"Prinsip navigasi antarmuka dan user flow",detail:"Pelajari user flow, hierarki informasi, dan pola navigasi.",learning:{objective:'Menyusun alur pengguna yang konsisten dari awal hingga tujuan.',topics:['User flow', 'Task flow', 'Usability dan navigasi'],practice:'Gambar alur pengguna untuk menyelesaikan satu tugas utama.',deliverable:'Diagram user flow dengan titik keputusan.'}},
    {key:"components",label:"Kelengkapan komponen rancangan",weight:.25,target:85,lesson:"Komponen UI dan konsistensi visual",detail:"Pelajari komponen antarmuka, konsistensi, dan design system.",learning:{objective:'Memilih komponen yang tepat dan menjaga konsistensi antarmuka.',topics:['Button, input, card, navigation', 'Spacing dan tipografi', 'Dasar design system'],practice:'Buat mini UI kit berisi komponen inti.',deliverable:'Mini UI kit dan satu layar wireframe.'}},
    {key:"process",label:"Efisiensi penyelesaian tugas",weight:.15,target:80,lesson:"Proses desain dan iterasi",detail:"Pelajari proses iterasi, prioritas, dan evaluasi rancangan.",learning:{objective:'Mengelola proses desain secara terstruktur dan efisien.',topics:['Design process', 'Prioritas masalah', 'Usability testing dan iterasi'],practice:'Uji rancangan kepada 2–3 orang lalu catat temuan.',deliverable:'Daftar perbaikan berdasarkan hasil uji.'}}
  ]},
  marketing:{name:"Digital Marketing",indicators:[
    {key:"audience",label:"Ketepatan segmentasi audiens",weight:.25,target:85,lesson:"Audience segmentation & buyer persona",detail:"Pelajari segmentasi berdasarkan kebutuhan, demografi, dan perilaku.",learning:{objective:'Menentukan target audiens berdasarkan kebutuhan dan perilaku.',topics:['Segmentasi demografis dan perilaku', 'Targeting', 'Buyer persona'],practice:'Buat satu buyer persona berdasarkan brief produk.',deliverable:'Profil target audiens beserta alasannya.'}},
    {key:"content",label:"Kesesuaian strategi konten",weight:.30,target:85,lesson:"Content strategy dan kalender konten",detail:"Pelajari pemilihan format, pesan, dan kanal konten.",learning:{objective:'Menyusun pesan dan format konten yang sesuai dengan audiens.',topics:['Content pillar', 'Customer journey', 'Content calendar'],practice:'Susun kalender konten 1 minggu untuk satu tujuan kampanye.',deliverable:'Kalender konten dengan format, pesan, dan kanal.'}},
    {key:"budget",label:"Efektivitas alokasi anggaran",weight:.25,target:80,lesson:"Perencanaan dan optimasi anggaran kampanye",detail:"Pelajari pembagian biaya dan optimasi anggaran pemasaran.",learning:{objective:'Mengalokasikan anggaran sesuai prioritas dan tujuan kampanye.',topics:['Budget allocation', 'Estimasi biaya kanal', 'Evaluasi efisiensi'],practice:'Bagi anggaran simulatif ke beberapa kanal dan jelaskan alasannya.',deliverable:'Tabel alokasi anggaran dan justifikasi.'}},
    {key:"kpi",label:"Ketepatan indikator kinerja",weight:.20,target:85,lesson:"KPI dan pengukuran efektivitas kampanye",detail:"Pelajari pemilihan metrik sesuai tujuan kampanye.",learning:{objective:'Memilih indikator kinerja yang sesuai dengan tujuan kampanye.',topics:['Reach dan impressions', 'Engagement rate', 'Click-through dan conversion rate'],practice:'Pilih KPI untuk tujuan awareness dan conversion.',deliverable:'Matriks tujuan kampanye, KPI, dan alasan.'}}
  ]},
  data:{name:"Data Analyst",indicators:[
    {key:"identify",label:"Ketepatan identifikasi kesalahan data",weight:.25,target:85,lesson:"Data profiling dan identifikasi anomali",detail:"Pelajari cara menemukan nilai kosong, duplikat, dan format tidak konsisten.",learning:{objective:'Mengenali kualitas dan masalah pada dataset sebelum analisis.',topics:['Missing values', 'Duplicate records', 'Inconsistent formats dan outliers'],practice:'Audit dataset kecil dan tandai setiap anomali.',deliverable:'Laporan data profiling.'}},
    {key:"clean",label:"Akurasi proses pembersihan data",weight:.30,target:85,lesson:"Data cleaning dan transformasi data",detail:"Pelajari penanganan missing values, duplikasi, dan standarisasi.",learning:{objective:'Membersihkan data tanpa menghilangkan informasi penting.',topics:['Penanganan nilai kosong', 'Penghapusan duplikasi', 'Standarisasi dan transformasi'],practice:'Bersihkan dataset transaksi dan dokumentasikan tiap perubahan.',deliverable:'Dataset bersih dan catatan proses cleaning.'}},
    {key:"method",label:"Ketepatan pemilihan metode analisis",weight:.25,target:85,lesson:"Pemilihan metode analisis data",detail:"Pelajari pemilihan variabel dan metode analisis yang sesuai.",learning:{objective:'Memilih metode analisis sesuai pertanyaan dan jenis data.',topics:['Pertanyaan analisis', 'Variabel numerik dan kategorikal', 'Agregasi dan perbandingan'],practice:'Tentukan metode untuk menjawab tiga pertanyaan bisnis sederhana.',deliverable:'Rencana analisis beserta alasan pemilihan metode.'}},
    {key:"interpret",label:"Kesesuaian interpretasi hasil",weight:.20,target:85,lesson:"Interpretasi data dan penyusunan insight",detail:"Pelajari cara menyusun kesimpulan berdasarkan temuan data.",learning:{objective:'Mengubah hasil analisis menjadi insight yang didukung bukti.',topics:['Membaca ringkasan statistik', 'Membedakan temuan dan asumsi', 'Menyusun rekomendasi'],practice:'Tulis tiga insight dari hasil analisis dataset.',deliverable:'Ringkasan analisis dan rekomendasi berbasis data.'}}
  ]}
};
const GAP_THRESHOLD = 10;
const auth = (req,res,next)=>req.session.userId?next():res.status(401).json({error:"Silakan masuk terlebih dahulu."});

app.post("/api/register", async (req,res)=>{
  const {name,email,password}=req.body||{};
  if(!name||!email||!password||password.length<8) return res.status(400).json({error:"Isi nama, email, dan kata sandi minimal 8 karakter."});
  try{
    const hash=await bcrypt.hash(password,10);
    const normalizedEmail=email.trim().toLowerCase();
    if (findUserByEmail(normalizedEmail)) return res.status(409).json({error:"Email sudah digunakan atau data tidak valid."});
    const created=addUser({name:name.trim(),email:normalizedEmail,password:hash});
    req.session.userId=created.id;
    res.json({user:safeUser(req.session.userId)});
  }catch(e){res.status(409).json({error:"Email sudah digunakan atau data tidak valid."});}
});
app.post("/api/login",async(req,res)=>{
  const {email,password}=req.body||{};
  const user=findUserByEmail((email||"").trim().toLowerCase());
  if(!user||!await bcrypt.compare(password||"",user.password)) return res.status(401).json({error:"Email atau kata sandi tidak sesuai."});
  req.session.userId=user.id;res.json({user:safeUser(user.id)});
});
app.post("/api/logout",(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get("/api/me",(req,res)=>res.json({user:req.session.userId?safeUser(req.session.userId):null}));

app.post("/api/assessment",auth,(req,res)=>{
  const {answers,preferences}=req.body||{};
  if(!Array.isArray(answers)||answers.length<5) return res.status(400).json({error:"Lengkapi seluruh pertanyaan asesmen."});
  const counts={uiux:0,marketing:0,data:0};
  answers.forEach(a=>{if(counts[a.track]!==undefined)counts[a.track]+=Number(a.value)||0;});
  const ordered=Object.entries(counts).sort((a,b)=>b[1]-a[1]);
  const topScore=ordered[0][1];
  const topTracks=ordered.filter(([,score])=>score===topScore).map(([track])=>track);
  addAssessment({user_id:Number(req.session.userId),answers:JSON.stringify(answers),preferences:JSON.stringify({scores:counts,preferences:preferences||{}})});
  res.json({scores:counts,recommended:topTracks[0],topTracks,ranking:ordered.map(([track,score])=>({track,name:TRACKS[track].name,score}))});
});

app.get("/api/dashboard",auth,(req,res)=>{
  const user=safeUser(req.session.userId);
  const assessment=userAssessments(user.id)[0];
  const allRuns=userRuns(user.id);
  const runs=allRuns.map(({id,track,total,duration,created_at})=>({id,track,total,duration,created_at}));
  const latest=allRuns[0];
  res.json({user,assessment:assessment?JSON.parse(assessment.preferences):null,runs,latest:latest?{...latest,scores:JSON.parse(latest.scores),gaps:JSON.parse(latest.gaps),recommendations:JSON.parse(latest.recommendations)}:null,tracks:Object.entries(TRACKS).map(([id,t])=>({id,name:t.name}))});
});
app.get("/api/tracks/:track",auth,(req,res)=>{
  const t=TRACKS[req.params.track];if(!t)return res.status(404).json({error:"Trek tidak ditemukan."});
  res.json({id:req.params.track,name:t.name,indicators:t.indicators.map(({key,label,weight,target})=>({key,label,weight,target}))});
});

app.post("/api/simulation/:track",auth,(req,res)=>{
  const track=req.params.track, config=TRACKS[track], data=req.body||{};
  if(!config)return res.status(404).json({error:"Trek tidak ditemukan."});
  const started=Number(data.startedAt)||Date.now(), duration=Math.max(1,Math.round((Date.now()-started)/1000));
  const task=data.task||{};
  let raw={};
  if(track==="uiux"){
    const pages=Array.isArray(task.pages)?task.pages:[];
    const linked=Array.isArray(task.links)?task.links:[];
    const required=["Beranda","Pencarian","Detail"];
    raw.structure=Math.min(100,Math.round((pages.length/3)*100));
    raw.navigation=Math.min(100,Math.round((linked.length/2)*100));
    raw.components=Math.min(100,Math.round((pages.reduce((s,p)=>s+(p.components||[]).length,0)/6)*100));
    raw.process=Math.max(35,Math.min(100,Math.round(100-(duration/240)*35)));
    raw.structure=Math.max(raw.structure,required.every(x=>pages.some(p=>p.name===x))?90:0);
    raw.navigation=Math.max(raw.navigation,linked.some(l=>l.from==="Beranda"&&l.to==="Pencarian")?70:0);
  } else if(track==="marketing"){
    const audience=task.audience||"",content=task.content||"",kpi=task.kpi||"";
    const budget=Number(task.budget)||0;
    raw.audience=({students:95,young_workers:90,parents:65,broad:45}[audience]||35);
    raw.content=({short_video:95,carousel:85,article:70,random:40}[content]||35);
    raw.budget=budget===100?95:budget>=90&&budget<=110?85:budget>=75&&budget<=125?65:40;
    raw.kpi=({conversion:95,engagement:85,reach:75,followers:45}[kpi]||35);
  } else {
    const actions=Array.isArray(task.actions)?task.actions:[];
    const selected=task.method||"";
    const insight=(task.insight||"").trim().toLowerCase();
    raw.identify=actions.includes("missing")&&actions.includes("duplicate")&&actions.includes("format")?95:actions.length===2?70:actions.length*22;
    raw.clean=actions.includes("remove_duplicate")&&actions.includes("fill_missing")&&actions.includes("standardize")?95:actions.length*20;
    raw.method=({average:95,total:80,compare:90,none:30}[selected]||30);
    raw.interpret=insight.includes("produk")&&insight.includes("penjualan")?95:insight.length>35?70:35;
  }
  const scores=config.indicators.map(i=>({key:i.key,label:i.label,score:Math.max(0,Math.min(100,Math.round(raw[i.key]||0))),weight:i.weight,target:i.target,lesson:i.lesson,detail:i.detail}));
  const total=Number(scores.reduce((s,i)=>s+i.score*i.weight,0).toFixed(2));
  const gaps=scores.map(i=>({...i,gap:Math.max(0,i.target-i.score)}));
  const recommendations=gaps.filter(i=>i.gap>=GAP_THRESHOLD).map(i=>({key:i.key,title:i.lesson,detail:i.detail,gap:i.gap,status:"Direkomendasikan",learning:i.learning}));
  const interactionEvents=Array.isArray(task.interactions)?task.interactions:[];
  const logs=[{event:"simulation_started",at:new Date(started).toISOString()},{event:"interaction_log",at:new Date().toISOString(),events:interactionEvents},{event:"task_submitted",at:new Date().toISOString(),duration_seconds:duration,actions:task}];
  const result=addRun({user_id:Number(req.session.userId),track,task_data:JSON.stringify(task),logs:JSON.stringify(logs),scores:JSON.stringify(scores),total,gaps:JSON.stringify(gaps),recommendations:JSON.stringify(recommendations),duration});
  res.json({id:result.id,track,name:config.name,total,duration,scores,gaps,recommendations,threshold:GAP_THRESHOLD});
});
app.get("/api/history",auth,(req,res)=>{
  const rows=userRuns(req.session.userId);
  res.json(rows.map(r=>({...r,scores:JSON.parse(r.scores),gaps:JSON.parse(r.gaps),recommendations:JSON.parse(r.recommendations),logs:JSON.parse(r.logs)})));
});
app.get("/api/health",(req,res)=>res.json({ok:true,service:"WorkPlay API"}));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`WorkPlay berjalan di http://localhost:${port}`));
