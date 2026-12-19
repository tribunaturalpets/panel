/* Talento humano: Encuestas.
   Es el mismo módulo del panel de expedientes (mismas tablas enc_*, plantillas, campañas, respuestas y envíos).
   Mientras el panel de expedientes siga en uso, las invitaciones se arman con los expedientes de esa app:
   cada persona se identifica con su número de expediente (th_empleados.exp_id). */
window.THENC=(function(){
const $=(s,r=document)=>r.querySelector(s);
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const toD=s=>{if(!s||typeof s!=="string")return null;const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;return new Date(+m[1],+m[2]-1,+m[3],12);};
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate(),12);};
const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:"";
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
const diff=(a,b)=>Math.round((b-a)/86400000);
const fmtD=s=>{const d=typeof s==="string"?toD(s):s;return d?d.toLocaleDateString("es-CO",{day:"2-digit",month:"short",year:"numeric"}).replace(/\./g,""):"—";};
const dmy=s=>{const d=toD(s);return d?`${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`:"";};
const norm=s=>String(s||"").trim().toLowerCase();
const titulo=s=>{s=String(s??"").trim();if(!s||(s!==s.toUpperCase()&&s!==s.toLowerCase()))return s;return s.toLowerCase().split(/\s+/).map((w,i)=>i&&["de","del","la","las","los","y"].includes(w)?w:w.charAt(0).toUpperCase()+w.slice(1)).join(" ");};
const nombre=e=>`${e.nombres||""} ${e.apellidos||""}`.trim()||"Sin nombre";
const stamp=()=>iso(today());
const toast=m=>aviso(m);
function leerForm(form){const o={};new FormData(form).forEach((v,k)=>{o[k]=typeof v==="string"?v.trim():v;});return o;}
function confirmar(t,msg,ok="Confirmar"){return window.confirmar(t,msg,ok);}
const INFORMES=[];
/* Las personas de Talento humano, con el número de expediente que usan las encuestas */
const S={sb,view:"encuestas",dirty:false,sel:null,rp:{},emps:[]};
function empsDesdeTalento(){S.emps=T.emp.filter(e=>e.exp_id).map(e=>{const j=empDe(e.jefe_id);return {id:e.exp_id,_th:e.id,nombres:e.nombres,apellidos:e.apellidos,email:e.email||"",area:e.area||"",
  cargo:e.cargo||(cargoDe(e.cargo_id)||{}).nombre||"",jefe:e.jefe_texto||(j?nombre(j):""),estado:e.estado==="retirado"?"retirado":"activo",fechaIngreso:e.fecha_ingreso||"",ejemplo:false};});}
const activos=()=>S.emps.filter(e=>e.estado!=="retirado");
function render(){if(T.tab==="empleados"&&T.ftab==="encuestas"){const fb=$("#fbody"),e=empDe(T.sel);if(fb&&e)fb.innerHTML=ficha(e);let m=$("#modal");if(!m){m=document.createElement("div");m.id="modal";m.className="ghx";document.body.appendChild(m);}return;}
  if(T.tab!=="encuestas")return;let m=$("#modal");if(!m){m=document.createElement("div");m.id="modal";m.className="ghx";document.body.appendChild(m);}
  $("#vista").innerHTML=`<div class="ghx">${vEncuestas()}</div>${sinExp()}`;}
function setView(v){if(v==="ajustes"){S.encTab="config";S.encCamp=null;S.encEdit=null;}render();window.scrollTo(0,0);}
function sinExp(){const n=T.emp.filter(e=>e.estado==="activo"&&!e.exp_id).length;return n?`<p class="n" style="margin-top:14px">${n===1?"1 persona creada":n+" personas creadas"} en Talento humano todavía no ${n===1?"recibe":"reciben"} encuestas: las invitaciones se arman con los expedientes del panel anterior hasta que se termine el paso a Talento humano.</p>`:"";}
async function guardarXlsx(filename,sheets){if(!window.XLSX){toast("No cargó el generador de Excel. Recargue la página.");return;}const wb=XLSX.utils.book_new();
  sheets.forEach(s=>{const head=[["Alimentos Saludables para Mascotas S.A.S."],[s.titulo],["Generado: "+dmy(iso(today()))],[]];if(s.resumen){s.resumen.forEach(r=>head.push(r));head.push([]);}
    const ws=s.plano?XLSX.utils.json_to_sheet(s.rows):XLSX.utils.aoa_to_sheet(head);if(!s.plano)XLSX.utils.sheet_add_json(ws,s.rows.length?s.rows:[{"Resultado":"Sin registros"}],{origin:"A"+(head.length+1)});
    XLSX.utils.book_append_sheet(wb,ws,String(s.nombre).replace(/[\\/?*[\]:]/g,"").slice(0,31));});XLSX.writeFile(wb,filename);toast("Excel descargado");}
/* ===ENCUESTAS=== */
/* --- encuestas de talento humano (funciona en la versión web: Supabase + Edge Functions) --- */
const ENC_ESTADOS={borrador:["Borrador","c-mute"],programada:["Programada","c-info"],abierta:["Abierta","c-ok"],cerrada:["Cerrada","c-mute"],cancelada:["Cancelada","c-crit"]};
const DEST_ESTADOS={pendiente:["Pendiente","c-info"],enviada:["Enviada","c-ok"],sin_correo:["Sin correo","c-warn"],error:["Error de envío","c-crit"],respondida:["Respondida","c-ok"],vencida:["Vencida","c-mute"],cerrada:["Cerrada","c-mute"],omitido:["Omitido","c-mute"]};
const ENC_TABS=[["resumen","Resumen"],["plantillas","Plantillas"],["campanas","Campañas"],["calendario","Calendario"],["comparar","Comparativos"],["registro","Registro"],["config","Configuración"]];
const TIPOS_PREG=[["escala5","Escala 1 a 5"],["abierta","Abierta"],["opcion","Opción única"],["area","Área (opcional)"]];
const MODOS_DEST=[["todos","Todos los empleados activos"],["area","Por área"],["cargo","Por cargo"],["jefe","Por jefe inmediato"],["especificos","Empleados específicos"]];
const REGLAS_TXT={ingreso:["Ingreso y adaptación","días después de la fecha de ingreso"],prueba:["Seguimiento al periodo de prueba","días antes de terminar el periodo de prueba"],salida:["Encuesta de salida","días después de la fecha de retiro"],capacitacion:["Evaluación de capacitación","días después de una novedad tipo Capacitación"]};
const REC_OPCIONES=[7,5,3,2,1,0];
Object.assign(S,{enc:{ok:false,cargando:false,error:"",t:0,cfg:null,plantillas:[],preguntas:[],campanas:[],dest:[],reglas:[],resumen:[],resp:[],det:[],envios:[],audit:[]},
  encTab:"resumen",encCamp:null,encEdit:null,encRes:{},encF:{estado:"",plantilla:"",anio:""},encAnio:Math.max(2027,new Date().getFullYear()),encCmp:{p:"",a:"",b:""},encVer:null});

const encPl = id => S.enc.plantillas.find(p=>p.id===id)||null;
const encPregs = id => S.enc.preguntas.filter(q=>q.plantilla_id===id).sort((a,b)=>a.orden-b.orden);
const encCampDe = id => S.enc.campanas.find(c=>c.id===id)||null;
const encSum = id => S.enc.resumen.find(r=>r&&r.id===id)||null;
const encNombrePl = id => (encPl(id)||{}).nombre||id;
const encPct = p => p==null?"—":`${Number(p).toLocaleString("es-CO",{maximumFractionDigits:1})} %`;
const encProm = p => p==null||p===""?"—":Number(p).toFixed(2).replace(".",",");
const encRes = p => p==null?null:Math.round(Number(p)/5*1000)/10;
const encSem = r => r==null?"c-mute":r>=85?"c-ok":r>=70?"c-warn":"c-crit";
const encSemTxt = r => r==null?"Sin datos":r>=85?"Verde":r>=70?"Amarillo":"Rojo";
const encSemS = r => r==null?"":r>=85?"s-ok":r>=70?"s-warn":"s-crit";
const emailOk = e => /^[^@\s<>",;']+@[^@\s<>",;']+\.[a-z]{2,}$/i.test(String(e||"").trim());
const sinCorreo = () => activos().filter(e=>!e.ejemplo&&!emailOk(e.email));
const encFechaCamp = c => String(c.fecha_apertura||(c.envio_en||"").slice(0,10)||"");
function fmtDT(s){ if(!s) return "—"; const d=new Date(s); if(isNaN(d)) return "—"; return d.toLocaleString("es-CO",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}).replace(/\./g,""); }
function chipCamp(c){ const [t,k]=ENC_ESTADOS[c.estado]||[c.estado,"c-mute"]; return `<span class="chip ${k}">${t}</span>${c.modo==="prueba"?` <span class="chip c-warn">Prueba</span>`:""}${c.continua?` <span class="chip c-info">Automática</span>`:""}`; }
function chipDest(d,anon){ let k=d.estado; if(anon&&k==="respondida") k="enviada"; const [t,c]=DEST_ESTADOS[k]||[k,"c-mute"]; return `<span class="chip ${c}">${t}</span>`; }
const chipTipo = anon => anon?`<span class="chip c-ok">Anónima</span>`:`<span class="chip c-info">Identificada</span>`;
function poblacionTxt(d,c){ d=d||{}; const v=d.valores||[], m=d.modo||"todos"; let t;
  if(c&&c.continua) return "Automática por evento";
  if(m==="todos") t="Todos los activos"+((d.excluir||[]).length?` menos ${d.excluir.length}`:"");
  else if(m==="especificos") t=`${v.length} persona${v.length===1?"":"s"} elegida${v.length===1?"":"s"}`;
  else t=`${{area:"Área",cargo:"Cargo",jefe:"Jefe"}[m]||m}: ${v.join(", ")||"—"}`;
  if(c&&c.lider_modo==="jefe") t+=" · cada quien evalúa a su jefe"; if(c&&c.lider_modo==="fijo"&&c.lider) t+=` · líder: ${c.lider}`; return t; }
function candidatosEnc(dest,liderModo,lider){ const d=dest||{}, m=d.modo||"todos", vals=(d.valores||[]).map(norm), exc=new Set(d.excluir||[]);
  let l=S.emps.filter(e=>!e.ejemplo&&(e.estado!=="retirado"||m==="especificos")&&!exc.has(e.id)&&(m==="todos"||(m==="area"&&vals.includes(norm(e.area)))||(m==="cargo"&&vals.includes(norm(e.cargo)))||(m==="jefe"&&vals.includes(norm(e.jefe)))||(m==="especificos"&&vals.includes(norm(e.id)))));
  if(liderModo==="fijo"&&lider) l=l.filter(e=>norm(nombre(e))!==norm(lider));
  return {lista:l, sinCorreo:l.filter(e=>!emailOk(e.email)), sinJefe:liderModo==="jefe"?l.filter(e=>!String(e.jefe||"").trim()):[]}; }
const jefesLista = () => [...new Set(activos().map(e=>String(e.jefe||"").trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"es"));

/* --- datos --- */
async function encTodas(t,cols="*",ord){ let out=[],d=0; for(;;){ let q=S.sb.from(t).select(cols); if(ord) q=q.order(ord[0],{ascending:ord[1]!==false}); const {data,error}=await q.range(d,d+999); if(error) throw error; out=out.concat(data||[]); if(!data||data.length<1000) break; d+=1000; } return out; }
async function encCargar(){ if(!S.sb||S.enc.cargando) return; S.enc.cargando=true;
  try{ const ultimos=(t)=>S.sb.from(t).select("*").order("id",{ascending:false}).limit(400).then(r=>{ if(r.error) throw r.error; return r.data||[]; });
    const [cfg,pl,pr,ca,re,de,su,rs,dt,en,au]=await Promise.all([
      encTodas("enc_config"),encTodas("enc_plantillas","*",["orden"]),encTodas("enc_preguntas","*",["orden"]),encTodas("enc_campanas","*",["creado",false]),encTodas("enc_reglas"),
      encTodas("enc_destinatarios","id,campana_id,plantilla_id,empleado_id,nombre,email,area,cargo,evento_ref,contexto,estado,creado,expira,enviado_en,respondido_en,intentos,ultimo_error,nota"),
      S.sb.rpc("enc_resumen").then(r=>{ if(r.error) throw r.error; return r.data||[]; }),
      encTodas("enc_respuestas"),encTodas("enc_respuestas_detalle"),ultimos("enc_envios"),ultimos("enc_auditoria")]);
    Object.assign(S.enc,{ok:true,error:"",cfg:cfg[0]||null,plantillas:pl,preguntas:pr,campanas:ca,reglas:re,dest:de,resumen:su,resp:rs,det:dt,envios:en,audit:au,t:Date.now()}); S.encRes={};
  }catch(err){ const m=String(err&&(err.message||err.code)||err||""); S.enc.ok=false; S.enc.t=Date.now(); S.enc.error=/does not exist|Could not find|PGRST20\d|42P01|schema cache/i.test(m)?"sin-sql":m; }
  finally{ S.enc.cargando=false; } if(!S.dirty) render(); }
async function encResultados(id,forzar){ if(!forzar&&S.encRes[id]) return S.encRes[id]; const {data,error}=await S.sb.rpc("enc_resultados",{p_campana:id}); if(error) throw error; S.encRes[id]=data; return data; }
async function encProcesarAhora(){ try{ const {data,error}=await S.sb.functions.invoke("encuestas-envios",{body:{accion:"procesar"}}); if(error) throw error; return data||{}; }catch(err){ return {ok:false,error:String(err&&err.message||err)}; } }
async function encRpc(fn,args){ const {data,error}=await S.sb.rpc(fn,args||{}); if(error) throw error; return data; }
const encErr = err => { const m=String(err&&(err.message||err.error_description)||err||""); return /42501|No autorizado|permission/i.test(m)?"No tienes permiso para esta acción.":m.replace(/^.*?ERROR:\s*/,"").slice(0,220)||"No se pudo completar. Revisa la conexión."; };

/* --- alertas (Panel y Resumen) --- */
function encAlertas(){ if(!S.sb||!S.enc.ok) return []; const out=[], t=today();
  for(const c of S.enc.campanas.filter(x=>x.estado==="abierta"&&!x.continua&&x.fecha_cierre)){ const dd=diff(t,toD(c.fecha_cierre)), r=encSum(c.id)||{};
    if(dd>=0&&dd<=3) out.push({n:(r.participacion??0)<70?"warn":"info",t:`${encNombrePl(c.plantilla_id)} cierra ${dd===0?"hoy":dd===1?"mañana":`en ${dd} días`}`,d:`Participación ${encPct(r.participacion??0)} · ${r.respuestas||0} de ${Math.max(0,(r.invitados||0)-(r.sin_correo||0))} respuestas`,id:c.id}); }
  const sc=sinCorreo(); if(sc.length) out.push({n:"warn",t:`${sc.length} colaborador${sc.length===1?" no tiene":"es no tienen"} correo registrado`,d:sc.slice(0,6).map(nombre).join(", ")+(sc.length>6?"…":"")+" · No recibirán encuestas hasta que lo registres en la ficha."});
  const errs=S.enc.dest.filter(d=>d.estado==="error"&&(encCampDe(d.campana_id)||{}).estado==="abierta"); if(errs.length) out.push({n:"crit",t:`${errs.length} correo${errs.length===1?"":"s"} de encuesta con error de envío`,d:"Revisa la campaña y usa “Reintentar envío”.",id:errs[0].campana_id});
  const porPl={}; for(const d of S.enc.dest){ const c=encCampDe(d.campana_id); if(!c||c.anonima||c.estado!=="abierta"||!["pendiente","enviada"].includes(d.estado)) continue; (porPl[c.plantilla_id]=porPl[c.plantilla_id]||[]).push(d); }
  for(const [p,l] of Object.entries(porPl)) out.push({n:"info",t:`Encuesta de ${encNombrePl(p).toLowerCase()} pendiente para ${l.length} colaborador${l.length===1?"":"es"}`,d:l.slice(0,5).map(d=>d.nombre).join(", ")+(l.length>5?"…":"")});
  return out; }

const encCuentaEmp = e => S.sb&&S.enc.ok?S.enc.dest.filter(d=>d.empleado_id===e.id&&!(encCampDe(d.campana_id)||{anonima:true}).anonima).length:0;
function encPanelAlertas(){ return encAlertas().map(a=>`<div class="al ${a.n}" data-act="${a.id?"enc-ver":"enc-tab"}" ${a.id?`data-id="${a.id}"`:`data-t="resumen"`} tabindex="0"><span class="bar"></span><div><div class="t">Encuestas · ${esc(a.t)}</div><div class="d">${esc(a.d)}</div></div><div class="when"></div></div>`).join(""); }
function encPanelCard(){ if(!S.sb) return ""; if(!S.enc.ok) return `<div class="card pad stack" data-act="enc-tab" data-t="resumen" style="cursor:pointer"><h3>Encuestas</h3><span class="muted">${S.enc.error==="sin-sql"?"Falta preparar la base de datos de encuestas.":"Cargando…"}</span></div>`;
  const t=today(); const ab=S.enc.campanas.filter(c=>c.estado==="abierta"&&!c.continua); const s=ab.map(c=>encSum(c.id)).filter(Boolean); const inv=s.reduce((x,r)=>x+Math.max(0,r.invitados-r.sin_correo),0), rsp=s.reduce((x,r)=>x+r.respuestas,0);
  const prox=S.enc.campanas.filter(c=>c.estado==="programada"&&c.envio_en&&diff(t,new Date(c.envio_en))<=30).length; const cierre=ab.filter(c=>c.fecha_cierre&&diff(t,toD(c.fecha_cierre))<=7).length;
  return `<div class="card pad stack" data-act="enc-tab" data-t="resumen" style="cursor:pointer"><h3>Encuestas</h3><div class="kv"><dt>Encuestas activas</dt><dd class="num">${ab.length}</dd><dt>Participación actual</dt><dd class="num">${inv?encPct(Math.round(rsp/inv*1000)/10):"—"}</dd><dt>Próximas (30 días)</dt><dd class="num">${prox}</dd><dt>Pendientes de cierre (7 días)</dt><dd class="num" style="color:${cierre?"var(--warn)":"inherit"}">${cierre}</dd></div></div>`; }

/* --- vista principal --- */
function vEncuestas(){
  if(!S.sb) return `<div class="stack"><h1>Encuestas</h1><div class="card empty"><b>Disponible en la versión web</b>El módulo de encuestas envía correos y recibe respuestas desde el servidor, por eso funciona en la página de GitHub conectada a Supabase.</div></div>`;
  if(!S.enc.ok){ if(!S.enc.t&&!S.enc.cargando) encCargar();
    if(S.enc.error==="sin-sql") return `<div class="stack"><h1>Encuestas</h1><div class="card pad stack" style="max-width:640px"><h2>Falta preparar la base de datos</h2><p class="muted" style="margin:0">Ejecuta el archivo <b>encuestas-supabase.sql</b> en Supabase → SQL Editor (paso 1 de la guía) y luego pulsa Actualizar.</p><div class="row"><button class="btn pri" data-act="enc-recargar">Actualizar</button></div></div></div>`;
    if(S.enc.error) return `<div class="stack"><h1>Encuestas</h1><div class="card pad stack" style="max-width:640px"><h2>No se pudieron cargar las encuestas</h2><p class="muted" style="margin:0">${esc(S.enc.error)}</p><div class="row"><button class="btn pri" data-act="enc-recargar">Reintentar</button></div></div></div>`;
    return `<div class="loading">Cargando encuestas…</div>`; }
  if(S.encEdit) return S.encEdit.t==="plantilla"?vEncPlantillaEdit():vEncCampanaForm();
  if(S.encCamp) return vEncCampana();
  const cfg=S.enc.cfg||{}; const tab=S.encTab;
  const body = tab==="plantillas"?encPlantillasV(): tab==="campanas"?encCampanasV(): tab==="calendario"?encCalendarioV(): tab==="comparar"?encCompararV(): tab==="registro"?encRegistroV(): tab==="config"?`<div class="stack" style="max-width:760px">${encAjustesCard()}</div>`: encResumenV();
  return `<div class="stack"><div class="spread"><h1>Encuestas</h1><div class="row">${cfg.modo==="produccion"?`<span class="chip c-ok">Producción</span>`:`<span class="chip c-warn">Modo prueba</span>`}<button class="btn" data-act="enc-recargar">${S.enc.cargando?"Actualizando…":"Actualizar"}</button><button class="btn pri" data-act="enc-nueva">+ Nueva campaña</button></div></div>
  ${cfg.modo!=="produccion"?`<div class="banner c-warn"><span><b>Modo prueba:</b> los correos solo llegan a ${esc(cfg.correo_prueba||"(sin correo de prueba)")}, máximo ${cfg.max_correos_prueba||5} por campaña. Cuando todo esté validado, cambia a Producción en Configuración.</span><button class="btn sm" data-act="enc-ir-ajustes">Ir a Configuración</button></div>`:""}
  <div class="card"><div class="subtabs">${ENC_TABS.map(([k,l])=>`<button data-act="enc-tab" data-t="${k}" aria-current="${tab===k}">${l}</button>`).join("")}</div></div>
  ${body}</div>`; }

function encResumenV(){ const cs=S.enc.campanas, y=new Date().getFullYear();
  const ab=cs.filter(c=>c.estado==="abierta"), pr=cs.filter(c=>c.estado==="programada"), ce=cs.filter(c=>c.estado==="cerrada");
  const sAb=ab.map(c=>encSum(c.id)).filter(Boolean); const inv=sAb.reduce((s,r)=>s+Math.max(0,r.invitados-r.sin_correo),0), rsp=sAb.reduce((s,r)=>s+r.respuestas,0);
  const conPart=S.enc.resumen.filter(r=>r&&!r.continua&&r.participacion!=null); const partProm=conPart.length?conPart.reduce((s,r)=>s+Number(r.participacion),0)/conPart.length:null;
  const ult=S.enc.resumen.filter(r=>r&&r.promedio!=null).sort((a,b)=>String(b.fecha_apertura).localeCompare(String(a.fecha_apertura))).slice(0,6);
  const prox=pr.slice().sort((a,b)=>String(a.envio_en).localeCompare(String(b.envio_en))).slice(0,6);
  const al=encAlertas(); const reglas=S.enc.reglas.slice().sort((a,b)=>Object.keys(REGLAS_TXT).indexOf(a.id)-Object.keys(REGLAS_TXT).indexOf(b.id)); const cfg=S.enc.cfg||{};
  return `<div class="tiles">
    <div class="card tile"><div class="k">Encuestas activas</div><div class="v">${ab.length}</div><div class="s">${ab.filter(c=>c.continua).length} automáticas por evento</div></div>
    <div class="card tile"><div class="k">Programadas</div><div class="v">${pr.length}</div><div class="s">${cs.filter(c=>c.estado==="borrador").length} en borrador</div></div>
    <div class="card tile"><div class="k">Cerradas</div><div class="v">${ce.length}</div><div class="s">${ce.filter(c=>(c.cerrada_en||"").startsWith(String(y))).length} en ${y}</div></div>
    <div class="card tile"><div class="k">Participación promedio</div><div class="v">${encPct(partProm==null?null:Math.round(partProm*10)/10)}</div><div class="s">${inv?`actual: ${rsp} de ${inv} invitados`:"sin campañas abiertas"}</div></div>
  </div>
  <div class="grid2">
    <div class="stack">
      ${al.length?`<div class="card"><div class="pad"><h2>Qué hay que atender</h2></div><div class="alerts">${al.map(a=>`<div class="al ${a.n}" ${a.id?`data-act="enc-ver" data-id="${a.id}"`:`data-act="enc-tab" data-t="campanas"`} tabindex="0"><span class="bar"></span><div><div class="t">${esc(a.t)}</div><div class="d">${esc(a.d)}</div></div><div class="when"></div></div>`).join("")}</div></div>`:""}
      <div class="card"><div class="pad spread"><h2>Últimos resultados</h2><button class="btn ghost sm" data-act="enc-tab" data-t="comparar">Comparar</button></div>
      ${ult.length?`<div class="tablewrap"><table><thead><tr><th>Campaña</th><th>Participación</th><th>Promedio</th><th>Resultado</th></tr></thead><tbody>${ult.map(r=>{ const rr=encRes(r.promedio); return `<tr class="click" data-act="enc-ver" data-id="${r.id}"><td><b>${esc(r.nombre)}</b><br><small class="muted">${fmtD(r.fecha_apertura)}${r.estado==="abierta"?" · abierta":""}</small></td><td class="num">${encPct(r.participacion)}<br><small class="muted">${r.respuestas} resp.</small></td><td class="num">${encProm(r.promedio)} / 5</td><td><span class="chip ${encSem(rr)}">${encPct(rr)}</span></td></tr>`; }).join("")}</tbody></table></div>`:`<div class="empty"><b>Todavía no hay resultados</b>Aparecen cuando una campaña tiene al menos ${cfg.min_anonimato||3} respuestas.</div>`}</div>
    </div>
    <div class="stack">
      <div class="card pad stack"><h3>Pendientes de responder</h3><div><b style="font-size:24px" class="num">${Math.max(0,inv-rsp)}</b> <span class="muted">invitaciones abiertas sin respuesta</span></div>
        ${sAb.length?`<div class="bars">${sAb.map(r=>{ const tot=Math.max(1,r.invitados-r.sin_correo); return `<div class="barrow"><span title="${esc(r.nombre)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.nombre)}</span><span class="track"><span class="fill" style="display:block;width:${Math.min(100,r.respuestas/tot*100)}%"></span></span><span class="n">${r.respuestas}/${tot}</span></div>`; }).join("")}</div>`:""}</div>
      <div class="card pad stack"><h3>Próximos envíos</h3>${prox.length?`<div class="kv">${prox.map(c=>`<dt><button type="button" class="linkbtn" data-act="enc-ver" data-id="${c.id}">${esc(c.nombre)}</button></dt><dd class="num">${fmtDT(c.envio_en)}</dd>`).join("")}</div>`:`<span class="muted">No hay campañas programadas. Revisa el calendario.</span>`}
        <hr class="sep"><div class="stack" style="gap:6px">${reglas.map(rg=>`<div class="spread" style="font-size:14px"><span>${esc((REGLAS_TXT[rg.id]||[rg.id])[0])}</span>${cfg.automatizaciones_activas&&rg.activa?`<span class="chip c-ok">Automática · ${rg.dias} ${rg.id==="prueba"?"días antes":"días después"}</span>`:`<span class="chip c-mute">Apagada</span>`}</div>`).join("")}</div></div>
    </div>
  </div>`; }

/* --- plantillas --- */
function encPlantillasV(){ const pl=S.enc.plantillas;
  return `<div class="card"><div class="pad spread"><div><h2>Plantillas de encuestas</h2><span class="muted">${pl.length} encuestas · las preguntas viven en la base de datos y se editan aquí, sin tocar código</span></div><button class="btn" data-act="enc-pl-nueva">+ Nueva plantilla</button></div>
  <div class="tablewrap"><table><thead><tr><th>Encuesta</th><th>Tipo</th><th>Preguntas</th><th class="hide-sm">Periodicidad</th><th>Estado</th><th></th></tr></thead><tbody>${pl.map(p=>{ const qs=encPregs(p.id).filter(q=>q.activa); const ne=qs.filter(q=>q.tipo==="escala5").length, na=qs.filter(q=>q.tipo==="abierta").length;
    return `<tr><td style="min-width:220px"><b>${esc(p.nombre)}</b><br><small class="muted">${esc(String(p.descripcion||p.objetivo||"").slice(0,150))}${String(p.descripcion||p.objetivo||"").length>150?"…":""}</small></td><td>${chipTipo(p.anonima)}</td><td class="num">${ne}+${na}<br><small class="muted" style="font-family:var(--f-body)">escala + abiertas</small></td><td class="hide-sm" style="font-size:14px">${esc(p.periodicidad||"—")}</td>
      <td><button class="btn sm ${p.activa?"":"ghost"}" data-act="enc-pl-activa" data-id="${esc(p.id)}" title="Cambiar estado">${p.activa?"Activa":"Inactiva"}</button></td>
      <td><div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm" data-act="enc-pl-ver" data-id="${esc(p.id)}">Ver</button><button class="btn sm" data-act="enc-pl-editar" data-id="${esc(p.id)}">Editar</button><button class="btn sm" data-act="enc-programar" data-id="${esc(p.id)}" ${p.activa?"":"disabled"}>Programar</button><button class="btn sm pri" data-act="enc-enviar-pl" data-id="${esc(p.id)}" ${p.activa?"":"disabled"}>Enviar ahora</button></div></td></tr>`; }).join("")}</tbody></table></div></div>`; }

function encVistaPrevia(p,qs){ let n=0, ab=false; const ESC=["Totalmente en desacuerdo","En desacuerdo","Ni de acuerdo ni en desacuerdo","De acuerdo","Totalmente de acuerdo"];
  return `<div class="stack"><div class="row">${chipTipo(p.anonima)}<span class="muted">${esc(p.periodicidad||"")}</span></div>
    ${p.titulo?`<b>${esc(p.titulo)}</b>`:""}<p style="margin:0"><b>Objetivo:</b> ${esc(p.objetivo||"")}</p><p style="margin:0"><b>Instrucciones:</b> ${esc(p.instrucciones||"")}</p>${p.nota?`<p class="muted" style="margin:0">${esc(p.nota)}</p>`:""}
    <p class="muted" style="margin:0;font-size:14px"><b>Escala:</b> ${ESC.map((t,i)=>`${i+1} = ${t}`).join(" · ")}</p>
    <ol class="prevq" style="margin:0;padding:0;list-style:none;display:grid;gap:8px">${qs.filter(q=>q.activa).map(q=>{ let pre=""; if(q.tipo==="abierta"&&!ab){ ab=true; pre=`<li><h3 style="margin-top:8px">Preguntas abiertas</h3></li>`; }
      return pre+`<li style="display:grid;grid-template-columns:2.2em minmax(0,1fr);gap:6px"><span class="num muted">${q.tipo==="escala5"?(++n)+".":"·"}</span><span>${esc(q.texto)}${q.tipo==="opcion"?`<br><small class="muted">${esc((q.opciones||[]).join(" · "))}${q.permite_otro?" · Otro: ___":""}</small>`:""}${q.dimension?` <span class="chip c-mute">${esc(q.dimension)}</span>`:""}${q.invertida?` <span class="chip c-warn" title="Estar de acuerdo indica un problema: se invierte al calcular">Invertida</span>`:""}${q.obligatoria?"":` <small class="muted">(opcional)</small>`}</span></li>`; }).join("")}</ol></div>`; }
function encModal(titulo,html){ $("#modal").innerHTML=`<div class="modal"><div class="box enc-box" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><div class="spread"><h2>${esc(titulo)}</h2><button class="btn ghost" data-act="enc-modal-x">Cerrar</button></div><div class="enc-box-body">${html}</div></div></div>`; }

function vEncPlantillaEdit(){ const ed=S.encEdit; const p=ed.id?encPl(ed.id):null; const base={...(p||{id:"",nombre:"",anonima:true,activa:true,contexto:[],dimensiones:[],periodicidad:"",escala:"1 = Totalmente en desacuerdo 2 = En desacuerdo 3 = Ni de acuerdo ni en desacuerdo 4 = De acuerdo 5 = Totalmente de acuerdo"}),...(ed.borrador||{})};
  const qs=ed.qs||(ed.qs=(p?encPregs(p.id):[]).map(q=>({...q})));
  const usada=p&&S.enc.campanas.some(c=>c.plantilla_id===p.id);
  const dims=[...new Set([...(base.dimensiones||[]),...qs.map(q=>q.dimension).filter(Boolean)])];
  const opt=(arr,sel)=>arr.map(([v,l])=>`<option value="${esc(v)}" ${v===sel?"selected":""}>${esc(l)}</option>`).join("");
  return `<div class="stack"><div class="row"><button class="btn ghost" data-act="enc-cancelar">← Plantillas</button></div><h1>${p?"Editar plantilla":"Nueva plantilla"}</h1>
  ${p&&p.oficial?`<div class="banner c-info"><span>Es una encuesta oficial del paquete 2027. Cambia preguntas solo si Gestión Humana lo aprobó. Las campañas ya enviadas conservan las preguntas con que salieron.</span></div>`:""}
  <form class="card pad stack" data-form="enc-plantilla"><datalist id="dl-dims">${dims.map(d=>`<option>${esc(d)}</option>`).join("")}</datalist>
    <div class="fgrid">
      <div class="field wide"><label class="req" for="pl-nombre">Nombre</label><input id="pl-nombre" name="nombre" required maxlength="160" value="${esc(base.nombre)}"></div>
      ${p?"":`<div class="field"><label class="req" for="pl-id">Código</label><input id="pl-id" name="id" class="mono" required pattern="[a-z0-9-]{2,60}" placeholder="ej. clima-2028" value="${esc(base.id||"")}"><span class="hint">Minúsculas, números y guiones</span></div>`}
      <div class="field"><label for="pl-anon">Tipo</label><select id="pl-anon" name="anonima"><option value="true" ${base.anonima?"selected":""}>Anónima</option><option value="false" ${base.anonima?"":"selected"}>Identificada</option></select></div>
      <div class="field"><label for="pl-per">Periodicidad recomendada</label><input id="pl-per" name="periodicidad" value="${esc(base.periodicidad||"")}"></div>
      <div class="field"><label for="pl-ev">Evento automático</label><select id="pl-ev" name="tipo_evento">${opt([["","Ninguno"],["ingreso","Ingreso"],["prueba","Periodo de prueba"],["salida","Retiro"],["capacitacion","Capacitación"]],base.tipo_evento||"")}</select></div>
      <div class="field"><label for="pl-orden">Orden en la lista</label><input id="pl-orden" name="orden" type="number" class="mono" value="${base.orden??100}"></div>
      <div class="field wide"><label for="pl-obj">Objetivo</label><textarea id="pl-obj" name="objetivo" rows="2">${esc(base.objetivo||"")}</textarea></div>
      <div class="field wide"><label for="pl-desc">Descripción (lista de plantillas)</label><textarea id="pl-desc" name="descripcion" rows="2">${esc(base.descripcion||"")}</textarea></div>
      <div class="field wide"><label for="pl-ins">Instrucciones</label><textarea id="pl-ins" name="instrucciones" rows="2">${esc(base.instrucciones||"")}</textarea></div>
      <div class="field wide"><label for="pl-nota">Nota adicional (opcional)</label><textarea id="pl-nota" name="nota" rows="2">${esc(base.nota||"")}</textarea></div>
      <div class="field wide"><label for="pl-dims">Dimensiones a consolidar (separadas por |)</label><input id="pl-dims" name="dimensiones" value="${esc((base.dimensiones||[]).join(" | "))}"></div>
      <label class="row" style="gap:8px"><input type="checkbox" name="activa" ${base.activa?"checked":""}> Activa</label>
      <label class="row" style="gap:8px"><input type="checkbox" name="requiere_lider" ${base.requiere_lider?"checked":""}> Evalúa a un líder</label>
      <label class="row" style="gap:8px"><input type="checkbox" name="ctx_cap" ${(base.contexto||[]).includes("capacitacion")?"checked":""}> Pide nombre de capacitación y facilitador</label>
    </div>
    <hr class="sep"><div class="spread"><h2>Preguntas (${qs.filter(q=>!q._borrar).length})</h2><button type="button" class="btn sm" data-act="enc-q-add">+ Agregar pregunta</button></div>
    <div class="stack" style="gap:10px">${qs.map((q,i)=>`<div class="qrow ${q._borrar?"borrada":""}" data-i="${i}">
      <div class="qhead"><input type="number" class="mono" data-q="orden" value="${q.orden??i+1}" aria-label="Orden" style="width:64px"><select data-q="tipo" aria-label="Tipo">${opt(TIPOS_PREG,q.tipo||"escala5")}</select><input data-q="dimension" list="dl-dims" placeholder="Dimensión" value="${esc(q.dimension||"")}" aria-label="Dimensión"><button type="button" class="btn ghost sm" data-act="enc-q-del" data-i="${i}">${q._borrar?"Restaurar":"Quitar"}</button></div>
      <textarea data-q="texto" rows="2" maxlength="600" aria-label="Texto de la pregunta" ${q._borrar?"disabled":""}>${esc(q.texto||"")}</textarea>
      <div class="row" style="gap:14px;font-size:14px"><label class="row" style="gap:6px"><input type="checkbox" data-q="obligatoria" ${q.obligatoria!==false?"checked":""}> Obligatoria</label><label class="row" style="gap:6px"><input type="checkbox" data-q="invertida" ${q.invertida?"checked":""}> Invertida</label><label class="row" style="gap:6px"><input type="checkbox" data-q="activa" ${q.activa!==false?"checked":""}> Activa</label>${q.tipo==="opcion"?`<label class="row" style="gap:6px"><input type="checkbox" data-q="permite_otro" ${q.permite_otro?"checked":""}> Permite “Otro”</label>`:""}</div>
      ${q.tipo==="opcion"?`<textarea data-q="opciones" rows="3" placeholder="Una opción por línea">${esc((q.opciones||[]).join("\n"))}</textarea>`:""}
    </div>`).join("")||`<div class="empty"><b>Sin preguntas</b>Agrega la primera con “+ Agregar pregunta”.</div>`}</div>
    <p class="muted" style="margin:0;font-size:13px">“Invertida”: estar de acuerdo indica un problema (por ejemplo “Existen actividades repetitivas…”); al calcular resultados el 5 cuenta como 1. Las campañas ya enviadas no cambian.</p>
    <div class="formfoot">${p&&!usada?`<button type="button" class="btn danger" data-act="enc-pl-borrar" data-id="${esc(p.id)}">Eliminar plantilla</button>`:""}${p?`<button type="button" class="btn" data-act="enc-pl-duplicar" data-id="${esc(p.id)}">Duplicar</button>`:""}<button type="button" class="btn" data-act="enc-cancelar">Cancelar</button><button class="btn pri" type="submit">Guardar plantilla</button></div>
  </form></div>`; }
function encLeerPreguntas(){ const ed=S.encEdit; if(!ed||!ed.qs) return;
  const f=$("form[data-form='enc-plantilla']"); if(f){ const o=leerForm(f); ed.borrador={nombre:o.nombre,id:o.id,anonima:o.anonima==="true",periodicidad:o.periodicidad,tipo_evento:o.tipo_evento||null,orden:o.orden,objetivo:o.objetivo,descripcion:o.descripcion,instrucciones:o.instrucciones,nota:o.nota,
    dimensiones:String(o.dimensiones||"").split("|").map(x=>x.trim()).filter(Boolean),activa:!!o.activa,requiere_lider:!!o.requiere_lider,contexto:o.ctx_cap?["capacitacion","facilitador"]:[]}; }
  document.querySelectorAll(".qrow").forEach(row=>{ const q=ed.qs[+row.dataset.i]; if(!q) return;
  row.querySelectorAll("[data-q]").forEach(inp=>{ const k=inp.dataset.q; if(inp.type==="checkbox") q[k]=inp.checked; else if(k==="orden") q[k]=Number(inp.value)||0; else if(k==="opciones") q[k]=inp.value.split("\n").map(s=>s.trim()).filter(Boolean); else q[k]=inp.value; }); }); }

/* --- campañas --- */
function encCampanasV(){ const f=S.encF; const anios=[...new Set(S.enc.campanas.map(c=>encFechaCamp(c).slice(0,4)).filter(Boolean))].sort().reverse();
  const list=S.enc.campanas.filter(c=>(!f.estado||c.estado===f.estado)&&(!f.plantilla||c.plantilla_id===f.plantilla)&&(!f.anio||encFechaCamp(c).startsWith(f.anio)))
    .sort((a,b)=>(encFechaCamp(b)||"9").localeCompare(encFechaCamp(a)||"9"));
  return `<div class="card"><div class="pad spread"><h2>Campañas</h2><div class="filters">
    <select id="encf-estado" aria-label="Estado"><option value="">Todos los estados</option>${Object.entries(ENC_ESTADOS).map(([k,[l]])=>`<option value="${k}" ${f.estado===k?"selected":""}>${l}</option>`).join("")}</select>
    <select id="encf-pl" aria-label="Encuesta"><option value="">Todas las encuestas</option>${S.enc.plantillas.map(p=>`<option value="${esc(p.id)}" ${f.plantilla===p.id?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select>
    <select id="encf-anio" aria-label="Año"><option value="">Todos los años</option>${anios.map(y=>`<option ${f.anio===y?"selected":""}>${y}</option>`).join("")}</select></div></div>
  ${list.length?`<div class="tablewrap"><table><thead><tr><th>Campaña</th><th>Envío</th><th>Cierre</th><th class="hide-sm">Población</th><th>Estado</th><th>Participación</th><th>Resultado</th></tr></thead><tbody>${list.map(c=>{ const r=encSum(c.id)||{}; const rr=encRes(r.promedio);
    return `<tr class="click" data-act="enc-ver" data-id="${c.id}"><td style="min-width:200px"><b>${esc(c.nombre)}</b><br><small class="muted">${esc(encNombrePl(c.plantilla_id))} · ${c.anonima?"anónima":"identificada"}</small></td><td class="num">${c.envio_en?fmtDT(c.envio_en):"—"}</td><td class="num">${c.continua?"Por persona":fmtD(c.fecha_cierre)}</td><td class="hide-sm" style="font-size:14px">${esc(poblacionTxt(c.destinatarios,c))}</td><td>${chipCamp(c)}</td>
      <td class="num">${r.id?`${encPct(r.participacion)}<br><small class="muted">${r.respuestas}/${Math.max(0,r.invitados-r.sin_correo)}</small>`:"—"}</td><td>${rr!=null?`<span class="chip ${encSem(rr)}">${encProm(r.promedio)} · ${encPct(rr)}</span>`:r.oculto?`<small class="muted">Menos de ${r.minimo} resp.</small>`:"—"}</td></tr>`; }).join("")}</tbody></table></div>`:`<div class="empty"><b>No hay campañas con estos filtros</b>Crea una con “+ Nueva campaña” o desde Plantillas.</div>`}</div>`; }

function encNuevaCampana(plId,ahora,fecha){ const cfg=S.enc.cfg||{}; const p=encPl(plId)||S.enc.plantillas.find(x=>x.activa&&!x.tipo_evento)||S.enc.plantillas[0]; if(!p) return toast("No hay plantillas.");
  const d=fecha?toD(fecha):(ahora?today():addDays(today(),7)); const hora=String(cfg.hora_envio||"08:00").slice(0,5);
  S.encEdit={t:"campana",id:null,ahora:!!ahora,f:{plantilla_id:p.id,nombre:`${p.nombre} – ${titulo(MESES[d.getMonth()])} ${d.getFullYear()}`,fecha_apertura:iso(d),envio:`${iso(d)}T${ahora?new Date().toTimeString().slice(0,5):hora}`,fecha_cierre:iso(addDays(d,9)),
    recordatorios:(cfg.recordatorio_dias||[3,0]).slice(),destinatarios:{modo:"todos",valores:[],excluir:[]},anonima:p.anonima,lider_modo:p.requiere_lider?"jefe":"ninguno",lider:"",contexto:{},nota:""}};
  S.encCamp=null; render(); window.scrollTo(0,0); }
function encEditarCampana(c){ const loc=c.envio_en?new Date(c.envio_en):null; const pad=n=>String(n).padStart(2,"0");
  S.encEdit={t:"campana",id:c.id,f:{plantilla_id:c.plantilla_id,nombre:c.nombre,fecha_apertura:c.fecha_apertura||"",envio:loc?`${iso(loc)}T${pad(loc.getHours())}:${pad(loc.getMinutes())}`:"",fecha_cierre:c.fecha_cierre||"",recordatorios:(c.recordatorios||[]).slice(),
    destinatarios:clone(c.destinatarios||{modo:"todos",valores:[],excluir:[]}),anonima:c.anonima,lider_modo:c.lider_modo||"ninguno",lider:c.lider||"",contexto:clone(c.contexto||{}),nota:c.nota||""}}; render(); window.scrollTo(0,0); }
function encLeerCampanaForm(){ const f=$("form[data-form='enc-campana']"); const ed=S.encEdit; if(!f||!ed) return; const o=ed.f, g=n=>{ const x=f.querySelector(`[name="${n}"]`); return x?x.value:undefined; };
  ["plantilla_id","nombre","fecha_apertura","envio","fecha_cierre","lider_modo","lider","nota"].forEach(k=>{ const v=g(k); if(v!==undefined) o[k]=v.trim(); });
  const an=g("anonima"); if(an!==undefined) o.anonima=an==="true";
  o.recordatorios=[...f.querySelectorAll("[name=rec]:checked")].map(x=>Number(x.value));
  const m=g("dest_modo"); if(m!==undefined){ if(m!==o.destinatarios.modo) o.destinatarios.valores=[]; o.destinatarios.modo=m; }
  const vals=[...f.querySelectorAll("[name=dest_val]")]; if(vals.length) o.destinatarios.valores=vals.filter(x=>x.checked).map(x=>x.value);
  const exc=[...f.querySelectorAll("[name=dest_exc]")]; if(exc.length) o.destinatarios.excluir=exc.filter(x=>x.checked).map(x=>x.value);
  const cap=g("ctx_capacitacion"), fac=g("ctx_facilitador"); o.contexto={...(o.contexto||{})}; if(cap!==undefined) o.contexto.capacitacion=cap.trim(); if(fac!==undefined) o.contexto.facilitador=fac.trim(); }
function vEncCampanaForm(){ const ed=S.encEdit, o=ed.f, p=encPl(o.plantilla_id)||{}; const c=ed.id?encCampDe(ed.id):null;
  const m=o.destinatarios.modo||"todos"; const sel=new Set(o.destinatarios.valores||[]), exc=new Set(o.destinatarios.excluir||[]);
  const opciones = m==="area"?[...new Set(activos().map(e=>e.area).filter(Boolean))].sort().map(a=>[a,a]) : m==="cargo"?[...new Set(activos().map(e=>e.cargo).filter(Boolean))].sort().map(a=>[a,a]) : m==="jefe"?jefesLista().map(a=>[a,a]) : m==="especificos"?S.emps.filter(e=>!e.ejemplo).sort((a,b)=>nombre(a).localeCompare(nombre(b),"es")).map(e=>[e.id,nombre(e)+(e.estado==="retirado"?" (retirado)":"")+(emailOk(e.email)?"":" · sin correo")]) : [];
  const pv=candidatosEnc(o.destinatarios,o.lider_modo,o.lider); const lideres=[...new Set([...jefesLista(),...activos().map(nombre)])].sort((a,b)=>a.localeCompare(b,"es"));
  const capCtx=(p.contexto||[]).includes("capacitacion");
  return `<div class="stack"><div class="row"><button class="btn ghost" data-act="enc-cancelar">← ${c?"Campaña":"Encuestas"}</button></div><h1>${c?"Editar campaña":"Nueva campaña"}</h1>
  <form class="card pad stack" data-form="enc-campana">
    <fieldset><legend>Encuesta</legend><div class="fgrid">
      <div class="field"><label class="req" for="ec-pl">Encuesta</label><select id="ec-pl" name="plantilla_id" ${c?"disabled":""}>${S.enc.plantillas.filter(x=>x.activa||x.id===o.plantilla_id).map(x=>`<option value="${esc(x.id)}" ${x.id===o.plantilla_id?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select></div>
      <div class="field" style="grid-column:span 2"><label class="req" for="ec-nombre">Nombre de la campaña</label><input id="ec-nombre" name="nombre" required maxlength="160" value="${esc(o.nombre)}"></div>
      <div class="field"><label for="ec-anon">Anonimato</label><select id="ec-anon" name="anonima"><option value="true" ${o.anonima?"selected":""}>Anónima</option><option value="false" ${o.anonima?"":"selected"}>Identificada</option></select>${o.anonima!==p.anonima?`<span class="hint" style="color:var(--warn)">La plantilla es ${p.anonima?"anónima":"identificada"}.</span>`:`<span class="hint">Según la plantilla oficial.</span>`}</div>
      ${p.requiere_lider?`<div class="field"><label for="ec-lm">Líder evaluado</label><select id="ec-lm" name="lider_modo"><option value="jefe" ${o.lider_modo==="jefe"?"selected":""}>Cada colaborador evalúa a su jefe inmediato</option><option value="fijo" ${o.lider_modo==="fijo"?"selected":""}>Un líder específico</option></select></div>
        ${o.lider_modo==="fijo"?`<div class="field"><label class="req" for="ec-lider">¿Quién?</label><select id="ec-lider" name="lider"><option value="">Elige…</option>${lideres.map(n=>`<option ${n===o.lider?"selected":""}>${esc(n)}</option>`).join("")}</select></div>`:`<input type="hidden" name="lider" value="">`}`:`<input type="hidden" name="lider_modo" value="ninguno">`}
      ${capCtx?`<div class="field"><label for="ec-cap">Nombre de la capacitación</label><input id="ec-cap" name="ctx_capacitacion" maxlength="200" value="${esc((o.contexto||{}).capacitacion||"")}"></div><div class="field"><label for="ec-fac">Facilitador</label><input id="ec-fac" name="ctx_facilitador" maxlength="200" value="${esc((o.contexto||{}).facilitador||"")}"></div>`:""}
    </div></fieldset><hr class="sep">
    <fieldset><legend>Fechas</legend><div class="fgrid">
      <div class="field"><label for="ec-ap">Fecha de apertura</label><input id="ec-ap" type="date" name="fecha_apertura" value="${esc(o.fecha_apertura)}"></div>
      <div class="field"><label class="req" for="ec-env">Fecha y hora de envío</label><input id="ec-env" type="datetime-local" name="envio" value="${esc(o.envio)}"><span class="hint">Hora de Colombia. El sistema revisa cada 15 minutos.</span></div>
      <div class="field"><label class="req" for="ec-ci">Fecha de cierre</label><input id="ec-ci" type="date" name="fecha_cierre" value="${esc(o.fecha_cierre)}"></div>
      <div class="field wide"><label>Recordatorios (solo a quien no ha respondido)</label><div class="row" style="gap:14px">${REC_OPCIONES.map(d=>`<label class="row" style="gap:6px;font-size:14px"><input type="checkbox" name="rec" value="${d}" ${(o.recordatorios||[]).includes(d)?"checked":""}> ${d===0?"El día del cierre":`${d} día${d===1?"":"s"} antes`}</label>`).join("")}</div></div>
    </div></fieldset><hr class="sep">
    <fieldset><legend>Destinatarios</legend><div class="fgrid">
      <div class="field"><label for="ec-dm">Enviar a</label><select id="ec-dm" name="dest_modo">${MODOS_DEST.map(([k,l])=>`<option value="${k}" ${m===k?"selected":""}>${l}</option>`).join("")}</select></div></div>
      ${opciones.length?`<div class="checks">${opciones.map(([v,l])=>`<label><input type="checkbox" name="dest_val" value="${esc(v)}" ${sel.has(v)?"checked":""}> ${esc(l)}</label>`).join("")}</div>`:""}
      ${m!=="especificos"?`<details ${exc.size?"open":""}><summary class="muted" style="cursor:pointer">Excluir personas${exc.size?` (${exc.size})`:""}</summary><div class="checks">${activos().filter(e=>!e.ejemplo).sort((a,b)=>nombre(a).localeCompare(nombre(b),"es")).map(e=>`<label><input type="checkbox" name="dest_exc" value="${esc(e.id)}" ${exc.has(e.id)?"checked":""}> ${esc(nombre(e))}</label>`).join("")}</div></details>`:""}
      <div class="banner ${pv.lista.length?"c-info":"c-warn"}"><span><b>${pv.lista.length-pv.sinJefe.length} persona${pv.lista.length-pv.sinJefe.length===1?"":"s"}</b> recibirán la encuesta${pv.sinCorreo.length?` · <b>${pv.sinCorreo.length} sin correo</b> (${esc(pv.sinCorreo.slice(0,4).map(nombre).join(", "))}${pv.sinCorreo.length>4?"…":""})`:""}${pv.sinJefe.length?` · ${pv.sinJefe.length} sin jefe inmediato en la ficha (no participan)`:""}</span><button type="button" class="btn sm" data-act="enc-dest-ver">Ver lista</button></div>
    </fieldset>
    <div class="field"><label for="ec-nota">Nota interna (opcional)</label><input id="ec-nota" name="nota" maxlength="300" value="${esc(o.nota||"")}"></div>
    <div class="formfoot"><button type="button" class="btn" data-act="enc-cancelar">Cancelar</button><button class="btn" type="submit" data-modo="borrador">Guardar borrador</button><button class="btn" type="submit" data-modo="programada">Programar envío</button><button class="btn pri" type="submit" data-modo="ahora">${c?"Enviar ahora":"Crear y enviar ahora"}</button></div>
  </form></div>`; }

/* --- detalle de campaña y resultados --- */
function vEncCampana(){ const c=encCampDe(S.encCamp); if(!c){ S.encCamp=null; return vEncuestas(); } const p=encPl(c.plantilla_id)||{}; const r=S.encRes[c.id]||encSum(c.id)||{}; const dest=S.enc.dest.filter(d=>d.campana_id===c.id);
  const abierta=c.estado==="abierta", editable=["borrador","programada"].includes(c.estado);
  const pv=editable?candidatosEnc(c.destinatarios,c.lider_modo,c.lider):null;
  const res=S.encRes[c.id]; if(!editable&&!res&&!S.encResCargando){ S.encResCargando=true; encResultados(c.id).catch(err=>toast(encErr(err))).finally(()=>{ S.encResCargando=false; if(S.encCamp===c.id&&!S.dirty) render(); }); }
  const envs=S.enc.envios.filter(x=>x.campana_id===c.id);
  return `<div class="stack"><div class="row"><button class="btn ghost" data-act="enc-volver">← Encuestas</button></div>
  <div class="spread"><div><h1>${esc(c.nombre)}</h1><div class="row" style="margin-top:6px">${chipCamp(c)} ${chipTipo(c.anonima)}</div></div>
    <div class="row">${editable?`<button class="btn" data-act="enc-editar" data-id="${c.id}">Editar</button>${c.estado==="borrador"?`<button class="btn" data-act="enc-programar-c" data-id="${c.id}">Programar</button>`:`<button class="btn" data-act="enc-borrador" data-id="${c.id}">Pasar a borrador</button>`}<button class="btn pri" data-act="enc-enviar" data-id="${c.id}">Enviar ahora</button>`:""}
      ${abierta?`<button class="btn" data-act="enc-procesar">Enviar pendientes</button>${dest.some(d=>["error","sin_correo"].includes(d.estado))?`<button class="btn" data-act="enc-reintentar-todo" data-id="${c.id}">Reintentar envíos fallidos</button>`:""}${c.continua?"":`<button class="btn" data-act="enc-cerrar" data-id="${c.id}">Cerrar campaña</button>`}`:""}
      ${!editable?`<button class="btn" data-act="enc-xlsx" data-id="${c.id}">Exportar Excel</button>`:""}${!c.continua?`<button class="btn" data-act="enc-duplicar" data-id="${c.id}">Duplicar</button>`:""}
      ${editable||c.modo==="prueba"||c.estado==="cancelada"?`<button class="btn danger" data-act="enc-eliminar" data-id="${c.id}">Eliminar</button>`:abierta?`<button class="btn danger" data-act="enc-cancelar-c" data-id="${c.id}">Cancelar</button>`:""}</div></div>
  <div class="grid2"><div class="stack">${editable?encPreviewCard(c,pv):encResultadosV(c,res)}</div>
  <div class="stack"><div class="card pad stack"><h3>Datos de la campaña</h3><dl class="kv">
    <dt>Encuesta</dt><dd>${esc(p.nombre||c.plantilla_id)}</dd><dt>Envío</dt><dd class="num">${c.continua?"Por evento":fmtDT(c.envio_en)}</dd><dt>Apertura</dt><dd class="num">${fmtD(c.fecha_apertura)}</dd>
    <dt>Cierre</dt><dd class="num">${c.continua?"Plazo individual":fmtD(c.fecha_cierre)}</dd><dt>Población</dt><dd>${esc(poblacionTxt(c.destinatarios,c))}</dd>
    <dt>Recordatorios</dt><dd>${(c.recordatorios||[]).length?(c.recordatorios||[]).map(d=>d===0?"día de cierre":`${d} d antes`).join(", "):"No"}</dd>
    ${(c.contexto||{}).capacitacion?`<dt>Capacitación</dt><dd>${esc(c.contexto.capacitacion)}</dd>`:""}${(c.contexto||{}).facilitador?`<dt>Facilitador</dt><dd>${esc(c.contexto.facilitador)}</dd>`:""}
    <dt>Origen</dt><dd>${{manual:"Manual",calendario:"Calendario",automatica:"Automática"}[c.origen]||c.origen}</dd>${c.modo?`<dt>Modo</dt><dd>${c.modo==="prueba"?"Prueba":"Producción"}</dd>`:""}${c.nota?`<dt>Nota</dt><dd>${esc(c.nota)}</dd>`:""}</dl>
    ${abierta&&!c.continua?`<form class="row" data-form="enc-cierre" style="gap:6px"><label for="enc-nuevo-cierre" class="muted" style="font-size:13px">Cambiar cierre</label><input id="enc-nuevo-cierre" type="date" name="fecha_cierre" value="${esc(c.fecha_cierre||"")}"><button class="btn sm" type="submit">Guardar</button></form>`:""}</div>
    ${!editable?`<div class="card pad stack"><h3>Participación</h3><dl class="kv"><dt>Invitados</dt><dd class="num">${r.invitados??dest.filter(d=>d.estado!=="omitido").length}</dd><dt>Con correo</dt><dd class="num">${Math.max(0,(r.invitados??0)-(r.sin_correo??0))}</dd><dt>Correos entregados</dt><dd class="num">${r.enviados??"—"}</dd><dt>Respuestas</dt><dd class="num">${r.respuestas??"—"}</dd><dt>Participación</dt><dd class="num">${encPct(r.participacion)}</dd>${r.errores?`<dt>Error de envío</dt><dd class="num" style="color:var(--crit)">${r.errores}</dd>`:""}${r.omitidos?`<dt>Omitidos</dt><dd class="num">${r.omitidos}</dd>`:""}</dl></div>`:""}
  </div></div>
  ${!editable?encDestinatariosV(c,dest):""}
  ${envs.length?`<details class="card"><summary class="pad" style="cursor:pointer"><b>Registro de envíos (${envs.length})</b></summary><div class="tablewrap"><table><thead><tr><th>Fecha</th><th>Tipo</th><th>Para</th><th>Estado</th><th>Detalle</th></tr></thead><tbody>${envs.map(x=>`<tr><td class="num">${fmtDT(x.creado)}</td><td>${x.tipo==="invitacion"?"Invitación":x.tipo==="recordatorio"?"Recordatorio":"Prueba"}</td><td>${esc(x.para||(c.anonima&&x.tipo==="recordatorio"?"(anónimo)":"—"))}</td><td><span class="chip ${x.estado==="enviado"?"c-ok":x.estado==="simulado"?"c-mute":"c-crit"}">${x.estado==="enviado"?"Enviado":x.estado==="simulado"?"Simulado":"Error"}</span></td><td style="font-size:13px">${esc(x.detalle||"")}</td></tr>`).join("")}</tbody></table></div></details>`:""}
  </div>`; }
function encPreviewCard(c,pv){ return `<div class="card pad stack"><h2>${c.estado==="programada"?`Se enviará el ${fmtDT(c.envio_en)}`:"Borrador: todavía no se envía"}</h2>
  <p class="muted" style="margin:0">${c.estado==="programada"?"El servidor la abrirá y enviará los correos automáticamente a esa hora, aunque nadie tenga la página abierta.":"Revisa la información y pulsa Programar o Enviar ahora."}</p>
  <div class="banner ${pv.lista.length?"c-info":"c-warn"}"><span><b>${pv.lista.length-pv.sinJefe.length}</b> destinatarios según los datos de hoy${pv.sinCorreo.length?` · <b>${pv.sinCorreo.length} sin correo</b>`:""}${pv.sinJefe.length?` · ${pv.sinJefe.length} sin jefe inmediato`:""}. La lista final se toma al momento del envío.</span></div>
  <div class="checks ro">${pv.lista.map(e=>`<span>${esc(nombre(e))}${emailOk(e.email)?"":` <span class="chip c-warn">Sin correo</span>`}</span>`).join("")}</div></div>`; }
function encResultadosV(c,res){ if(!res) return `<div class="card"><div class="loading">Calculando resultados…</div></div>`;
  if(res.respuestas===0) return `<div class="card empty"><b>Todavía no hay respuestas</b>${c.estado==="abierta"?"Los resultados aparecen a medida que las personas respondan.":"La campaña cerró sin respuestas."}</div>`;
  if(res.oculto) return `<div class="card empty"><b>${res.respuestas} respuesta${res.respuestas===1?"":"s"} recibida${res.respuestas===1?"":"s"}</b>Para proteger el anonimato, los resultados se muestran cuando haya al menos ${res.minimo} respuestas.</div>`;
  const rr=res.resultado; const abiertas=res.abiertas||[];
  return `<div class="tiles enc-tiles"><div class="card tile"><div class="k">Respuestas</div><div class="v">${res.respuestas}</div><div class="s">de ${Math.max(0,res.invitados-res.sin_correo)} invitados con correo</div></div>
    <div class="card tile"><div class="k">Participación</div><div class="v">${encPct(res.participacion)}</div><div class="s">${c.estado==="abierta"?"en curso":"final"}</div></div>
    <div class="card tile"><div class="k">Promedio general</div><div class="v">${encProm(res.promedio)}</div><div class="s">sobre 5</div></div>
    <div class="card tile"><div class="k">Resultado</div><div class="v"><span class="chip ${encSem(rr)}" style="font-size:20px;padding:2px 12px">${encPct(rr)}</span></div><div class="s">Semáforo ${encSemTxt(rr).toLowerCase()} · promedio ÷ 5</div></div></div>
  ${(res.dimensiones||[]).length?`<div class="card pad stack"><div class="spread"><h2>Resultados por dimensión</h2><span class="muted" style="font-size:13px"><span class="chip c-ok">≥ 85 %</span> <span class="chip c-warn">70–84 %</span> <span class="chip c-crit">&lt; 70 %</span></span></div><div class="bars">${res.dimensiones.map(d=>{ const x=encRes(d.promedio); return `<div class="barrow dimrow"><span title="${esc(d.dimension)}">${esc(d.dimension)}</span><span class="track"><span class="fill ${encSemS(x)}" style="display:block;width:${x||0}%"></span></span><span class="n">${encProm(d.promedio)}</span><span class="n">${encPct(x)}</span></div>`; }).join("")}</div></div>`:""}
  ${(res.preguntas||[]).length?`<div class="card"><div class="pad"><h2>Resultados por pregunta</h2><span class="muted" style="font-size:13px">Distribución: 1 = totalmente en desacuerdo … 5 = totalmente de acuerdo</span></div><div class="tablewrap"><table><thead><tr><th>#</th><th>Afirmación</th><th class="hide-sm">Dimensión</th><th>Promedio</th><th style="min-width:180px">Distribución</th></tr></thead><tbody>${res.preguntas.map((q,i)=>{ const x=encRes(q.promedio); return `<tr><td class="num">${i+1}</td><td>${esc(q.texto)}${q.invertida?` <span class="chip c-warn" title="Se invierte al calcular">Inv.</span>`:""}</td><td class="hide-sm" style="font-size:13px">${esc(q.dimension||"")}</td><td><span class="chip ${encSem(x)}">${encProm(q.promedio)}</span></td><td>${encDist(q.dist||[])}</td></tr>`; }).join("")}</tbody></table></div></div>`:""}
  ${(res.opciones||[]).map(o=>`<div class="card pad stack"><h2>${esc(o.pregunta)}</h2><div class="bars">${Object.entries(o.conteo||{}).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="barrow"><span title="${esc(k)}">${esc(k)}</span><span class="track"><span class="fill" style="display:block;width:${n/Math.max(1,res.respuestas)*100}%"></span></span><span class="n">${n}</span></div>`).join("")}</div></div>`).join("")}
  ${(res.por_lider||[]).length?`<div class="card pad stack"><h2>Por líder evaluado</h2><p class="muted" style="margin:0;font-size:14px">Solo se muestran líderes con al menos ${res.minimo} respuestas. Nunca se muestra quién respondió.</p>${res.por_lider.map(l=>l.oculto?`<div class="spread"><b>${esc(l.lider)}</b><span class="muted">${l.n} respuesta${l.n===1?"":"s"}: menos del mínimo, no se muestra</span></div>`:`<div class="lider stack"><div class="spread"><b>${esc(l.lider)}</b><span>${l.n} respuestas · <span class="chip ${encSem(encRes(l.promedio))}">${encProm(l.promedio)} · ${encPct(encRes(l.promedio))}</span></span></div><div class="bars">${(l.dimensiones||[]).map(d=>{ const x=encRes(d.promedio); return `<div class="barrow"><span>${esc(d.dimension)}</span><span class="track"><span class="fill ${encSemS(x)}" style="display:block;width:${x||0}%"></span></span><span class="n">${encProm(d.promedio)}</span></div>`; }).join("")}</div>${(l.comentarios||[]).length?`<details><summary class="muted" style="cursor:pointer">Comentarios (${l.comentarios.length})</summary><ul class="coment">${l.comentarios.map(x=>`<li><small class="muted">${esc(x.pregunta)}</small><br>${esc(x.texto)}</li>`).join("")}</ul></details>`:""}</div>`).join("")}</div>`:""}
  ${(res.por_area||[]).length?`<div class="card pad stack"><h2>Por área</h2>${res.por_area.some(a=>a.oculto)?`<p class="muted" style="margin:0;font-size:14px">Las áreas con menos de ${res.minimo} respuestas no se muestran por separado.</p>`:""}<div class="bars">${res.por_area.filter(a=>!a.oculto).map(a=>{ const x=encRes(a.promedio); return `<div class="barrow dimrow"><span>${esc(a.area)}</span><span class="track"><span class="fill ${encSemS(x)}" style="display:block;width:${x||0}%"></span></span><span class="n">${encProm(a.promedio)}</span><span class="n">${a.n} resp.</span></div>`; }).join("")}</div></div>`:""}
  ${abiertas.length?`<div class="card pad stack"><h2>Preguntas abiertas</h2>${c.anonima?`<p class="muted" style="margin:0;font-size:14px">Se muestran en orden aleatorio y sin datos de quién respondió.</p>`:""}${abiertas.map(a=>`<div class="stack" style="gap:6px"><h3 style="text-transform:none;letter-spacing:0;font-size:15px;color:var(--fg)">${esc(a.pregunta)}</h3><ul class="coment">${a.textos.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>`:""}
  ${!c.anonima&&(res.individuales||[]).length?`<div class="card"><div class="pad"><h2>Respuestas por persona</h2><span class="muted" style="font-size:13px">Encuesta identificada: también aparecen en la ficha de cada empleado.</span></div><div class="tablewrap"><table><thead><tr><th>Empleado</th><th>Fecha</th><th>Resultado</th><th></th></tr></thead><tbody>${res.individuales.map(x=>`<tr><td>${esc(x.nombre||"")}${x.contexto&&x.contexto.capacitacion?`<br><small class="muted">${esc(x.contexto.capacitacion)}</small>`:""}</td><td class="num">${fmtD(x.fecha)}</td><td><span class="chip ${encSem(encRes(x.promedio))}">${encProm(x.promedio)}</span></td><td><button class="btn sm" data-act="enc-resp-ver" data-id="${x.respuesta_id}" data-c="${c.id}">Ver respuestas</button></td></tr>`).join("")}</tbody></table></div></div>`:""}`; }
function encDist(d){ const t=d.reduce((a,b)=>a+Number(b||0),0); if(!t) return `<span class="muted">—</span>`; return `<div class="dist" role="img" aria-label="${d.map((n,i)=>`${i+1}: ${n}`).join(", ")}">${d.map((n,i)=>n?`<span class="d${i+1}" style="width:${n/t*100}%" title="${i+1}: ${n} (${Math.round(n/t*100)} %)">${n}</span>`:"").join("")}</div>`; }
function encDestinatariosV(c,dest){ if(!dest.length) return c.continua?`<div class="card empty"><b>Sin invitaciones todavía</b>Se crean solas cuando ocurre el evento en la ficha, o desde la pestaña Encuestas de un empleado.</div>`:"";
  const orden=dest.slice().sort((a,b)=>String(a.nombre).localeCompare(String(b.nombre),"es"));
  return `<div class="card"><div class="pad spread"><div><h2>Destinatarios (${dest.length})</h2>${c.anonima?`<span class="muted" style="font-size:13px">Encuesta anónima: aquí solo ves si el correo salió. Nunca se muestra quién respondió.</span>`:""}</div></div>
  <div class="tablewrap"><table><thead><tr><th>Nombre</th><th class="hide-sm">Correo</th><th>${c.anonima?"Envío":"Estado"}</th><th>Enviado</th>${c.anonima?"":`<th>Respondió</th>`}<th></th></tr></thead><tbody>${orden.map(d=>`<tr><td>${esc(d.nombre||"")}<br><small class="muted">${esc([d.cargo,d.area].filter(Boolean).join(" · "))}${d.contexto&&d.contexto.lider?` · evalúa a ${esc(d.contexto.lider)}`:""}${d.contexto&&d.contexto.capacitacion?` · ${esc(d.contexto.capacitacion)}`:""}</small></td><td class="hide-sm" style="font-size:13px">${esc(d.email||"—")}</td>
    <td>${chipDest(d,c.anonima)}${d.ultimo_error?`<br><small style="color:var(--crit)">${esc(d.ultimo_error)}</small>`:""}${d.nota?`<br><small class="muted">${esc(d.nota)}</small>`:""}</td><td class="num">${d.enviado_en?fmtDT(d.enviado_en):"—"}</td>${c.anonima?"":`<td class="num">${d.respondido_en?fmtDT(d.respondido_en):d.estado==="vencida"?"Venció":"—"}</td>`}
    <td>${c.estado==="abierta"&&["error","sin_correo"].includes(d.estado)?`<button class="btn sm" data-act="enc-reintentar" data-id="${d.id}">Reintentar envío</button>`:""}${c.estado==="abierta"&&!c.anonima&&d.estado==="respondida"?`<button class="btn sm" data-act="enc-reabrir" data-id="${d.id}">Habilitar de nuevo</button>`:""}</td></tr>`).join("")}</tbody></table></div></div>`; }

/* --- calendario --- */
function encCalendarioV(){ const y=S.encAnio; const cs=S.enc.campanas.filter(c=>!c.continua&&c.estado!=="cancelada"&&encFechaCamp(c).startsWith(String(y)));
  const anios=[...new Set([y-1,y,y+1,...S.enc.campanas.map(c=>+encFechaCamp(c).slice(0,4)).filter(Boolean)])].sort();
  const bor=cs.filter(c=>c.estado==="borrador"); const cfg=S.enc.cfg||{};
  return `<div class="card pad stack"><div class="spread"><div class="row"><h2>Calendario</h2><select id="enc-anio" aria-label="Año">${anios.map(a=>`<option ${a===y?"selected":""}>${a}</option>`).join("")}</select></div>
    <div class="row"><button class="btn" data-act="enc-cal-copiar">Copiar a ${y+1}</button>${bor.length?`<button class="btn" data-act="enc-cal-programar">Programar los ${bor.length} borradores</button>`:""}<button class="btn pri" data-act="enc-cal-nueva">+ Agregar al calendario</button></div></div>
    <p class="muted" style="margin:0;font-size:14px">Cada campaña se envía sola en su fecha y hora, desde el servidor. Puedes cambiar fechas, población y cierre mientras esté en Borrador o Programada.${bor.length?` <b>${bor.length} campañas siguen en borrador: no se enviarán hasta que las programes.</b>`:""}</p>
    <div class="row" style="gap:6px;font-size:13px"><span class="muted">Automáticas por evento:</span>${S.enc.reglas.map(rg=>`<span class="chip ${cfg.automatizaciones_activas&&rg.activa?"c-ok":"c-mute"}">${esc((REGLAS_TXT[rg.id]||[rg.id])[0])}${cfg.automatizaciones_activas&&rg.activa?"":" · apagada"}</span>`).join("")}</div></div>
  <div class="cal">${MESES.map((mes,i)=>{ const delMes=cs.filter(c=>+encFechaCamp(c).slice(5,7)===i+1).sort((a,b)=>encFechaCamp(a).localeCompare(encFechaCamp(b)));
    return `<div class="card pad stack calmes"><div class="spread"><h3>${titulo(mes)}</h3><button class="btn ghost sm" data-act="enc-cal-nueva" data-m="${i}" aria-label="Agregar en ${mes}">+</button></div>${delMes.length?delMes.map(c=>`<div class="calitem" data-act="enc-ver" data-id="${c.id}" tabindex="0"><div class="spread"><b>${esc(encNombrePl(c.plantilla_id))}</b>${chipCamp(c)}</div><div class="muted" style="font-size:13px">${c.envio_en?fmtDT(c.envio_en):fmtD(c.fecha_apertura)} → cierra ${fmtD(c.fecha_cierre)}</div><div style="font-size:13px">${esc(poblacionTxt(c.destinatarios,c))}</div></div>`).join(""):`<span class="muted" style="font-size:14px">Sin encuestas</span>`}</div>`; }).join("")}</div>`; }

/* --- comparativos --- */
function encCompararV(){ const conRes=S.enc.resumen.filter(r=>r&&r.promedio!=null); const pls=[...new Set(conRes.map(r=>r.plantilla_id))];
  const k=S.encCmp; if(!pls.includes(k.p)) k.p=pls[0]||""; const cs=conRes.filter(r=>r.plantilla_id===k.p).sort((a,b)=>String(a.fecha_apertura).localeCompare(String(b.fecha_apertura)));
  if(!cs.some(r=>r.id===k.b)) k.b=(cs[cs.length-1]||{}).id||""; if(!cs.some(r=>r.id===k.a)||k.a===k.b) k.a=(cs[cs.length-2]||{}).id||"";
  const A=cs.find(r=>r.id===k.a), B2=cs.find(r=>r.id===k.b);
  let cmp="";
  if(A&&B2){ const dims=[...new Set([...(A.dimensiones||[]),...(B2.dimensiones||[])].map(d=>d.dimension))];
    const fila=d=>{ const a=(A.dimensiones||[]).find(x=>x.dimension===d), b=(B2.dimensiones||[]).find(x=>x.dimension===d); const va=a?Number(a.promedio):null, vb=b?Number(b.promedio):null; return {d,va,vb,v:va!=null&&vb!=null?Math.round((vb-va)*100)/100:null}; };
    const filas=dims.map(fila); const mej=filas.filter(f=>f.v>0).sort((a,b)=>b.v-a.v), dis=filas.filter(f=>f.v<0).sort((a,b)=>a.v-b.v); const vg=Math.round((Number(B2.promedio)-Number(A.promedio))*100)/100;
    const flecha=v=>v==null?"—":v>0?`<span style="color:var(--ok)">▲ +${encProm(v)}</span>`:v<0?`<span style="color:var(--crit)">▼ ${encProm(v)}</span>`:"= 0";
    cmp=`<div class="tiles"><div class="card tile"><div class="k">Resultado anterior</div><div class="v">${encProm(A.promedio)}</div><div class="s">${esc(A.nombre)}</div></div><div class="card tile"><div class="k">Resultado actual</div><div class="v">${encProm(B2.promedio)}</div><div class="s">${esc(B2.nombre)}</div></div><div class="card tile"><div class="k">Variación</div><div class="v">${flecha(vg)}</div><div class="s">${encPct(encRes(A.promedio))} → ${encPct(encRes(B2.promedio))}</div></div><div class="card tile"><div class="k">Participación</div><div class="v" style="font-size:20px">${encPct(A.participacion)} → ${encPct(B2.participacion)}</div><div class="s">${A.respuestas} → ${B2.respuestas} respuestas</div></div></div>
    <div class="grid2"><div class="card"><div class="tablewrap"><table><thead><tr><th>Dimensión</th><th>Anterior</th><th>Actual</th><th>Variación</th></tr></thead><tbody>${filas.map(f=>`<tr><td>${esc(f.d)}</td><td class="num">${encProm(f.va)}</td><td class="num">${encProm(f.vb)}</td><td class="num">${flecha(f.v)}</td></tr>`).join("")}</tbody></table></div></div>
    <div class="stack"><div class="card pad stack"><h3>Mejoraron</h3>${mej.length?mej.map(f=>`<div class="spread"><span>${esc(f.d)}</span>${flecha(f.v)}</div>`).join(""):`<span class="muted">Ninguna dimensión mejoró.</span>`}</div><div class="card pad stack"><h3>Disminuyeron</h3>${dis.length?dis.map(f=>`<div class="spread"><span>${esc(f.d)}</span>${flecha(f.v)}</div>`).join(""):`<span class="muted">Ninguna dimensión bajó.</span>`}</div></div></div>`; }
  const hist=encHistorico(); const anios=[...new Set(hist.map(h=>h.anio))].sort();
  return `<div class="card pad stack"><h2>Comparar campañas de la misma encuesta</h2>${pls.length?`<div class="fgrid">
    <div class="field"><label for="cmp-p">Encuesta</label><select id="cmp-p">${pls.map(p=>`<option value="${esc(p)}" ${p===k.p?"selected":""}>${esc(encNombrePl(p))}</option>`).join("")}</select></div>
    <div class="field"><label for="cmp-a">Anterior</label><select id="cmp-a"><option value="">—</option>${cs.map(r=>`<option value="${r.id}" ${r.id===k.a?"selected":""}>${esc(r.nombre)}</option>`).join("")}</select></div>
    <div class="field"><label for="cmp-b">Actual</label><select id="cmp-b">${cs.map(r=>`<option value="${r.id}" ${r.id===k.b?"selected":""}>${esc(r.nombre)}</option>`).join("")}</select></div></div>
    ${cs.length<2?`<p class="muted" style="margin:0">Esta encuesta tiene una sola campaña con resultados. Cuando haya otra podrás compararlas.</p>`:""}`:`<p class="muted" style="margin:0">Todavía no hay campañas con resultados para comparar.</p>`}</div>
  ${cmp}
  <div class="card"><div class="pad"><h2>Histórico por año</h2><span class="muted" style="font-size:13px">Promedio ponderado por respuestas (sobre 5) y participación de cada año</span></div>${hist.length?`<div class="tablewrap"><table><thead><tr><th>Encuesta</th>${anios.map(a=>`<th>${a}</th>`).join("")}</tr></thead><tbody>${[...new Set(hist.map(h=>h.plantilla))].map(p=>`<tr><td>${esc(encNombrePl(p))}</td>${anios.map(a=>{ const h=hist.find(x=>x.plantilla===p&&x.anio===a); return `<td>${h?`<span class="chip ${encSem(encRes(h.promedio))}">${encProm(h.promedio)}</span><br><small class="muted">${encPct(h.participacion)} · ${h.respuestas} resp.</small>`:"—"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`:`<div class="empty"><b>Sin datos todavía</b>El histórico se arma con las campañas que tengan resultados.</div>`}</div>`; }
function encHistorico(){ const g={}; for(const r of S.enc.resumen){ if(!r||r.promedio==null) continue; const a=String(r.fecha_apertura||"").slice(0,4); if(!a) continue; const k=r.plantilla_id+"|"+a; const x=g[k]=g[k]||{plantilla:r.plantilla_id,anio:a,suma:0,respuestas:0,inv:0};
  x.suma+=Number(r.promedio)*r.respuestas; x.respuestas+=r.respuestas; x.inv+=Math.max(0,r.invitados-r.sin_correo); }
  return Object.values(g).map(x=>({...x,promedio:x.respuestas?Math.round(x.suma/x.respuestas*100)/100:null,participacion:x.inv?Math.round(x.respuestas/x.inv*1000)/10:null})); }

/* --- registro de auditoría --- */
function encRegistroV(){ const nom=id=>{ const c=encCampDe(id); return c?c.nombre:""; };
  const filas=[...S.enc.audit.map(a=>({f:a.creado,ev:a.evento,c:nom(a.campana_id),d:Object.entries(a.detalle||{}).map(([k,v])=>`${k}: ${typeof v==="object"?JSON.stringify(v):v}`).join(" · "),u:a.actor||""})),
    ...S.enc.envios.map(x=>({f:x.creado,ev:x.estado==="error"?"Correo fallido":x.tipo==="recordatorio"?"Recordatorio enviado":x.estado==="simulado"?"Correo simulado (prueba)":"Correo enviado",c:nom(x.campana_id),d:[x.para,x.detalle].filter(Boolean).join(" · "),u:"servidor"}))]
    .sort((a,b)=>String(b.f).localeCompare(String(a.f))).slice(0,400);
  return `<div class="card"><div class="pad spread"><div><h2>Registro de auditoría</h2><span class="muted" style="font-size:13px">Campañas creadas, modificadas, programadas, cerradas, correos enviados o fallidos y respuestas. Las respuestas anónimas se registran sin datos de la persona y sin hora.</span></div><button class="btn" data-act="enc-registro-xlsx">Descargar Excel</button></div>
  ${filas.length?`<div class="tablewrap"><table><thead><tr><th>Fecha</th><th>Evento</th><th>Campaña</th><th class="hide-sm">Detalle</th><th class="hide-sm">Usuario</th></tr></thead><tbody>${filas.map(r=>`<tr><td class="num">${fmtDT(r.f)}</td><td>${esc(r.ev)}</td><td style="font-size:14px">${esc(r.c)}</td><td class="hide-sm" style="font-size:13px;max-width:420px;overflow-wrap:anywhere">${esc(r.d)}</td><td class="hide-sm" style="font-size:13px">${esc(r.u)}</td></tr>`).join("")}</tbody></table></div>`:`<div class="empty"><b>Sin registros todavía</b></div>`}</div>`; }

/* --- pestaña Encuestas en la ficha del empleado --- */
function tEncuestasEmp(e){ if(!S.sb) return `<div class="empty"><b>Disponible en la versión web</b>Las encuestas se envían y responden desde la página conectada a Supabase.</div>`;
  if(!S.enc.ok){ if(!S.enc.t&&!S.enc.cargando) encCargar(); return S.enc.error==="sin-sql"?`<div class="empty"><b>Falta preparar la base de datos de encuestas</b>Ejecuta encuestas-supabase.sql en Supabase.</div>`:`<div class="loading">Cargando encuestas…</div>`; }
  const filas=S.enc.dest.filter(d=>d.empleado_id===e.id).map(d=>({d,c:encCampDe(d.campana_id)})).filter(x=>x.c&&!x.c.anonima).sort((a,b)=>String(b.d.creado).localeCompare(String(a.d.creado)));
  const resp=id=>S.enc.resp.filter(r=>r.destinatario_id===id&&!r.anulada)[0];
  const pls=S.enc.plantillas.filter(p=>p.activa&&!p.anonima);
  return `<div class="stack"><p class="muted" style="margin:0;font-size:14px">Aquí aparecen solo las encuestas identificadas (ingreso, periodo de prueba, capacitación, salida…). Las anónimas nunca se asocian al expediente.</p>
  ${filas.length?`<div class="tablewrap"><table><thead><tr><th>Encuesta</th><th>Enviada</th><th>Respondida</th><th>Resultado</th><th>Estado</th><th></th></tr></thead><tbody>${filas.map(({d,c})=>{ const r=resp(d.id); const est=d.estado==="enviada"||d.estado==="pendiente"?(d.estado==="pendiente"?"pendiente":"enviada"):d.estado;
    return `<tr><td><b>${esc(encNombrePl(c.plantilla_id))}</b><br><small class="muted">${esc(c.nombre)}${d.contexto&&d.contexto.capacitacion?` · ${esc(d.contexto.capacitacion)}`:""}</small></td><td class="num">${d.enviado_en?fmtD(d.enviado_en.slice(0,10)):"—"}</td><td class="num">${d.respondido_en?fmtD(d.respondido_en.slice(0,10)):"—"}</td>
      <td>${r?`<span class="chip ${encSem(encRes(r.promedio))}">${encProm(r.promedio)} · ${encPct(encRes(r.promedio))}</span>`:"—"}</td><td>${chipDest({estado:est},false)}</td>
      <td><div class="row" style="gap:4px">${r?`<button class="btn sm" data-act="enc-resp-ver" data-id="${r.id}" data-c="${c.id}">Ver respuestas</button>`:""}${c.estado==="abierta"&&["error","sin_correo"].includes(d.estado)?`<button class="btn sm" data-act="enc-reintentar" data-id="${d.id}">Reintentar envío</button>`:""}${c.estado==="abierta"&&d.estado==="respondida"?`<button class="btn sm" data-act="enc-reabrir" data-id="${d.id}">Habilitar de nuevo</button>`:""}</div></td></tr>`; }).join("")}</tbody></table></div>`:`<div class="empty"><b>Sin encuestas identificadas</b>Las de ingreso, periodo de prueba, capacitación y salida aparecerán aquí.</div>`}
  ${e.estado!=="retirado"||pls.some(p=>p.tipo_evento==="salida")?`<form class="addbox stack" data-form="enc-individual"><h3>Enviar una encuesta a ${esc(nombre(e))}</h3>${emailOk(e.email)?"":`<div class="banner c-warn"><span>No tiene correo registrado en la ficha: la invitación quedará como “Sin correo”.</span></div>`}<div class="fgrid">
    <div class="field"><label for="ei-pl">Encuesta</label><select id="ei-pl" name="plantilla">${pls.map(p=>`<option value="${esc(p.id)}" ${(e.estado==="retirado"?p.tipo_evento==="salida":p.tipo_evento==="ingreso")?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select></div>
    <div class="field"><label for="ei-cap">Capacitación (si aplica)</label><input id="ei-cap" name="capacitacion" maxlength="200" placeholder="Nombre de la capacitación"></div>
    <div class="field"><label for="ei-plazo">Días para responder</label><input id="ei-plazo" name="plazo" type="number" min="1" max="60" value="7" class="mono"></div></div>
    <div class="formfoot" style="border:0;padding:0"><button class="btn pri" type="submit">Enviar encuesta</button></div></form>`:""}</div>`; }
function encVerRespuesta(rid,cid){ const c=encCampDe(cid); const r=S.enc.resp.find(x=>x.id===rid); if(!c||!r) return;
  const qs=((c.contenido||{}).preguntas||[]); const det=Object.fromEntries(S.enc.det.filter(d=>d.respuesta_id===rid).map(d=>[d.pregunta_id,d])); let n=0;
  const dest=S.enc.dest.find(d=>d.id===r.destinatario_id)||{}; const ESC=["","Totalmente en desacuerdo","En desacuerdo","Ni de acuerdo ni en desacuerdo","De acuerdo","Totalmente de acuerdo"];
  encModal(`${encNombrePl(c.plantilla_id)} · ${dest.nombre||""}`,`<div class="stack"><dl class="kv"><dt>Fecha</dt><dd class="num">${fmtDT(r.registrada_en||r.fecha)}</dd><dt>Resultado</dt><dd><span class="chip ${encSem(encRes(r.promedio))}">${encProm(r.promedio)} · ${encPct(encRes(r.promedio))}</span></dd>${r.contexto&&r.contexto.capacitacion?`<dt>Capacitación</dt><dd>${esc(r.contexto.capacitacion)}</dd>`:""}</dl>
    <div class="tablewrap"><table><tbody>${qs.map(q=>{ const d=det[q.id]; const v=d?(d.valor!=null?`<b>${d.valor}</b> <small class="muted">${ESC[d.valor]}</small>`:esc(d.texto||"")):`<span class="muted">—</span>`; return `<tr><td class="num">${q.tipo==="escala5"?(++n)+".":""}</td><td>${esc(q.texto)}</td><td style="min-width:140px">${v}</td></tr>`; }).join("")}</tbody></table></div></div>`); }

/* --- Excel --- */
async function encXlsxCampana(c){ let res; try{ res=await encResultados(c.id); }catch(err){ return toast(encErr(err)); }
  const hojas=[{nombre:"Resumen",titulo:c.nombre,rows:[{"Encuesta":encNombrePl(c.plantilla_id),"Campaña":c.nombre,"Tipo":c.anonima?"Anónima":"Identificada","Estado":(ENC_ESTADOS[c.estado]||[c.estado])[0],"Envío":c.envio_en?fmtDT(c.envio_en):"","Cierre":dmy(c.fecha_cierre),"Invitados":res.invitados,"Sin correo":res.sin_correo,"Respuestas":res.respuestas,"Participación %":res.participacion??"","Promedio (/5)":res.promedio??"","Resultado %":res.resultado??"","Semáforo":encSemTxt(res.resultado)}]}];
  if(res.oculto) hojas[0].resumen=[[`Resultados ocultos: menos de ${res.minimo} respuestas (protección del anonimato)`]];
  if((res.dimensiones||[]).length) hojas.push({nombre:"Dimensiones",titulo:"Resultados por dimensión",rows:res.dimensiones.map(d=>({"Dimensión":d.dimension,"Promedio (/5)":Number(d.promedio),"Resultado %":encRes(d.promedio),"Semáforo":encSemTxt(encRes(d.promedio))}))});
  if((res.preguntas||[]).length) hojas.push({nombre:"Preguntas",titulo:"Resultados por pregunta",rows:res.preguntas.map((q,i)=>({"#":i+1,"Afirmación":q.texto,"Dimensión":q.dimension||"","Promedio (/5)":q.promedio==null?"":Number(q.promedio),"Respuestas":q.n,"1":q.dist[0],"2":q.dist[1],"3":q.dist[2],"4":q.dist[3],"5":q.dist[4],"Invertida":q.invertida?"Sí":""}))});
  for(const o of (res.opciones||[])) hojas.push({nombre:"Opciones",titulo:o.pregunta,rows:Object.entries(o.conteo||{}).map(([k,n])=>({"Opción":k,"Respuestas":n}))});
  if((res.abiertas||[]).length) hojas.push({nombre:"Abiertas",titulo:"Preguntas abiertas",rows:res.abiertas.flatMap(a=>a.textos.map(t=>({"Pregunta":a.pregunta,"Respuesta":t})))});
  if((res.por_lider||[]).length) hojas.push({nombre:"Por líder",titulo:"Resultados por líder evaluado",rows:res.por_lider.map(l=>({"Líder":l.lider,"Respuestas":l.n,"Promedio (/5)":l.oculto?`Menos de ${res.minimo} respuestas`:Number(l.promedio),...Object.fromEntries((l.dimensiones||[]).map(d=>[d.dimension,Number(d.promedio)]))}))});
  if(!c.anonima&&(res.individuales||[]).length){ const qs=((c.contenido||{}).preguntas||[]); hojas.push({nombre:"Por persona",titulo:"Respuestas por persona",rows:res.individuales.map(x=>({"Empleado":x.nombre,"Fecha":dmy(x.fecha),"Resultado (/5)":Number(x.promedio)||"",...Object.fromEntries(qs.map((q,i)=>[`${i+1}. ${q.texto}`.slice(0,250),x.respuestas[q.id]??""]))}))}); }
  hojas.push({nombre:"Destinatarios",titulo:"Destinatarios",rows:S.enc.dest.filter(d=>d.campana_id===c.id).map(d=>({"Nombre":d.nombre,"Cargo":d.cargo||"","Área":d.area||"","Correo":d.email||"",[c.anonima?"Envío":"Estado"]:(DEST_ESTADOS[c.anonima&&d.estado==="respondida"?"enviada":d.estado]||[d.estado])[0],"Enviado":d.enviado_en?fmtDT(d.enviado_en):"",...(c.anonima?{}:{"Respondió":d.respondido_en?fmtDT(d.respondido_en):""}),"Error":d.ultimo_error||""}))});
  guardarXlsx(`Encuesta ${c.nombre.replace(/[\\/:*?"<>|]/g,"-")} ${stamp()}.xlsx`,hojas); }

/* --- informes (se agregan al módulo Informes) --- */
const encSoloWeb = () => ({rows:[],resumen:[["Disponible en la versión web con Supabase",""]]});
const encFiltroAnio = (r,p) => !p||!p.anioenc||String(r.fecha_apertura||"").startsWith(String(p.anioenc));
function encParamAnio(){ const ys=[...new Set([new Date().getFullYear(),...S.enc.resumen.map(r=>String((r&&r.fecha_apertura)||"").slice(0,4)).filter(Boolean).map(Number)])].sort((a,b)=>b-a); return `<div class="field"><label for="p-anioenc">Año</label><select id="p-anioenc" data-p="anioenc"><option value="">Todos</option>${ys.map(y=>`<option ${String(y)===String(S.rp.anioenc||"")?"selected":""}>${y}</option>`).join("")}</select></div>`; }
function encFilasPersona(filtroPl){ const rows=[];
  for(const r of S.enc.resp.filter(x=>!x.anulada)){ const c=encCampDe(r.campana_id); if(!c||!filtroPl(encPl(c.plantilla_id)||{id:c.plantilla_id})) continue; const e=S.emps.find(x=>x.id===r.empleado_id)||{}; const d=S.enc.dest.find(x=>x.id===r.destinatario_id)||{};
    const det=Object.fromEntries(S.enc.det.filter(x=>x.respuesta_id===r.id).map(x=>[x.pregunta_id,x.valor??x.texto])); const qs=((c.contenido||{}).preguntas||[]); let n=0;
    rows.push({"Fecha":r.fecha,"Encuesta":encNombrePl(c.plantilla_id),"Empleado":d.nombre||nombre(e),"Documento":e.documento||"","Cargo":d.cargo||e.cargo||"","Área":d.area||e.area||"","Fecha ingreso":dmy(e.fechaIngreso),"Fecha retiro":e.retiro?dmy(e.retiro.fecha):"","Capacitación":(r.contexto||{}).capacitacion||"","Resultado (/5)":r.promedio==null?"":Number(r.promedio),"Resultado %":encRes(r.promedio)??"",
      ...Object.fromEntries(qs.map(q=>[(q.tipo==="escala5"?`${++n}. `:"")+q.texto,det[q.id]??""]))}); }
  rows.sort((a,b)=>String(b.Fecha).localeCompare(String(a.Fecha))); rows.forEach(r=>r.Fecha=dmy(r.Fecha)); return rows; }
function encFilasDims(filtroPl,p){ const filas=S.enc.resumen.filter(r=>r&&filtroPl(encPl(r.plantilla_id)||{id:r.plantilla_id})&&encFiltroAnio(r,p)).sort((a,b)=>String(a.fecha_apertura).localeCompare(String(b.fecha_apertura)));
  return filas.map(r=>({"Encuesta":encNombrePl(r.plantilla_id),"Campaña":r.nombre,"Apertura":dmy(r.fecha_apertura),"Respuestas":r.respuestas,"Participación %":r.participacion??"","Promedio general (/5)":r.promedio??(r.oculto?`Menos de ${r.minimo} resp.`:""),"Resultado %":encRes(r.promedio)??"",...Object.fromEntries((r.dimensiones||[]).map(d=>[d.dimension,Number(d.promedio)]))})); }
const ENC_INFORMES=[
 {id:"enc-resultados",nombre:"Resultados de encuestas",desc:"Cada campaña con participación, promedio y semáforo",params:["anioenc"],build:p=>{ if(!S.sb||!S.enc.ok) return encSoloWeb();
   return {rows:S.enc.resumen.filter(r=>r&&encFiltroAnio(r,p)).sort((a,b)=>String(a.fecha_apertura).localeCompare(String(b.fecha_apertura))).map(r=>{ const rr=encRes(r.promedio); return {"Encuesta":encNombrePl(r.plantilla_id),"Campaña":r.nombre,"Tipo":r.anonima?"Anónima":"Identificada","Estado":(ENC_ESTADOS[r.estado]||[r.estado])[0],"Apertura":dmy(r.fecha_apertura),"Cierre":r.continua?"Por persona":dmy(r.fecha_cierre),"Invitados":r.invitados,"Sin correo":r.sin_correo,"Respuestas":r.respuestas,"Participación %":r.participacion??"","Promedio (/5)":r.promedio??(r.oculto?`Menos de ${r.minimo} resp.`:""),"Resultado %":rr??"","Semáforo":encSemTxt(rr)}; })}; }},
 {id:"enc-participacion",nombre:"Participación por encuesta",desc:"Invitados, respuestas y participación de cada encuesta",params:["anioenc"],build:p=>{ if(!S.sb||!S.enc.ok) return encSoloWeb(); const g={};
   for(const r of S.enc.resumen.filter(r=>r&&encFiltroAnio(r,p))){ const x=g[r.plantilla_id]=g[r.plantilla_id]||{c:0,inv:0,sin:0,resp:0,err:0}; x.c++; x.inv+=r.invitados; x.sin+=r.sin_correo; x.resp+=r.respuestas; x.err+=r.errores; }
   return {rows:Object.entries(g).map(([k,x])=>({"Encuesta":encNombrePl(k),"Campañas":x.c,"Invitados":x.inv,"Sin correo":x.sin,"Errores de envío":x.err,"Respuestas":x.resp,"Participación %":x.inv-x.sin>0?Math.round(x.resp/(x.inv-x.sin)*1000)/10:""}))}; }},
 {id:"enc-clima",nombre:"Clima laboral",desc:"Diagnóstico, pulsos y encuesta anual por dimensión",params:["anioenc"],build:p=>!S.sb||!S.enc.ok?encSoloWeb():{rows:encFilasDims(pl=>/clima/.test(pl.id||""),p)}},
 {id:"enc-liderazgo",nombre:"Liderazgo",desc:"Resultados por líder evaluado (mínimo de respuestas)",params:["anioenc"],build:p=>{ if(!S.sb||!S.enc.ok) return encSoloWeb(); const rows=[];
   for(const r of S.enc.resumen.filter(r=>r&&(encPl(r.plantilla_id)||{}).requiere_lider&&encFiltroAnio(r,p))) for(const l of (r.por_lider||[])) rows.push({"Campaña":r.nombre,"Apertura":dmy(r.fecha_apertura),"Líder evaluado":l.lider,"Respuestas":l.n,"Promedio (/5)":l.oculto?`Menos de ${r.minimo} respuestas`:Number(l.promedio),"Resultado %":l.oculto?"":encRes(l.promedio),...Object.fromEntries((l.dimensiones||[]).map(d=>[d.dimension,Number(d.promedio)]))});
   return {rows}; }},
 {id:"enc-kpi",nombre:"KPI y bonificaciones",desc:"Percepción del sistema de KPI por dimensión",params:["anioenc"],build:p=>!S.sb||!S.enc.ok?encSoloWeb():{rows:encFilasDims(pl=>/kpi/.test(pl.id||""),p)}},
 {id:"enc-historico",nombre:"Histórico anual de encuestas",desc:"Promedio y participación de cada encuesta por año",build:()=>{ if(!S.sb||!S.enc.ok) return encSoloWeb();
   return {rows:encHistorico().sort((a,b)=>a.anio.localeCompare(b.anio)||encNombrePl(a.plantilla).localeCompare(encNombrePl(b.plantilla))).map(h=>({"Año":h.anio,"Encuesta":encNombrePl(h.plantilla),"Respuestas":h.respuestas,"Participación %":h.participacion??"","Promedio (/5)":h.promedio??"","Resultado %":encRes(h.promedio)??"","Semáforo":encSemTxt(encRes(h.promedio))}))}; }},
 {id:"enc-ingreso",nombre:"Encuestas de ingreso",desc:"Ingreso y adaptación, y periodo de prueba, por persona",build:()=>!S.sb||!S.enc.ok?encSoloWeb():{rows:encFilasPersona(pl=>["ingreso","prueba"].includes(pl.tipo_evento))}},
 {id:"enc-salida",nombre:"Encuestas de salida",desc:"Motivo de retiro y percepción de quienes se van",build:()=>!S.sb||!S.enc.ok?encSoloWeb():{rows:encFilasPersona(pl=>pl.tipo_evento==="salida")}},
];
INFORMES.push(...ENC_INFORMES);

/* --- ajustes: configuración de encuestas --- */
function encAjustesCard(){ if(!S.sb) return "";
  if(!S.enc.ok) return `<div class="card pad stack"><h2>Configuración de encuestas</h2><p class="muted" style="margin:0">${S.enc.error==="sin-sql"?"Falta ejecutar encuestas-supabase.sql en Supabase.":S.enc.cargando||!S.enc.t?"Cargando…":esc(S.enc.error)}</p>${S.enc.t?`<button class="btn" data-act="enc-recargar">Actualizar</button>`:""}</div>`;
  const c=S.enc.cfg||{}; const ident=S.enc.plantillas.filter(p=>!p.anonima);
  return `<form class="card pad stack" data-form="enc-config"><h2>Configuración de encuestas</h2>
   <div class="banner ${c.modo==="produccion"?"c-ok":"c-warn"}"><span>${c.modo==="produccion"?"<b>Producción:</b> los correos llegan a cada colaborador.":`<b>Modo prueba:</b> todos los correos van solo a la dirección de prueba (máximo ${c.max_correos_prueba||5} por campaña).`}</span></div>
   <div class="fgrid" style="grid-template-columns:repeat(2,minmax(0,1fr))">
    <div class="field"><label for="ec-modo">Modo de envío</label><select id="ec-modo" name="modo"><option value="prueba" ${c.modo!=="produccion"?"selected":""}>Prueba</option><option value="produccion" ${c.modo==="produccion"?"selected":""}>Producción</option></select></div>
    <div class="field"><label for="ec-prueba">Correo de prueba</label><input id="ec-prueba" name="correo_prueba" type="email" value="${esc(c.correo_prueba||"")}"></div>
    <div class="field"><label for="ec-rem">Remitente (correo)</label><input id="ec-rem" name="remitente" type="email" required value="${esc(c.remitente||"")}"><span class="hint">Debe ser de un dominio verificado en Resend</span></div>
    <div class="field"><label for="ec-remn">Nombre del remitente</label><input id="ec-remn" name="remitente_nombre" required maxlength="80" value="${esc(c.remitente_nombre||"")}"></div>
    <div class="field"><label for="ec-resp">Responder a (opcional)</label><input id="ec-resp" name="responder_a" type="email" value="${esc(c.responder_a||"")}"></div>
    <div class="field"><label for="ec-hora">Hora predeterminada de envío</label><input id="ec-hora" name="hora_envio" type="time" value="${esc(String(c.hora_envio||"08:00").slice(0,5))}"></div>
    <div class="field"><label for="ec-rec">Días de recordatorio antes del cierre</label><input id="ec-rec" name="recordatorio_dias" class="mono" value="${esc((c.recordatorio_dias||[]).join(", "))}"><span class="hint">Ej.: 3, 0 (0 = el día del cierre)</span></div>
    <div class="field"><label for="ec-min">Mínimo de respuestas para mostrar un grupo anónimo</label><input id="ec-min" name="min_anonimato" type="number" min="2" max="20" class="mono" value="${c.min_anonimato||3}"></div>
    <div class="field"><label for="ec-maxp">Máximo de correos por campaña en modo prueba</label><input id="ec-maxp" name="max_correos_prueba" type="number" min="1" max="50" class="mono" value="${c.max_correos_prueba||5}"></div>
    <div class="field"><label for="ec-url">Página de encuestas</label><input id="ec-url" name="url_encuesta" type="url" class="mono" value="${esc(c.url_encuesta||"")}"></div>
    <label class="row" style="gap:8px"><input type="checkbox" name="recordatorios_activos" ${c.recordatorios_activos?"checked":""}> Recordatorios automáticos activos</label>
    <label class="row" style="gap:8px"><input type="checkbox" name="automatizaciones_activas" ${c.automatizaciones_activas?"checked":""}> Encuestas automáticas por eventos activas</label>
   </div>
   <h3>Encuestas automáticas por eventos de la ficha</h3>
   <div class="tablewrap"><table><thead><tr><th>Activa</th><th>Evento</th><th>Encuesta</th><th>Días</th><th>Plazo para responder</th></tr></thead><tbody>${Object.keys(REGLAS_TXT).map(id=>{ const rg=S.enc.reglas.find(x=>x.id===id)||{id,dias:0,plazo_dias:7}; return `<tr><td><input type="checkbox" name="rg_${id}_activa" ${rg.activa?"checked":""} aria-label="Activar ${esc(REGLAS_TXT[id][0])}"></td><td>${esc(REGLAS_TXT[id][0])}</td>
     <td><select name="rg_${id}_pl" aria-label="Encuesta">${ident.map(p=>`<option value="${esc(p.id)}" ${p.id===rg.plantilla_id?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select></td>
     <td><input name="rg_${id}_dias" type="number" min="0" max="365" class="mono" style="width:70px" value="${Math.abs(rg.dias||0)}" aria-label="Días"> <small class="muted">${esc(REGLAS_TXT[id][1])}</small></td><td><input name="rg_${id}_plazo" type="number" min="1" max="60" class="mono" style="width:70px" value="${rg.plazo_dias||7}" aria-label="Plazo"> <small class="muted">días</small></td></tr>`; }).join("")}</tbody></table></div>
   <p class="muted" style="margin:0;font-size:13px">Al activar una regla solo cuenta lo que pase desde ese día (no se envía a eventos antiguos). Si la persona no tiene correo, queda como “Sin correo” y la puedes reintentar al registrarlo.${c.ultima_ejecucion?` Última revisión automática del servidor: <b>${fmtDT(c.ultima_ejecucion)}</b>.`:" El servidor todavía no ha hecho ninguna revisión automática."}</p>
   <p class="muted" style="margin:0;font-size:13px">Las claves privadas (Resend) se guardan solo en Supabase → Edge Functions → Secrets. Nunca se escriben aquí.</p>
   <div class="formfoot"><button type="button" class="btn" data-act="enc-estado">Verificar conexión</button><button type="button" class="btn" data-act="enc-correo-prueba">Enviar correo de prueba</button><button class="btn pri" type="submit">Guardar configuración</button></div></form>`; }

/* --- eventos del módulo --- */
async function encClick(el,a,id){
  const reload=async msg=>{ await encCargar(); if(msg) toast(msg); };
  if(a==="enc-tab"){ S.encTab=el.dataset.t; S.encCamp=null; S.encEdit=null; if(S.view!=="encuestas") return setView("encuestas"); return render(); }
  if(a==="enc-recargar"){ S.enc.t=0; S.enc.error=""; render(); return encCargar(); }
  if(a==="enc-ir-ajustes") return setView("ajustes");
  if(a==="enc-ver"){ S.encCamp=id; S.encEdit=null; S.encRes[id]=null; return setView("encuestas"); }
  if(a==="enc-volver"){ S.encCamp=null; return render(); }
  if(a==="enc-nueva") return encNuevaCampana(null,false);
  if(a==="enc-programar") return encNuevaCampana(id,false);
  if(a==="enc-enviar-pl") return encNuevaCampana(id,true);
  if(a==="enc-cal-nueva"){ const m=el.dataset.m; const d=m!=null?new Date(S.encAnio,+m,10,12):new Date(S.encAnio,today().getMonth(),10,12); return encNuevaCampana(null,false,iso(d<today()?addDays(today(),7):d)); }
  if(a==="enc-cancelar"){ S.encEdit=null; S.dirty=false; return render(); }
  if(a==="enc-modal-x"){ $("#modal").innerHTML=""; return; }
  if(a==="enc-pl-ver"){ const p=encPl(id); if(p) encModal(p.nombre,encVistaPrevia(p,encPregs(p.id))); return; }
  if(a==="enc-pl-editar"){ S.encEdit={t:"plantilla",id}; return render(); }
  if(a==="enc-pl-nueva"){ S.encEdit={t:"plantilla",id:null,qs:[]}; return render(); }
  if(a==="enc-pl-activa"){ const p=encPl(id); if(!p) return; const {error}=await S.sb.from("enc_plantillas").update({activa:!p.activa}).eq("id",id); if(error) return toast(encErr(error)); return reload(p.activa?"Plantilla desactivada":"Plantilla activada"); }
  if(a==="enc-q-add"){ encLeerPreguntas(); const qs=S.encEdit.qs; qs.push({tipo:"escala5",orden:(qs.reduce((m,q)=>Math.max(m,q.orden||0),0)+1),texto:"",dimension:"",obligatoria:true,activa:true,opciones:[]}); S.dirty=true; render(); const t=document.querySelectorAll(".qrow textarea[data-q=texto]"); if(t.length) t[t.length-1].focus(); return; }
  if(a==="enc-q-del"){ encLeerPreguntas(); const q=S.encEdit.qs[+el.dataset.i]; if(q){ if(!q.id) S.encEdit.qs.splice(+el.dataset.i,1); else q._borrar=!q._borrar; } S.dirty=true; return render(); }
  if(a==="enc-pl-borrar"){ if(!await confirmar("Eliminar plantilla","Se borra la plantilla y sus preguntas. No tiene campañas asociadas.","Eliminar")) return; const {error}=await S.sb.from("enc_plantillas").delete().eq("id",id); if(error) return toast(encErr(error)); S.encEdit=null; S.dirty=false; return reload("Plantilla eliminada"); }
  if(a==="enc-pl-duplicar"){ const p=encPl(id); if(!p) return; let nid=p.id+"-copia", k=2; while(encPl(nid)) nid=p.id+"-copia-"+(k++);
    const {id:_i,creado:_c,actualizado:_a,...resto}=p; const ins=await S.sb.from("enc_plantillas").insert({...resto,id:nid,nombre:p.nombre+" (copia)",oficial:false,tipo_evento:null}); if(ins.error) return toast(encErr(ins.error));
    const qs=encPregs(p.id).map(({id:_q,plantilla_id:_p,...r})=>({...r,plantilla_id:nid})); if(qs.length){ const r2=await S.sb.from("enc_preguntas").insert(qs); if(r2.error) return toast(encErr(r2.error)); }
    S.encEdit={t:"plantilla",id:nid}; S.dirty=false; return reload("Plantilla duplicada: ajústala y guarda"); }
  if(a==="enc-dest-ver"){ encLeerCampanaForm(); const o=S.encEdit.f; const pv=candidatosEnc(o.destinatarios,o.lider_modo,o.lider); return encModal(`Destinatarios (${pv.lista.length})`,`<div class="tablewrap"><table><thead><tr><th>Nombre</th><th>Área</th><th>Correo</th>${o.lider_modo==="jefe"?"<th>Evalúa a</th>":""}</tr></thead><tbody>${pv.lista.map(e=>`<tr><td>${esc(nombre(e))}</td><td>${esc(e.area||"")}</td><td>${emailOk(e.email)?esc(e.email):`<span class="chip c-warn">Sin correo</span>`}</td>${o.lider_modo==="jefe"?`<td>${esc(e.jefe||"— (no participa)")}</td>`:""}</tr>`).join("")}</tbody></table></div>`); }
  if(a==="enc-editar"){ const c=encCampDe(id); if(c) encEditarCampana(c); return; }
  if(a==="enc-duplicar"){ const c=encCampDe(id); if(!c) return; encEditarCampana(c); S.encEdit.id=null; S.encEdit.f.nombre=c.nombre+" (copia)"; S.encCamp=null; return render(); }
  if(a==="enc-programar-c"||a==="enc-borrador"){ const c=encCampDe(id); if(!c) return; const est=a==="enc-borrador"?"borrador":"programada";
    if(est==="programada"&&(!c.envio_en||!c.fecha_cierre)) return toast("Edita la campaña y completa la fecha de envío y de cierre.");
    if(est==="programada"&&new Date(c.envio_en)<new Date()&&!await confirmar("Fecha de envío pasada","La fecha de envío ya pasó: se enviará en la próxima revisión automática (máx. 15 minutos).","Programar",false)) return;
    const {error}=await S.sb.from("enc_campanas").update({estado:est}).eq("id",id); if(error) return toast(encErr(error)); return reload(est==="programada"?"Campaña programada":"Campaña en borrador"); }
  if(a==="enc-enviar"){ const c=encCampDe(id); if(!c) return; const pv=candidatosEnc(c.destinatarios,c.lider_modo,c.lider); const cfg=S.enc.cfg||{};
    if(!await confirmar("Enviar ahora",`${c.nombre}: ${pv.lista.length-pv.sinJefe.length} destinatarios${pv.sinCorreo.length?` (${pv.sinCorreo.length} sin correo)`:""}. ${cfg.modo==="produccion"?"Modo PRODUCCIÓN: los correos llegan a cada persona.":`Modo prueba: los correos van a ${cfg.correo_prueba}.`}`,"Enviar ahora",false)) return;
    return encEnviarAhora(id); }
  if(a==="enc-procesar"){ el.disabled=true; const r=await encProcesarAhora(); el.disabled=false; await encCargar(); return toast(r.ok===false?"No se pudo contactar al servidor de envíos. Saldrán en la próxima revisión automática.":r.aviso?r.aviso:`Listo: ${r.enviados||0} correos enviados${r.errores?`, ${r.errores} con error`:""}`); }
  if(a==="enc-cerrar"){ if(!await confirmar("Cerrar campaña","Ya nadie podrá responder. Los resultados quedan disponibles.","Cerrar campaña")) return; try{ await encRpc("enc_cerrar",{p_campana:id}); }catch(err){ return toast(encErr(err)); } return reload("Campaña cerrada"); }
  if(a==="enc-cancelar-c"){ if(!await confirmar("Cancelar campaña","Los enlaces dejan de funcionar. Las respuestas recibidas se conservan.","Cancelar campaña")) return; try{ await encRpc("enc_cancelar",{p_campana:id}); }catch(err){ return toast(encErr(err)); } return reload("Campaña cancelada"); }
  if(a==="enc-eliminar"){ const c=encCampDe(id); if(!c) return; if(!await confirmar("Eliminar campaña",`Se borra “${c.nombre}”${["abierta","cerrada"].includes(c.estado)?" con sus invitaciones y respuestas de prueba":""}.`,"Eliminar")) return;
    const {error}=await S.sb.from("enc_campanas").delete().eq("id",id); if(error) return toast(encErr(error)); S.encCamp=null; return reload("Campaña eliminada"); }
  if(a==="enc-reintentar"){ try{ const r=await encRpc("enc_reintentar",{p_destinatario:id}); if(r==="sin_correo"){ await encCargar(); return toast("Sigue sin correo válido: regístralo en la ficha del empleado y vuelve a intentar."); } }catch(err){ return toast(encErr(err)); }
    const r2=await encProcesarAhora(); await encCargar(); return toast(r2.ok===false?"Quedó pendiente: saldrá en la próxima revisión automática.":"Envío reintentado"); }
  if(a==="enc-reintentar-todo"){ let n=0; try{ n=await encRpc("enc_reintentar_campana",{p_campana:id}); }catch(err){ return toast(encErr(err)); } if(n) await encProcesarAhora(); await encCargar(); return toast(n?`${n} invitaciones reenviadas`:"Ninguna se pudo reintentar: revisa los correos en las fichas."); }
  if(a==="enc-reabrir"){ if(!await confirmar("Habilitar de nuevo","La persona recibirá de nuevo el enlace. Al responder, su respuesta anterior queda anulada.","Habilitar",false)) return; try{ await encRpc("enc_reabrir",{p_destinatario:id,p_dias:5}); }catch(err){ return toast(encErr(err)); } await encProcesarAhora(); return reload("Respuesta habilitada de nuevo"); }
  if(a==="enc-resp-ver") return encVerRespuesta(id,el.dataset.c);
  if(a==="enc-xlsx"){ const c=encCampDe(id); if(c) return encXlsxCampana(c); return; }
  if(a==="enc-registro-xlsx"){ const nom=x=>(encCampDe(x)||{}).nombre||""; return guardarXlsx(`Registro de encuestas ${stamp()}.xlsx`,[{nombre:"Auditoría",titulo:"Registro de auditoría de encuestas",rows:S.enc.audit.map(r=>({"Fecha":fmtDT(r.creado),"Evento":r.evento,"Campaña":nom(r.campana_id),"Detalle":JSON.stringify(r.detalle||{}),"Usuario":r.actor||""}))},{nombre:"Envíos",titulo:"Registro de envíos",rows:S.enc.envios.map(x=>({"Fecha":fmtDT(x.creado),"Tipo":x.tipo,"Campaña":nom(x.campana_id),"Para":x.para||"","Estado":x.estado,"Detalle":x.detalle||""}))}]); }
  if(a==="enc-cal-copiar"){ const y=S.encAnio; if(!await confirmar(`Copiar calendario a ${y+1}`,`Se crean como borradores las campañas de ${y} con las mismas fechas en ${y+1}. Revísalas antes de programarlas.`,"Copiar",false)) return; try{ const n=await encRpc("enc_copiar_calendario",{p_desde:y,p_hacia:y+1}); S.encAnio=y+1; return reload(`${n} campañas copiadas a ${y+1}`); }catch(err){ return toast(encErr(err)); } }
  if(a==="enc-cal-programar"){ const y=S.encAnio; const bor=S.enc.campanas.filter(c=>!c.continua&&c.estado==="borrador"&&encFechaCamp(c).startsWith(String(y))&&c.envio_en&&c.fecha_cierre);
    const pasadas=bor.filter(c=>new Date(c.envio_en)<new Date()).length;
    if(!await confirmar(`Programar ${bor.length} campañas de ${y}`,`Se enviarán solas en sus fechas.${pasadas?` Ojo: ${pasadas} tienen fecha de envío pasada y saldrían en la próxima revisión.`:""} ${(S.enc.cfg||{}).modo==="produccion"?"Modo PRODUCCIÓN.":"Modo prueba: irán al correo de prueba."}`,"Programar todas",false)) return;
    let err=0; for(const c of bor){ const {error}=await S.sb.from("enc_campanas").update({estado:"programada"}).eq("id",c.id); if(error) err++; } return reload(err?`${bor.length-err} programadas, ${err} con error`:`${bor.length} campañas programadas`); }
  if(a==="enc-estado"){ el.disabled=true; try{ const {data,error}=await S.sb.functions.invoke("encuestas-envios",{body:{accion:"estado"}}); if(error) throw error; toast(data&&data.resend?"Conexión correcta: la función de envíos responde y Resend está configurado.":"La función responde, pero falta el secreto RESEND_API_KEY."); }catch(err){ toast("La función encuestas-envios no responde. Revisa que esté desplegada (paso 3 de la guía)."); } el.disabled=false; return; }
  if(a==="enc-correo-prueba"){ el.disabled=true; try{ const {data,error}=await S.sb.functions.invoke("encuestas-envios",{body:{accion:"correo_prueba"}}); if(error) throw error; toast(data&&data.ok?`Correo de prueba enviado a ${data.para}`:"No se pudo enviar: "+((data&&data.error)||"error")); }catch(err){ toast("La función encuestas-envios no responde. Revisa que esté desplegada."); } el.disabled=false; return; }
}
async function encEnviarAhora(id){ let r; try{ r=await encRpc("enc_enviar_ahora",{p_campana:id}); }catch(err){ return toast(encErr(err)); }
  if(r&&r.ok===false) return toast(r.motivo||"No se pudo abrir la campaña");
  toast("Campaña abierta. Enviando correos…"); S.encCamp=id; S.encEdit=null; S.dirty=false; await encCargar();
  const p=await encProcesarAhora(); await encCargar();
  toast(p.ok===false?"La campaña quedó abierta. Los correos saldrán en la próxima revisión automática (máximo 15 minutos).":p.aviso?p.aviso:`Listo: ${p.enviados||0} correos enviados${p.simulados?`, ${p.simulados} simulados (modo prueba)`:""}${p.errores?`, ${p.errores} con error`:""}.`); }

function encChange(t){
  if(t.id==="encf-estado"){ S.encF.estado=t.value; render(); return true; } if(t.id==="encf-pl"){ S.encF.plantilla=t.value; render(); return true; } if(t.id==="encf-anio"){ S.encF.anio=t.value; render(); return true; }
  if(t.id==="enc-anio"){ S.encAnio=+t.value; render(); return true; }
  if(t.id==="cmp-p"){ S.encCmp={p:t.value,a:"",b:""}; render(); return true; } if(t.id==="cmp-a"){ S.encCmp.a=t.value; render(); return true; } if(t.id==="cmp-b"){ S.encCmp.b=t.value; render(); return true; }
  const f=t.closest("form[data-form='enc-campana']");
  if(f&&["plantilla_id","dest_modo","lider_modo","anonima","dest_val","dest_exc","lider"].includes(t.name)){ const antes=S.encEdit.f.plantilla_id; encLeerCampanaForm(); const o=S.encEdit.f;
    if(t.name==="plantilla_id"&&o.plantilla_id!==antes){ const p=encPl(o.plantilla_id)||{}; o.anonima=p.anonima; o.lider_modo=p.requiere_lider?"jefe":"ninguno"; const d=toD(o.fecha_apertura)||today(); o.nombre=`${p.nombre} – ${titulo(MESES[d.getMonth()])} ${d.getFullYear()}`; }
    S.dirty=true; const y=window.scrollY; render(); window.scrollTo(0,y); return true; }
  if(t.closest(".qrow")&&t.dataset.q==="tipo"){ encLeerPreguntas(); const y=window.scrollY; render(); window.scrollTo(0,y); return true; }
  return false; }

async function encSubmit(kind,f,btn,ev){
  const listo=msg=>{ S.dirty=false; if(btn) btn.disabled=false; if(msg) toast(msg); render(); };
  const falla=err=>{ if(btn) btn.disabled=false; toast(encErr(err)); };
  try{
    if(kind==="enc-plantilla"){ encLeerPreguntas(); const ed=S.encEdit; const o=leerForm(f);
      const row={nombre:o.nombre,anonima:o.anonima==="true",periodicidad:o.periodicidad||null,tipo_evento:o.tipo_evento||null,orden:Number(o.orden)||100,objetivo:o.objetivo||null,descripcion:o.descripcion||o.objetivo||null,instrucciones:o.instrucciones||null,nota:o.nota||null,
        dimensiones:String(o.dimensiones||"").split("|").map(s=>s.trim()).filter(Boolean),activa:!!o.activa,requiere_lider:!!o.requiere_lider,contexto:o.ctx_cap?["capacitacion","facilitador"]:[]};
      const qs=ed.qs.filter(q=>!q._borrar); if(qs.some(q=>!String(q.texto||"").trim())){ if(btn) btn.disabled=false; return toast("Hay preguntas sin texto."); }
      if(qs.some(q=>q.tipo==="opcion"&&!(q.opciones||[]).length)){ if(btn) btn.disabled=false; return toast("Las preguntas de opción única necesitan opciones."); }
      let pid=ed.id;
      if(!pid){ pid=String(o.id||"").trim().toLowerCase(); if(encPl(pid)){ if(btn) btn.disabled=false; return toast("Ya existe una plantilla con ese código."); } const {error}=await S.sb.from("enc_plantillas").insert({id:pid,...row}); if(error) throw error; }
      else { const {error}=await S.sb.from("enc_plantillas").update(row).eq("id",pid); if(error) throw error; }
      const limpia=q=>({plantilla_id:pid,orden:Number(q.orden)||0,dimension:String(q.dimension||"").trim()||null,texto:String(q.texto).trim(),tipo:q.tipo||"escala5",opciones:q.tipo==="opcion"?(q.opciones||[]):[],permite_otro:q.tipo==="opcion"&&!!q.permite_otro,obligatoria:q.obligatoria!==false,invertida:!!q.invertida,activa:q.activa!==false});
      const borrar=ed.qs.filter(q=>q._borrar&&q.id).map(q=>q.id); if(borrar.length){ const {error}=await S.sb.from("enc_preguntas").delete().in("id",borrar); if(error) throw error; }
      for(const q of qs.filter(q=>q.id)){ const {error}=await S.sb.from("enc_preguntas").update(limpia(q)).eq("id",q.id); if(error) throw error; }
      const nuevas=qs.filter(q=>!q.id).map(limpia); if(nuevas.length){ const {error}=await S.sb.from("enc_preguntas").insert(nuevas); if(error) throw error; }
      S.encEdit=null; S.encTab="plantillas"; await encCargar(); return listo("Plantilla guardada"); }
    if(kind==="enc-campana"){ encLeerCampanaForm(); const ed=S.encEdit, o=ed.f; const modo=(ev&&ev.submitter&&ev.submitter.dataset.modo)||"borrador"; const p=encPl(o.plantilla_id)||{};
      if(!o.nombre){ if(btn) btn.disabled=false; return toast("Escribe el nombre de la campaña."); }
      if(modo!=="borrador"&&(!o.fecha_cierre||(modo==="programada"&&!o.envio))){ if(btn) btn.disabled=false; return toast("Completa la fecha y hora de envío y la fecha de cierre."); }
      if(o.fecha_cierre&&o.fecha_cierre<iso(today())&&modo!=="borrador"){ if(btn) btn.disabled=false; return toast("La fecha de cierre ya pasó."); }
      if(["area","cargo","jefe","especificos"].includes(o.destinatarios.modo)&&!(o.destinatarios.valores||[]).length){ if(btn) btn.disabled=false; return toast("Elige al menos una opción de destinatarios."); }
      if(o.lider_modo==="fijo"&&!o.lider){ if(btn) btn.disabled=false; return toast("Elige el líder evaluado."); }
      const envio=o.envio?new Date(o.envio).toISOString():null;
      const row={nombre:o.nombre,anonima:!!o.anonima,fecha_apertura:o.fecha_apertura||null,envio_en:envio,fecha_cierre:o.fecha_cierre||null,recordatorios:o.recordatorios||[],destinatarios:o.destinatarios,lider_modo:p.requiere_lider?o.lider_modo:"ninguno",lider:o.lider_modo==="fijo"?o.lider:null,contexto:Object.fromEntries(Object.entries(o.contexto||{}).filter(([,v])=>v)),nota:o.nota||null,estado:modo==="programada"?"programada":"borrador",
        plazo_dias:Math.max(1,Math.min(90,o.fecha_cierre&&o.fecha_apertura?diff(toD(o.fecha_apertura),toD(o.fecha_cierre))||1:7))};
      if(modo==="ahora"){ if(!await confirmar("Enviar ahora",`Se abre la campaña y se envían los correos ${(S.enc.cfg||{}).modo==="produccion"?"a cada colaborador (PRODUCCIÓN)":`al correo de prueba ${(S.enc.cfg||{}).correo_prueba}`}.`,"Enviar ahora",false)){ if(btn) btn.disabled=false; return; } row.estado="borrador"; }
      let id=ed.id;
      if(id){ const {error}=await S.sb.from("enc_campanas").update(row).eq("id",id); if(error) throw error; }
      else { row.plantilla_id=o.plantilla_id; row.origen=S.encTab==="calendario"?"calendario":"manual"; const {data,error}=await S.sb.from("enc_campanas").insert(row).select("id"); if(error) throw error; id=data[0].id; }
      S.dirty=false; if(btn) btn.disabled=false;
      if(modo==="ahora") return encEnviarAhora(id);
      S.encEdit=null; S.encCamp=id; await encCargar(); return listo(modo==="programada"?"Campaña programada":"Borrador guardado"); }
    if(kind==="enc-cierre"){ const o=leerForm(f); if(!o.fecha_cierre||o.fecha_cierre<iso(today())){ if(btn) btn.disabled=false; return toast("Elige una fecha de hoy en adelante."); }
      const {error}=await S.sb.from("enc_campanas").update({fecha_cierre:o.fecha_cierre}).eq("id",S.encCamp); if(error) throw error; await encCargar(); return listo("Fecha de cierre actualizada"); }
    if(kind==="enc-config"){ const o=leerForm(f); const dias=String(o.recordatorio_dias||"").split(/[,\s;]+/).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<=30);
      if(o.modo==="produccion"&&(S.enc.cfg||{}).modo!=="produccion"&&!await confirmar("Pasar a producción","Desde ahora los correos de las campañas que se abran llegarán a cada colaborador. Las campañas abiertas en modo prueba siguen siendo de prueba.","Pasar a producción",false)){ if(btn) btn.disabled=false; return; }
      const cfg={modo:o.modo==="produccion"?"produccion":"prueba",correo_prueba:o.correo_prueba||null,remitente:o.remitente,remitente_nombre:o.remitente_nombre,responder_a:o.responder_a||null,hora_envio:o.hora_envio||"08:00",recordatorio_dias:[...new Set(dias)].sort((a,b)=>b-a),
        recordatorios_activos:!!o.recordatorios_activos,automatizaciones_activas:!!o.automatizaciones_activas,min_anonimato:Math.max(2,Math.min(20,Number(o.min_anonimato)||3)),max_correos_prueba:Math.max(1,Math.min(50,Number(o.max_correos_prueba)||5)),url_encuesta:o.url_encuesta};
      const {error}=await S.sb.from("enc_config").update(cfg).eq("id",1); if(error) throw error;
      for(const id of Object.keys(REGLAS_TXT)){ const dd=Math.abs(Number(o[`rg_${id}_dias`])||0); const {error:e2}=await S.sb.from("enc_reglas").update({activa:!!o[`rg_${id}_activa`],plantilla_id:o[`rg_${id}_pl`]||null,dias:dd,plazo_dias:Math.max(1,Math.min(60,Number(o[`rg_${id}_plazo`])||7))}).eq("id",id); if(e2) throw e2; }
      await encCargar(); return listo("Configuración de encuestas guardada"); }
    if(kind==="enc-individual"){ const o=leerForm(f); const e=S.emps.find(x=>x.id===S.sel); if(!e) return listo();
      const p=encPl(o.plantilla); if(!await confirmar("Enviar encuesta",`${p?p.nombre:"Encuesta"} a ${nombre(e)}${emailOk(e.email)?"":" (no tiene correo: quedará Sin correo)"}. ${(S.enc.cfg||{}).modo==="produccion"?"":"Modo prueba: llegará al correo de prueba."}`,"Enviar",false)){ if(btn) btn.disabled=false; return; }
      await encRpc("enc_enviar_individual",{p_plantilla:o.plantilla,p_empleado:e.id,p_contexto:o.capacitacion?{capacitacion:o.capacitacion}:{},p_plazo:Number(o.plazo)||7});
      const r=await encProcesarAhora(); await encCargar(); return listo(r.ok===false?"Invitación creada: saldrá en la próxima revisión automática.":"Encuesta enviada"); }
  }catch(err){ falla(err); } }
/* ===FIN ENCUESTAS=== */

/* eventos: solo cuando está abierta la sección Encuestas */
const dentro=el=>el&&((T.tab==="encuestas"&&(el.closest("#vista")||el.closest("#modal")))||(T.tab==="empleados"&&(el.closest(".ghx-ficha")||el.closest("#modal"))));
document.addEventListener("click",ev=>{const el=ev.target.closest("[data-act]");if(!el||!dentro(el))return;const a=el.dataset.act;if(a.startsWith("enc-"))encClick(el,a,el.dataset.id);});
document.addEventListener("change",ev=>{if(dentro(ev.target))encChange(ev.target);});
document.addEventListener("input",ev=>{const t=ev.target;if(dentro(t)&&t.closest("form[data-form]"))S.dirty=true;});
document.addEventListener("submit",ev=>{const f=ev.target.closest("form[data-form]");if(!f||!dentro(f))return;ev.preventDefault();const kind=f.dataset.form,btn=f.querySelector("[type=submit]");if(btn)btn.disabled=true;
  if(kind.startsWith("enc-"))return encSubmit(kind,f,btn,ev);});
document.addEventListener("keydown",ev=>{if(T.tab==="encuestas"&&ev.key==="Escape"){const m=$("#modal");if(m)m.innerHTML="";}});
function abrir(){empsDesdeTalento();render();}
/* pestaña Encuestas de la ficha: las encuestas identificadas de la persona y enviarle una */
function ficha(e){empsDesdeTalento();if(!e.exp_id)return '<div class="vacio"><b>Todavía no recibe encuestas</b><br>Las invitaciones se arman con los expedientes del panel anterior hasta que se termine el paso a Talento humano.</div>';
  S.sel=e.exp_id;const oe=S.emps.find(x=>x.id===e.exp_id);if(!oe)return '';return `<div class="ghx ghx-ficha">${tEncuestasEmp(oe)}</div>`;}
return {abrir,ficha};
})();
