/* Nómina de Talento humano: Horarios, Horas extras, Novedades y Resumen de quincena.
   Es el mismo código del módulo de Gestión Humana, conectado a las tablas de Talento humano (th_*): cada persona es un empleado, tenga o no usuario de la app. */
window.NOMINA=(function(){
const TABS=new Set(['horarios','extras','novedades','quincena']);
const vistaOn=(tipo,fn)=>$('vista').addEventListener(tipo,ev=>{if(TABS.has(T.tab))return fn(ev);});
const show=id=>['login','app'].forEach(x=>$(x).hidden=x!==id);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop=n=>'$ '+Math.round(Number(n)||0).toLocaleString('es-CO');
const NOMBRE_ROL={coordinador:'Coordinador de procesos',logistica:'Logística',despachos:'Auxiliar de empaque',domiciliario:'Domiciliario',asesor:'Asesor comercial',servicio:'Servicio al cliente',mercaderista:'Mercaderista',coordinador_b2b:'Coordinador B2B',contable:'Auxiliar contable',contadora:'Contadora',lider_produccion:'Líder de producción',compras:'Compras',supervisor_produccion:'Supervisor de producción',operario_produccion:'Operario de producción',calidad:'Calidad',coord_administrativa:'Coordinadora administrativa'};
const DIAS=[[1,'lun','Lun'],[2,'mar','Mar'],[3,'mie','Mié'],[4,'jue','Jue'],[5,'vie','Vie'],[6,'sab','Sáb'],[7,'dom','Dom']];
const TIPO_EXTRA={diurna:'Extra diurna',nocturna:'Extra nocturna',dominical_diurna:'Dominical o festiva diurna',dominical_nocturna:'Dominical o festiva nocturna'};
const TIPO_NOV={incapacidad:'Incapacidad',vacaciones:'Vacaciones',licencia:'Licencia',prestamo:'Préstamo',bonificacion:'Bonificación'};
const SUB_NOV={incapacidad:['Enfermedad general','Accidente o enfermedad laboral','Maternidad','Paternidad'],licencia:['Remunerada','No remunerada','Luto','Calamidad doméstica'],bonificacion:['No constitutiva de salario','Constitutiva de salario']};
const AREAS={administracion:'Administración',contabilidad:'Contabilidad',financiero:'Financiero',produccion:'Producción',compras:'Compras',calidad:'Calidad',logistica:'Logística',ventas:'Ventas',servicio:'Servicio al cliente',mercadeo:'Mercadeo'};
/* Cada parte funciona distinto: Administrativo y producción tiene horario fijo; Comercial y logística programa turnos por semana */
const GRUPOS={adm:{n:'Administrativo y producción',areas:['administracion','contabilidad','financiero','produccion','compras','calidad']},com:{n:'Comercial y logística',areas:['logistica','ventas','servicio','mercadeo']}};
const G={grupo:null,rg:'',yo:null,users:[],emp:[],cargos:[],hor:[],extras:[],novs:[],tab:'equipo',q:null,sel:null,hm:'mes',sw:null,sd:[],srol:{}};

function aviso(t,mal){const d=document.createElement('div');d.className='aviso'+(mal?' mal':'');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),mal?6000:3200);}
async function q(p){const r=await p;if(r.error){aviso(traducir(r.error),true);throw r.error;}return r.data;}
function traducir(e){const m=String(e&&e.message||e||'');if(/row-level security|permission/i.test(m))return 'No tiene permiso para este cambio.';if(/duplicate|unique/i.test(m))return 'Ya existe un registro con ese nombre.';if(/Failed to fetch|NetworkError/i.test(m))return 'Sin conexión. Intente de nuevo.';return m||'No se pudo guardar.';}

/* ===== fechas y quincenas ===== */
const hoyCO=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
const ultimoDia=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
function quincena(f){const y=+f.slice(0,4),m=+f.slice(5,7),d=+f.slice(8,10),mm=String(m).padStart(2,'0');return d<=15?[`${y}-${mm}-01`,`${y}-${mm}-15`]:[`${y}-${mm}-16`,`${y}-${mm}-${ultimoDia(y,m)}`];}
function moverQ(q,n){let [y,m,d]=[+q[0].slice(0,4),+q[0].slice(5,7),+q[0].slice(8,10)];let idx=(y*12+(m-1))*2+(d>15?1:0)+n;y=Math.floor(idx/24);m=Math.floor((idx%24)/2)+1;const seg=idx%2;return quincena(`${y}-${String(m).padStart(2,'0')}-${seg?'16':'01'}`);}
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const nomQ=q=>`${+q[0].slice(8)}–${+q[1].slice(8)} de ${MES[+q[0].slice(5,7)-1]} ${q[0].slice(0,4)}`;
const fCorta=f=>f?`${f.slice(8,10)}/${f.slice(5,7)}/${f.slice(0,4)}`:'';
const diasEntre=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5)+1;
const solape=(a1,a2,b1,b2)=>{const i=a1>b1?a1:b1,f=a2<b2?a2:b2;return i<=f?diasEntre(i,f):0;};
/* horas de una jornada (con almuerzo; si sale después de medianoche, suma el día siguiente) */
function horas(ent,sal,alm){if(!ent||!sal)return 0;const m=t=>{const[h,mi]=t.split(':').map(Number);return h*60+mi;};let d=m(sal)-m(ent);if(d<=0)d+=1440;return Math.max(0,d-(+alm||0))/60;}
const hT=t=>t?t.slice(0,5):'';
const hN=n=>(Math.round(n*100)/100).toLocaleString('es-CO');

/* ===== datos ===== */
const nombreDe=id=>{const u=G.users.find(x=>x.id===id);return u?(u.nombre||u.email):'—';};
const empDe=id=>G.emp.find(e=>e.empleado_id===id);
const cargoDe=id=>id==null||id===''?undefined:G.cargos.find(c=>Number(c.id)===Number(id));
const grupoDe=uid=>{const c=cargoDe((empDe(uid)||{}).cargo_id),a=c&&c.area;return (a&&Object.keys(GRUPOS).find(g=>GRUPOS[g].areas.includes(a)))||'sin';};   // sin cargo, o con un cargo sin área válida: van aparte
const enGrupo=(uid,g=G.grupo)=>!g||grupoDe(uid)===g;
const PARTES=()=>[['','Todos'],['adm','Administrativo y producción'],['com','Comercial y logística']].concat(activos().some(e=>grupoDe(e.empleado_id)==='sin')||G.grupo==='sin'||G.rg==='sin'?[['sin','Sin cargo o área']]:[]);
const activosG=()=>activos().filter(e=>enGrupo(e.empleado_id));
function cabG(){return `<div class="thbar"><div class="seg" role="group" aria-label="Parte del equipo">${PARTES().map(([k,v])=>`<button type="button" data-a="grupo" data-id="${k}" aria-pressed="${(G.grupo||'')===k}">${v}</button>`).join('')}</div></div>`;}
const activos=()=>G.emp.filter(e=>e.activo).sort((a,b)=>nombreDe(a.empleado_id).localeCompare(nombreDe(b.empleado_id),'es'));
async function cargarQ(){
  const [a,b]=G.q;
  const [x,n]=await Promise.all([q(sb.from('th_extras').select('*').gte('fecha',a).lte('fecha',b).order('fecha')),
    q(sb.from('th_novedades').select('*').or(`and(desde.lte.${b},hasta.gte.${a}),and(hasta.is.null,desde.lte.${b})`).order('desde'))]);
  G.extras=x||[];G.novs=n||[];
}

/* ===== sesión ===== */
const optCargos=sel=>`<option value="">Sin cargo</option>`+G.cargos.map(c=>`<option value="${c.id}" ${String(sel)===String(c.id)?'selected':''}>${esc(c.nombre)}</option>`).join('');
const optEmp=(sel,lista=activos())=>`<option value="">Elegir…</option>`+lista.map(e=>`<option value="${e.empleado_id}" ${sel===e.empleado_id?'selected':''}>${esc(nombreDe(e.empleado_id))}</option>`).join('');
function navQ(){return `<div class="qnav"><button type="button" data-a="q-ant" aria-label="Quincena anterior">◀</button><b>Quincena ${esc(nomQ(G.q))}</b><button type="button" data-a="q-sig" aria-label="Quincena siguiente">▶</button><button type="button" data-a="q-hoy">Actual</button></div>`;}

/* ===== Equipo y jerarquía ===== */
function descendientes(id){const out=new Set();const rec=x=>G.emp.filter(e=>e.jefe_id===x).forEach(e=>{if(!out.has(e.empleado_id)){out.add(e.empleado_id);rec(e.empleado_id);}});rec(id);return out;}
function vEquipo(){
  const fuera=G.users.filter(u=>u.activo&&!(empDe(u.id)||{}).activo);   // incluye a quienes se retiraron del equipo
  const act=activos(),ids=new Set(act.map(e=>e.empleado_id));
  const raices=act.filter(e=>!e.jefe_id||!ids.has(e.jefe_id));
  const nodo=e=>{const hijos=act.filter(x=>x.jefe_id===e.empleado_id),u=G.users.find(x=>x.id===e.empleado_id)||{},no=descendientes(e.empleado_id);
    const jefes=act.filter(x=>x.empleado_id!==e.empleado_id&&!no.has(x.empleado_id));
    return `<li><div class="nodo"><span class="ava">${esc((nombreDe(e.empleado_id)[0]||'?').toUpperCase())}</span><span class="nm"><b>${esc(nombreDe(e.empleado_id))}</b><small>${esc(NOMBRE_ROL[u.rol]||'Sin rol en la app')}${(cargoDe(e.cargo_id)||{}).area?' · '+esc(AREAS[cargoDe(e.cargo_id).area]):''}${hijos.length?` · ${hijos.length} a cargo`:''}</small></span>
      <label>Cargo <select data-emp="${e.empleado_id}" data-c="cargo_id">${optCargos(e.cargo_id)}</select></label>
      <label>Jefe inmediato <select data-emp="${e.empleado_id}" data-c="jefe_id"><option value="">Sin jefe (nivel superior)</option>${jefes.map(j=>`<option value="${j.empleado_id}" ${e.jefe_id===j.empleado_id?'selected':''}>${esc(nombreDe(j.empleado_id))}</option>`).join('')}</select></label>
      <button type="button" class="retirar" data-a="emp-retirar" data-id="${e.empleado_id}" title="Sale del equipo; su historial se conserva" aria-label="Retirar a ${esc(nombreDe(e.empleado_id))} del equipo">Retirar del equipo</button></div>${hijos.length?`<ul>${hijos.map(nodo).join('')}</ul>`:''}</li>`;};
  const inac=G.emp.filter(e=>!e.activo);
  $('vista').innerHTML=`<div class="panel"><h2>Equipo y jerarquía</h2><p class="n">Se usan los mismos usuarios de la app. Agregue solo a quienes llevan horario; el jefe inmediato es quien reporta sus horas extras.</p>
    <div class="frm"><label class="an2">Agregar al equipo<select id="nUsr"><option value="">Elegir usuario…</option>${fuera.map(u=>`<option value="${u.id}">${esc(u.nombre||u.email)}${u.rol?' · '+esc(NOMBRE_ROL[u.rol]||u.rol):''}${empDe(u.id)?' · retirado del equipo':''}</option>`).join('')}</select></label>
      <label>Cargo<select id="nCargo">${optCargos('')}</select></label><label>Jefe inmediato<select id="nJefe"><option value="">Sin jefe</option>${act.map(e=>`<option value="${e.empleado_id}">${esc(nombreDe(e.empleado_id))}</option>`).join('')}</select></label>
      <button type="button" class="primary" data-a="emp-agregar">Agregar</button></div></div>
    <div class="panel"><h3>Árbol de jerarquía (${act.length} ${act.length===1?'persona':'personas'})</h3>${act.length?`<ul class="tree">${raices.map(nodo).join('')}</ul>`:'<div class="vacio">Aún no hay personas en el equipo. Agréguelas arriba.</div>'}
    ${inac.length?`<details open><summary>Retirados del equipo (${inac.length})</summary>${inac.map(e=>`<div class="nodo off"><span class="nm"><b>${esc(nombreDe(e.empleado_id))}</b></span><button type="button" data-a="emp-volver" data-id="${e.empleado_id}">Volver a agregar</button></div>`).join('')}</details>`:''}</div>`;
  const ns=$('nUsr');ns.onchange=()=>{const u=G.users.find(x=>x.id===ns.value),c=u&&G.cargos.find(c=>c.nombre===NOMBRE_ROL[u.rol]);if(c)$('nCargo').value=c.id;};
}
function horarioCargo(c){return DIAS.map(([d,k])=>{const tr=!!c&&(c.dias||[]).includes(k),sab=d===6&&c&&c.sab_entrada&&c.sab_salida;
  return {dia:d,trabaja:tr,entrada:tr?(sab?c.sab_entrada:c.entrada):null,salida:tr?(sab?c.sab_salida:c.salida):null,almuerzo_min:tr&&!sab?(c.almuerzo_min||0):0};});}
async function agregarEmp(uid,cargo,jefe){
  await q(sb.from('th_empleados').upsert({empleado_id:uid,cargo_id:cargo?+cargo:null,jefe_id:jefe||null,activo:true},{onConflict:'empleado_id'}));
  if(!G.hor.some(h=>h.empleado_id===uid)){const filas=horarioCargo(cargoDe(+cargo)).map(h=>({empleado_id:uid,...h}));await q(sb.from('th_horarios').insert(filas));}
  await cargarBase();
}

/* ===== Condiciones por cargo ===== */
function horasSemCargo(c){return horarioCargo(c).reduce((a,h)=>a+(h.trabaja?horas(h.entrada,h.salida,h.almuerzo_min):0),0);}
function vCargos(){
  const n=c=>G.emp.filter(e=>Number(e.cargo_id)===Number(c.id)&&e.activo).length;
  $('vista').innerHTML=`<div class="panel"><h2>Condiciones por cargo</h2><p class="n">Cada cargo define su jornada, los días que trabaja, el horario base, el almuerzo y si puede tener horas extras. El horario base se usa al crear el horario de cada persona; después se puede ajustar por persona. Los valores iniciales son de ejemplo: ajústelos a las condiciones reales de cada cargo.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Cargo</th><th>Área</th><th class="num">Jornada (h/sem)</th><th>Días</th><th>Entrada</th><th>Salida</th><th class="num">Almuerzo (min)</th><th>Sábado</th><th class="num">Horas del horario base</th><th>Horas extras</th><th class="num">Máx. extras/sem</th><th>Dominicales</th><th>Notas</th><th class="num">Personas</th><th></th></tr></thead><tbody>
    ${G.cargos.map(c=>{const hs=horasSemCargo(c),exc=hs>Number(c.jornada_semanal)+0.01;return `<tr data-cargo="${c.id}">
      <td><input data-c="nombre" value="${esc(c.nombre)}" style="min-width:170px"></td><td><select data-c="area" aria-label="Área del cargo ${esc(c.nombre)}"><option value="">Sin área</option>${Object.keys(GRUPOS).map(g=>`<optgroup label="${GRUPOS[g].n}">${GRUPOS[g].areas.map(a=>`<option value="${a}" ${c.area===a?'selected':''}>${AREAS[a]}</option>`).join('')}</optgroup>`).join('')}</select></td><td class="num"><input class="c" data-c="jornada_semanal" type="number" min="0" step="0.5" value="${esc(c.jornada_semanal)}"></td>
      <td><div class="dias">${DIAS.map(([,k,l])=>`<label>${l}<input type="checkbox" data-dia="${k}" ${(c.dias||[]).includes(k)?'checked':''}></label>`).join('')}</div></td>
      <td><input type="time" data-c="entrada" value="${hT(c.entrada)}"></td><td><input type="time" data-c="salida" value="${hT(c.salida)}"></td><td class="num"><input class="c" type="number" min="0" step="5" data-c="almuerzo_min" value="${esc(c.almuerzo_min)}"></td>
      <td><input type="time" data-c="sab_entrada" value="${hT(c.sab_entrada)}" title="Entrada del sábado"> <input type="time" data-c="sab_salida" value="${hT(c.sab_salida)}" title="Salida del sábado"></td>
      <td class="num">${hN(hs)} h ${exc?'<span class="chip mal" title="Supera la jornada del cargo">Supera</span>':''}</td>
      <td><select data-c="permite_extras"><option value="true" ${c.permite_extras?'selected':''}>Sí</option><option value="false" ${!c.permite_extras?'selected':''}>No</option></select></td>
      <td class="num"><input class="c" type="number" min="0" step="0.5" data-c="max_extras_semana" value="${c.max_extras_semana==null?'':esc(c.max_extras_semana)}" placeholder="Sin tope"></td>
      <td><select data-c="dominicales"><option value="false" ${!c.dominicales?'selected':''}>No</option><option value="true" ${c.dominicales?'selected':''}>Sí</option></select></td>
      <td><input data-c="notas" value="${esc(c.notas||'')}" placeholder="Condiciones especiales" style="min-width:180px"></td><td class="num">${n(c)}</td>
      <td>${n(c)?'':`<button type="button" data-a="cargo-borrar" data-id="${c.id}" title="Eliminar cargo">×</button>`}</td></tr>`;}).join('')}</tbody></table></div>
    <div class="bar"><button type="button" class="primary" data-a="cargo-nuevo">+ Nuevo cargo</button><span class="n" style="color:var(--gris);font-size:13px">Los cambios se guardan al salir de cada casilla.</span></div></div>`;
}
async function guardarCargo(tr){
  const id=+tr.dataset.cargo,c=cargoDe(id),v={};
  tr.querySelectorAll('[data-c]').forEach(el=>{const k=el.dataset.c;let x=el.value;
    if(k==='permite_extras'||k==='dominicales')x=x==='true';else if(['jornada_semanal','almuerzo_min'].includes(k))x=Number(x)||0;else if(k==='max_extras_semana')x=x===''?null:Number(x);else if(['entrada','salida','sab_entrada','sab_salida','area'].includes(k))x=x||null;else x=x.trim();v[k]=x;});
  v.dias=[...tr.querySelectorAll('[data-dia]')].filter(x=>x.checked).map(x=>x.dataset.dia);
  if(!v.nombre){aviso('Escriba el nombre del cargo.',true);return;}
  v.actualizado_en=new Date().toISOString();v.actualizado_por=G.yo.id;
  try{await q(sb.from('th_cargos').update(v).eq('id',id));Object.assign(c,v);aviso('Cargo guardado.');vCargos();}catch(e){}
}

/* ===== Horarios ===== */
const horDe=uid=>DIAS.map(([d])=>G.hor.find(h=>h.empleado_id===uid&&h.dia===d)||{empleado_id:uid,dia:d,trabaja:false,entrada:null,salida:null,almuerzo_min:0});
const horasSem=uid=>horDe(uid).reduce((a,h)=>a+(h.trabaja?horas(h.entrada,h.salida,h.almuerzo_min):0),0);
const gestAcc=()=>['coordinador','coord_administrativa'].includes(T.yo.rol_real||T.yo.rol);
const segHor=()=>`<div class="seg2" role="group" aria-label="Vista de horarios">${[['mes','Calendario'],['equipo','Equipo'],['semana','Programación semanal'],['base','Horario base']].concat(gestAcc()?[['acceso','Acceso a la app']]:[]).map(([k,t])=>`<button type="button" data-a="hm" data-id="${k}" aria-pressed="${G.hm===k}">${t}</button>`).join('')}</div>`;
function vHorBase(){
  const act=activosG();
  let h=`${cabG()}<div class="panel"><div class="bar">${segHor()}</div><h2>Horario base</h2><p class="n">Horario habitual de cada persona. Rige en las semanas que no se programan. Toque una fila para editarla. Se compara con la jornada de su cargo.</p>`;
  if(!act.length){$('vista').innerHTML=h+'<div class="vacio">Primero agregue personas en “Equipo y jerarquía”.</div></div>';return;}
  h+=faltanEq();
  h+=`<div class="scroll"><table class="tbl semana"><thead><tr><th>Persona</th><th>Cargo</th>${DIAS.map(([,,l])=>`<th style="text-align:center">${l}</th>`).join('')}<th class="num">Horas/sem</th><th class="num">Jornada</th></tr></thead><tbody>`+
    act.map(e=>{const c=cargoDe(e.cargo_id),hs=horasSem(e.empleado_id),j=c?Number(c.jornada_semanal):null,sin=!G.hor.some(x=>x.empleado_id===e.empleado_id);
      return `<tr class="${G.sel===e.empleado_id?'sel':''}" data-a="hor-sel" data-id="${e.empleado_id}" style="cursor:pointer"><td><b>${esc(nombreDe(e.empleado_id))}</b></td><td>${esc(c?c.nombre:'Sin cargo')}</td>
      ${sin?`<td colspan="7" class="d no">Sin horario</td>`:horDe(e.empleado_id).map(x=>`<td class="d ${x.trabaja?'':'no'}">${x.trabaja?`${hT(x.entrada)}–${hT(x.salida)}`:'Descansa'}</td>`).join('')}
      <td class="num">${hN(hs)} h</td><td class="num">${j==null?'—':hN(j)+' h'} ${j!=null&&hs>j+0.01?'<span class="chip mal">Supera</span>':j!=null&&hs+0.01<j?'<span class="chip pen">Por debajo</span>':j!=null?'<span class="chip ok">OK</span>':''}</td></tr>`;}).join('')+`</tbody></table></div>`;
  if(G.sel&&empDe(G.sel)){const e=empDe(G.sel),c=cargoDe(e.cargo_id);
    h+=`<div class="ed" id="hEd"><h3>Horario de ${esc(nombreDe(G.sel))}</h3><table class="tbl"><thead><tr><th>Día</th><th>Trabaja</th><th>Entrada</th><th>Salida</th><th class="num">Almuerzo (min)</th><th class="num">Horas</th></tr></thead><tbody>
      ${horDe(G.sel).map(x=>`<tr data-dia="${x.dia}"><td>${DIAS[x.dia-1][2]}</td><td><input type="checkbox" data-h="trabaja" ${x.trabaja?'checked':''}></td><td><input type="time" data-h="entrada" value="${hT(x.entrada)}"></td><td><input type="time" data-h="salida" value="${hT(x.salida)}"></td><td class="num"><input class="c" type="number" min="0" step="5" data-h="almuerzo_min" value="${x.almuerzo_min||0}"></td><td class="num" data-hh>${x.trabaja?hN(horas(x.entrada,x.salida,x.almuerzo_min)):'—'}</td></tr>`).join('')}</tbody></table>
      <div class="bar"><button type="button" class="primary" data-a="hor-guardar">Guardar horario</button><button type="button" data-a="hor-cargo" ${c?'':'disabled'}>Aplicar el horario base del cargo${c?` (${esc(c.nombre)})`:''}</button><button type="button" data-a="hor-cerrar">Cerrar</button><span class="sp"></span><b id="hTot"></b></div></div>`;}
  $('vista').innerHTML=h+'</div>';totHor();
}
/* Acceso a la app por horario: los asesores comerciales solo entran en su turno (1 hora antes y 1 hora después). Aquí se habilita a alguien por unas horas */
const hCO=t=>t?new Date(t).toLocaleTimeString('es-CO',{timeZone:'America/Bogota',hour:'numeric',minute:'2-digit'}):'';
const fhCO=t=>t?new Date(t).toLocaleString('es-CO',{timeZone:'America/Bogota',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'';
async function vAcceso(){
  if(!G.acc){$('vista').innerHTML=`${cabG()}<div class="panel"><div class="bar">${segHor()}</div><p class="n">Cargando…</p></div>`;}
  const r=await sb.rpc('acc_estado');if(r.error){aviso(traducir(r.error),true);return;}G.acc=r.data;if(G.hm!=='acceso'||T.tab!=='horarios')return;
  const A=G.acc,tol=(A.config&&A.config.tolerancia_min)||60,P=A.personas||[];
  const est=p=>{const hb=(p.habilitaciones||[])[0];if(hb)return `<span class="chip pen">Habilitado hasta las ${hCO(hb.hasta)}</span>`;return p.ok?'<span class="chip ok">Dentro de su horario</span>':'<span class="chip mal">Fuera de su horario</span>';};
  let h=`${cabG()}<div class="panel"><div class="bar">${segHor()}<span class="sp"></span><button type="button" data-a="acc-rec">Actualizar</button></div>
    <h2>Acceso a la app</h2><p class="n">Los asesores comerciales solo pueden usar la app en su turno de cada día, desde ${tol} minutos antes de la entrada hasta ${tol} minutos después de la salida. El turno sale del ajuste del día y, si no lo hay, del horario base. Sin turno no pueden entrar. Si alguien necesita entrar fuera de su horario (por ejemplo, para cerrar la caja), habilítalo aquí por unas horas: le llega el aviso.</p>
    <div class="scroll"><table class="tbl"><thead><tr><th>Persona</th><th>Turno de hoy</th><th>Puede entrar</th><th>Estado ahora</th><th></th></tr></thead><tbody>`+
    (P.length?P.map(p=>{const t=p.hoy,hb=(p.habilitaciones||[])[0],abierto=G.accSel===p.id;
      return `<tr><td><b>${esc(p.nombre)}</b></td><td>${t?`${hT(t.entrada)} – ${hT(t.salida)}<br><small class="n">${esc(t.fuente||'')}</small>`:'<span class="n">Sin turno</span>'}</td>
        <td>${t?`${hCO(t.desde)} – ${hCO(t.hasta)}`:'—'}</td><td>${est(p)}${hb?`<br><small class="n">${esc(hb.creado_nombre||'')}: ${esc(hb.motivo||'')}</small>`:''}</td>
        <td style="text-align:right;white-space:nowrap">${hb?`<button type="button" data-a="acc-anular" data-id="${hb.id}">Quitar habilitación</button>`:`<button type="button" data-a="acc-hab" data-id="${p.id}"${abierto?' aria-expanded="true"':''}>Habilitar acceso</button>`}</td></tr>`+
        (abierto&&!hb?`<tr><td colspan="5"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;padding:6px 0">
          <label class="n">Por<select id="accH" style="display:block;margin-top:4px">${[1,2,3,4,6,8,12].map(x=>`<option value="${x}"${x===2?' selected':''}>${x} ${x===1?'hora':'horas'}</option>`).join('')}</select></label>
          <label class="n" style="flex:1;min-width:220px">Motivo<input id="accM" maxlength="200" placeholder="Ej.: cierre de caja tarde" style="display:block;width:100%;margin-top:4px"></label>
          <button type="button" class="primary" data-a="acc-ok" data-id="${p.id}">Habilitar</button><button type="button" data-a="acc-hab" data-id="${p.id}">Cancelar</button></div></td></tr>`:'');}).join('')
    :'<tr><td colspan="5" class="n">No hay asesores comerciales activos.</td></tr>')+`</tbody></table></div>`;
  const rec=A.recientes||[];
  if(rec.length)h+=`<h2 style="margin-top:18px">Habilitaciones recientes</h2><div class="scroll"><table class="tbl"><thead><tr><th>Persona</th><th>Habilitó</th><th>Desde</th><th>Hasta</th><th>Motivo</th><th>Estado</th></tr></thead><tbody>${rec.map(x=>`<tr><td>${esc(x.nombre)}</td><td>${esc(x.creado_nombre||'')}</td><td>${fhCO(x.creado_en)}</td><td>${fhCO(x.hasta)}</td><td>${esc(x.motivo||'')}</td><td>${x.anulado_en?`Quitada por ${esc(x.anulado_por||'')}`:new Date(x.hasta)>new Date()?'Vigente':'Terminada'}</td></tr>`).join('')}</tbody></table></div>`;
  $('vista').innerHTML=h+'</div>';if(G.accSel&&$('accM'))$('accM').focus();
}
function leerHor(){return [...document.querySelectorAll('#hEd tbody tr')].map(tr=>({empleado_id:G.sel,dia:+tr.dataset.dia,trabaja:tr.querySelector('[data-h=trabaja]').checked,entrada:tr.querySelector('[data-h=entrada]').value||null,salida:tr.querySelector('[data-h=salida]').value||null,almuerzo_min:Number(tr.querySelector('[data-h=almuerzo_min]').value)||0}));}
function totHor(){if(!$('hEd'))return;const l=leerHor();let t=0;document.querySelectorAll('#hEd tbody tr').forEach((tr,i)=>{const x=l[i],v=x.trabaja?horas(x.entrada,x.salida,x.almuerzo_min):0;t+=v;tr.querySelector('[data-hh]').textContent=x.trabaja?hN(v):'—';});
  const c=cargoDe((empDe(G.sel)||{}).cargo_id);$('hTot').textContent=`Total: ${hN(t)} h por semana${c?` · jornada del cargo ${hN(Number(c.jornada_semanal))} h`:''}`;}
async function guardarHor(){const l=leerHor();if(l.some(x=>x.trabaja&&(!x.entrada||!x.salida))){aviso('Complete la entrada y la salida de los días que trabaja.',true);return;}
  try{await q(sb.from('th_horarios').upsert(l.map(x=>x.trabaja?x:{...x,entrada:null,salida:null,almuerzo_min:0}),{onConflict:'empleado_id,dia'}));G.hor=G.hor.filter(h=>h.empleado_id!==G.sel).concat(l);aviso('Horario guardado.');vHorarios();}catch(e){}}


/* ===== Programación semanal: turnos, rol de la semana y ajustes de un solo día (no cambian el horario base) ===== */
const TURNOS={manana_tarde:'Turno 1 · mañana-tarde',tarde_noche:'Turno 2 · tarde-noche'},ROLES={clientes:'Clientes',leads:'Leads'};
const addF=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const fechasSem=(w=G.sw)=>DIAS.map(([d])=>addF(w,d-1));
const fDM=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CO',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','');
const nomSem=()=>{const fs=fechasSem();return `${fDM(fs[0])} – ${fDM(fs[6])}`;};
const esAsesor=uid=>{const u=G.users.find(x=>x.id===uid)||{},c=cargoDe((empDe(uid)||{}).cargo_id);return u.rol==='asesor'||/asesor/i.test(c?c.nombre:'');};
const progDe=(uid,f)=>G.sd.find(x=>x.empleado_id===uid&&x.fecha===f);
function efDia(uid,f,i){const p=progDe(uid,f);if(p)return {...p,prog:true};const b=horDe(uid)[i];return {...b,fecha:f,prog:false,turno:null,almuerzo_inicio:null,nota:null};}
const horasEf=uid=>fechasSem().reduce((a,f,i)=>{const x=efDia(uid,f,i);return a+(x.trabaja?horas(x.entrada,x.salida,x.almuerzo_min):0);},0);
const jornadaDe=uid=>{const c=cargoDe((empDe(uid)||{}).cargo_id);return c&&c.jornada_semanal!=null?Number(c.jornada_semanal):42;};
async function cargarSem(){const fs=fechasSem();
  const [d,r]=await Promise.all([q(sb.from('th_semana_dia').select('*').gte('fecha',fs[0]).lte('fecha',fs[6])),q(sb.from('th_semana').select('*').eq('semana',G.sw))]);
  G.sd=d||[];G.srol={};(r||[]).forEach(x=>{G.srol[x.empleado_id]=x.rol;});}
const faltanEq=()=>{const ids=new Set(G.emp.map(e=>e.empleado_id)),f=G.users.filter(u=>u.activo&&!ids.has(u.id));return f.length?`<p class="n" style="background:#fff7e0;border-radius:10px;padding:8px 12px">${f.length===1?'1 persona con usuario no está':f.length+' personas con usuario no están'} en el equipo y por eso no aparece${f.length===1?'':'n'} aquí (${esc(f.slice(0,4).map(u=>u.nombre).join(', '))}${f.length>4?'…':''}). <button type="button" class="lnk" data-a="ir-equipo" style="background:none;border:0;color:#1d4f8c;font-weight:600;cursor:pointer;padding:0">Agregar en Equipo y jerarquía</button></p>`:'';};
function vHorarios(){
  if(G.hm==='mes'||G.hm==='equipo'){if(!window.THCAL){$('vista').innerHTML='<p class="n">Cargando…</p>';setTimeout(vHorarios,80);return;}return window.THCAL.abrir(G.hm,segHor());}   // calendario mensual (Comercial y logística)
  if(G.hm==='base')return vHorBase();
  if(G.hm==='acceso')return vAcceso();
  if(!G.sw){G.sw=semanaDe(hoyCO());$('vista').innerHTML='<p class="n">Cargando…</p>';cargarSem().then(vHorarios).catch(()=>{});return;}
  const act=activosG(),fs=fechasSem(),hoy=hoyCO();
  let h=`${cabG()}<div class="panel"><div class="bar">${segHor()}<span class="sp"></span><div class="qnav"><button type="button" data-a="sw-ant" aria-label="Semana anterior">◀</button><b>Semana ${esc(nomSem())}</b><button type="button" data-a="sw-sig" aria-label="Semana siguiente">▶</button><button type="button" data-a="sw-hoy">Esta semana</button></div></div>
    <h2>Programación semanal</h2><p class="n">Turno, rol y horario de cada persona en esta semana. Lo que no se programa sigue su horario base (en gris). Toque una fila para programar la semana o ajustar un día: el horario base no cambia. Máximo ${hN(42)} h por semana sin contar extras.</p>`;
  if(!act.length){$('vista').innerHTML=h+'<div class="vacio">Primero agregue personas en “Equipo y jerarquía”.</div></div>';return;}
  h+=faltanEq();
  h+=`<div class="scroll"><table class="tbl semana sprog"><thead><tr><th>Persona</th><th>Cargo · rol</th>${fs.map((f,i)=>`<th style="text-align:center" class="${f===hoy?'hoy':''}">${DIAS[i][2]} ${Number(f.slice(8))}</th>`).join('')}<th class="num">Horas/sem</th><th class="num">Jornada</th></tr></thead><tbody>`+
    act.map(e=>{const uid=e.empleado_id,c=cargoDe(e.cargo_id),hs=horasEf(uid),j=jornadaDe(uid),ase=esAsesor(uid);
      return `<tr class="${G.sel===uid?'sel':''}" data-a="hor-sel" data-id="${uid}" style="cursor:pointer"><td><b>${esc(nombreDe(uid))}</b></td><td>${esc(c?c.nombre:'Sin cargo')}${ase?` <span class="chip ${G.srol[uid]?'vi':''}">${G.srol[uid]?ROLES[G.srol[uid]]:'Sin rol'}</span>`:''}</td>
      ${fs.map((f,i)=>{const x=efDia(uid,f,i);return `<td class="d ${x.trabaja?'':'no'} ${x.prog?'':'base'}" title="${x.prog?'Programado':'Horario base'}${x.nota?' · '+esc(x.nota):''}">${x.trabaja?`${hT(x.entrada)}–${hT(x.salida)}`:'Descansa'}${x.turno?`<small class="tchip ${x.turno}">${x.turno==='manana_tarde'?'MT':'TN'}</small>`:''}${x.nota?'<small class="tnota" aria-label="Ajuste del día">✎</small>':''}</td>`;}).join('')}
      <td class="num">${hN(hs)} h</td><td class="num">${hN(j)} h ${hs>j+0.01?'<span class="chip mal">Supera</span>':hs+0.01<j?'<span class="chip pen">Por debajo</span>':'<span class="chip ok">OK</span>'}</td></tr>`;}).join('')+`</tbody></table></div>
    <p class="n ley"><span class="tchip manana_tarde">MT</span> Mañana-tarde · <span class="tchip tarde_noche">TN</span> Tarde-noche · ✎ ajuste del día · en gris: horario base</p>`;
  if(G.sel&&empDe(G.sel)){const uid=G.sel,ase=esAsesor(uid);
    h+=`<div class="ed" id="sEd"><h3>Semana de ${esc(nombreDe(uid))} · ${esc(nomSem())}</h3>
      ${ase?`<div class="frm" style="margin:6px 0 10px"><label>Rol de la semana<select id="sRol"><option value="">Sin definir</option>${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${G.srol[uid]===k?'selected':''}>${v}</option>`).join('')}</select></label></div>`:''}
      <div class="scroll"><table class="tbl"><thead><tr><th>Día</th><th>Trabaja</th>${ase?'<th>Turno</th>':''}<th>Entrada</th><th>Salida</th><th>Almuerzo desde</th><th class="num">Almuerzo (min)</th><th class="num">Horas</th><th>Ajuste del día (nota)</th></tr></thead><tbody>
      ${fs.map((f,i)=>{const x=efDia(uid,f,i);return `<tr data-f="${f}"><td class="nw"><b>${DIAS[i][2]}</b> ${Number(f.slice(8))}</td><td><input type="checkbox" data-s="trabaja" ${x.trabaja?'checked':''} aria-label="Trabaja el ${DIAS[i][2]}"></td>
        ${ase?`<td><select data-s="turno"><option value="">—</option>${Object.entries(TURNOS).map(([k,v])=>`<option value="${k}" ${x.turno===k?'selected':''}>${v}</option>`).join('')}</select></td>`:''}
        <td><input type="time" data-s="entrada" value="${hT(x.entrada)}"></td><td><input type="time" data-s="salida" value="${hT(x.salida)}"></td><td><input type="time" data-s="almuerzo_inicio" value="${hT(x.almuerzo_inicio)}"></td>
        <td class="num"><input class="c" type="number" min="0" max="240" step="5" list="almOps" data-s="almuerzo_min" value="${x.almuerzo_min||0}"></td><td class="num" data-hh></td>
        <td><input type="text" data-s="nota" maxlength="140" placeholder="Ej.: almuerzo de 30 min para salir antes" value="${esc(x.nota||'')}"></td></tr>`;}).join('')}</tbody></table></div>
      <datalist id="almOps"><option value="30"><option value="45"><option value="60"></datalist>
      <div class="bar"><button type="button" class="primary" data-a="sem-guardar">Guardar semana</button><button type="button" data-a="sem-copiar">Copiar semana anterior</button>${fs.some(f=>progDe(uid,f))?'<button type="button" data-a="sem-base">Volver al horario base</button>':''}<button type="button" data-a="hor-cerrar">Cerrar</button><span class="sp"></span><b id="sTot"></b></div></div>`;}
  $('vista').innerHTML=h+'</div>';totSem();
}
function leerSem(){return [...document.querySelectorAll('#sEd tbody tr')].map(tr=>{const g=k=>{const el=tr.querySelector(`[data-s=${k}]`);return el?(el.type==='checkbox'?el.checked:el.value):null;};
  return {empleado_id:G.sel,fecha:tr.dataset.f,trabaja:g('trabaja'),turno:g('turno')||null,entrada:g('entrada')||null,salida:g('salida')||null,almuerzo_inicio:g('almuerzo_inicio')||null,almuerzo_min:Math.max(0,Math.min(240,Number(g('almuerzo_min'))||0)),nota:(g('nota')||'').trim()||null};});}
function totSem(){if(!$('sEd'))return;const l=leerSem(),j=jornadaDe(G.sel);let t=0;
  document.querySelectorAll('#sEd tbody tr').forEach((tr,i)=>{const x=l[i],v=x.trabaja?horas(x.entrada,x.salida,x.almuerzo_min):0;t+=v;tr.querySelector('[data-hh]').textContent=x.trabaja?hN(v):'—';tr.classList.toggle('no',!x.trabaja);});
  const el=$('sTot');el.textContent=`Total: ${hN(t)} h · máximo ${hN(j)} h sin extras${t>j+0.01?` · supera por ${hN(t-j)} h`:''}`;el.className=t>j+0.01?'malt':'';}
async function guardarSem(){const l=leerSem(),uid=G.sel;if(l.some(x=>x.trabaja&&(!x.entrada||!x.salida))){aviso('Complete la entrada y la salida de los días que trabaja.',true);return;}
  const filas=l.map(x=>({...(x.trabaja?x:{...x,turno:null,entrada:null,salida:null,almuerzo_inicio:null,almuerzo_min:0}),actualizado_por:G.yo.id,actualizado_en:new Date().toISOString()}));
  try{await q(sb.from('th_semana_dia').upsert(filas,{onConflict:'empleado_id,fecha'}));
    if(esAsesor(uid)&&$('sRol'))await q(sb.from('th_semana').upsert({empleado_id:uid,semana:G.sw,rol:$('sRol').value||null,actualizado_en:new Date().toISOString()},{onConflict:'empleado_id,semana'}));
    await cargarSem();const t=horasEf(uid),j=jornadaDe(uid);aviso(t>j+0.01?`Semana guardada. Ojo: suma ${hN(t)} h y supera el máximo de ${hN(j)} h.`:'Semana guardada.',t>j+0.01);vHorarios();}catch(e){}}
async function copiarSem(){const uid=G.sel,pw=addF(G.sw,-7),pf=fechasSem(pw);
  const [d,r]=await Promise.all([q(sb.from('th_semana_dia').select('*').eq('empleado_id',uid).gte('fecha',pf[0]).lte('fecha',pf[6])),q(sb.from('th_semana').select('rol').eq('empleado_id',uid).eq('semana',pw).maybeSingle())]);
  const base=horDe(uid);
  document.querySelectorAll('#sEd tbody tr').forEach((tr,i)=>{const x=(d||[]).find(y=>y.fecha===pf[i])||{...base[i],turno:null,almuerzo_inicio:null};
    const set=(k,v)=>{const el=tr.querySelector(`[data-s=${k}]`);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v==null?'':(el.type==='time'?hT(v):v);};
    set('trabaja',x.trabaja);set('turno',x.turno||'');set('entrada',x.entrada);set('salida',x.salida);set('almuerzo_inicio',x.almuerzo_inicio);set('almuerzo_min',x.almuerzo_min||0);set('nota','');});
  if(r&&r.rol&&$('sRol'))$('sRol').value=r.rol;
  totSem();aviso((d||[]).length?'Se copió la semana anterior. Revise y guarde.':'La semana anterior no estaba programada: se copió el horario base. Revise y guarde.');}


/* Confirmación propia: el foco queda en Cancelar, así un Enter o un clic apresurado no ejecuta la acción */
function confirmar(titulo,texto,si){return new Promise(res=>{let d=document.getElementById('dConf');
  if(!d){d=document.createElement('dialog');d.id='dConf';d.innerHTML='<h3></h3><p class="n"></p><div class="bar" style="justify-content:flex-end"><button type="button" data-r="0">Cancelar</button><button type="button" class="peligro" data-r="1"></button></div>';document.body.appendChild(d);}
  d.querySelector('h3').textContent=titulo;d.querySelector('p').textContent=texto;d.querySelector('[data-r="1"]').textContent=si||'Confirmar';
  const fin=v=>{d.onclick=null;d.oncancel=null;d.close();res(v);};
  d.onclick=ev=>{const b=ev.target.closest('[data-r]');if(b)fin(b.dataset.r==='1');};d.oncancel=ev=>{ev.preventDefault();fin(false);};
  d.showModal();d.querySelector('[data-r="0"]').focus();});}
/* ===== Horas extras ===== */
function semanaDe(f){const d=new Date(f+'T12:00:00Z'),w=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-w);return d.toISOString().slice(0,10);}
function vExtras(){
  const act=activosG(),L=G.extras.filter(x=>enGrupo(x.empleado_id)),pend=L.filter(x=>x.estado==='reportada');
  const tot=(f)=>L.filter(f).reduce((a,x)=>a+Number(x.horas),0);
  $('vista').innerHTML=`${cabG()}<div class="panel"><div class="bar">${navQ()}</div>
    <div class="kp"><div><small>Horas aprobadas</small><b>${hN(tot(x=>x.estado==='aprobada'))}</b></div><div><small>Por aprobar</small><b>${hN(tot(x=>x.estado==='reportada'))}</b></div><div><small>Reportes</small><b>${L.length}</b></div></div>
    <h3>Reportar horas extras</h3><p class="n">Las reporta el jefe inmediato de cada persona. Quedan por aprobar hasta que Gestión Humana las revise.</p>
    <div class="frm"><label>Persona<select id="xEmp">${optEmp('',act)}</select></label><label>Fecha<input type="date" id="xFecha" value="${hoyCO()}" max="${hoyCO()}"></label>
      <label>Horas<input type="number" id="xHoras" min="0.5" max="24" step="0.5" placeholder="Ej. 2"></label><label>Tipo<select id="xTipo">${Object.entries(TIPO_EXTRA).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <label class="an2">Motivo<input id="xMotivo" placeholder="Por qué fueron necesarias"></label><button type="button" class="primary" data-a="ext-reportar">Reportar</button></div><p class="warn" id="xAviso"></p></div>
    <div class="panel"><h3>Reportes de la quincena</h3>${L.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Fecha</th><th>Persona</th><th class="num">Horas</th><th>Tipo</th><th>Motivo</th><th>Reportó</th><th>Estado</th><th></th></tr></thead><tbody>
      ${L.map(x=>`<tr><td>${fCorta(x.fecha)}</td><td>${esc(nombreDe(x.empleado_id))}</td><td class="num">${hN(Number(x.horas))}</td><td>${esc(TIPO_EXTRA[x.tipo])}</td><td>${esc(x.motivo||'')}</td><td>${esc(x.reportado_nombre||nombreDe(x.reportado_por))}</td>
        <td>${x.estado==='aprobada'?'<span class="chip ok">Aprobada</span>':x.estado==='rechazada'?`<span class="chip mal" title="${esc(x.nota_revision||'')}">Rechazada</span>`:'<span class="chip pen">Por aprobar</span>'}</td>
        <td style="white-space:nowrap">${x.estado!=='aprobada'?`<button type="button" data-a="ext-aprobar" data-id="${x.id}">Aprobar</button>`:''} ${x.estado!=='rechazada'?`<button type="button" data-a="ext-rechazar" data-id="${x.id}">Rechazar</button>`:''} <button type="button" data-a="ext-borrar" data-id="${x.id}" title="Eliminar">×</button></td></tr>`).join('')}</tbody></table></div>
      ${pend.length>1?`<div class="bar"><button type="button" data-a="ext-aprobar-todo">Aprobar las ${pend.length} por aprobar</button></div>`:''}`:'<div class="vacio">No hay horas extras reportadas en esta quincena.</div>'}</div>`;
  const av=()=>{const e=empDe($('xEmp').value),c=e&&cargoDe(e.cargo_id),m=[];
    if(e&&e.jefe_id&&e.jefe_id!==G.yo.emp)m.push(`Su jefe inmediato es ${nombreDe(e.jefe_id)}; quedará registrado que lo reporta usted.`);
    if(e&&!e.jefe_id)m.push('Esta persona no tiene jefe inmediato en el árbol de jerarquía.');
    if(c&&!c.permite_extras)m.push(`El cargo ${c.nombre} no tiene permitidas horas extras.`);
    if(c&&c.max_extras_semana!=null&&$('xFecha').value){const s=semanaDe($('xFecha').value),ya=G.extras.filter(x=>x.empleado_id===e.empleado_id&&x.estado!=='rechazada'&&semanaDe(x.fecha)===s).reduce((a,x)=>a+Number(x.horas),0),nv=Number($('xHoras').value)||0;
      if(ya+nv>Number(c.max_extras_semana))m.push(`Con este reporte suma ${hN(ya+nv)} h esa semana; el tope del cargo es ${hN(Number(c.max_extras_semana))} h.`);}
    $('xAviso').textContent=m.join(' ');};
  ['xEmp','xFecha','xHoras'].forEach(i=>$(i).addEventListener('input',av));
}

/* ===== Novedades de nómina ===== */
function camposNov(t){
  const sub=SUB_NOV[t]?`<label>Clase<select id="nSub">${SUB_NOV[t].map(s=>`<option>${esc(s)}</option>`).join('')}</select></label>`:'';
  if(['incapacidad','vacaciones','licencia'].includes(t))return `<label>Desde<input type="date" id="nDesde"></label><label>Hasta<input type="date" id="nHasta"></label><label>Días<input type="number" id="nDias" min="0" step="0.5"></label>${sub}`;
  if(t==='prestamo')return `<label>Fecha del préstamo<input type="date" id="nDesde" value="${hoyCO()}"></label><label>Valor<input type="number" id="nValor" min="0" step="1000"></label><label>Cuotas (quincenas)<input type="number" id="nCuotas" min="1" step="1" value="1"></label><label>Descuento por quincena<input id="nCuota" readonly></label>`;
  return `<label>Fecha<input type="date" id="nDesde" value="${hoyCO()}"></label><label>Valor<input type="number" id="nValor" min="0" step="1000"></label>${sub}`;
}
/* días hábiles de vacaciones según el horario de la persona */
function diasHabiles(uid,a,b){let tr=new Set(horDe(uid).filter(h=>h.trabaja).map(h=>h.dia));if(!tr.size)tr=new Set([1,2,3,4,5,6]);   // sin horario base: de lunes a sábado
  let n=0;for(let f=a;f<=b;){const d=new Date(f+'T12:00:00Z'),w=((d.getUTCDay()+6)%7)+1;if(tr.has(w))n++;d.setUTCDate(d.getUTCDate()+1);f=d.toISOString().slice(0,10);}return n;}
/* cuotas de un préstamo que caen en la quincena */
function cuotaEnQ(n,q){if(n.tipo!=='prestamo'||!n.valor)return 0;const ini=quincena(n.desde);let k=0,x=ini;for(let i=0;i<(n.cuotas||1);i++){if(x[0]===q[0])k++;x=moverQ(x,1);}return k?Number(n.valor)/(n.cuotas||1):0;}
function vNovedades(){
  const act=activosG(),[a,b]=G.q;
  const L=G.novs.filter(n=>enGrupo(n.empleado_id)).filter(n=>n.hasta?true:n.tipo==='prestamo'?(cuotaEnQ(n,G.q)>0||(n.desde>=a&&n.desde<=b)):(n.desde>=a&&n.desde<=b));
  $('vista').innerHTML=`${cabG()}<div class="panel"><div class="bar">${navQ()}</div><h3>Registrar novedad</h3><p class="n">Nómina quincenal (del 1 al 15 y del 16 a fin de mes). Las vacaciones se registran en la sección Vacaciones y aparecen aquí solas. Lo que se registra aquí también queda en la ficha de la persona.</p>
    <div class="frm"><label>Persona<select id="nEmp">${optEmp('',act)}</select></label><label>Tipo<select id="nTipo">${Object.entries(TIPO_NOV).filter(([k])=>k!=='vacaciones').map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
      <span id="nCampos" style="display:contents">${camposNov('incapacidad')}</span><label class="an2">Descripción<input id="nDesc" placeholder="Detalle, soporte o número de incapacidad"></label>
      <button type="button" class="primary" data-a="nov-guardar">Guardar novedad</button></div></div>
    <div class="panel"><h3>Novedades de la quincena</h3>${L.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Persona</th><th>Tipo</th><th>Clase</th><th>Fechas</th><th class="num">Días en la quincena</th><th class="num">Valor</th><th>Descripción</th><th>Registró</th><th></th></tr></thead><tbody>
      ${L.map(n=>{const dq=n.hasta?solape(n.desde,n.hasta,a,b):null,cu=cuotaEnQ(n,G.q);return `<tr><td>${esc(nombreDe(n.empleado_id))}</td><td><span class="chip vi">${esc((TIPO_NOV[n.tipo]||n.tipo))}</span></td><td>${esc(n.subtipo||'')}</td>
        <td>${n.hasta?`${fCorta(n.desde)} – ${fCorta(n.hasta)}`:fCorta(n.desde)}</td><td class="num">${dq!=null?dq:''}</td>
        <td class="num">${n.tipo==='prestamo'?`${cop(n.valor)}${n.cuotas>1?` · cuota ${cop(cu||Number(n.valor)/n.cuotas)} (${n.cuotas} cuotas)`:''}`:n.valor!=null?cop(n.valor):''}</td><td>${esc(n.descripcion||'')}</td><td>${esc(n.creado_nombre||'')}</td>
        <td>${n.tipo==='vacaciones'?'<small>Desde Vacaciones</small>':`<button type="button" data-a="nov-borrar" data-id="${n.id}" title="Eliminar">×</button>`}</td></tr>`;}).join('')}</tbody></table></div>`:'<div class="vacio">No hay novedades en esta quincena.</div>'}</div>`;
  $('nTipo').onchange=()=>{$('nCampos').innerHTML=camposNov($('nTipo').value);};
}
function recNov(){const t=$('nTipo').value,uid=$('nEmp').value;
  if($('nDias')&&$('nDesde').value&&$('nHasta').value&&$('nHasta').value>=$('nDesde').value)$('nDias').value=t==='vacaciones'&&uid?diasHabiles(uid,$('nDesde').value,$('nHasta').value):diasEntre($('nDesde').value,$('nHasta').value);
  if($('nCuota')){const v=Number($('nValor').value)||0,c=Math.max(1,Number($('nCuotas').value)||1);$('nCuota').value=v?cop(v/c):'';}}
async function guardarNov(){
  const t=$('nTipo').value,uid=$('nEmp').value;if(!uid){aviso('Elija la persona.',true);return;}
  const v={empleado_id:uid,tipo:t,desde:$('nDesde').value||null,descripcion:$('nDesc').value.trim()||null,creado_por:G.yo.id,creado_nombre:G.yo.nombre};
  if(!v.desde){aviso('Escriba la fecha.',true);return;}
  if($('nHasta')){v.hasta=$('nHasta').value||null;if(!v.hasta||v.hasta<v.desde){aviso('Revise la fecha final.',true);return;}v.dias=Number($('nDias').value)||null;}
  if($('nValor')){v.valor=Number($('nValor').value)||0;if(!v.valor){aviso('Escriba el valor.',true);return;}}
  if($('nCuotas'))v.cuotas=Math.max(1,Number($('nCuotas').value)||1);
  if($('nSub'))v.subtipo=$('nSub').value;
  try{await q(sb.from('th_novedades').insert(v));aviso(`${(TIPO_NOV[t]||t)} registrada.`);await cargarQ();vNovedades();}catch(e){}
}

/* ===== Resumen de quincena ===== */
function filasResumen(){
  const[a,b]=G.q;
  return activos().filter(e=>!G.rg||enGrupo(e.empleado_id,G.rg)).map(e=>{const X=G.extras.filter(x=>x.empleado_id===e.empleado_id),N=G.novs.filter(n=>n.empleado_id===e.empleado_id);
    const hx=t=>X.filter(x=>x.estado==='aprobada'&&x.tipo===t).reduce((s,x)=>s+Number(x.horas),0);
    const dn=t=>N.filter(n=>n.tipo===t&&n.hasta).reduce((s,n)=>s+(t==='vacaciones'?diasHabiles(e.empleado_id,n.desde>a?n.desde:a,n.hasta<b?n.hasta:b):solape(n.desde,n.hasta,a,b)),0);
    return {id:e.empleado_id,nombre:nombreDe(e.empleado_id),cargo:(cargoDe(e.cargo_id)||{}).nombre||'',jefe:e.jefe_id?nombreDe(e.jefe_id):'',
      d:hx('diurna'),n:hx('nocturna'),dd:hx('dominical_diurna'),dn:hx('dominical_nocturna'),pend:X.filter(x=>x.estado==='reportada').reduce((s,x)=>s+Number(x.horas),0),
      inc:dn('incapacidad'),vac:dn('vacaciones'),lic:dn('licencia'),sus:dn('Suspensión disciplinaria'),
      bon:N.filter(n=>n.tipo==='bonificacion'&&n.desde>=a&&n.desde<=b).reduce((s,n)=>s+Number(n.valor||0),0),
      pres:N.filter(n=>n.tipo==='prestamo').reduce((s,n)=>s+cuotaEnQ(n,G.q),0)};});
}
function vQuincena(){
  const R=filasResumen(),s=k=>R.reduce((a,x)=>a+x[k],0);
  $('vista').innerHTML=`<div class="panel"><div class="bar">${navQ()}<span class="sp"></span><div class="seg2 gfil" role="group" aria-label="Parte">${PARTES().map(([k,v])=>`<button type="button" data-a="rg" data-id="${k}" aria-pressed="${G.rg===k}">${v}</button>`).join('')}</div><button type="button" data-a="q-excel">Exportar a Excel</button></div>
    <p class="n">Horas extras aprobadas, días de incapacidad, vacaciones (días hábiles según el horario), licencia y suspensión dentro de la quincena, bonificaciones y descuentos de préstamos.</p>
    ${R.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Persona</th><th>Cargo</th><th class="num">Extra diurna</th><th class="num">Extra nocturna</th><th class="num">Dom./fest. diurna</th><th class="num">Dom./fest. nocturna</th><th class="num">Por aprobar</th><th class="num">Incapacidad (días)</th><th class="num">Vacaciones (días)</th><th class="num">Licencia (días)</th><th class="num">Suspensión (días)</th><th class="num">Bonificación</th><th class="num">Desc. préstamo</th></tr></thead><tbody>
      ${R.map(x=>`<tr><td><b>${esc(x.nombre)}</b>${x.jefe?`<br><small style="color:var(--gris)">Jefe: ${esc(x.jefe)}</small>`:''}</td><td>${esc(x.cargo)}</td><td class="num">${x.d?hN(x.d):''}</td><td class="num">${x.n?hN(x.n):''}</td><td class="num">${x.dd?hN(x.dd):''}</td><td class="num">${x.dn?hN(x.dn):''}</td><td class="num">${x.pend?`<span class="chip pen">${hN(x.pend)}</span>`:''}</td><td class="num">${x.inc||''}</td><td class="num">${x.vac||''}</td><td class="num">${x.lic||''}</td><td class="num">${x.sus||''}</td><td class="num">${x.bon?cop(x.bon):''}</td><td class="num">${x.pres?cop(x.pres):''}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="2"><b>Total</b></td><td class="num">${hN(s('d'))}</td><td class="num">${hN(s('n'))}</td><td class="num">${hN(s('dd'))}</td><td class="num">${hN(s('dn'))}</td><td class="num">${hN(s('pend'))}</td><td class="num">${s('inc')}</td><td class="num">${s('vac')}</td><td class="num">${s('lic')}</td><td class="num">${s('sus')}</td><td class="num">${cop(s('bon'))}</td><td class="num">${cop(s('pres'))}</td></tr></tfoot></table></div>`:'<div class="vacio">Primero agregue personas en “Equipo y jerarquía”.</div>'}</div>`;
}
function excelQ(){
  if(!window.XLSX){aviso('No se cargó el lector de Excel. Recargue la página.',true);return;}
  const R=filasResumen().map(x=>({'Persona':x.nombre,'Cargo':x.cargo,'Jefe inmediato':x.jefe,'Horas extra diurnas':x.d,'Horas extra nocturnas':x.n,'Horas dominicales/festivas diurnas':x.dd,'Horas dominicales/festivas nocturnas':x.dn,'Horas por aprobar':x.pend,'Días de incapacidad':x.inc,'Días de vacaciones':x.vac,'Días de licencia':x.lic,'Días de suspensión':x.sus,'Bonificación':x.bon,'Descuento préstamo':x.pres}));
  const X=G.extras.filter(x=>!G.rg||enGrupo(x.empleado_id,G.rg)).map(x=>({'Fecha':x.fecha,'Persona':nombreDe(x.empleado_id),'Horas':Number(x.horas),'Tipo':TIPO_EXTRA[x.tipo],'Motivo':x.motivo||'','Reportó':x.reportado_nombre||'','Estado':x.estado}));
  const N=G.novs.filter(n=>!G.rg||enGrupo(n.empleado_id,G.rg)).map(n=>({'Persona':nombreDe(n.empleado_id),'Tipo':(TIPO_NOV[n.tipo]||n.tipo),'Clase':n.subtipo||'','Desde':n.desde,'Hasta':n.hasta||'','Días':n.dias||'','Valor':n.valor||'','Cuotas':n.cuotas||'','Descripción':n.descripcion||''}));
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(R),'Resumen');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(X.length?X:[{'Fecha':''}]),'Horas extras');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(N.length?N:[{'Persona':''}]),'Novedades');
  XLSX.writeFile(wb,`Nomina quincena ${G.q[0]} a ${G.q[1]}${G.rg?' - '+(G.rg==='sin'?'Sin cargo o area':GRUPOS[G.rg].n):''}.xlsx`);
}

/* ===== acciones ===== */
vistaOn('change',async ev=>{const t=ev.target;
  if(t.dataset.emp){const v=t.value||null;try{await q(sb.from('th_empleados').update({[t.dataset.c]:t.dataset.c==='cargo_id'?(v?+v:null):v}).eq('empleado_id',t.dataset.emp));const e=empDe(t.dataset.emp);e[t.dataset.c]=t.dataset.c==='cargo_id'?(v?+v:null):v;aviso(t.dataset.c==='jefe_id'?'Jefe inmediato actualizado.':'Cargo actualizado.');vEquipo();}catch(e){vEquipo();}return;}
  const tr=t.closest('tr[data-cargo]');if(tr){guardarCargo(tr);return;}
  if(t.closest('#hEd'))totHor();
  if(t.closest('#sEd'))totSem();
});
vistaOn('input',ev=>{if(ev.target.closest('#hEd'))totHor();if(ev.target.closest('#sEd'))totSem();if(['nDesde','nHasta','nValor','nCuotas','nEmp'].includes(ev.target.id))recNov();});

vistaOn('click',async ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,id=b.dataset.id;
  try{
  if(a==='q-ant'||a==='q-sig'||a==='q-hoy'){G.q=a==='q-hoy'?quincena(hoyCO()):moverQ(G.q,a==='q-ant'?-1:1);await cargarQ();pintar();}
  else if(a==='emp-agregar'){const u=$('nUsr').value;if(!u){aviso('Elija un usuario.',true);return;}await agregarEmp(u,$('nCargo').value,$('nJefe').value);aviso('Agregado al equipo, con el horario base de su cargo.');vEquipo();}
  else if(a==='emp-retirar'){if(!await confirmar(`¿Retirar a ${nombreDe(id)} del equipo?`,'Su historial se conserva y quienes dependían de esta persona quedan sin jefe. Puede volver a agregarla después.','Sí, retirar'))return;
    await q(sb.from('th_empleados').update({jefe_id:null}).eq('jefe_id',id));await q(sb.from('th_empleados').update({activo:false,jefe_id:null}).eq('empleado_id',id));await cargarBase();vEquipo();}
  else if(a==='emp-volver'){await q(sb.from('th_empleados').update({activo:true}).eq('empleado_id',id));await cargarBase();vEquipo();}
  else if(a==='cargo-nuevo'){let n='Nuevo cargo',i=1;while(G.cargos.some(c=>c.nombre.toLowerCase()===n.toLowerCase()))n=`Nuevo cargo ${++i}`;await q(sb.from('th_cargos').insert({nombre:n,actualizado_por:G.yo.id}));await cargarBase();vCargos();}
  else if(a==='cargo-borrar'){if(!confirm('¿Eliminar este cargo?'))return;await q(sb.from('th_cargos').delete().eq('id',+id));await cargarBase();vCargos();}
  else if(a==='hor-sel'){G.sel=G.sel===id?null:id;vHorarios();const ed=$('hEd')||$('sEd');if(G.sel&&ed)ed.scrollIntoView({behavior:'smooth',block:'nearest'});}
  else if(a==='grupo'){G.grupo=id||null;G.sel=null;pintar();}
  else if(a==='hm'){G.hm=id;G.sel=null;vHorarios();}
  else if(a==='rg'){G.rg=id||'';vQuincena();}
  else if(a==='sw-ant'||a==='sw-sig'||a==='sw-hoy'){G.sw=a==='sw-hoy'?semanaDe(hoyCO()):addF(G.sw,a==='sw-ant'?-7:7);await cargarSem();vHorarios();}
  else if(a==='sem-guardar')await guardarSem();
  else if(a==='sem-copiar')await copiarSem();
  else if(a==='sem-base'){if(!confirm(`¿Quitar la programación de ${nombreDe(G.sel)} en la semana ${nomSem()}? Vuelve a regir su horario base.`))return;const fs=fechasSem();
    await q(sb.from('th_semana_dia').delete().eq('empleado_id',G.sel).gte('fecha',fs[0]).lte('fecha',fs[6]));await q(sb.from('th_semana').delete().eq('empleado_id',G.sel).eq('semana',G.sw));await cargarSem();aviso('Volvió a su horario base en esta semana.');vHorarios();}
  else if(a==='hor-cerrar'){G.sel=null;vHorarios();}
  else if(a==='acc-rec')await vAcceso();
  else if(a==='acc-hab'){G.accSel=G.accSel===id?null:id;await vAcceso();}
  else if(a==='acc-ok'){const m=$('accM').value.trim();if(!m){aviso('Escribe el motivo.',true);$('accM').focus();return;}
    await q(sb.rpc('acc_habilitar',{p_usuario:id,p_horas:Number($('accH').value),p_motivo:m}));G.accSel=null;aviso('Acceso habilitado. Le llegó el aviso.');await vAcceso();}
  else if(a==='acc-anular'){if(!await confirmar('¿Quitar la habilitación?','Si está fuera de su horario, deja de poder usar la app de inmediato.','Sí, quitar'))return;await q(sb.rpc('acc_anular',{p_id:+id}));aviso('Habilitación quitada.');await vAcceso();}
  else if(a==='ir-equipo'){ir('equipo');}
  else if(a==='hor-guardar')await guardarHor();
  else if(a==='hor-cargo'){const c=cargoDe((empDe(G.sel)||{}).cargo_id);if(!c)return;horarioCargo(c).forEach(h=>{const tr=document.querySelector(`#hEd tr[data-dia="${h.dia}"]`);tr.querySelector('[data-h=trabaja]').checked=h.trabaja;tr.querySelector('[data-h=entrada]').value=hT(h.entrada);tr.querySelector('[data-h=salida]').value=hT(h.salida);tr.querySelector('[data-h=almuerzo_min]').value=h.almuerzo_min;});totHor();aviso('Se aplicó el horario base del cargo. Revise y guarde.');}
  else if(a==='ext-reportar'){const uid=$('xEmp').value,f=$('xFecha').value,h=Number($('xHoras').value);if(!uid||!f||!(h>0)){aviso('Complete persona, fecha y horas.',true);return;}
    await q(sb.from('th_extras').insert({empleado_id:uid,fecha:f,horas:h,tipo:$('xTipo').value,motivo:$('xMotivo').value.trim()||null,reportado_por:G.yo.id,reportado_nombre:G.yo.nombre}));
    const nq=quincena(f);if(nq[0]!==G.q[0])G.q=nq;await cargarQ();aviso('Horas extras reportadas.');vExtras();}
  else if(a==='ext-aprobar'||a==='ext-rechazar'){let nota=null;if(a==='ext-rechazar'){nota=prompt('Motivo del rechazo (opcional):','');if(nota===null)return;}
    await q(sb.from('th_extras').update({estado:a==='ext-aprobar'?'aprobada':'rechazada',revisado_por:G.yo.id,revisado_en:new Date().toISOString(),nota_revision:nota||null}).eq('id',+id));await cargarQ();vExtras();}
  else if(a==='ext-aprobar-todo'){const ids=G.extras.filter(x=>x.estado==='reportada'&&enGrupo(x.empleado_id)).map(x=>x.id);await q(sb.from('th_extras').update({estado:'aprobada',revisado_por:G.yo.id,revisado_en:new Date().toISOString()}).in('id',ids));await cargarQ();aviso(`${ids.length} reportes aprobados.`);vExtras();}
  else if(a==='ext-borrar'){if(!confirm('¿Eliminar este reporte de horas extras?'))return;await q(sb.from('th_extras').delete().eq('id',+id));await cargarQ();vExtras();}
  else if(a==='nov-guardar')await guardarNov();
  else if(a==='nov-borrar'){if(!confirm('¿Eliminar esta novedad?'))return;await q(sb.from('th_novedades').delete().eq('id',+id));await cargarQ();vNovedades();}
  else if(a==='q-excel')excelQ();
  }catch(e){}
});
async function cargarBase(){
  const [c,h,p]=await Promise.all([q(sb.from('th_cargos').select('*').order('nombre')),q(sb.from('th_horarios').select('*')),q(sb.from('perfiles').select('id,rol'))]);
  const rol={};(p||[]).forEach(x=>rol[x.id]=x.rol);
  G.users=T.emp.map(e=>({id:e.id,nombre:nombre(e),rol:e.usuario_id?rol[e.usuario_id]:null,activo:e.estado==='activo'}));
  G.emp=T.emp.map(e=>Object.assign({},e,{empleado_id:e.id,activo:e.estado==='activo'}));
  G.cargos=c||[];G.hor=h||[];
}
function pintar(){({horarios:vHorarios,extras:vExtras,novedades:vNovedades,quincena:vQuincena})[G.tab]();}
let listo=false;
async function abrir(tab){G.tab=tab;G.yo={id:T.yo.id,nombre:T.yo.nombre,rol:T.yo.rol,emp:(T.emp.find(e=>e.usuario_id===T.yo.id)||{}).id};
  if(!listo){$('vista').innerHTML='<p class="n">Cargando…</p>';G.q=quincena(hoyCO());try{await cargarBase();await cargarQ();listo=true;}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión y recarga.</div>';return;}if(T.tab!==tab)return;}
  else{await cargarBase();}
  pintar();}
return {abrir,recargar:()=>{listo=false;},modo:m=>{G.hm=m;G.sel=null;if(T.tab==='horarios')vHorarios();}};
})();
