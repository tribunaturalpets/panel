/* Talento humano · Horarios en calendario (Comercial y logística).
   - Calendario por persona: el mes completo; en cada día se define si trabaja, turno, rol, horario y almuerzo, y calcula las horas.
   - Aplicar a varios días: lo mismo, para los días que se marquen en un calendario pequeño.
   - Equipo: todas las personas en el mes, con cobertura por rol.
   - Mi horario (Mi espacio): cada persona ve su mes.
   Lo que no se programa sigue el horario base. Vacaciones, incapacidades, licencias y permisos aparecen solos en el día.
   Solo el coordinador de procesos edita (lo valida también la base de datos). */
window.THCAL=(function(){
const st=document.createElement('style');st.textContent=`
#thcal .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr)) 92px;gap:6px}
#thcal .cal .ch{font-size:11.5px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--gris);text-align:center;padding:2px 0}
#thcal .dia{border:1px solid var(--borde);border-radius:12px;padding:7px 8px;background:#fff;min-height:96px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;position:relative}
#thcal .dia.fuera{background:#FAFAF8;opacity:.55}
#thcal .dia.desc{background:#F7F7F4}
#thcal .dia.base{border-style:dashed}
#thcal .dia.hoy{box-shadow:inset 0 0 0 2px var(--azul)}
#thcal .dia.fest{background:#FFF8EC}
#thcal .dia.nov{background:#F3EEFB}
#thcal .dia .dn{display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;color:var(--texto)}
#thcal .dia .dn .hh{margin-left:auto;font-weight:700;font-size:12.5px;color:var(--azul)}
#thcal .dia .tag{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#thcal .tag{font-size:11px;font-weight:600;border-radius:99px;padding:1px 7px}#thcal .tag.f{background:#FFE7C2;color:#7A4B00}#thcal .tag.n{background:#E6D9F7;color:#4B2380}#thcal .tag.np{background:#FFF3D6;color:#7A4B00}#thcal .tag.b{background:#EEF0EA;color:#676565}#thcal .tag.w{background:#FDECEA;color:#9B1C1C}
#thcal .dia select,#thcal .dia input{font-size:12.5px;padding:3px 5px;border-radius:7px;min-width:0;width:100%}
#thcal .dia .r2{display:grid;grid-template-columns:1fr;gap:3px}
#thcal .dia .fx{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:3px;font-size:10.5px;color:var(--gris)}
#thcal .dia input[type=time]::-webkit-calendar-picker-indicator{display:none}
#thcal .dia input[type=time]{padding:3px 4px}
#thcal .dia input[type=number]{padding:3px 2px;text-align:center}
#thcal .dia .r2 label,#thcal .dia .r1 label{display:flex;flex-direction:column;font-size:10.5px;color:var(--gris);gap:1px}
#thcal .dia .tr{display:flex;align-items:center;gap:6px;font-size:12px}
#thcal .dia .tr input{width:auto}
#thcal .dia .rb{border:0;background:none;color:var(--gris);cursor:pointer;font-size:13px;padding:0 2px;line-height:1}#thcal .dia .rb:hover{color:var(--azul)}
#thcal .dia .ro{display:flex;flex-direction:column;gap:2px;color:var(--texto)}
#thcal .sem{border-radius:12px;background:var(--fondo);padding:8px;font-size:12px;display:flex;flex-direction:column;gap:4px;justify-content:center}
#thcal .sem b{font-size:15px;color:var(--azul)}
#thcal .sem.mal b{color:var(--mal)}
#thcal .lay{display:block}
#thcal .per{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
#thcal .per button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:1px solid var(--borde);background:#fff;border-radius:10px;padding:7px 12px;cursor:pointer;font-weight:600;color:var(--texto)}
#thcal .per button small{font-weight:400;color:var(--gris);font-size:12px}
#thcal .per button[aria-pressed=true]{background:var(--azulf);color:var(--azul);border-color:var(--azul)}
#thcal .per button .al{color:var(--mal);font-size:11.5px;font-weight:600}
#thcal .ap{border:1px solid var(--borde);border-radius:14px;padding:14px 16px;margin-top:14px;background:#fff}
#thcal .ap h3{margin:0 0 8px;font-size:15px;color:var(--azul)}
#thcal .ap .frm{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
#thcal .ap .frm label{display:flex;flex-direction:column;font-size:12px;color:var(--gris);gap:3px}
#thcal .ap .frm input[type=time]{width:110px}#thcal .ap .frm input[type=number]{width:80px}
#thcal .mini{display:grid;grid-template-columns:repeat(7,38px);gap:4px;margin:10px 0}
#thcal .mini span{font-size:11px;color:var(--gris);text-align:center}
#thcal .mini button{height:34px;border-radius:8px;border:1px solid var(--borde);background:#fff;cursor:pointer;font-weight:600;padding:0}
#thcal .mini button.f{color:#B25E00}
#thcal .mini button.nv{background:#F3EEFB}
#thcal .mini button[aria-pressed=true]{background:var(--azul);color:#fff;border-color:var(--azul)}
#thcal .mini i{display:block}
#thcal .atj{display:flex;flex-wrap:wrap;gap:6px}
#thcal .atj button{padding:5px 10px;font-size:12.5px}
#thcal .eq{border-collapse:separate;border-spacing:2px;font-size:12px}
#thcal .eq th{font-size:11px;color:var(--gris);font-weight:600;text-align:center;padding:2px}
#thcal .eq th.nm{text-align:left;min-width:170px;position:sticky;left:0;background:#fff;z-index:1}
#thcal .eq td{text-align:center;min-width:30px;height:30px;border-radius:7px;background:#F7F7F4;cursor:pointer;font-weight:700}
#thcal .eq td.nm{text-align:left;background:#fff;cursor:default;font-weight:600;position:sticky;left:0;z-index:1}
#thcal .eq td.t{background:#E9F1FB;color:#1d4f8c}#thcal .eq td.t.tn{background:#EFE6FA;color:#5B2C91}
#thcal .eq td.nv{background:#E6D9F7;color:#4B2380}#thcal .eq td.f{outline:2px solid #FFD28A}
#thcal .eq td.d{color:#aaa;font-weight:400}
#thcal .eq td.tot{background:#fff;cursor:default;font-weight:600;min-width:58px}
#thcal .eq tr.cob td{background:#fff;cursor:default;font-weight:600;color:var(--gris)}
#thcal .eq tr.cob td.cero{background:#FDECEA;color:#9B1C1C}
#thcal .eq th.fs,#thcal .eq th.dom{color:#B25E00}
#thcal .alr{display:flex;flex-direction:column;gap:4px;margin:8px 0 0;font-size:13px}
#thcal .alr div{background:#FDECEA;color:#9B1C1C;border-radius:8px;padding:5px 10px}
#thcal .ley{display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--gris);margin:8px 0}
@media(max-width:1100px){#thcal .cal{grid-template-columns:repeat(7,minmax(0,1fr))}#thcal .cal .sem,#thcal .cal .chs{display:none}}
`;document.head.appendChild(st);

const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DS=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const TURNOS={manana_tarde:'Turno 1 · mañana-tarde',tarde_noche:'Turno 2 · tarde-noche'},TC={manana_tarde:'T1',tarde_noche:'T2'};
const ROLES={clientes:'Clientes',leads:'Leads'};
const AREAS_COM=['logistica','ventas','servicio','mercadeo'];
const hoyCO=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
const addF=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const dow=f=>(new Date(f+'T12:00:00Z').getUTCDay()+6)%7+1;   // 1 lunes … 7 domingo
const lunesDe=f=>addF(f,1-dow(f));
const hT=t=>t?String(t).slice(0,5):'';
function horas(ent,sal,alm){if(!ent||!sal)return 0;const m=t=>{const[h,mi]=String(t).split(':').map(Number);return h*60+mi;};let d=m(sal)-m(ent);if(d<=0)d+=1440;return Math.max(0,d-(+alm||0))/60;}
const hN=n=>(Math.round(n*100)/100).toLocaleString('es-CO');
const nomMes=m=>{const s=MES[+m.slice(5,7)-1];return s[0].toUpperCase()+s.slice(1)+' '+m.slice(0,4);};
const finMes=m=>{const y=+m.slice(0,4),mo=+m.slice(5,7);return `${m}-${String(new Date(Date.UTC(y,mo,0)).getUTCDate()).padStart(2,'0')}`;};
const movMes=(m,n)=>{let y=+m.slice(0,4),mo=+m.slice(5,7)-1+n;y+=Math.floor(mo/12);mo=((mo%12)+12)%12;return `${y}-${String(mo+1).padStart(2,'0')}`;};
function aviso(t,mal){const d=document.createElement('div');d.className='aviso'+(mal?' mal':'');d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),mal?6000:3200);}
async function q(p){const r=await p;if(r.error){const m=String(r.error.message||'');aviso(/row-level|permission|42501|coordinador/i.test(m)?(m.includes('coordinador')?m:'No tiene permiso para este cambio.'):(m||'No se pudo guardar.'),true);throw r.error;}return r.data;}

/* Festivos de Colombia (Ley Emiliani) */
function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return `${y}-${String(mes).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;}
const FEST={};
function festivos(y){if(FEST[y])return FEST[y];const m={},F=(mm,dd)=>`${y}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`,lun=f=>{const w=dow(f);return w===1?f:addF(f,8-w);},e=pascua(y);
  [[1,1,'Año nuevo'],[5,1,'Día del trabajo'],[7,20,'Independencia'],[8,7,'Batalla de Boyacá'],[12,8,'Inmaculada Concepción'],[12,25,'Navidad']].forEach(([a,b,n])=>m[F(a,b)]=n);
  [[1,6,'Reyes Magos'],[3,19,'San José'],[6,29,'San Pedro y San Pablo'],[8,15,'Asunción'],[10,12,'Día de la Raza'],[11,1,'Todos los Santos'],[11,11,'Independencia de Cartagena']].forEach(([a,b,n])=>m[lun(F(a,b))]=n);
  m[addF(e,-3)]='Jueves Santo';m[addF(e,-2)]='Viernes Santo';m[addF(e,43)]='Ascensión';m[addF(e,64)]='Corpus Christi';m[addF(e,71)]='Sagrado Corazón';
  return FEST[y]=m;}
const festivo=f=>festivos(+f.slice(0,4))[f]||null;

const C={modo:'mes',mes:hoyCO().slice(0,7),sel:null,edita:false,emp:[],cargos:[],base:[],dias:[],sem:[],nov:[],roles:{},cargado:null,mio:false,seg:'',ap:{trabaja:true,turno:'',rol:'',entrada:'',salida:'',alm_ini:'',alm:60,picks:[],saltar:true}};
const rango=()=>{const a=lunesDe(C.mes+'-01'),b=addF(lunesDe(finMes(C.mes)),6);return [a,b];};
const fechas=()=>{const [a,b]=rango(),out=[];for(let f=a;f<=b;f=addF(f,1))out.push(f);return out;};
const empDe=id=>C.emp.find(e=>e.id===id);
const cargoDe=id=>C.cargos.find(c=>Number(c.id)===Number(id));
const nombre=e=>e?[e.nombres,e.apellidos].filter(Boolean).join(' '):'—';
const esAsesor=e=>{if(!e)return false;if(C.mio)return !!e.asesor;const c=cargoDe(e.cargo_id);return C.roles[e.usuario_id]==='asesor'||/asesor/i.test(c?c.nombre:'');};
const jornada=e=>{if(C.mio)return Number(e.jornada)||42;const c=cargoDe(e&&e.cargo_id);return c&&c.jornada_semanal!=null?Number(c.jornada_semanal):42;};
const baseDe=(id,f)=>C.base.find(h=>h.empleado_id===id&&Number(h.dia)===dow(f));
const progDe=(id,f)=>C.dias.find(d=>d.empleado_id===id&&d.fecha===f);
const rolSem=(id,f)=>{const s=C.sem.find(x=>x.empleado_id===id&&x.semana===lunesDe(f));return s?s.rol:null;};
const novDe=(id,f)=>C.nov.filter(n=>n.emp===id&&n.desde<=f&&n.hasta>=f);
/* El día efectivo: lo programado en el calendario o, si no hay, el horario base */
function efDia(id,f){const p=progDe(id,f),nv=novDe(id,f),bloq=nv.some(n=>n.bloquea);let x;
  if(p)x={prog:true,trabaja:!!p.trabaja,turno:p.turno||'',rol:p.rol||rolSem(id,f)||'',entrada:hT(p.entrada),salida:hT(p.salida),alm_ini:hT(p.almuerzo_inicio),alm:Number(p.almuerzo_min)||0,nota:p.nota||''};
  else{const b=baseDe(id,f);x={prog:false,trabaja:!!(b&&b.trabaja),turno:'',rol:rolSem(id,f)||'',entrada:hT(b&&b.entrada),salida:hT(b&&b.salida),alm_ini:'',alm:Number(b&&b.almuerzo_min)||0,nota:''};}
  x.nov=nv;x.bloq=bloq;x.fest=festivo(f);x.dom=dow(f)===7;x.h=!bloq&&x.trabaja?horas(x.entrada,x.salida,x.alm):0;return x;}
/* Alertas por semana: más horas que la jornada del cargo y semanas sin día de descanso */
function semanas(id){const e=empDe(id),j=jornada(e),fs=fechas(),out=[];
  for(let i=0;i<fs.length;i+=7){const w=fs.slice(i,i+7),xs=w.map(f=>efDia(id,f)),t=xs.reduce((a,x)=>a+x.h,0),trab=xs.filter(x=>x.trabaja&&!x.bloq).length;
    out.push({ini:w[0],fin:w[6],t,j,supera:t>j+0.01,sinDesc:trab===7,domFest:w.filter((f,k)=>xs[k].h>0&&(xs[k].dom||xs[k].fest))});}
  return out;}
function alertasDe(id){const enMes=s=>s.fin>=C.mes+'-01'&&s.ini<=finMes(C.mes);const L=[];
  semanas(id).filter(enMes).forEach(s=>{const r=`semana del ${+s.ini.slice(8)} de ${MES[+s.ini.slice(5,7)-1]}`;
    if(s.supera)L.push(`La ${r} suma ${hN(s.t)} h: supera la jornada de ${hN(s.j)} h por ${hN(s.t-s.j)} h (posibles horas extras).`);
    if(s.sinDesc)L.push(`La ${r} no tiene día de descanso.`);
    s.domFest.forEach(f=>L.push(`Trabaja el ${+f.slice(8)} de ${MES[+f.slice(5,7)-1]} (${festivo(f)?'festivo: '+festivo(f):'domingo'}).`));});
  return L;}

/* ===== datos ===== */
async function cargar(){const [a,b]=rango(),k=C.mes+(C.mio?'m':'');
  if(C.mio){const r=await q(sb.rpc('th_mi_horario',{p_desde:a,p_hasta:b}));if(!r||!r.emp){C.emp=[];C.cargado=k;return;}
    C.emp=[Object.assign({},r.emp,{nombres:r.emp.nombre})];C.sel=r.emp.id;C.base=r.base||[];C.dias=r.dias||[];C.sem=r.sem||r.semana||[];C.nov=r.nov||[];C.cargado=k;return;}
  const [cg,bs,ds,sm,nv,pf,ed]=await Promise.all([q(sb.from('th_cargos').select('id,nombre,area,jornada_semanal,entrada,salida,almuerzo_min')),q(sb.from('th_horarios').select('*')),
    q(sb.from('th_semana_dia').select('*').gte('fecha',a).lte('fecha',b)),q(sb.from('th_semana').select('*').gte('semana',a).lte('semana',b)),
    q(sb.rpc('th_cal_novedades',{p_desde:a,p_hasta:b})),q(sb.from('perfiles').select('id,rol')),sb.rpc('th_edita_horarios')]);
  C.cargos=cg||[];C.base=bs||[];C.dias=ds||[];C.sem=sm||[];C.nov=nv||[];C.roles={};(pf||[]).forEach(p=>C.roles[p.id]=p.rol);C.edita=!ed.error&&!!ed.data;
  C.emp=(T.emp||[]).filter(e=>e.estado==='activo'&&AREAS_COM.includes((cargoDe(e.cargo_id)||{}).area)).sort((x,y)=>nombre(x).localeCompare(nombre(y),'es'));
  if(!C.sel||!empDe(C.sel))C.sel=C.emp.length?C.emp[0].id:null;C.cargado=k;}

/* ===== vistas ===== */
const root=h=>{$('vista').innerHTML=`<div id="thcal">${h}</div>`;};
const navMes=()=>`<div class="qnav"><button type="button" data-c="mes" data-v="-1" aria-label="Mes anterior">◀</button><b>${esc(nomMes(C.mes))}</b><button type="button" data-c="mes" data-v="1" aria-label="Mes siguiente">▶</button><button type="button" data-c="mes" data-v="0">Este mes</button></div>`;
const optsT=v=>`<option value="">Turno…</option>`+Object.entries(TURNOS).map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('');
const optsR=v=>`<option value="">Rol…</option>`+Object.entries(ROLES).map(([k,t])=>`<option value="${k}" ${v===k?'selected':''}>${t}</option>`).join('');
function tagsDia(x){let t='';if(x.fest)t+=`<span class="tag f" title="Festivo">${esc(x.fest)}</span>`;
  x.nov.forEach(n=>t+=`<span class="tag ${n.tipo==='vac_pend'||/por aprobar/.test(n.texto)?'np':'n'}" title="${esc(n.texto)}${n.horas?' · '+n.horas:''}">${esc(n.texto)}${n.horas?' · '+esc(n.horas):''}</span>`);
  if((x.dom||x.fest)&&x.h>0&&!C.mio)t+=`<span class="tag w">${x.fest?'Trabaja festivo':'Trabaja domingo'}</span>`;return t;}
function celda(id,f,edit){const e=empDe(id),x=efDia(id,f),fuera=f.slice(0,7)!==C.mes,ase=esAsesor(e),hoy=f===hoyCO();
  const cls=['dia',fuera?'fuera':'',x.bloq?'nov':(!x.trabaja?'desc':''),x.prog?'':'base',hoy?'hoy':'',x.fest?'fest':''].filter(Boolean).join(' ');
  let h=`<div class="${cls}" data-f="${f}"><div class="dn">${+f.slice(8)}${x.prog?(edit&&!fuera?`<button type="button" class="rb" data-c="base1" data-f="${f}" title="Volver al horario base este día" aria-label="Volver al horario base el ${+f.slice(8)}">↺</button>`:''):'<span class="tag b" title="No está programado: sigue el horario base">B</span>'}<span class="hh">${x.h?hN(x.h)+' h':''}</span></div>${tagsDia(x)}`;
  if(fuera)return h+`<div class="ro">${x.bloq?'':x.trabaja?`${x.entrada}–${x.salida}`:'Descansa'}</div></div>`;
  if(x.bloq&&!edit)return h+'</div>';
  if(!edit){return h+`<div class="ro">${x.trabaja?`<span>${x.entrada}–${x.salida}</span>${x.alm?`<small>Almuerzo ${x.alm_ini?x.alm_ini+' · ':''}${x.alm} min</small>`:''}${ase&&(x.turno||x.rol)?`<small>${[TURNOS[x.turno],ROLES[x.rol]].filter(Boolean).map(esc).join(' · ')}</small>`:''}`:'<span>Descansa</span>'}${x.nota?`<small title="${esc(x.nota)}">✎ ${esc(x.nota)}</small>`:''}</div></div>`;}
  if(x.bloq)return h+`<div class="ro"><small>No se programa: tiene novedad.</small></div></div>`;
  const a=`data-c="d" data-f="${f}"`;
  h+=`<label class="tr"><input type="checkbox" ${a} data-k="trabaja" ${x.trabaja?'checked':''}> ${x.trabaja?'Trabaja':'Descansa'}</label>`;
  if(x.trabaja){
    if(ase)h+=`<div class="r2"><select ${a} data-k="turno" aria-label="Turno del ${+f.slice(8)}">${optsT(x.turno)}</select><select ${a} data-k="rol" aria-label="Rol del ${+f.slice(8)}">${optsR(x.rol)}</select></div>`;
    h+=`<label class="fx">Entra<input type="time" ${a} data-k="entrada" value="${x.entrada}"></label><label class="fx">Sale<input type="time" ${a} data-k="salida" value="${x.salida}"></label>
      <label class="fx" title="Hora en que sale a almorzar">Alm.<input type="time" ${a} data-k="alm_ini" value="${x.alm_ini}" aria-label="Hora de almuerzo"></label><label class="fx" title="Minutos de almuerzo">Min<input type="number" min="0" max="240" step="5" ${a} data-k="alm" value="${x.alm}" aria-label="Minutos de almuerzo"></label>`;}
  return h+'</div>';}
function calendario(id,edit){const fs=fechas(),ss=semanas(id);let h=`<div class="cal">${DS.map(d=>`<div class="ch">${d}</div>`).join('')}<div class="ch chs">Semana</div>`;
  for(let i=0;i<fs.length;i+=7){h+=fs.slice(i,i+7).map(f=>celda(id,f,edit)).join('');const s=ss[i/7];
    h+=C.mio?`<div class="sem"><b>${hN(s.t)} h</b><span>en la semana</span></div>`:`<div class="sem${s.supera?' mal':''}"><b>${hN(s.t)} h</b><span>de ${hN(s.j)} h</span>${s.supera?`<span class="tag w">Supera ${hN(s.t-s.j)} h</span>`:''}${s.sinDesc?'<span class="tag w">Sin descanso</span>':''}</div>`;}
  return h+'</div>';}
const totMes=id=>fechas().filter(f=>f.slice(0,7)===C.mes).reduce((a,f)=>a+efDia(id,f).h,0);
function vMes(){const e=empDe(C.sel);
  let h=`<div class="thbar">${C.seg}<span class="sp"></span>${navMes()}</div><div class="panel"><h2>Calendario de horarios · Comercial y logística</h2>
    <p class="n">${C.edita?'Toque cada día para definir si trabaja, el turno, el rol, el horario y el almuerzo: se guarda solo. Lo que no se programa sigue el horario base (borde punteado).':'Solo el coordinador de procesos puede editar los horarios.'} Las vacaciones, incapacidades, licencias y permisos aparecen solos y bloquean el día. A la persona le llega un aviso cuando cambia su horario.</p>`;
  if(!C.emp.length)return root(h+'<div class="vacio">No hay personas con cargo de Comercial y logística. Asigna los cargos en “Equipo y jerarquía”.</div></div>');
  h+=`<div class="lay"><div class="per" role="group" aria-label="Personas">${C.emp.map(x=>{const al=alertasDe(x.id).length,c=cargoDe(x.cargo_id);return `<button type="button" data-c="sel" data-v="${x.id}" aria-pressed="${x.id===C.sel}">${esc(nombre(x))}<small>${esc(c?c.nombre:'')} · ${hN(totMes(x.id))} h en el mes</small>${al?`<span class="al">${al} alerta${al>1?'s':''}</span>`:''}</button>`;}).join('')}</div><div>`;
  if(e){const al=alertasDe(e.id);
    h+=`<div class="bar"><b style="font-size:16px">${esc(nombre(e))}</b><span class="n" style="margin:0">${esc((cargoDe(e.cargo_id)||{}).nombre||'')} · jornada ${hN(jornada(e))} h por semana · <b>${hN(totMes(e.id))} h</b> en ${esc(MES[+C.mes.slice(5,7)-1])}</span></div>
      ${al.length?`<details class="alr"${al.length<=3?' open':''}><summary style="cursor:pointer;color:var(--mal);font-weight:600">⚠ ${al.length} alerta${al.length>1?'s':''} en el mes</summary>${al.map(t=>`<div>${esc(t)}</div>`).join('')}</details>`:''}
      <div class="ley"><span class="tag b">B</span> sigue el horario base (borde punteado) <span class="tag f">Festivo</span> <span class="tag n">Novedad</span> <span class="tag np">Por aprobar</span> <span class="tag w">Alerta</span></div>
      ${calendario(e.id,C.edita)}${C.edita?panelAplicar(e):''}`;}
  root(h+'</div></div></div>');}
/* Aplicar lo mismo a varios días del mes */
function panelAplicar(e){if(!C.ap.entrada&&!C.ap.salida){const d=porDefecto(e,C.mes+'-01');C.ap.entrada=d.entrada;C.ap.salida=d.salida;C.ap.alm=d.alm;}const A=C.ap,ase=esAsesor(e),fs=fechas().filter(f=>f.slice(0,7)===C.mes),pad=dow(fs[0])-1,n=A.picks.length,hh=A.trabaja?horas(A.entrada,A.salida,A.alm):0;
  return `<div class="ap"><h3>Aplicar a varios días</h3><p class="n" style="margin:0 0 8px">Define el horario, marca los días en el calendario pequeño y aplícalo.</p>
   <div class="frm"><div class="seg2" role="group" aria-label="Trabaja o descansa"><button type="button" data-c="ap-t" data-v="1" aria-pressed="${A.trabaja}">Trabaja</button><button type="button" data-c="ap-t" data-v="0" aria-pressed="${!A.trabaja}">Descansa</button></div>
   ${A.trabaja?`${ase?`<label>Turno<select data-c="ap" data-k="turno">${optsT(A.turno)}</select></label><label>Rol<select data-c="ap" data-k="rol">${optsR(A.rol)}</select></label>`:''}
   <label>Entra<input type="time" data-c="ap" data-k="entrada" value="${A.entrada}"></label><label>Sale<input type="time" data-c="ap" data-k="salida" value="${A.salida}"></label>
   <label>Almuerza<input type="time" data-c="ap" data-k="alm_ini" value="${A.alm_ini}"></label><label>Almuerzo (min)<input type="number" min="0" max="240" step="5" data-c="ap" data-k="alm" value="${A.alm}"></label>
   <span class="n" style="margin:0 0 6px"><b id="apH">${hN(hh)} h</b> por día</span>`:''}</div>
   <div class="mini" role="group" aria-label="Días del mes">${DS.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat(pad)}${fs.map(f=>{const x=efDia(e.id,f);return `<button type="button" data-c="pk" data-f="${f}" aria-pressed="${A.picks.includes(f)}" class="${x.fest?'f':''} ${x.bloq?'nv':''}" title="${esc([x.fest,x.nov.map(n=>n.texto).join(', ')].filter(Boolean).join(' · '))}">${+f.slice(8)}</button>`;}).join('')}</div>
   <div class="atj"><button type="button" data-c="pks" data-v="lv">Lunes a viernes</button><button type="button" data-c="pks" data-v="ls">Lunes a sábado</button><button type="button" data-c="pks" data-v="6">Sábados</button><button type="button" data-c="pks" data-v="7">Domingos</button><button type="button" data-c="pks" data-v="todo">Todo el mes</button><button type="button" data-c="pks" data-v="no">Ninguno</button></div>
   <label class="n" style="display:flex;gap:6px;align-items:center;margin:10px 0"><input type="checkbox" data-c="ap-s" ${A.saltar?'checked':''}> No cambiar festivos ni días con novedad</label>
   <div class="bar"><button type="button" class="primary" data-c="aplicar" ${n?'':'disabled'}>Aplicar a ${n} día${n===1?'':'s'}</button><button type="button" data-c="abase" ${n?'':'disabled'}>Volver al horario base</button></div></div>`;}
function vEquipo(){const fs=fechas().filter(f=>f.slice(0,7)===C.mes);
  let h=`<div class="thbar">${C.seg}<span class="sp"></span>${navMes()}</div><div class="panel"><h2>Equipo · ${esc(nomMes(C.mes))}</h2><p class="n">Cada fila es una persona de Comercial y logística. Letra: rol del día (C clientes, L leads; ✓ trabaja sin rol). Azul turno 1, morado turno 2. Toque un día para abrir el calendario de la persona.</p>`;
  if(!C.emp.length)return root(h+'<div class="vacio">No hay personas con cargo de Comercial y logística.</div></div>');
  const ases=C.emp.filter(esAsesor);
  h+=`<div class="ley"><span class="tag b">· descansa</span><span class="tag n">V vacaciones · I incapacidad · L licencia · P permiso</span><span class="tag f">festivo</span><span class="tag w">sin cobertura de un rol</span></div><div class="scroll"><table class="eq"><thead><tr><th class="nm">Persona</th>${fs.map(f=>`<th class="${festivo(f)?'fs':''} ${dow(f)===7?'dom':''}" title="${esc(festivo(f)||'')}">${DS[dow(f)-1].slice(0,1)}<br>${+f.slice(8)}</th>`).join('')}<th>Horas</th><th>Alertas</th></tr></thead><tbody>`;
  C.emp.forEach(e=>{const al=alertasDe(e.id).length;h+=`<tr><td class="nm">${esc(nombre(e))}</td>${fs.map(f=>{const x=efDia(e.id,f),bn=x.nov.find(n=>n.bloquea);
      if(bn){const L={vacaciones:'V',incapacidad:'I',licencia:'L',permiso:'P'}[bn.tipo]||'N';return `<td class="nv${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="${esc(bn.texto)}">${L}</td>`;}
      if(!x.trabaja)return `<td class="d${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="Descansa">·</td>`;
      return `<td class="t${x.turno==='tarde_noche'?' tn':''}${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="${esc(`${x.entrada}–${x.salida}${x.turno?' · '+TURNOS[x.turno]:''}${x.rol?' · '+ROLES[x.rol]:''}`)}">${x.rol==='clientes'?'C':x.rol==='leads'?'L':'✓'}</td>`;}).join('')}
      <td class="tot">${hN(totMes(e.id))} h</td><td class="tot" style="color:${al?'var(--mal)':'var(--gris)'}">${al||'—'}</td></tr>`;});
  const cnt=(f,fn)=>C.emp.filter(e=>{const x=efDia(e.id,f);return !x.bloq&&x.trabaja&&fn(e,x);}).length;
  h+=`<tr class="cob"><td class="nm">Trabajan</td>${fs.map(f=>`<td>${cnt(f,()=>true)}</td>`).join('')}<td></td><td></td></tr>`;
  if(ases.length)Object.entries(ROLES).forEach(([k,t])=>{const usa=fs.some(f=>cnt(f,(e,x)=>esAsesor(e)&&x.rol===k)>0);   // un rol que nadie tiene en el mes no se marca como faltante
    h+=`<tr class="cob"><td class="nm">${t}</td>${fs.map(f=>{const n=cnt(f,(e,x)=>esAsesor(e)&&x.rol===k),lab=usa&&dow(f)<7&&!festivo(f);return `<td class="${!n&&lab?'cero':''}" title="${!n&&lab?'Nadie en '+t+' este día':''}">${n}</td>`;}).join('')}<td></td><td></td></tr>`;});
  root(h+'</tbody></table></div></div>');}
function vMio(){const e=C.emp[0];
  let h=`<div class="panel"><div class="bar"><h2 style="margin:0">Mi horario</h2><span class="sp"></span>${navMes()}</div>`;
  if(!e)return root(h+'<p class="n">Tu usuario no está vinculado a un empleado de Talento humano. Pídele al coordinador que te agregue.</p></div>');
  h+=`<p class="n">${esc(e.cargo||'')} · jornada ${hN(jornada(e))} h por semana · <b>${hN(totMes(e.id))} h</b> en ${esc(MES[+C.mes.slice(5,7)-1])}. Los días con borde punteado siguen tu horario base.</p>
    <div class="ley"><span class="tag b">B</span> horario base <span class="tag f">Festivo</span> <span class="tag n">Novedad</span> <span class="tag np">Por aprobar</span></div>${calendario(e.id,false)}`;
  root(h+'</div>');}
function pintar(){if(C.mio)return vMio();return C.modo==='equipo'?vEquipo():vMes();}
async function abrir(modo,seg){C.mio=false;C.modo=modo;C.seg=seg||'';
  if(!$('thcal'))$('vista').innerHTML='<p class="n">Cargando…</p>';
  try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión.</div>';return;}
  pintar();}
async function mio(){C.mio=true;if(C.cargado!==C.mes+'m'){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar tu horario.</div>';return;}}pintar();}

/* ===== guardar ===== */
const fila=(id,f,x)=>({empleado_id:id,fecha:f,trabaja:!!x.trabaja,turno:x.trabaja?(x.turno||null):null,rol:x.trabaja?(x.rol||null):null,entrada:x.trabaja?(x.entrada||null):null,salida:x.trabaja?(x.salida||null):null,
  almuerzo_inicio:x.trabaja?(x.alm_ini||null):null,almuerzo_min:x.trabaja?Math.max(0,Math.min(240,Number(x.alm)||0)):0,nota:x.nota||null,actualizado_por:T.yo.id,actualizado_en:new Date().toISOString()});
function porDefecto(e,f){const b=baseDe(e.id,f);if(b&&b.trabaja&&b.entrada)return {entrada:hT(b.entrada),salida:hT(b.salida),alm:Number(b.almuerzo_min)||0};
  const c=cargoDe(e.cargo_id);if(c&&c.entrada&&c.salida)return {entrada:hT(c.entrada),salida:hT(c.salida),alm:Number(c.almuerzo_min)||60};return {entrada:'07:00',salida:'16:24',alm:60};}
async function guardar(filas){const y=window.scrollY;await q(sb.from('th_semana_dia').upsert(filas,{onConflict:'empleado_id,fecha'}));
  filas.forEach(r=>{C.dias=C.dias.filter(d=>!(d.empleado_id===r.empleado_id&&d.fecha===r.fecha));C.dias.push(r);});pintar();window.scrollTo(0,y);}
async function cambiarDia(f,k,el){const e=empDe(C.sel);if(!e||!C.edita)return;const x=efDia(e.id,f);if(x.bloq)return;
  const n={trabaja:x.trabaja,turno:x.turno,rol:x.rol,entrada:x.entrada,salida:x.salida,alm_ini:x.alm_ini,alm:x.alm,nota:x.nota};
  if(k==='trabaja'){n.trabaja=el.checked;if(n.trabaja&&(!n.entrada||!n.salida))Object.assign(n,porDefecto(e,f));}else n[k]=el.value;
  if(n.trabaja&&(!n.entrada||!n.salida))return aviso('Indica la hora de entrada y de salida.',true);
  try{await guardar([fila(e.id,f,n)]);}catch(err){pintar();}}
function marcar(v){const e=empDe(C.sel),fs=fechas().filter(f=>f.slice(0,7)===C.mes);
  const ok=f=>v==='todo'||(v==='lv'&&dow(f)<=5)||(v==='ls'&&dow(f)<=6)||String(dow(f))===v;
  C.ap.picks=v==='no'?[]:fs.filter(f=>ok(f)&&!(C.ap.saltar&&e&&(festivo(f)||efDia(e.id,f).bloq)));}
async function aplicar(){const e=empDe(C.sel),A=C.ap;if(!e||!A.picks.length)return;
  if(A.trabaja&&(!A.entrada||!A.salida))return aviso('Indica la hora de entrada y de salida.',true);
  const dias=A.picks.filter(f=>{const x=efDia(e.id,f);return !x.bloq&&!(A.saltar&&x.fest);}),omit=A.picks.length-dias.length;
  if(!dias.length)return aviso('Los días marcados son festivos o tienen novedad.',true);
  try{await guardar(dias.map(f=>fila(e.id,f,{trabaja:A.trabaja,turno:A.turno,rol:A.rol,entrada:A.entrada,salida:A.salida,alm_ini:A.alm_ini,alm:A.alm,nota:''})));
    A.picks=[];pintar();aviso(`Se aplicó a ${dias.length} día${dias.length>1?'s':''}${omit?` (se omitieron ${omit} con festivo o novedad)`:''}.`);}catch(err){}}
async function aBase(fs){const e=empDe(C.sel);if(!e)return;const L=fs.filter(f=>progDe(e.id,f));if(!L.length){aviso('Esos días ya siguen el horario base.');return;}
  try{await q(sb.from('th_semana_dia').delete().eq('empleado_id',e.id).in('fecha',L));C.dias=C.dias.filter(d=>!(d.empleado_id===e.id&&L.includes(d.fecha)));C.ap.picks=C.ap.picks.filter(f=>!L.includes(f));pintar();
    aviso(L.length===1?'El día volvió al horario base.':`${L.length} días volvieron al horario base.`);}catch(err){}}

/* ===== eventos (solo dentro del calendario) ===== */
$('vista').addEventListener('click',async ev=>{const b=ev.target.closest('#thcal [data-c]');if(!b||b.tagName==='INPUT'||b.tagName==='SELECT')return;const c=b.dataset.c,v=b.dataset.v;
  if(c==='mes'){C.mes=v==='0'?hoyCO().slice(0,7):movMes(C.mes,+v);C.ap.picks=[];C.mio?mio():abrir(C.modo,C.seg);}
  else if(c==='sel'){C.sel=v;C.ap.picks=[];pintar();}
  else if(c==='ir'){C.sel=v;C.modo='mes';if(window.NOMINA&&window.NOMINA.modo)window.NOMINA.modo('mes');else pintar();}
  else if(c==='base1')aBase([b.dataset.f]);
  else if(c==='ap-t'){C.ap.trabaja=v==='1';pintar();}
  else if(c==='pk'){const f=b.dataset.f,i=C.ap.picks.indexOf(f);if(i<0)C.ap.picks.push(f);else C.ap.picks.splice(i,1);pintar();}
  else if(c==='pks'){marcar(v);pintar();}
  else if(c==='aplicar')aplicar();
  else if(c==='abase')aBase(C.ap.picks.slice());});
$('vista').addEventListener('change',ev=>{const el=ev.target.closest('#thcal [data-c]');if(!el)return;const c=el.dataset.c;
  if(c==='d')cambiarDia(el.dataset.f,el.dataset.k,el);
  else if(c==='ap'){C.ap[el.dataset.k]=el.value;const s=document.querySelector('#thcal #apH');if(s)s.textContent=hN(horas(C.ap.entrada,C.ap.salida,C.ap.alm))+' h';}
  else if(c==='ap-s'){C.ap.saltar=el.checked;}});

return {abrir,mio,recargar:()=>{C.cargado=null;}};
})();
