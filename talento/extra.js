/* Talento humano: importar empleados desde Excel o Google Forms, respaldo (.zip con archivos), ficha y perfil de cargo en Excel, y encuestas en la ficha.
   El importador es el mismo del panel de expedientes; guarda en las tablas de Talento humano (th_*). */
window.THEXTRA=(function(){
const AREAS_TH=["Producción","Calidad","Compras e Inventarios","Contabilidad y Finanzas","Comercial","Mercadeo","Logística y Despachos","Mantenimiento","Administración","Gerencia"];
const AREAS=AREAS_TH;
const TIPOS_CONTRATO=["Término fijo","Término indefinido","Obra o labor","Aprendizaje SENA","Prestación de servicios"];
const toD=s=>{if(!s||typeof s!=="string")return null;const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(!m)return null;return new Date(+m[1],+m[2]-1,+m[3],12);};
const iso=d=>d?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`:"";
const today=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate(),12);};
const dmy=s=>{const d=toD(s);return d?`${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${d.getFullYear()}`:"";};
const toast=m=>aviso(m);
const uid=()=>Math.random().toString(36).slice(2,14);
/* camelCase del importador → columnas de th_empleados */
const COL={nombres:'nombres',apellidos:'apellidos',tipoDoc:'tipo_doc',documento:'documento',fechaNacimiento:'fecha_nacimiento',telefono:'telefono',email:'email',direccion:'direccion',ciudad:'ciudad',
  estadoCivil:'estado_civil',nivelEstudios:'nivel_estudios',numHijos:'num_hijos',rh:'rh',tallaCamisa:'talla_camisa',tallaPantalon:'talla_pantalon',tallaCalzado:'talla_calzado',eps:'eps',afp:'afp',cesantias:'cesantias',
  arl:'arl',riesgoArl:'riesgo_arl',ccf:'ccf',banco:'banco',emergNombre:'emerg_nombre',emergParentesco:'emerg_parentesco',emergTel:'emerg_tel',cargo:'cargo',area:'area',jefe:'jefe_texto',fechaIngreso:'fecha_ingreso',salario:'salario',observaciones:'observaciones'};
const S={importRows:null,emps:[]};
function empsViejos(){S.emps=T.emp.map(e=>{const o={id:e.id};for(const [k,c] of Object.entries(COL))o[k]=e[c]==null?'':e[c];return o;});}
function render(){pintarAjustes();}
const PLANTILLA_COLS=["Nombres","Apellidos","Tipo documento","Número documento","Fecha nacimiento","Celular","Correo","Dirección","Municipio","Cargo","Área","Jefe inmediato","Fecha ingreso","Tipo contrato","Fin contrato","Salario","EPS","Fondo pensiones","Fondo cesantías","ARL","Riesgo ARL","Caja compensación","Banco","Contacto emergencia nombre","Contacto emergencia parentesco","Contacto emergencia teléfono","Estado civil","Nivel de estudios","Número de hijos","RH","Talla camisa","Talla pantalón","Talla calzado"];
const sinTilde = s => String(s??"").normalize("NFD").replace(/[̀-ͯ]/g,"").trim().toLowerCase();
const capital = s => { s=String(s??"").trim(); if(!s||(s!==s.toUpperCase()&&s!==s.toLowerCase())) return s; const l=s.toLowerCase(); return l.charAt(0).toUpperCase()+l.slice(1); };
const titulo = s => { s=String(s??"").trim(); if(!s||(s!==s.toUpperCase()&&s!==s.toLowerCase())) return s; return s.toLowerCase().split(/\s+/).map((w,i)=>i&&["de","del","la","las","los","y"].includes(w)?w:w.charAt(0).toUpperCase()+w.slice(1)).join(" "); };
const ROMANO = {"1":"I","2":"II","3":"III","4":"IV","5":"V"};
function parseFecha(v){ if(!v&&v!==0) return ""; if(typeof v==="number"&&window.XLSX){ const p=XLSX.SSF.parse_date_code(v); return p?`${p.y}-${String(p.m).padStart(2,"0")}-${String(p.d).padStart(2,"0")}`:""; } if(v instanceof Date) return iso(new Date(v.getFullYear(),v.getMonth(),v.getDate(),12)); const s=String(v).trim();
  let m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/); if(m) return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;
  m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/); if(m) return `${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`; return ""; }
/* importador: plantilla de la app o respuestas de Google Forms */
const IMP_CAMPOS = [["","No importar"],["_obs","Agregar a observaciones"],["nombreCompleto","Nombre completo (se separa)"],["nombres","Nombres"],["apellidos","Apellidos"],["tipoDoc","Tipo de documento"],["documento","Número de documento"],
 ["fechaNacimiento","Fecha de nacimiento"],["telefono","Celular"],["email","Correo"],["direccion","Dirección"],["barrio","Barrio (se une a la dirección)"],["ciudad","Municipio"],["estadoCivil","Estado civil"],["nivelEstudios","Nivel de estudios"],["numHijos","Número de hijos"],["rh","Grupo sanguíneo y RH"],
 ["tallaCamisa","Talla de camisa"],["tallaPantalon","Talla de pantalón"],["tallaCalzado","Talla de calzado"],["eps","EPS"],["afp","Fondo de pensiones"],["cesantias","Fondo de cesantías"],["arl","ARL"],["riesgoArl","Clase de riesgo ARL"],["ccf","Caja de compensación"],["banco","Banco"],
 ["emergNombre","Contacto de emergencia: nombre"],["emergParentesco","Contacto de emergencia: parentesco"],["emergTel","Contacto de emergencia: teléfono"],
 ["cargo","Cargo"],["area","Área"],["jefe","Jefe inmediato"],["fechaIngreso","Fecha de ingreso"],["tipoContrato","Tipo de contrato"],["finContrato","Fin de contrato"],["salario","Salario"]];
const IMP_LAB = Object.fromEntries(IMP_CAMPOS);
const LABORALES = ["cargo","area","jefe","fechaIngreso","tipoContrato","finContrato","salario"];
function adivinar(h){ const t=sinTilde(h); const has=(...w)=>w.some(x=>t.includes(x));
  if(!t||has("marca temporal","timestamp","puntuacion")) return "";
  if(has("emergencia","en caso de")){ if(has("parentesco","relacion")) return "emergParentesco"; if(has("telefono","celular","numero","contacto tel","whatsapp")) return "emergTel"; return "emergNombre"; }
  if(has("parentesco")) return "emergParentesco";
  if(has("correo","email","e-mail")) return "email";
  if(has("expedicion","expedido")) return "_obs";
  if(has("tipo de documento","tipo documento","tipo de identificacion")) return "tipoDoc";
  if(has("nombre completo","nombres y apellidos","nombre y apellido","nombres completos")) return "nombreCompleto";
  if(has("apellido")) return "apellidos";
  if(has("nacimiento")) return "fechaNacimiento";
  if(has("numero de documento","numero documento","cedula","documento de identidad","identificacion","documento")) return "documento";
  if(has("ingreso")) return "fechaIngreso";
  if(has("fin de contrato","fin contrato","terminacion")) return "finContrato";
  if(has("tipo de contrato","tipo contrato")) return "tipoContrato";
  if(has("celular","telefono","whatsapp","movil")) return "telefono";
  if(has("barrio")) return "barrio";
  if(has("direccion","residencia")) return "direccion";
  if(has("municipio","ciudad")) return "ciudad";
  if(has("estado civil")) return "estadoCivil";
  if(has("estudio","escolaridad","formacion academica","nivel educativo")) return "nivelEstudios";
  if(has("hijo")) return "numHijos";
  if(has("sangre","sanguineo","rh")) return "rh";
  if(has("camisa","blusa","camiseta","overol","chaqueta")) return "tallaCamisa";
  if(has("pantalon")) return "tallaPantalon";
  if(has("calzado","zapato","bota")) return "tallaCalzado";
  if(has("eps","entidad promotora","entidad de salud")) return "eps";
  if(has("cesantia")) return "cesantias";
  if(has("pension")) return "afp";
  if(has("riesgo arl","clase de riesgo","nivel de riesgo")||(has("riesgo")&&!has("arl"))) return "riesgoArl";
  if(has("arl","riesgos laborales")) return "arl";
  if(has("caja de compensacion","caja compensacion","caja")) return "ccf";
  if(has("banco")) return "banco";
  if(has("cargo")) return "cargo";
  if(has("jefe")) return "jefe";
  if(has("area","dependencia")) return "area";
  if(has("salario","sueldo")) return "salario";
  if(has("nombre")) return "nombres";
  return "_obs"; }
async function leerImport(file){ if(!window.XLSX){ toast("No cargó el lector de Excel. Recarga la página."); return; }
  try{ const isCsv=/\.csv$/i.test(file.name); const wb=isCsv?XLSX.read(await file.text(),{type:"string",raw:false}):XLSX.read(await file.arrayBuffer(),{cellDates:false});
    const out=prepararImport(wb); if(out.error){ S.importRows=null; render(); return toast(out.error); } out.archivo=file.name; S.importRows=out; render(); }
  catch(_){ toast("No se pudo leer el archivo. Súbelo en formato .xlsx o .csv."); } }
function prepararImport(wb){ const ws=wb.Sheets[wb.SheetNames[0]]; const aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:"",raw:true,blankrows:false});
  let hi=aoa.slice(0,15).findIndex(r=>r.some(c=>/^(marca temporal|timestamp)$/.test(sinTilde(c))));
  if(hi<0) hi=aoa.slice(0,15).findIndex(r=>r.filter(c=>String(c).trim()).length>=3&&r.some(c=>["documento","cedula","nombre","identificacion"].some(w=>sinTilde(c).includes(w))));
  if(hi<0) return {error:"No encontré la fila de encabezados. La primera fila debe tener los nombres de las columnas (por ejemplo: Nombre, Cédula, Celular)."};
  const head=aoa[hi].map(c=>String(c).trim()); const usados=new Set();
  const map=head.map(h=>{ let k=adivinar(h); if(k&&k!=="_obs"){ if(usados.has(k)) k="_obs"; else usados.add(k); } if(!h) k=""; return k; });
  const rows=aoa.slice(hi+1).filter(r=>r.some(c=>String(c).trim()));
  if(!rows.length) return {error:"El archivo no tiene respuestas debajo de los encabezados."};
  return {head,map,rows,actualizar:true}; }
const limpiaNum = v => String(v??"").trim().replace(/\.0+$/,"");
const limpiaDoc = v => limpiaNum(v).replace(/[.\s,]/g,"").toUpperCase();
function tipoDocDe(v){ const t=sinTilde(v); if(!t) return ""; if(t==="cc"||t.includes("ciudadania")) return "CC"; if(t==="ce"||t.includes("extranjeria")) return "CE"; if(t.includes("ppt")||t.includes("proteccion temporal")) return "PPT"; if(t.includes("pasaporte")) return "Pasaporte"; if(t==="ti"||t.includes("tarjeta de identidad")) return "TI"; return String(v).trim().toUpperCase(); }
function partirNombre(s){ const w=titulo(String(s||"").trim().replace(/\s+/g," ")).split(" ").filter(Boolean); if(w.length<=1) return [w.join(" "),""]; if(w.length===2) return [w[0],w[1]]; if(w.length===3) return [w[0],w.slice(1).join(" ")]; return [w.slice(0,w.length-2).join(" "),w.slice(-2).join(" ")]; }
function valorCampo(k,v){ const s=String(v??"").trim(); if(s==="") return "";
  switch(k){ case "documento": return limpiaDoc(v); case "tipoDoc": return tipoDocDe(v);
    case "nombres": case "apellidos": case "ciudad": case "emergNombre": return titulo(s);
    case "fechaNacimiento": case "fechaIngreso": case "finContrato": return parseFecha(v);
    case "telefono": case "emergTel": return limpiaNum(v).replace(/[^\d+]/g,"");
    case "email": return s.toLowerCase(); case "cargo": case "jefe": case "emergParentesco": case "estadoCivil": case "nivelEstudios": return capital(s);
    case "area": return AREAS.find(a=>sinTilde(a)===sinTilde(s))||capital(s);
    case "salario": return typeof v==="number"?v:(Number(s.replace(/[^\d]/g,""))||"");
    case "riesgoArl": { const r=limpiaNum(v).toUpperCase(); const x=ROMANO[r]||r; return ["I","II","III","IV","V"].includes(x)?x:""; }
    case "tipoContrato": return TIPOS_CONTRATO.find(t=>sinTilde(t)===sinTilde(s))||TIPOS_CONTRATO.find(t=>sinTilde(s).includes(sinTilde(t).replace("termino ","")))||"";
    case "rh": return s.toUpperCase().replace(/\s+/g,""); case "numHijos": case "tallaCamisa": case "tallaPantalon": case "tallaCalzado": return limpiaNum(v).toUpperCase();
    default: return s; } }
function filaAObjeto(imp,row){ const o={}, obs=[];
  imp.map.forEach((k,i)=>{ if(!k) return; const raw=row[i]; if(String(raw??"").trim()==="") return;
    if(k==="_obs"){ obs.push(`${imp.head[i]}: ${typeof raw==="number"&&/fecha/i.test(imp.head[i])?dmy(parseFecha(raw)):String(raw).trim()}`); return; }
    if(k==="nombreCompleto"){ const [n,a]=partirNombre(raw); if(n) o.nombres=n; if(a) o.apellidos=a; return; }
    const v=valorCampo(k,raw); if(v!=="") o[k]=v; });
  if(o.barrio){ o.direccion=[o.direccion,"barrio "+titulo(o.barrio)].filter(Boolean).join(", "); delete o.barrio; }
  return {o,obs}; }
function analizarImport(imp){ const porDoc=new Map(); let malos=0; const vistos=new Map();
  for(const row of imp.rows){ const {o,obs}=filaAObjeto(imp,row); if(!o.documento){ malos++; continue; } vistos.set(o.documento,{o,obs}); }
  const nuevos=[], actualizar=[], iguales=[], sinNombre=[]; const sello=`Encuesta (${dmy(iso(today()))})`;
  for(const [doc,{o,obs}] of vistos){ const e=S.emps.find(x=>limpiaDoc(x.documento)===doc);
    if(!e){ if(!o.nombres){ sinNombre.push(doc); continue; } nuevos.push({o,obs}); continue; }
    if(!imp.actualizar) continue;
    const cambios={}; for(const [k,v] of Object.entries(o)){ if(k==="documento"||k==="tipoContrato"||k==="finContrato") continue; if(LABORALES.includes(k)&&e[k]!==undefined&&e[k]!=="") continue; if(String(e[k]??"")!==String(v)) cambios[k]=v; }
    const nuevasObs=obs.filter(l=>!String(e.observaciones||"").includes(l)); if(nuevasObs.length) cambios.observaciones=[e.observaciones,`${sello}:\n`+nuevasObs.join("\n")].filter(Boolean).join("\n\n");
    (Object.keys(cambios).length?actualizar:iguales).push({e,cambios}); }
  return {nuevos,actualizar,iguales,malos,sinNombre,repetidas:imp.rows.length-malos-vistos.size,sello}; }
function empleadoNuevo({o,obs},sello){ const ct=o.fechaIngreso?[{id:uid(),tipo:o.tipoContrato||"Término indefinido",inicio:o.fechaIngreso,fin:(o.tipoContrato&&o.tipoContrato!=="Término indefinido")?(o.finContrato||""):"",cargo:o.cargo||"",salario:o.salario||""}]:[];
  const e={...o}; delete e.tipoContrato; delete e.finContrato; if(!e.tipoDoc) e.tipoDoc="CC"; if(obs.length) e.observaciones=`${sello}:\n`+obs.join("\n");
  return {...e,estado:"activo",contratos:ct,documentos:[],novedades:[],creado:new Date().toISOString()}; }
function vImport(){ const imp=S.importRows; if(!imp) return ""; const r=analizarImport(imp);
  const ej=i=>{ const v=imp.rows.map(x=>x[i]).find(x=>String(x??"").trim()!==""); return v===undefined?"":(typeof v==="number"&&/fecha|nacimiento|ingreso/i.test(imp.head[i])?dmy(parseFecha(v)):String(v)); };
  const total=r.nuevos.length+r.actualizar.length;
  return `<div class="stack" style="gap:12px"><div class="spread"><b class="mono" style="font-size:13px;overflow-wrap:anywhere">${esc(imp.archivo||"")}</b><span class="muted">${imp.rows.length} filas</span></div>
  <details ${imp.abierto?"open":""} id="imp-det"><summary style="cursor:pointer;font-weight:700">Revisar columnas (${imp.head.filter(Boolean).length})</summary>
  <div class="tablewrap" style="margin-top:8px"><table><thead><tr><th>Pregunta o columna</th><th>Ejemplo</th><th>Guardar como</th></tr></thead><tbody>${imp.head.map((h,i)=>h?`<tr><td style="min-width:12em">${esc(h)}</td><td class="muted" style="max-width:14em;overflow-wrap:anywhere">${esc(ej(i).slice(0,60))}</td><td><select data-imp-col="${i}" aria-label="Guardar ${esc(h)} como">${IMP_CAMPOS.map(([k,l])=>`<option value="${k}" ${imp.map[i]===k?"selected":""}>${esc(l)}</option>`).join("")}</select></td></tr>`:"").join("")}</tbody></table></div></details>
  ${imp.map.includes("documento")?"":`<div class="banner c-crit"><span>Ninguna columna está marcada como <b>Número de documento</b>. Es lo que identifica a cada persona: elígela arriba.</span></div>`}
  <label class="row" style="font-size:14px"><input type="checkbox" id="imp-upd" ${imp.actualizar?"checked":""}> Actualizar los datos de quienes ya están en la app (se buscan por número de documento)</label>
  <dl class="kv" style="max-width:420px"><dt>Empleados nuevos</dt><dd class="num">${r.nuevos.length}</dd><dt>Fichas que se actualizan</dt><dd class="num">${r.actualizar.length}</dd>${r.iguales.length?`<dt>Ya estaban al día</dt><dd class="num">${r.iguales.length}</dd>`:""}${r.repetidas?`<dt>Respuestas repetidas (se toma la última)</dt><dd class="num">${r.repetidas}</dd>`:""}${r.malos?`<dt>Filas sin documento</dt><dd class="num" style="color:var(--crit)">${r.malos}</dd>`:""}${r.sinNombre.length?`<dt>Nuevos sin nombre (se omiten)</dt><dd class="num" style="color:var(--crit)">${r.sinNombre.length}</dd>`:""}</dl>
  ${r.actualizar.length?`<div class="tablewrap"><table><thead><tr><th>Empleado</th><th>Campos que cambian</th></tr></thead><tbody>${r.actualizar.slice(0,12).map(({e,cambios})=>`<tr><td>${esc(nombre(e))}</td><td>${Object.keys(cambios).map(k=>esc(k==="observaciones"?"Observaciones":IMP_LAB[k]||k)).join(", ")}</td></tr>`).join("")}</tbody></table></div>${r.actualizar.length>12?`<span class="muted" style="font-size:13px">y ${r.actualizar.length-12} más</span>`:""}`:""}
  <span class="muted" style="font-size:13px">En las fichas que ya existen, cargo, área, salario y fecha de ingreso solo se llenan si estaban vacíos. Las preguntas sin campo propio quedan en Observaciones.</span>
  <div class="formfoot" style="padding-top:10px"><button class="btn" data-act="imp-cancel">Cancelar</button><button class="btn pri" data-act="imp-go" ${total?"":"disabled"}>Importar ${total||""}</button></div></div>`; }



/* ===== guardar en Talento humano ===== */
function aFila(o){const f={};for(const [k,v] of Object.entries(o)){const c=COL[k];if(!c||v===''||v==null)continue;f[c]=c==='num_hijos'?(parseInt(v)||null):c==='salario'?(Number(v)||null):v;}return f;}
async function importar(btn){const r=analizarImport(S.importRows);btn.disabled=true;let n=0,u=0,err=0;
  for(const x of r.nuevos){try{const ne=empleadoNuevo(x,r.sello),f=aFila(ne);f.estado='activo';f.actualizado_por=T.yo.nombre;
      if(f.cargo){const c=T.cargos.find(c=>(c.nombre||'').toLowerCase()===String(f.cargo).toLowerCase());if(c)f.cargo_id=c.id;}
      const e=await q(sb.from('th_empleados').insert(f).select().single());
      for(const k of ne.contratos||[])await q(sb.from('th_contratos').insert({empleado_id:e.id,tipo:k.tipo,inicio:k.inicio||null,fin:k.fin||null,cargo:k.cargo||null,salario:Number(k.salario)||null}));n++;}catch(x){err++;}}
  for(const {e,cambios} of r.actualizar){try{const f=aFila(cambios);if(!Object.keys(f).length)continue;f.actualizado_en=new Date().toISOString();f.actualizado_por=T.yo.nombre;await q(sb.from('th_empleados').update(f).eq('id',e.id));u++;}catch(x){err++;}}
  S.importRows=null;aviso(`${n} empleados creados · ${u} fichas actualizadas${err?` · ${err} con error`:''}`,!!err);
  try{await cargarBase();}catch(x){}pintarAjustes();}
function plantilla(){if(!window.XLSX){aviso('No cargó el generador de Excel. Recargue la página.',true);return;}const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet([Object.fromEntries(PLANTILLA_COLS.map(c=>[c,""]))]),'Empleados');
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet([{"Columna":"Fechas","Indicación":"Formato de fecha de Excel, AAAA-MM-DD o DD/MM/AAAA"},{"Columna":"Tipo contrato","Indicación":TIPOS_CONTRATO.join(", ")},{"Columna":"Fin contrato","Indicación":"Solo para término fijo, obra o aprendizaje"},{"Columna":"Riesgo ARL","Indicación":"1 a 5, o I a V"},{"Columna":"Número documento","Indicación":"Sin puntos. Si ya existe en Talento humano, solo se completan los datos que falten"}]),'Instrucciones');
  XLSX.writeFile(wb,'Plantilla empleados.xlsx');}

/* ===== respaldo .zip con archivos ===== */
const TABLAS=['th_empleados','th_contratos','th_documentos','th_novedades','th_vacaciones','th_vac_solicitudes','th_disciplinarios','th_retiros','th_cargos','th_horarios','th_semana','th_semana_dia','th_extras','th_config'];
function cargarScript(u){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function respaldoZip(btn){const txt=btn.textContent;btn.disabled=true;
  try{if(!window.JSZip)await cargarScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js');
    const zip=new JSZip(),datos={},arch=new Map(),add=a=>{if(a&&typeof a==='object'&&a.id&&!arch.has(a.id))arch.set(a.id,a);};
    for(const t of TABLAS){btn.textContent='Leyendo '+t.replace('th_','')+'…';datos[t]=await q(sb.from(t).select('*'))||[];}
    for(const t of TABLAS)for(const r of datos[t]){add(r.archivo);add(r.manual);if(r.archivos)Object.values(r.archivos).forEach(add);['citacion','descargos','decision','notificacion','recurso'].forEach(k=>r[k]&&add(r[k].archivo));}
    const L=[...arch.values()];let ok=0,malos=0;
    for(let i=0;i<L.length;i++){btn.textContent=`Empacando archivos ${i+1} de ${L.length}…`;try{const {data,error}=await sb.storage.from('documentos').download(L[i].id);if(error)throw error;zip.file('archivos/'+L[i].id+'_'+String(L[i].nombre||'archivo').replace(/[\\/:*?"<>|]/g,'_'),data);ok++;}catch(x){malos++;}}
    zip.file('respaldo.json',JSON.stringify({app:'talento-humano-tribu',version:1,fecha:new Date().toISOString(),tablas:datos},null,1));
    btn.textContent='Comprimiendo…';const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`Respaldo Talento humano ${hoyCO()}.zip`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);
    aviso(`Respaldo listo: ${datos.th_empleados.length} empleados y ${ok} archivos${malos?` (${malos} no se pudieron leer)`:''}.`,!!malos);}
  catch(x){aviso('No se pudo generar el respaldo. Revisa la conexión.',true);}finally{btn.disabled=false;btn.textContent=txt;}}

/* ===== Ajustes: importar y respaldo ===== */
function pintarAjustes(){const el=document.getElementById('ajExtra');if(!el||T.tab!=='ajustes')return;empsViejos();
  el.innerHTML=`<div class="ajgrid" style="margin-top:14px"><div class="panel"><h3 style="margin-top:0">Importar empleados</h3><p class="n">Sube la plantilla o las respuestas de un formulario de Google Forms en .xlsx o .csv. Revisas cómo se lee cada columna antes de guardar. A quien ya está (por número de documento) solo se le completan los datos que falten.</p>
    <div class="thbar"><button type="button" data-a="imp-plantilla">Descargar plantilla</button><label class="btn-file">Elegir archivo<input type="file" hidden id="imp-file" accept=".xlsx,.xls,.csv"></label></div>
    <div class="ghx">${vImport()}</div></div>
    <div class="panel"><h3 style="margin-top:0">Respaldo con archivos</h3><p class="n">Descarga un .zip con todas las tablas de Talento humano y los archivos cargados (contratos, documentos, soportes). Guárdalo en un lugar seguro: son datos personales.</p>
    <div class="thbar"><button type="button" data-a="aj-zip">Descargar respaldo (.zip)</button></div></div></div>`;}

/* ===== ficha y perfil de cargo en Excel ===== */
function libro(nombre,hojas){if(!window.XLSX){aviso('No cargó el generador de Excel. Recargue la página.',true);return;}const wb=XLSX.utils.book_new();
  hojas.forEach(h=>{const head=[['Alimentos Saludables para Mascotas S.A.S.'],[h.titulo],['Generado: '+fCorta(hoyCO())],[]];const ws=XLSX.utils.aoa_to_sheet(head);
    XLSX.utils.sheet_add_json(ws,h.rows.length?h.rows:[{'Resultado':'Sin registros'}],{origin:'A5'});const cols=Object.keys((h.rows[0])||{Resultado:1});ws['!cols']=cols.map(c=>({wch:Math.min(60,Math.max(c.length+2,...h.rows.map(r=>String(r[c]??'').length+1)))}));
    XLSX.utils.book_append_sheet(wb,ws,h.nombre.slice(0,31));});XLSX.writeFile(wb,nombre);aviso('Excel descargado.');}
function fichaXlsx(){const e=empDe(T.sel),D=T.det;if(!e||!D)return;const c=cargoDe(e.cargo_id),j=empDe(e.jefe_id);
  const campos=[['Nombres',e.nombres],['Apellidos',e.apellidos],['Tipo documento',e.tipo_doc],['Documento',e.documento],['Fecha nacimiento',fCorta(e.fecha_nacimiento)],['Celular',e.telefono],['Correo',e.email],['Dirección',e.direccion],['Ciudad',e.ciudad],
    ['Estado civil',e.estado_civil],['RH',e.rh],['Nivel de estudios',e.nivel_estudios],['Número de hijos',e.num_hijos],['Contacto de emergencia',[e.emerg_nombre,e.emerg_parentesco,e.emerg_tel].filter(Boolean).join(' · ')],
    ['Área',e.area],['Cargo',c?c.nombre:e.cargo],['Jefe inmediato',j?nombre(j):e.jefe_texto],['Fecha ingreso',fCorta(e.fecha_ingreso)],['Fin periodo de prueba',fCorta(e.periodo_prueba_fin)],['Salario',Number(e.salario)||''],['Estado',e.estado],
    ['EPS',e.eps],['Fondo de pensiones',e.afp],['Cesantías',e.cesantias],['ARL',e.arl],['Riesgo ARL',e.riesgo_arl],['Caja de compensación',e.ccf],['Banco',e.banco],['Talla camisa',e.talla_camisa],['Talla pantalón',e.talla_pantalon],['Talla calzado',e.talla_calzado],['Observaciones',e.observaciones]];
  libro(`Ficha ${nombre(e)}.xlsx`,[{nombre:'Ficha',titulo:'Ficha del empleado · '+nombre(e),rows:campos.map(([k,v])=>({'Campo':k,'Valor':v??''}))},
    {nombre:'Contratos',titulo:'Contratos y otrosíes',rows:D.contratos.map(k=>({'Tipo':k.es_otrosi?'Otrosí':k.tipo||'','Inicio':fCorta(k.inicio),'Fin':fCorta(k.fin),'Cargo':k.cargo||'','Salario':Number(k.salario)||'','Firmado cargado':k.archivo?'Sí':'No','Nota':k.nota||''}))},
    {nombre:'Novedades',titulo:'Novedades',rows:D.novs.map(n=>({'Tipo':tipoNov(n.tipo),'Desde':fCorta(n.desde),'Hasta':fCorta(n.hasta),'Días':Number(n.dias)||'','Valor':Number(n.valor)||'','Detalle':n.descripcion||''}))},
    {nombre:'Vacaciones',titulo:'Vacaciones',rows:D.vac.map(v=>({'Periodo':fCorta(v.periodo_inicio),'Tipo':v.tipo==='disfrute'?'Disfrute':'Compensadas en dinero','Desde':fCorta(v.desde),'Hasta':fCorta(v.hasta),'Días':Number(v.dias),'Nota':v.nota||''}))},
    {nombre:'Documentos',titulo:'Expediente',rows:D.docs.map(d=>({'Documento':d.categoria||'','Nombre':d.nombre||'','Fecha':fCorta(d.fecha),'Vence':fCorta(d.vence),'Archivo':d.archivo?d.archivo.nombre||'Sí':''}))},
    {nombre:'Disciplinario',titulo:'Historia disciplinaria',rows:D.disc.map(p=>({'Registro':p.clase==='proceso'?'Proceso disciplinario':'Llamado de atención','Fecha':fCorta(p.fecha_hechos||p.fecha),'Motivo o hechos':p.hechos||p.motivo||'','Decisión':p.decision?p.decision.resultado:''}))}]);}
const metaTxt=k=>`${k.sentido==='menor'?'≤':'≥'} ${k.meta===''||k.meta==null?'—':Number(k.meta).toLocaleString('es-CO')} ${k.unidad||''}`.trim();
function cargoXlsx(){const c=(CG.full||[]).find(x=>x.id===CG.sel);if(!c)return;const fn=String(c.funciones||'').split('\n').map(s=>s.trim()).filter(Boolean);
  const pers=T.emp.filter(e=>e.estado==='activo'&&e.cargo_id===c.id).map(nombre).join(', ');
  const dias=(c.dias||[]).join(', ');
  libro(`Perfil de cargo ${c.nombre}.xlsx`,[{nombre:'Perfil',titulo:'Perfil del cargo · '+c.nombre,rows:[['Cargo',c.nombre],['Área',c.area],['Reporta a',c.reporta_a],['Versión',c.version],['Actualizado',fCorta(c.fecha_actualizacion)],['Personas en el cargo',pers],['Objetivo',c.objetivo],...fn.map((f,i)=>[`Función ${i+1}`,f]),['Requisitos',c.requisitos],['Competencias',c.competencias],
      ['Jornada semanal (horas)',c.jornada_semanal],['Días',dias],['Horario',c.entrada?`${String(c.entrada).slice(0,5)} a ${String(c.salida||'').slice(0,5)}`:''],['Sábado',c.sab_entrada?`${String(c.sab_entrada).slice(0,5)} a ${String(c.sab_salida||'').slice(0,5)}`:''],['Almuerzo (min)',c.almuerzo_min],['Permite horas extras',c.permite_extras?'Sí':'No'],['Máximo de extras por semana',c.max_extras_semana],['Notas',c.notas]].map(([k,v])=>({'Campo':k,'Detalle':v??''}))},
    {nombre:'KPI',titulo:'Indicadores del cargo',rows:(c.kpis||[]).map(k=>({'Indicador':k.nombre,'Fórmula':k.formula||'','Meta':metaTxt(k),'Frecuencia':k.frecuencia||'','Fuente':k.fuente||''}))},
    {nombre:'Resultados',titulo:'Resultados registrados',rows:(c.mediciones||[]).slice().sort((a,b)=>String(b.periodo).localeCompare(String(a.periodo))).map(m=>{const k=(c.kpis||[]).find(x=>x.id===m.kpiId)||{};const e=empDe(m.empleadoId)||T.emp.find(x=>x.exp_id===m.empleadoId);
      return {'Periodo':m.periodo,'Indicador':k.nombre||'','Medido a':m.empleadoId?(e?nombre(e):'Persona retirada'):'Todo el cargo','Resultado':Number(m.valor),'Meta':k.nombre?metaTxt(k):'','Observación':m.nota||''};})}]);}

/* ===== eventos ===== */
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-a],[data-act]');if(!b||!b.closest('#vista'))return;const a=b.dataset.a||b.dataset.act;
  if(T.tab==='ajustes'){if(a==='imp-plantilla')plantilla();else if(a==='aj-zip')respaldoZip(b);else if(a==='imp-cancel'){S.importRows=null;pintarAjustes();}else if(a==='imp-go')importar(b);}
  else if(T.tab==='empleados'&&a==='ficha-xlsx')fichaXlsx();
  else if(T.tab==='cargos'&&a==='cg-xlsx')cargoXlsx();});
document.addEventListener('change',ev=>{const t=ev.target;if(T.tab!=='ajustes'||!t.closest('#ajExtra'))return;
  if(t.id==='imp-file'&&t.files[0])return leerImport(t.files[0]);
  if(t.dataset.impCol!==undefined&&S.importRows){const i=+t.dataset.impCol,k=t.value;if(k&&k!=="_obs")S.importRows.map=S.importRows.map.map((x,j)=>j!==i&&x===k?"_obs":x);S.importRows.map[i]=k;S.importRows.abierto=true;return pintarAjustes();}
  if(t.id==='imp-upd'&&S.importRows){S.importRows.actualizar=t.checked;return pintarAjustes();}});
return {pintarAjustes};
})();
