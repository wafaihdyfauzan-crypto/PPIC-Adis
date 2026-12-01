const LINES=[
 {n:"Rubber - Banbury & Mixing",d:"Rubber",u:"Kg"},{n:"Rubber - Outsole Press Line 1",d:"Rubber",u:"Pairs"},{n:"Rubber - Outsole Press Line 2",d:"Rubber",u:"Pairs"},
 {n:"Phylon / IP - Midsole",d:"Phylon",u:"Pairs"},{n:"Cutting & Sewing Upper",d:"Cutting",u:"Pairs"},{n:"Stockfit - Bottom Prep",d:"Stockfit",u:"Pairs"},
 {n:"Assembly Line 01",d:"Assembly",u:"Pairs"},{n:"Assembly Line 02",d:"Assembly",u:"Pairs"}];
const LM=Object.fromEntries(LINES.map(l=>[l.n,l]));
const MODELS={"AIR-MAX-26 (Running)":{f:1,cmp:1},"COURT-LOW-04 (Lifestyle)":{f:.8,cmp:0},"ZOOM-PEG-41 (Training)":{f:1.1,cmp:1},"TRAIL-GTX-09 (Outdoor)":{f:1.3,cmp:0}};
const BASE={"RBR-101":.12,"RBR-102":.06,"RBR-104":.03,"RBR-109":.01,"PHY-202":.15,"CHM-305":.02,"CHM-308":.002,"UPP-401":.3,"CMP-502":1,"PKG-601":1};
const REASONS_REQ=true;
const defInv=[
 {kode:"RBR-101",kategori:"Rubber",nama:"Natural Rubber Compound RSS-1",stok:2450,min:1000,satuan:"Kg"},
 {kode:"RBR-102",kategori:"Rubber",nama:"Synthetic Butadiene Rubber (BR-01)",stok:1600,min:800,satuan:"Kg"},
 {kode:"RBR-104",kategori:"Rubber",nama:"Silica & Carbon Black Filler N330",stok:420,min:600,satuan:"Kg"},
 {kode:"RBR-109",kategori:"Rubber",nama:"Vulcanizing Sulfur & Accelerator",stok:185,min:150,satuan:"Kg"},
 {kode:"PHY-202",kategori:"Phylon",nama:"EVA Copolymer Pellet Grade A",stok:3100,min:1500,satuan:"Kg"},
 {kode:"CHM-305",kategori:"Chemical",nama:"Water-Based PU Adhesive & Primer",stok:140,min:250,satuan:"Liter"},
 {kode:"CHM-308",kategori:"Chemical",nama:"Mold Release Agent Silicone",stok:95,min:80,satuan:"Liter"},
 {kode:"UPP-401",kategori:"Upper",nama:"Engineered Flyknit & Jacquard Mesh",stok:4200,min:2000,satuan:"Yard"},
 {kode:"CMP-502",kategori:"Component",nama:"Visible Air Cushion Unit Heel",stok:1850,min:2200,satuan:"Pairs"},
 {kode:"PKG-601",kategori:"Packaging",nama:"Standard Recycled Inner Shoe Box",stok:8500,min:4000,satuan:"Pcs"}];
const P=(t,s,l,m,tg,a,r,why)=>({tanggal:t,shift:s,lini:l,model:m,target:tg,aktual:a,reject:r,alasan:why||"",applied:false});
const A="AIR-MAX-26 (Running)",C="COURT-LOW-04 (Lifestyle)",Z="ZOOM-PEG-41 (Training)",T="TRAIL-GTX-09 (Outdoor)",S1="Shift 1 (Pagi)",S2="Shift 2 (Sore)";
const defProd=[
 P("2026-11-24",S1,LINES[0].n,A,2200,2240,5),P("2026-11-24",S1,LINES[1].n,A,1600,1580,12,"Mesin rusak"),
 P("2026-11-25",S2,LINES[2].n,C,1600,1630,8),P("2026-11-25",S1,LINES[3].n,Z,1500,1410,22,"Masalah kualitas"),
 P("2026-11-26",S1,LINES[4].n,A,1450,1470,9),P("2026-11-26",S2,LINES[5].n,C,1400,1390,7,"Changeover / setting"),
 P("2026-11-27",S1,LINES[6].n,A,1300,1315,4),P("2026-11-27",S2,LINES[7].n,T,1250,1180,15,"Material telat"),
 P("2026-11-28",S1,LINES[1].n,Z,1650,1675,6),P("2026-11-29",S1,LINES[5].n,A,1400,1420,5),
 P("2026-11-30",S1,LINES[6].n,C,1350,1365,3),P("2026-12-01",S1,LINES[2].n,T,1600,1590,7,"Kekurangan manpower")
].map((x,i)=>({...x,id:"seed"+i}));

const defPO=[
 {id:"po1",no:"PO-2612-001",buyer:"Buyer A (EU)",model:"AIR-MAX-26 (Running)",qty:12000,mulai:"2026-11-24",due:"2026-12-15"},
 {id:"po2",no:"PO-2612-002",buyer:"Buyer B (US)",model:"COURT-LOW-04 (Lifestyle)",qty:6000,mulai:"2026-11-24",due:"2026-12-05"},
 {id:"po3",no:"PO-2612-003",buyer:"Buyer C (JP)",model:"TRAIL-GTX-09 (Outdoor)",qty:8000,mulai:"2026-11-24",due:"2026-12-10"}];
const defSO=[{id:"so1",no:"SPO-2611-014",kode:"CMP-502",qty:9000,tgl:"2026-11-28",eta:"2026-12-12",status:"Open"},{id:"so2",no:"SPO-2611-015",kode:"CHM-305",qty:300,tgl:"2026-11-30",eta:"2026-12-04",status:"Open"}];
function load(k,d){try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:structuredClone(d)}catch(e){return structuredClone(d)}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let inv=load("adis_v3_inv",defInv),prod=load("adis_v3_prod",defProd),mov=load("adis_v3_mov",[]),po=load("adis_v3_po",defPO),so=load("adis_v3_so",defSO),chart=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=n=>Number(n).toLocaleString("id-ID",{maximumFractionDigits:2});
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const dept=r=>(LM[r.lini]||{}).d||"Lainnya";
const unit=r=>(LM[r.lini]||{u:"Pairs"}).u;
const pct=(a,b)=>b>0?(a/b*100):0;
function bom(model){const m=MODELS[model]||{f:1,cmp:1},o={};for(const k in BASE)o[k]=k==="CMP-502"?(m.cmp?1:0):k==="PKG-601"?1:BASE[k]*m.f;return o}
function need(model,qty){const b=bom(model),o={};for(const k in b)if(b[k]>0)o[k]=b[k]*qty;return o}
function persist(){save("adis_v3_so",so);save("adis_v3_po",po);save("adis_v3_inv",inv);save("adis_v3_prod",prod);save("adis_v3_mov",mov)}
function toast(msg){const t=document.createElement("div");t.textContent=msg;t.className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2 rounded-lg shadow-lg z-50";document.body.appendChild(t);setTimeout(()=>t.remove(),2200)}
function adjust(kode,delta,tipe,ket){const it=inv.find(i=>i.kode===kode);if(!it)return;it.stok=Math.round((it.stok+delta)*1000)/1000;mov.unshift({id:Date.now()+Math.random(),tgl:today(),kode,tipe,qty:Math.abs(delta),ket});mov=mov.slice(0,60)}

function filtered(){const d=$("f-dept").value,f=$("f-from").value,t=$("f-to").value;
 return prod.filter(r=>(d==="ALL"||dept(r)===d)&&(!f||r.tanggal>=f)&&(!t||r.tanggal<=t)).sort((a,b)=>b.tanggal.localeCompare(a.tanggal)||String(b.id).localeCompare(String(a.id)))}
function dailyUse(){const rows=prod.filter(r=>dept(r)==="Assembly");const days=new Set(rows.map(r=>r.tanggal)).size||1;const u={};
 rows.forEach(r=>{const n=need(r.model,r.aktual);for(const k in n)u[k]=(u[k]||0)+n[k]});for(const k in u)u[k]/=days;return u}

function render(){
 const dsel=$("f-dept").value,rows=filtered();
 const kpi=dsel==="ALL"?rows.filter(r=>dept(r)==="Assembly"):rows;
 const tg=kpi.reduce((s,r)=>s+r.target,0),ak=kpi.reduce((s,r)=>s+r.aktual,0),bg=kpi.reduce((s,r)=>s+r.reject,0);
 const u=dsel==="ALL"||dsel!=="Rubber"?"Pairs":"Pairs/Kg";
 $("k-target").textContent=fmt(tg)+" "+u;$("k-aktual").textContent=fmt(ak)+" "+u;
 $("k-scope").textContent=dsel==="ALL"?"Output akhir (Assembly)":"Dept. "+dsel;
 $("k-sel").textContent="Selisih: "+(ak-tg>=0?"+":"")+fmt(ak-tg);
 $("k-eff").textContent=pct(ak,tg).toFixed(1)+"%";
 $("k-rft").textContent=ak>0?((ak-bg)/ak*100).toFixed(1)+"%":"-";
 $("k-bg").textContent="B-Grade: "+fmt(bg);
 $("k-krit").textContent=inv.filter(i=>i.stok<i.min).length+" Item";

 // Chart
 let labels,dt,da,title,sub;
 if(dsel==="ALL"){const ds=["Rubber","Phylon","Cutting","Stockfit","Assembly"];labels=ds;
  dt=ds.map(()=>100);da=ds.map(d=>{const x=rows.filter(r=>dept(r)===d);return +pct(x.reduce((s,r)=>s+r.aktual,0),x.reduce((s,r)=>s+r.target,0)).toFixed(1)});
  title="Efisiensi per Departemen (%)";sub="Satuan netral (%), karena hulu & hilir tidak sama satuannya";
 }else{const g={};rows.forEach(r=>{g[r.tanggal]=g[r.tanggal]||{t:0,a:0};g[r.tanggal].t+=r.target;g[r.tanggal].a+=r.aktual});
  labels=Object.keys(g).sort();dt=labels.map(l=>g[l].t);da=labels.map(l=>g[l].a);title="Target vs Aktual per Tanggal - "+dsel;sub="Diagregasi per tanggal";}
 $("c-title").textContent=title;$("c-sub").textContent=sub;
 if(chart)chart.destroy();
 chart=new Chart($("chart").getContext("2d"),{type:"bar",data:{labels,datasets:[{label:dsel==="ALL"?"Target (100%)":"Target",data:dt,backgroundColor:"#94a3b8",borderRadius:4},{label:dsel==="ALL"?"Efisiensi aktual (%)":"Aktual",data:da,backgroundColor:"#2563eb",borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true}}}});

 // Log
 renderPareto(rows);$("log-count").textContent=rows.length+" laporan";
 $("t-prod").innerHTML=rows.map(r=>{const e=pct(r.aktual,r.target),rf=r.aktual>0?(r.aktual-r.reject)/r.aktual*100:0;
  return `<tr class="hover:bg-slate-50"><td class="p-2 whitespace-nowrap">${esc(r.tanggal)}</td><td class="p-2 text-xs">${esc(r.shift)}</td><td class="p-2 font-medium">${esc(r.lini)} <span class="text-xs text-slate-500">(${unit(r)})</span></td><td class="p-2 text-xs font-mono">${esc(r.model)}</td><td class="p-2">${fmt(r.target)}</td><td class="p-2 text-blue-600 font-semibold">${fmt(r.aktual)}</td><td class="p-2 text-rose-600">${fmt(r.reject)}</td><td class="p-2 ${e>=100?"text-emerald-700 font-bold":"text-amber-700 font-semibold"}">${e.toFixed(1)}%</td><td class="p-2">${rf.toFixed(1)}%</td><td class="p-2 text-xs">${esc(r.alasan)||"-"}</td><td class="p-2 whitespace-nowrap"><button onclick="editProd('${esc(r.id)}')" class="text-xs text-blue-700 hover:underline mr-2" aria-label="Edit laporan">Edit</button><button onclick="delProd('${esc(r.id)}')" class="text-xs text-rose-600 hover:underline" aria-label="Hapus laporan">Hapus</button></td></tr>`}).join("")||`<tr><td colspan="11" class="p-4 text-center text-slate-500">Tidak ada data.</td></tr>`;

 // Inventory
 const use=dailyUse(),kat=$("f-kat").value;
 $("t-inv").innerHTML=inv.filter(i=>kat==="ALL"||i.kategori===kat).map(i=>{const u=use[i.kode]||0,lt=ltOf(i),kr=i.stok<i.min,d=u>0?i.stok/u:null,tr=inTr(i.kode),pos=i.stok+tr,rop=Math.ceil(u*lt+i.min),nw=pos<=rop,target=u>0?u*(lt+14)+i.min:i.min*2,order=Math.max(0,Math.ceil(target-pos)),ob=u>0?Math.floor((i.stok-i.min)/u-lt):null,sc=kr?["bg-rose-100 text-rose-800","KRITIS"]:nw?["bg-amber-100 text-amber-800","ORDER"]:["bg-emerald-100 text-emerald-800","AMAN"];
  return `<tr class="hover:bg-slate-50"><td class="p-2 font-mono text-xs font-semibold">${esc(i.kode)}</td><td class="p-2">${esc(i.nama)}<div class="text-xs text-slate-500">${esc(i.kategori)} &middot; ${esc((LT[i.kode]||{s:"-"}).s)}</div></td><td class="p-2 font-semibold">${fmt(i.stok)} ${esc(i.satuan)}${tr?`<div class="text-xs font-normal text-blue-700">+${fmt(tr)} dalam perjalanan</div>`:""}</td><td class="p-2 text-slate-600">${fmt(i.min)}</td><td class="p-2 whitespace-nowrap"><input type="number" min="0" max="365" value="${lt}" onchange="setLT('${esc(i.kode)}',this.value)" aria-label="Lead time ${esc(i.kode)} (hari)" class="w-16 border border-slate-300 rounded px-1.5 py-1 text-xs"> <span class="text-xs text-slate-500">hr</span></td><td class="p-2">${d===null?"-":d.toFixed(1)+" hari"}</td><td class="p-2">${fmt(rop)}</td><td class="p-2 text-xs whitespace-nowrap">${tr>0&&!nw?`<span class="text-blue-700">Sudah dipesan</span>`:u>0?(ob<=0?`<span class="text-rose-700 font-semibold">${ob<0?"Terlambat "+(-ob)+" hr":"Hari ini"}</span>`:addD(ob)+` <span class="text-slate-500">(${ob} hr)</span>`):"-"}</td><td class="p-2"><span class="${sc[0]} text-xs font-semibold px-2 py-0.5 rounded-full">${sc[1]}</span></td><td class="p-2 text-xs">${order>0&&(kr||nw)?`<b>${fmt(order)} ${esc(i.satuan)}</b>`:"-"}</td></tr>`}).join("");
 {const c=inv.filter(i=>i.stok+inTr(i.kode)<=Math.ceil((use[i.kode]||0)*ltOf(i)+i.min)).length;$("inv-sum").textContent=c?c+" material sudah di bawah reorder point, perlu di-order sekarang.":"Semua material masih di atas reorder point."}
 $("t-mov").innerHTML=mov.slice(0,6).map(m=>`<li>${esc(m.tgl)} &middot; <b>${esc(m.kode)}</b> ${m.tipe==="IN"?"+":"-"}${fmt(m.qty)} <span class="text-slate-500">${esc(m.ket||"")}</span></li>`).join("")||"<li>Belum ada mutasi.</li>";
 renderMRP();renderPO();renderSO();
}
const LT={"RBR-101":{s:"PT Karet Nusantara",d:14},"RBR-102":{s:"PT Sintetis Polimer",d:21},"RBR-104":{s:"PT Filler Indo",d:10},"RBR-109":{s:"PT Kimia Vulkan",d:10},"PHY-202":{s:"PT EVA Prima (impor)",d:30},"CHM-305":{s:"PT Adhesive Jaya",d:7},"CHM-308":{s:"PT Silikon Mandiri",d:7},"UPP-401":{s:"PT Tekstil Mesh",d:21},"CMP-502":{s:"PT Air Cushion Asia",d:28},"PKG-601":{s:"PT Kemas Daur Ulang",d:5}};
const ltOf=i=>Number.isFinite(i.lt)?i.lt:(LT[i.kode]||{d:14}).d;
const addD=n=>{const d=new Date(today()+"T00:00:00");d.setDate(d.getDate()+n);return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
function setLT(k,v){const it=inv.find(i=>i.kode===k),n=Math.round(Number(v));if(it&&n>=0&&n<=365){it.lt=n;persist()}render()}
const inTr=k=>so.filter(s=>s.kode===k&&s.status==="Open").reduce((x,s)=>x+s.qty-(s.recv||0),0);
const arrive=(k,due)=>so.filter(s=>s.kode===k&&s.status==="Open"&&s.eta<=due).reduce((x,s)=>x+s.qty-(s.recv||0),0);
function renderSO(){const td=today();
 $("t-so").innerHTML=[...so].sort((a,b)=>a.status===b.status?a.eta.localeCompare(b.eta):a.status==="Open"?-1:1).map(s=>{const it=inv.find(i=>i.kode===s.kode)||{nama:s.kode,satuan:""},dl=Math.round((new Date(s.eta)-new Date(td))/864e5),open=s.status==="Open";
  return `<tr class="hover:bg-slate-50"><td class="p-2 font-mono text-xs font-semibold">${esc(s.no)}</td><td class="p-2">${esc(s.kode)} <span class="text-xs text-slate-500">${esc(it.nama)}</span></td><td class="p-2">${fmt(s.qty)} ${esc(it.satuan)}${s.recv>0?`<div class="text-xs text-slate-600">diterima ${fmt(s.recv)}, sisa ${fmt(s.qty-s.recv)}</div>`:""}</td><td class="p-2 whitespace-nowrap">${esc(s.eta)}${open?`<div class="text-xs ${dl<0?"text-rose-700 font-semibold":"text-slate-500"}">${dl>=0?dl+" hari lagi":Math.abs(dl)+" hari lewat"}</div>`:""}</td><td class="p-2 text-xs">${esc((LT[s.kode]||{s:"-"}).s)}</td><td class="p-2"><span class="text-xs font-semibold px-2 py-0.5 rounded-full ${open?"bg-blue-100 text-blue-800":"bg-emerald-100 text-emerald-800"}">${open?(s.recv>0?"Sebagian diterima":"Dalam perjalanan"):"Diterima"}</span></td><td class="p-2 whitespace-nowrap">${open?`<input type="number" id="rc-${esc(s.id)}" min="0.01" step="any" value="${s.qty-(s.recv||0)}" aria-label="Qty diterima ${esc(s.no)}" class="w-20 border rounded px-1.5 py-1 text-xs"> <button onclick="recvSO('${esc(s.id)}')" class="text-xs text-emerald-700 hover:underline mr-2">Terima</button>`:""}<button onclick="delSO('${esc(s.id)}')" class="text-xs text-rose-600 hover:underline" aria-label="Hapus pesanan">Hapus</button></td></tr>`}).join("")||`<tr><td colspan="7" class="p-4 text-center text-slate-500">Belum ada pesanan supplier.</td></tr>`}
function recvSO(id){const s=so.find(x=>x.id===id);if(!s||s.status!=="Open")return;const rem=s.qty-(s.recv||0),el=$("rc-"+id),q=Number(el?el.value:rem);
 if(!(q>0)||q>rem+1e-9){toast("Qty diterima harus 0 - "+fmt(rem));return}
 adjust(s.kode,q,"IN","GR "+s.no+(q<rem?" (parsial)":""));s.recv=Math.round(((s.recv||0)+q)*1000)/1000;if(s.recv>=s.qty)s.status="Diterima";persist();render();toast(s.status==="Diterima"?"Pesanan diterima penuh":"Penerimaan parsial dicatat")}
function delSO(id){const s=so.find(x=>x.id===id);if(!s||!confirm("Hapus pesanan ini?"+(s.status==="Diterima"||s.recv>0?" Stok yang sudah ditambahkan tidak ikut dikurangi.":"")))return;so=so.filter(x=>x!==s);persist();render();toast("Pesanan dihapus")}
$("fso").addEventListener("submit",e=>{e.preventDefault();const err=$("so-err"),s={id:"so"+Date.now(),no:$("so-no").value.trim(),kode:$("so-kode").value,qty:Number($("so-qty").value),tgl:today(),eta:$("so-eta").value,status:"Open"};
 let m="";if(!s.no)m="No. PO supplier wajib diisi.";else if(!(s.qty>0))m="Qty harus lebih dari 0.";else if(!s.eta)m="ETA wajib diisi.";else if(s.eta<s.tgl)m="ETA tidak boleh sebelum hari ini.";else if(so.some(x=>x.no===s.no))m="No. PO supplier sudah ada.";
 if(m){err.textContent=m;err.classList.remove("hidden");return}err.classList.add("hidden");
 so.push(s);persist();render();$("fso").reset();soEta();toast("Pesanan dicatat")});
let pchart=null;
function renderPareto(all){
 const rows=all.filter(r=>unit(r)==="Pairs"),g={};let tot=0;
 rows.forEach(r=>{const s=r.target-r.aktual;if(s>0){const k=r.alasan||"Tanpa keterangan";g[k]=(g[k]||0)+s;tot+=s}});
 const ks=Object.keys(g).sort((a,b)=>g[b]-g[a]);
 $("pa-none").classList.toggle("hidden",ks.length>0);$("pa-wrap").classList.toggle("hidden",ks.length===0);
 if(pchart){pchart.destroy();pchart=null}
 $("pa-sub").textContent=ks.length?"Total shortfall "+fmt(tot)+" pairs dari "+rows.filter(r=>r.aktual<r.target).length+" laporan. Penyebab teratas: "+ks[0]+" ("+(g[ks[0]]/tot*100).toFixed(0)+"%).":"";
 if(!ks.length)return;
 let c=0;const cum=ks.map(k=>{c+=g[k];return +(c/tot*100).toFixed(1)});
 pchart=new Chart($("pareto").getContext("2d"),{data:{labels:ks,datasets:[{type:"bar",label:"Shortfall (pairs)",data:ks.map(k=>g[k]),backgroundColor:"#e11d48",borderRadius:4,yAxisID:"y"},{type:"line",label:"Kumulatif (%)",data:cum,borderColor:"#1e293b",backgroundColor:"#1e293b",tension:.2,yAxisID:"y1"}]},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true,title:{display:true,text:"Pairs"}},y1:{position:"right",min:0,max:100,grid:{drawOnChartArea:false},title:{display:true,text:"%"}}}}})}
function allocMat(done,td){
 const st={},res={};inv.forEach(i=>st[i.kode]=i.stok);
 const ords=so.filter(s=>s.status==="Open").map(s=>({k:s.kode,eta:s.eta,r:s.qty-(s.recv||0)})).sort((a,b)=>a.eta.localeCompare(b.eta));
 [...po].sort((a,b)=>a.due.localeCompare(b.due)).forEach(p=>{
  const rem=Math.max(0,p.qty-(done[p.id]||0)),n=need(p.model,rem),dl=Math.round((new Date(p.due)-new Date(td))/864e5),o={short:[],late:[],used:false,q:{}};
  for(const k in n){const it=inv.find(i=>i.kode===k);if(!it)continue;let q=n[k];
   const f=Math.min(st[k]||0,q);st[k]=(st[k]||0)-f;q-=f;
   if(q>1e-9)ords.forEach(x=>{if(x.k===k&&x.r>0&&x.eta<=p.due&&q>1e-9){const t=Math.min(x.r,q);x.r-=t;q-=t;o.used=true}});
   if(q>1e-9){o.short.push(k);o.q[k]=q;if(ltOf(it)>dl)o.late.push(k)}}
  res[p.id]=o});
 return res}
function renderMRP(){const q=Math.max(0,Number($("r-qty").value)||0),n=need($("r-model").value,q);
 $("t-mrp").innerHTML=Object.keys(n).map(k=>{const it=inv.find(i=>i.kode===k);if(!it)return"";const short=Math.max(0,n[k]-it.stok);
  return `<li class="flex justify-between gap-2 ${short>0?"text-rose-700":"text-slate-700"}"><span>${esc(k)}: perlu ${fmt(n[k])} ${esc(it.satuan)}</span><span>${short>0?"kurang "+fmt(short):"cukup"}</span></li>`}).join("")}

let editId=null;
function editProd(id){const r=prod.find(x=>String(x.id)===String(id));if(!r)return;editId=r.id;
 $("i-tgl").value=r.tanggal;$("i-shift").value=r.shift;$("i-lini").value=r.lini;$("i-model").value=r.model;$("i-target").value=r.target;$("i-aktual").value=r.aktual;$("i-rej").value=r.reject;$("i-alasan").value=r.alasan;
 $("i-submit").textContent="Update Laporan";$("i-cancel").classList.remove("hidden");$("fp").scrollIntoView({behavior:"smooth"})}
function cancelEdit(){editId=null;$("i-submit").textContent="Simpan Laporan";$("i-cancel").classList.add("hidden");$("fp").reset();$("i-tgl").value=today()}
function renderPO(){
 const td=today(),asm=prod.filter(r=>dept(r)==="Assembly"),days=new Set(asm.map(r=>r.tanggal)).size||1,cap=asm.reduce((s,r)=>s+r.aktual,0)/days,done={};
 Object.keys(MODELS).forEach(m=>{const g=po.filter(p=>p.model===m).sort((a,b)=>a.due.localeCompare(b.due));if(!g.length)return;const s=g.reduce((x,p)=>p.mulai<x?p.mulai:x,g[0].mulai);let pool=asm.filter(r=>r.model===m&&r.tanggal>=s).reduce((x,r)=>x+r.aktual,0);g.forEach(p=>{const u=Math.min(pool,p.qty);done[p.id]=u;pool-=u})});
 const CL={Selesai:"bg-emerald-100 text-emerald-800",Terlambat:"bg-rose-100 text-rose-800",Berisiko:"bg-amber-100 text-amber-800","On track":"bg-blue-100 text-blue-800"};
 const AL=allocMat(done,td);$("po-cap").textContent="Rata-rata kapasitas Assembly: "+fmt(cap)+" pairs/hari (dari "+days+" hari data).";
 $("t-po").innerHTML=[...po].sort((a,b)=>a.due.localeCompare(b.due)).map(p=>{
  const d=done[p.id]||0,rem=Math.max(0,p.qty-d),dl=Math.round((new Date(p.due)-new Date(td))/864e5),pd=rem/Math.max(dl,1);
  let st;
  const n=need(p.model,rem),al=AL[p.id]||{short:[],late:[],used:false,q:{}},shl=al.short,sh=shl.length,late=al.late,pc=Math.min(100,pct(d,p.qty));st=rem===0?"Selesai":dl<0?"Terlambat":(pd>cap||late.length)?"Berisiko":"On track";
  return `<tr class="hover:bg-slate-50"><td class="p-2 font-mono text-xs font-semibold">${esc(p.no)}</td><td class="p-2">${esc(p.buyer)}</td><td class="p-2 text-xs font-mono">${esc(p.model)}</td><td class="p-2">${fmt(p.qty)}</td><td class="p-2 min-w-[130px]"><div class="h-2 bg-slate-200 rounded"><div class="h-2 bg-blue-600 rounded" style="width:${pc}%"></div></div><span class="text-xs text-slate-600">${fmt(d)} (${pc.toFixed(0)}%)</span></td><td class="p-2 whitespace-nowrap">${esc(p.due)}<div class="text-xs text-slate-500">${dl>=0?dl+" hari lagi":Math.abs(dl)+" hari lewat"}</div></td><td class="p-2">${rem?fmt(pd):"-"}</td><td class="p-2 text-xs">${!rem?"-":late.length?`<span class="text-rose-700 font-semibold">${late.length} item tidak sempat</span><div class="text-slate-600">${late.map(k=>esc(k)+" kurang "+fmt(al.q[k]||0)+" (LT "+ltOf(inv.find(i=>i.kode===k))+" hr)").join(", ")}</div>`:sh?`<span class="text-amber-800 font-semibold">${sh} item kurang, order hari ini</span><div class="text-slate-600">${shl.map(k=>esc(k)+" kurang "+fmt(al.q[k]||0)).join(", ")}</div>`:`<span class="text-slate-600">Cukup${al.used?" (dgn in-transit)":""}</span>`}</td><td class="p-2"><span class="text-xs font-semibold px-2 py-0.5 rounded-full ${CL[st]}">${st}</span></td><td class="p-2"><button onclick="delPO('${esc(p.id)}')" class="text-xs text-rose-600 hover:underline" aria-label="Hapus PO">Hapus</button></td></tr>`}).join("")||`<tr><td colspan="10" class="p-4 text-center text-slate-500">Belum ada PO.</td></tr>`}
function delPO(id){if(!confirm("Hapus PO ini?"))return;po=po.filter(p=>p.id!==id);persist();renderPO();toast("PO dihapus")}
$("fpo").addEventListener("submit",e=>{e.preventDefault();const err=$("po-err"),p={id:"po"+Date.now(),no:$("po-no").value.trim(),buyer:$("po-buyer").value.trim(),model:$("po-model").value,qty:Number($("po-qty").value),mulai:today(),due:$("po-due").value};
 let m="";if(!p.no||!p.buyer)m="No. PO dan buyer wajib diisi.";else if(!(p.qty>=1))m="Qty minimal 1.";else if(!p.due)m="Due date wajib diisi.";else if(p.due<p.mulai)m="Due date tidak boleh sebelum hari ini.";else if(po.some(x=>x.no===p.no))m="No. PO sudah ada.";
 if(m){err.textContent=m;err.classList.remove("hidden");return}err.classList.add("hidden");
 po.push(p);persist();renderPO();$("fpo").reset();toast("PO ditambahkan")});
function delProd(id){const r=prod.find(x=>String(x.id)===String(id));if(!r||!confirm("Hapus laporan ini?"+(r.applied?" Stok material akan dikembalikan.":"")))return;
 if(r.applied){const n=need(r.model,r.aktual);for(const k in n)adjust(k,n[k],"IN","Rollback hapus laporan")}
 prod=prod.filter(x=>x!==r);persist();render();toast("Laporan dihapus")}

$("fp").addEventListener("submit",e=>{e.preventDefault();const err=$("i-err");
 const r={id:"p"+Date.now(),tanggal:$("i-tgl").value,shift:$("i-shift").value,lini:$("i-lini").value,model:$("i-model").value,target:Number($("i-target").value),aktual:Number($("i-aktual").value),reject:Number($("i-rej").value),alasan:$("i-alasan").value,applied:false};
 let m="";
 if(!r.tanggal)m="Tanggal wajib diisi.";else if(!(r.target>=1))m="Target minimal 1.";else if(!(r.aktual>=0)||!(r.reject>=0))m="Aktual dan B-Grade tidak boleh negatif.";
 else if(r.reject>r.aktual)m="B-Grade tidak boleh melebihi Aktual.";else if(r.aktual>r.target*1.3)m="Aktual melebihi 130% target, periksa input.";
 else if(r.aktual<r.target&&!r.alasan)m="Pilih penyebab shortfall.";
 if(m){err.textContent=m;err.classList.remove("hidden");return}err.classList.add("hidden");
 let msg="Laporan tersimpan",idx=-1;
 if(editId){idx=prod.findIndex(x=>x.id===editId);if(idx>=0){const o=prod[idx];if(o.applied){const n0=need(o.model,o.aktual);for(const k in n0)adjust(k,n0[k],"IN","Rollback edit laporan")}r.id=o.id;msg="Laporan diperbarui"}}
 if(dept(r)==="Assembly"){const n=need(r.model,r.aktual);for(const k in n)adjust(k,-n[k],"OUT","Assembly "+r.model.split(" ")[0]);r.applied=true;msg+=" & stok material dikurangi (BOM)"}
 if(idx>=0)prod[idx]=r;else prod.push(r);const was=!!editId;persist();render();if(was)cancelEdit();toast(msg)});

$("fm").addEventListener("submit",e=>{e.preventDefault();const q=Number($("m-qty").value),t=$("m-tipe").value,k=$("m-kode").value,it=inv.find(i=>i.kode===k),err=$("m-err");
 let m="";if(!(q>0))m="Jumlah harus lebih dari 0.";else if(t==="OUT"&&it&&q>it.stok)m="Stok tidak cukup untuk dikeluarkan.";
 if(m){err.textContent=m;err.classList.remove("hidden");return}err.classList.add("hidden");
 adjust(k,t==="IN"?q:-q,t,$("m-ket").value.trim());persist();render();$("fm").reset();toast("Mutasi dicatat")});

function csvCell(v){let s=String(v??"");if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function exportCSV(w){let rows;if(w==="prod"){rows=[["Tanggal","Shift","Departemen","Line","Article","Target","Aktual","B-Grade","Penyebab"],...prod.map(r=>[r.tanggal,r.shift,dept(r),r.lini,r.model,r.target,r.aktual,r.reject,r.alasan])]}
 else rows=[["Kode","Kategori","Nama","Supplier","Lead time (hari)","Stok","Safety","Satuan"],...inv.map(i=>[i.kode,i.kategori,i.nama,(LT[i.kode]||{s:""}).s,ltOf(i),i.stok,i.min,i.satuan])];
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(csvCell).join(",")).join("\n")],{type:"text/csv;charset=utf-8;"}));a.download=w==="prod"?"Laporan_Produksi.csv":"Stok_Material.csv";a.click()}
function resetData(){if(!confirm("Kembalikan semua data ke default?"))return;try{["inv","prod","mov","po","so"].forEach(k=>localStorage.removeItem("adis_v3_"+k))}catch(e){}
 inv=structuredClone(defInv);prod=structuredClone(defProd);mov=[];po=structuredClone(defPO);so=structuredClone(defSO);render();toast("Data direset")}
function clearFilter(){$("f-dept").value="ALL";$("f-from").value="";$("f-to").value="";render()}

// init
$("i-lini").innerHTML=LINES.map(l=>`<option value="${esc(l.n)}">${esc(l.n)}</option>`).join("");
const mo=Object.keys(MODELS).map(m=>`<option>${esc(m)}</option>`).join("");$("i-model").innerHTML=mo;$("r-model").innerHTML=mo;$("po-model").innerHTML=mo;
$("m-kode").innerHTML=inv.map(i=>`<option value="${esc(i.kode)}">${esc(i.kode)} - ${esc(i.nama)}</option>`).join("");
$("f-kat").innerHTML+=[...new Set(inv.map(i=>i.kategori))].map(k=>`<option>${esc(k)}</option>`).join("");
$("i-tgl").value=today();$("so-kode").innerHTML=inv.map(i=>`<option value="${esc(i.kode)}">${esc(i.kode)} - ${esc(i.nama)}</option>`).join("");const soEta=()=>{const it=inv.find(i=>i.kode===$("so-kode").value);if(it)$("so-eta").value=addD(ltOf(it))};$("so-kode").addEventListener("change",soEta);soEta();
["f-dept","f-from","f-to","f-kat"].forEach(id=>$(id).addEventListener("change",render));
["r-model","r-qty"].forEach(id=>$(id).addEventListener("input",renderMRP));
render();