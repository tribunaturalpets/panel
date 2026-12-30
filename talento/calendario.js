/* Talento humano · Horarios en calendario (Comercial y logística).
   - Calendario por persona: el mes completo; en cada día se define si trabaja, turno, rol, horario y almuerzo, y calcula las horas.
   - Aplicar a varios días: lo mismo, para los días que se marquen en un calendario pequeño.
   - Equipo: todas las personas en el mes, con cobertura por rol.
   - Mi horario (Mi espacio): cada persona ve su mes.
   Lo que no se programa sigue el horario base. Vacaciones, incapacidades, licencias y permisos aparecen solos en el día.
   Los domingos y festivos se pueden trabajar: esas horas no cuentan en la jornada semanal, se suman como jornada dominical.
   Solo el coordinador de procesos edita (lo valida también la base de datos). */
window.THCAL=(function(){
const st=document.createElement('style');st.textContent=`
#thcal{--t1:#2F6FB5;--t1f:#E8F1FB;--t2:#7945AB;--t2f:#F1E8FB;--fe:#B25E00;--fef:#FFF4E2;--nv:#4B2380;--nvf:#EFE7FA;--rm:#0B7A70;--rmf:#E1F5F2}
#thcal h2{margin:0 0 4px}
#thcal .sub{color:var(--gris);font-size:13.5px;margin:0 0 12px;max-width:820px}
#thcal .kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0}
#thcal .kp div{background:var(--fondo);border-radius:12px;padding:10px 14px}
#thcal .kp small{display:block;color:var(--gris);font-size:12px}
#thcal .kp b{font-size:22px;color:var(--azul)}
#thcal .kp .w b{color:var(--mal)}#thcal .kp .f b{color:var(--fe)}#thcal .kp .rm b{color:var(--rm)}
#thcal .flt{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}
#thcal .cbar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:0 0 12px}#thcal .cbar label{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--gris);margin:0}
#thcal .cbar select{height:36px;min-width:170px;font-weight:600;color:var(--texto)}#thcal .cbar .inf{font-size:13px;color:var(--gris)}#thcal .cbar .inf .al{margin-left:6px}#thcal .cbar .nota{flex-basis:100%;font-size:12.5px;color:var(--gris);margin:0}
#thcal .flt>span{font-size:12px;color:var(--gris);margin-right:2px}
#thcal .chipb{border:1px solid var(--borde);background:#fff;border-radius:99px;padding:5px 12px;font-size:13px;cursor:pointer;color:var(--texto)}
#thcal .chipb[aria-pressed=true]{background:var(--azul);border-color:var(--azul);color:#fff}
#thcal .chipb small{opacity:.75;margin-left:4px}
#thcal .grp{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--gris);margin:12px 0 6px}
#thcal .per{display:flex;flex-wrap:wrap;gap:6px}
#thcal .per button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;border:1px solid var(--borde);background:#fff;border-radius:12px;padding:8px 12px;cursor:pointer;font-weight:600;color:var(--texto);min-width:170px}
#thcal .per button small{font-weight:400;color:var(--gris);font-size:12px}
#thcal .per button[aria-pressed=true]{background:var(--azulf);color:var(--azul);border-color:var(--azul)}
#thcal .per button .al{color:var(--mal);font-size:11.5px;font-weight:600}
#thcal .ficha{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px;margin:18px 0 2px;padding-top:14px;border-top:1px solid var(--borde)}
#thcal .ficha b{font-size:18px}
#thcal .alr{margin:8px 0 0;font-size:13px}
#thcal .alr summary{cursor:pointer;color:var(--mal);font-weight:600}
#thcal .alr div{background:#FDECEA;color:#9B1C1C;border-radius:8px;padding:5px 10px;margin-top:4px}
#thcal .ley{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--gris);margin:10px 0}
#thcal .ley i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:4px;font-style:normal}
#thcal .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr)) 104px;gap:6px}
#thcal .cal .ch{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--gris);text-align:center;padding:2px 0}
#thcal .dia{border:1px solid var(--borde);border-left:4px solid var(--borde);border-radius:12px;padding:7px 8px;background:#fff;min-height:92px;display:flex;flex-direction:column;gap:5px;font-size:12.5px}
#thcal .dia.t1{border-left-color:var(--t1)}#thcal .dia.t2{border-left-color:var(--t2)}
#thcal .dia.fuera{opacity:.45;background:#FAFAF8}
#thcal .dia.desc{background:#F7F7F4}#thcal .dia.desc.rem,#thcal .dia.fest.desc.rem{background:var(--rmf)}
#thcal .dia.base{border-style:dashed;border-left-style:solid}
#thcal .dia.hoy{box-shadow:0 0 0 2px var(--azul)}
#thcal .dia.fest{background:var(--fef)}
#thcal .dia.nov{background:var(--nvf)}
#thcal .dia .dn{display:flex;align-items:center;gap:5px;font-weight:700;font-size:15px;color:var(--texto)}
#thcal .dia .dn .hh{margin-left:auto;font-weight:700;font-size:13px;color:var(--azul)}
#thcal .dia .dn .hh.f{color:var(--fe)}
#thcal .dia .rb{border:0;background:none;color:var(--gris);cursor:pointer;font-size:14px;padding:0 2px;line-height:1}#thcal .dia .rb:hover{color:var(--azul)}
#thcal .tag{display:inline-block;font-size:11px;font-weight:600;border-radius:99px;padding:1px 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#thcal .tag.f{background:#FFE2B8;color:#7A4B00}#thcal .tag.r{background:#C9EEE8;color:#065A52}#thcal .tag.n{background:#E2D4F7;color:var(--nv)}#thcal .tag.np{background:#FFF3D6;color:#7A4B00}#thcal .tag.b{background:#EEF0EA;color:#676565}#thcal .tag.w{background:#FDECEA;color:#9B1C1C}
#thcal .tg2{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));grid-auto-flow:column;border:1px solid var(--borde);border-radius:8px;overflow:hidden;background:#fff}
#thcal .tg2 button{border:0;background:none;padding:4px 1px;font-size:11px;letter-spacing:-.1px;font-weight:600;color:var(--gris);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#thcal .tg2 button+button{border-left:1px solid var(--borde)}
#thcal .tg2 button[aria-pressed=true]{background:var(--azul);color:#fff}
#thcal .tg2.tu button[aria-pressed=true][data-v=manana_tarde]{background:var(--t1)}#thcal .tg2.tu button[aria-pressed=true][data-v=tarde_noche]{background:var(--t2)}
#thcal .tg2.tr button[aria-pressed=true][data-v="0"]{background:#8A8A85}
#thcal .dia .fx{display:grid;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:3px;font-size:10.5px;color:var(--gris)}
#thcal .dia input{font-size:12.5px;padding:3px 4px;border-radius:7px;min-width:0;width:100%}
#thcal .dia input[type=time]::-webkit-calendar-picker-indicator{display:none}
#thcal .dia input[type=number]{text-align:center}
#thcal .dia .ro{display:flex;flex-direction:column;gap:2px;color:var(--texto)}
#thcal .dia .ro small{color:var(--gris)}
#thcal .sem{border-radius:12px;background:var(--fondo);padding:9px 10px;font-size:12px;display:flex;flex-direction:column;gap:4px;justify-content:center;color:var(--gris)}
#thcal .sem b{font-size:17px;color:var(--azul)}
#thcal .sem .bar{height:6px;border-radius:99px;background:#E3E6DD;overflow:hidden}
#thcal .sem .bar i{display:block;height:100%;background:var(--azul)}
#thcal .sem.mal b{color:var(--mal)}#thcal .sem.mal .bar i{background:var(--mal)}
#thcal .sem .fe{color:var(--fe);font-weight:600}#thcal .sem .nc,#thcal .tot.nc{color:#3B3F8F;font-weight:600}#thcal .tag.nc{background:#ECEBFA;color:#3B3F8F}#thcal .kp .nc b{color:#3B3F8F}#thcal .kp small+small,#thcal .kp b+small{margin-top:2px;font-size:11px}#thcal .sem .rm{color:var(--rm);font-weight:600;font-size:11px;line-height:1.25}
#thcal .ap{border:1px solid var(--borde);border-radius:14px;padding:14px 16px;margin-top:16px;background:#fff}
#thcal .ap h3{margin:0 0 4px;font-size:15px;color:var(--azul)}
#thcal .ap .pasos{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px}
#thcal .ap .ptit{font-size:12px;font-weight:700;color:var(--gris);text-transform:uppercase;letter-spacing:.05em;margin:8px 0 6px}
#thcal .ap .frm{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end}
#thcal .ap .frm label{display:flex;flex-direction:column;font-size:12px;color:var(--gris);gap:3px}
#thcal .ap .frm input[type=time]{width:112px}#thcal .ap .frm input[type=number]{width:80px}
#thcal .ap .tg2{min-width:200px}#thcal .ap .tg2 button{padding:7px 10px;font-size:13px}
#thcal .mini{display:grid;grid-template-columns:repeat(7,40px);gap:4px;margin:0 0 8px}
#thcal .mini span{font-size:11px;color:var(--gris);text-align:center}
#thcal .mini button{height:34px;border-radius:8px;border:1px solid var(--borde);background:#fff;cursor:pointer;font-weight:600;padding:0}
#thcal .mini button.f{color:var(--fe);background:var(--fef)}
#thcal .mini button.nv{background:var(--nvf);color:var(--nv);cursor:not-allowed}
#thcal .mini button[aria-pressed=true]{background:var(--azul);color:#fff;border-color:var(--azul)}
#thcal .mini i{display:block}
#thcal .atj{display:flex;flex-wrap:wrap;gap:6px}
#thcal .atj button{padding:5px 10px;font-size:12.5px}
#thcal .eqw{margin-top:8px}
#thcal .eq{border-collapse:separate;border-spacing:2px;font-size:12px}
#thcal .eq th{font-size:11px;color:var(--gris);font-weight:600;text-align:center;padding:2px;line-height:1.2}
#thcal .eq th.nm,#thcal .eq td.nm{text-align:left;min-width:180px;position:sticky;left:0;background:#fff;z-index:1}
#thcal .eq td.nm small{display:block;color:var(--gris);font-weight:400}
#thcal .eq td{text-align:center;min-width:28px;height:30px;border-radius:7px;background:#F4F4F0;cursor:pointer;font-weight:700}
#thcal .eq td.nm{cursor:default;font-weight:600}
#thcal .eq td.t1{background:var(--t1f);color:var(--t1)}#thcal .eq td.t2{background:var(--t2f);color:var(--t2)}#thcal .eq td.t0{background:#E9EEE3;color:#4C6B2E}
#thcal .eq td.nv{background:var(--nvf);color:var(--nv)}#thcal .eq td.f{box-shadow:inset 0 0 0 2px #F2B45A}
#thcal .eq td.d{color:#b3b3ad;font-weight:400}#thcal .eq td.d.rm{background:var(--rmf);color:var(--rm);font-weight:700}
#thcal .eq td.tot{background:#fff;cursor:default;font-weight:600;min-width:58px}
#thcal .eq td.tot.fe{color:var(--fe)}
#thcal .eq tr.cob td{background:#fff;cursor:default;font-weight:600;color:var(--gris)}
#thcal .eq tr.cob td.cero{background:#FDECEA;color:#9B1C1C}
#thcal .eq th.fs{color:var(--fe)}#thcal .eq th.dom{color:#999}
@media(max-width:1100px){#thcal .cal{grid-template-columns:repeat(7,minmax(0,1fr))}#thcal .cal .sem,#thcal .cal .chs{display:none}#thcal .ap .pasos{grid-template-columns:1fr}}
`;document.head.appendChild(st);

const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DS=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
const TURNOS={manana_tarde:'Turno 1 · mañana-tarde',tarde_noche:'Turno 2 · tarde-noche'},TC={manana_tarde:'T1',tarde_noche:'T2'};
const ROLES={clientes:'Clientes',leads:'Leads',hibrido:'Híbrido'};
const AREAS_COM=['logistica','ventas','servicio','mercadeo'];
const hoyCO=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
const addF=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const dow=f=>(new Date(f+'T12:00:00Z').getUTCDay()+6)%7+1;   // 1 lunes … 7 domingo
const lunesDe=f=>addF(f,1-dow(f));
const hT=t=>t?String(t).slice(0,5):'';
function horas(ent,sal,alm){if(!ent||!sal)return 0;const m=t=>{const[h,mi]=String(t).split(':').map(Number);return h*60+mi;};let d=m(sal)-m(ent);if(d<=0)d+=1440;return Math.max(0,d-(+alm||0))/60;}
const hN=n=>(Math.round(n*100)/100).toLocaleString('es-CO');
/* Horas nocturnas (recargo del 35 %): entre las 7:00 p. m. y las 6:00 a. m. (Ley 2466 de 2025, desde el 25 de diciembre de 2025).
   Se descuenta el almuerzo si cae en ese tramo: a la hora indicada o, si no hay hora, en la mitad del turno. */
const NOCHE=[[0,360],[1140,1800],[2580,3240]];
function nocturnas(ent,sal,alm,ai){if(!ent||!sal)return 0;const m=t=>{const[h,mi]=String(t).split(':').map(Number);return h*60+mi;};
  const a=m(ent);let b=m(sal);if(b<=a)b+=1440;const ov=(x,y)=>NOCHE.reduce((s,[p,q])=>s+Math.max(0,Math.min(y,q)-Math.max(x,p)),0);
  let n=ov(a,b);const al=+alm||0;if(al>0){let li=ai?m(ai):Math.round((a+b-al)/2);if(li<a)li+=1440;n-=ov(Math.max(a,li),Math.min(b,li+al));}
  return Math.max(0,n)/60;}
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

const C={modo:'mes',mes:hoyCO().slice(0,7),sel:null,fc:'',edita:false,emp:[],cargos:[],base:[],dias:[],sem:[],nov:[],roles:{},cargado:null,mio:false,seg:'',ap:{trabaja:true,turno:'',rol:'',entrada:'',salida:'',alm_ini:'',alm:60,picks:[],fest:false}};
const rango=()=>{const a=lunesDe(C.mes+'-01'),b=addF(lunesDe(finMes(C.mes)),6);return [a,b];};
const fechas=()=>{const [a,b]=rango(),out=[];for(let f=a;f<=b;f=addF(f,1))out.push(f);return out;};
const delMes=()=>fechas().filter(f=>f.slice(0,7)===C.mes);
const empDe=id=>C.emp.find(e=>e.id===id);
const cargoDe=id=>C.cargos.find(c=>Number(c.id)===Number(id));
const nombre=e=>e?[e.nombres,e.apellidos].filter(Boolean).join(' '):'—';
const esAsesor=e=>{if(!e)return false;if(C.mio)return !!e.asesor;const c=cargoDe(e.cargo_id);return C.roles[e.usuario_id]==='asesor'||/asesor/i.test(c?c.nombre:'');};
const jornada=e=>{if(C.mio)return Number(e.jornada)||42;const c=cargoDe(e&&e.cargo_id);return c&&c.jornada_semanal!=null?Number(c.jornada_semanal):42;};
const nomCargo=e=>C.mio?(e.cargo||''):((cargoDe(e.cargo_id)||{}).nombre||'Sin cargo');
const baseDe=(id,f)=>C.base.find(h=>h.empleado_id===id&&Number(h.dia)===dow(f));
const progDe=(id,f)=>C.dias.find(d=>d.empleado_id===id&&d.fecha===f);
const rolSem=(id,f)=>{const s=C.sem.find(x=>x.empleado_id===id&&x.semana===lunesDe(f));return s?s.rol:null;};
const novDe=(id,f)=>C.nov.filter(n=>n.emp===id&&n.desde<=f&&n.hasta>=f);
/* El día efectivo: lo programado en el calendario o, si no hay, el horario base.
   Las horas de un domingo o festivo no cuentan en la jornada semanal: son dominicales (x.hf).
   Días remunerados (festivo no trabajado o día marcado «Remunerado»): en su semana se abonan las horas que falten para completar la jornada (s.tr). */
function efDia(id,f){const p=progDe(id,f),nv=novDe(id,f),bloq=nv.some(n=>n.bloquea);let x;
  if(p)x={prog:true,remM:!p.trabaja&&!!p.remunerado,trabaja:!!p.trabaja,turno:p.turno||'',rol:p.rol||rolSem(id,f)||'',entrada:hT(p.entrada),salida:hT(p.salida),alm_ini:hT(p.almuerzo_inicio),alm:Number(p.almuerzo_min)||0,nota:p.nota||''};
  else{const b=baseDe(id,f),fl=!!festivo(f)&&dow(f)<7;x={prog:false,remM:false,trabaja:!fl&&!!(b&&b.trabaja),turno:'',rol:rolSem(id,f)||'',entrada:hT(b&&b.entrada),salida:hT(b&&b.salida),alm_ini:'',alm:Number(b&&b.almuerzo_min)||0,nota:''};}
  x.nov=nv;x.bloq=bloq;x.fest=festivo(f);x.dom=dow(f)===7;const h=!bloq&&x.trabaja?horas(x.entrada,x.salida,x.alm):0;x.dmc=!!(x.fest||x.dom);x.hf=x.dmc?h:0;x.h=x.dmc?0:h;x.ht=h;x.hn=!bloq&&x.trabaja?nocturnas(x.entrada,x.salida,x.alm,x.alm_ini):0;
  // Remunerado: no se trabaja pero cuenta en la jornada. Un festivo no trabajado lo es solo si ese día le tocaba trabajar según el horario base.
  const bb=baseDe(id,f);x.rem=!bloq&&!x.trabaja&&(x.remM||(!!x.fest&&!x.dom&&!!(bb&&bb.trabaja)));return x;}
function semanas(id){const e=empDe(id),j=jornada(e),fs=fechas(),out=[];
  for(let i=0;i<fs.length;i+=7){const w=fs.slice(i,i+7),xs=w.map(f=>efDia(id,f)),t=xs.reduce((a,x)=>a+x.h,0),tf=xs.reduce((a,x)=>a+x.hf,0),tn=xs.reduce((a,x)=>a+x.hn,0),trab=xs.filter(x=>x.trabaja&&!x.bloq).length,rd=w.filter((f,k)=>xs[k].rem);
    const tr=rd.length?Math.max(0,j-t):0;
    out.push({ini:w[0],fin:w[6],t,tf,tn,j,tr,rd,supera:t>j+0.01,sinDesc:trab===7});}
  return out;}
function alertasDe(id){const enMes=s=>s.fin>=C.mes+'-01'&&s.ini<=finMes(C.mes);const L=[];
  semanas(id).filter(enMes).forEach(s=>{const r=`semana del ${+s.ini.slice(8)} de ${MES[+s.ini.slice(5,7)-1]}`;
    if(s.supera)L.push(`La ${r} suma ${hN(s.t)} h ordinarias: supera la jornada de ${hN(s.j)} h por ${hN(s.t-s.j)} h (posibles horas extras).`);
    if(s.sinDesc)L.push(`La ${r} no tiene día de descanso.`);});
  return L;}
const totMes=id=>{const t=delMes().reduce((a,f)=>{const x=efDia(id,f);a.o+=x.h;a.f+=x.hf;if(x.dmc)a.nd+=x.hn;else a.n2+=x.hn;if(x.bloq)a.n++;if(x.prog)a.p++;return a;},{o:0,f:0,n:0,p:0,r:0,n2:0,nd:0}),m=C.mes;t.noc=t.n2+t.nd;
  semanas(id).forEach(s=>{if(!s.tr)return;const k=s.rd.filter(f=>f.slice(0,7)===m).length;t.r+=s.tr*k/s.rd.length;});return t;};
/* Personas visibles según el filtro de cargo, separadas en asesores comerciales y el resto */
const visibles=()=>C.emp.filter(e=>!C.fc||String(e.cargo_id)===C.fc);
const grupos=()=>{const v=visibles();return [['Asesores comerciales',v.filter(esAsesor)],['Logística y demás cargos',v.filter(e=>!esAsesor(e))]].filter(g=>g[1].length);};
function filtroCargo(){const cs={};C.emp.forEach(e=>{const k=String(e.cargo_id);cs[k]=(cs[k]||0)+1;});
  const L=Object.keys(cs).map(k=>[k,(cargoDe(k)||{}).nombre||'Sin cargo',cs[k]]).sort((a,b)=>a[1].localeCompare(b[1],'es'));
  return `<label>Cargo<select data-c="fc" aria-label="Filtrar por cargo"><option value="">Todos (${C.emp.length})</option>${L.map(([k,n,c])=>`<option value="${k}" ${C.fc===k?'selected':''}>${esc(n)} (${c})</option>`).join('')}</select></label>`;}
/* Persona: desplegable agrupado (asesores comerciales y el resto) con horas del mes y alertas */
function selPersona(){return `<label>Persona<select data-c="sel" aria-label="Persona">${grupos().map(([t,L])=>`<optgroup label="${esc(t)}">${L.map(x=>{const al=alertasDe(x.id).length,tm=totMes(x.id);
  return `<option value="${x.id}" ${x.id===C.sel?'selected':''}>${esc(nombre(x))} · ${hN(tm.o+tm.r+tm.f)} h${al?` · ⚠ ${al}`:''}</option>`;}).join('')}</optgroup>`).join('')}</select></label>`;}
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
/* Dos opciones: botones (no listas desplegables). Tocar la opción marcada la quita. */
const tg2=(cls,attrs,k,opts,v,lab)=>`<div class="tg2 ${cls}" role="group" aria-label="${lab}">${opts.map(([val,t,ti])=>`<button type="button" ${attrs} data-k="${k}" data-v="${val}" aria-pressed="${String(v)===String(val)}"${ti?` title="${ti}"`:''}>${t}</button>`).join('')}</div>`;
const OPT_T=[['manana_tarde','Turno 1','Turno 1 · mañana-tarde'],['tarde_noche','Turno 2','Turno 2 · tarde-noche']],OPT_R=[['clientes','Clientes'],['leads','Leads'],['hibrido','Híbrido']],OPT_RC=[['clientes','Cli','Clientes'],['leads','Leads','Leads'],['hibrido','Híb','Híbrido']],OPT_W=[['1','Trabaja'],['0','Descansa'],['rem','Remunerado','Día remunerado: no se trabaja, pero cuenta en la jornada semanal']],
  OPT_WC=[['1','Trab.','Trabaja'],['0','Desc.','Descansa'],['rem','Rem.','Día remunerado: no se trabaja, pero cuenta en la jornada semanal']];
const vW=x=>x.trabaja?'1':x.rem?'rem':'0';
function tagsDia(x){let t='';if(x.fest)t+=`<span class="tag f" title="Festivo: ${esc(x.fest)}. Si trabaja, cuenta como jornada dominical, fuera de las ${hN(42)} h">${esc(x.fest)}</span>`;
  x.nov.forEach(n=>t+=`<span class="tag ${n.tipo==='vac_pend'||/por aprobar/.test(n.texto)?'np':'n'}" title="${esc(n.texto)}${n.horas?' · '+n.horas:''}">${esc(n.texto)}${n.horas?' · '+esc(n.horas):''}</span>`);
  if(x.rem)t+=`<span class="tag r" title="No se trabaja, pero cuenta en la jornada semanal: se abonan las horas que falten para completarla">Remunerado</span>`;
  if(x.dom&&!x.fest&&x.hf>0&&!C.mio)t+=`<span class="tag f" title="Domingo: cuenta como jornada dominical, fuera de las ${hN(42)} h">Dominical</span>`;return t;}
function celda(id,f,edit){const e=empDe(id),x=efDia(id,f),fuera=f.slice(0,7)!==C.mes,ase=esAsesor(e),hoy=f===hoyCO();
  const cls=['dia',fuera?'fuera':'',x.bloq?'nov':(!x.trabaja?(x.rem?'desc rem':'desc'):''),x.prog?'':'base',hoy?'hoy':'',x.fest?'fest':'',x.trabaja&&!x.bloq&&x.turno==='manana_tarde'?'t1':'',x.trabaja&&!x.bloq&&x.turno==='tarde_noche'?'t2':''].filter(Boolean).join(' ');
  const ed=edit&&!fuera&&!x.bloq;
  let h=`<div class="${cls}" data-f="${f}"><div class="dn">${+f.slice(8)}${x.prog?(ed?`<button type="button" class="rb" data-c="base1" data-f="${f}" title="Volver al horario base este día" aria-label="Volver al horario base el ${+f.slice(8)}">↺</button>`:''):'<span class="tag b" title="No está programado: sigue el horario base">Base</span>'}<span class="hh${x.hf?' f':''}" title="${x.hf?'Horas en domingo o festivo: cuentan como jornada dominical':''}">${x.ht?hN(x.ht)+' h':''}</span></div>${fuera?'':tagsDia(x)}${!fuera&&x.hn?`<span class="tag nc" title="Horas entre las 7:00 p. m. y las 6:00 a. m.: llevan recargo nocturno del 35 %${x.dmc?' (además del dominical)':''}">🌙 ${hN(x.hn)} h nocturna${x.hn===1?'':'s'}</span>`:''}`;
  if(fuera)return h+`<div class="ro"><small>${x.bloq?'':x.trabaja?`${x.entrada}–${x.salida}`:x.rem?'Remunerado':'Descansa'}</small></div></div>`;
  if(x.bloq)return h+(edit?`<div class="ro"><small>No se programa: tiene novedad.</small></div>`:'')+'</div>';
  if(!ed)return h+`<div class="ro">${x.trabaja?`<span>${x.entrada}–${x.salida}</span>${ase&&(x.turno||x.rol)?`<small>${[x.turno?(x.turno==='manana_tarde'?'Turno 1':'Turno 2'):'',ROLES[x.rol]].filter(Boolean).join(' · ')}</small>`:''}`:x.rem?'':'<span>Descansa</span>'}${x.nota?`<small title="${esc(x.nota)}">✎ ${esc(x.nota)}</small>`:''}</div></div>`;
  const a=`data-c="dv" data-f="${f}"`,b=`data-c="d" data-f="${f}"`;
  h+=tg2('tr',a,'trabaja',OPT_WC,vW(x),'Trabaja, descansa o remunerado');
  if(x.trabaja){
    if(ase)h+=tg2('tu',a,'turno',OPT_T,x.turno,'Turno')+tg2('ro2',a,'rol',OPT_RC,x.rol,'Rol');
    h+=`<label class="fx">Entra<input type="time" ${b} data-k="entrada" value="${x.entrada}"></label><label class="fx">Sale<input type="time" ${b} data-k="salida" value="${x.salida}"></label>`;}
  return h+'</div>';}
function calendario(id,edit){const fs=fechas(),ss=semanas(id);let h=`<div class="cal">${DS.map(d=>`<div class="ch">${d}</div>`).join('')}<div class="ch chs">Semana</div>`;
  for(let i=0;i<fs.length;i+=7){h+=fs.slice(i,i+7).map(f=>celda(id,f,edit)).join('');const s=ss[i/7],pc=Math.min(100,s.j?(s.t+s.tr)/s.j*100:0);
    h+=C.mio?`<div class="sem"><b>${hN(s.t+s.tf)} h</b><span>en la semana</span>${s.tr?`<span class="rm">+${hN(s.tr)} h remuneradas</span>`:''}${s.tf?`<span class="fe">${hN(s.tf)} h dominicales</span>`:''}${s.tn?`<span class="nc">${hN(s.tn)} h nocturnas</span>`:''}</div>`
      :`<div class="sem${s.supera?' mal':''}" title="Horas ordinarias de la semana (trabajadas y remuneradas) frente a la jornada del cargo"><b>${hN(s.t+s.tr)} h</b><span>de ${hN(s.j)} h</span><div class="bar"><i style="width:${pc}%"></i></div>${s.tr?`<span class="rm" title="Trabajadas: ${hN(s.t)} h. Por los días remunerados se abonan las horas que faltan para la jornada.">${hN(s.t)} trabajadas + ${hN(s.tr)} remuneradas</span>`:''}${s.supera?`<span class="tag w">+${hN(s.t-s.j)} h extra</span>`:''}${s.tf?`<span class="fe">+${hN(s.tf)} h dominical</span>`:''}${s.tn?`<span class="nc" title="Entre las 7:00 p. m. y las 6:00 a. m.: recargo nocturno del 35 %">${hN(s.tn)} h nocturnas</span>`:''}${s.sinDesc?'<span class="tag w">Sin descanso</span>':''}</div>`;}
  return h+'</div>';}
const leyenda=()=>`<div class="ley"><span><i style="background:var(--t1)"></i>Turno 1</span><span><i style="background:var(--t2)"></i>Turno 2</span><span><i style="border:1px dashed #999"></i>Sigue el horario base</span><span><i style="background:var(--fef);border:1px solid #F2B45A"></i>Domingo o festivo trabajado (cuenta como dominical)</span><span><i style="background:var(--rmf);border:1px solid var(--rm)"></i>Remunerado (cuenta en la jornada)</span><span><i style="background:var(--nvf)"></i>Novedad</span><span>🌙 Horas nocturnas: de 7:00 p. m. a 6:00 a. m., recargo del 35 %</span></div>`;
function vMes(){const v=visibles();if(!v.some(e=>e.id===C.sel))C.sel=v.length?v[0].id:null;const e=empDe(C.sel);
  let h=`<div class="thbar">${C.seg}<span class="sp"></span>${btnFest()}${navMes()}</div><div class="panel">`;
  if(!C.emp.length)return root(h+'<div class="vacio">No hay personas con cargo de Comercial y logística. Asigna los cargos en “Equipo y jerarquía”.</div></div>');
  h+=`<div class="cbar">${filtroCargo()}${visibles().length?selPersona():''}${e?`<span class="inf">${esc(nomCargo(e))} · jornada de ${hN(jornada(e))} h por semana</span>`:''}
    ${C.edita?'':'<p class="nota">Solo el coordinador de procesos puede editar los horarios.</p>'}</div>`;
  if(e){const al=alertasDe(e.id),tm=totMes(e.id),ss=semanas(e.id).filter(s=>s.fin>=C.mes+'-01'&&s.ini<=finMes(C.mes)),sup=ss.filter(s=>s.supera).length;
    h+=`<div class="kp"><div><small>Horas ordinarias del mes</small><b>${hN(tm.o)} h</b></div><div class="rm"><small>Horas remuneradas (festivos y días dados)</small><b>${hN(tm.r)} h</b></div><div class="f"><small>Horas dominicales (domingos y festivos)</small><b>${hN(tm.f)} h</b></div><div class="nc" title="Entre las 7:00 p. m. y las 6:00 a. m. llevan recargo nocturno del 35 %"><small>Horas con recargo nocturno</small><b>${hN(tm.noc)} h</b>${tm.nd?`<small>${hN(tm.n2)} en días hábiles · ${hN(tm.nd)} en domingos y festivos</small>`:''}</div>
      <div class="${sup?'w':''}"><small>Semanas sobre la jornada</small><b>${sup}</b></div><div><small>Días programados · con novedad</small><b>${tm.p} · ${tm.n}</b></div></div>
      ${al.length?`<details class="alr"${al.length<=3?' open':''}><summary>⚠ ${al.length} alerta${al.length>1?'s':''} en el mes</summary>${al.map(t=>`<div>${esc(t)}</div>`).join('')}</details>`:''}
      ${leyenda()}${calendario(e.id,C.edita)}${C.edita?panelAplicar(e):''}`;}
  else h+='<div class="vacio">No hay personas con ese cargo.</div>';
  root(h+'</div>');}
/* Aplicar lo mismo a varios días del mes */
function panelAplicar(e){if(!C.ap.entrada&&!C.ap.salida){const d=porDefecto(e,C.mes+'-01');C.ap.entrada=d.entrada;C.ap.salida=d.salida;C.ap.alm=d.alm;}
  const A=C.ap,ase=esAsesor(e),fs=delMes(),pad=dow(fs[0])-1,n=A.picks.length,hh=A.trabaja?horas(A.entrada,A.salida,A.alm):0,a='data-c="apb"';
  return `<div class="ap"><h3>Aplicar a varios días</h3><p class="n" style="margin:0">1. Define el horario. 2. Marca los días. 3. Aplica.</p><div class="pasos"><div>
   <div class="ptit">Horario</div><div class="frm">${tg2('tr',a,'trabaja',OPT_W,A.trabaja?'1':A.rem?'rem':'0','Trabaja, descansa o remunerado')}</div>
   ${A.trabaja?`${ase?`<div class="frm" style="margin-top:10px"><label>Turno${tg2('tu',a,'turno',OPT_T,A.turno,'Turno')}</label><label>Rol${tg2('ro2',a,'rol',OPT_R,A.rol,'Rol')}</label></div>`:''}
   <div class="frm" style="margin-top:10px"><label>Entra<input type="time" data-c="ap" data-k="entrada" value="${A.entrada}"></label><label>Sale<input type="time" data-c="ap" data-k="salida" value="${A.salida}"></label>
   <label>Almuerzo (min)<input type="number" min="0" max="240" step="5" data-c="ap" data-k="alm" value="${A.alm}"></label></div>
   <p class="n" style="margin:10px 0 0"><b id="apH" style="color:var(--azul);font-size:16px">${hN(hh)} h</b> por día</p>`:''}</div>
   <div><div class="ptit">Días de ${esc(MES[+C.mes.slice(5,7)-1])}</div><div class="mini" role="group" aria-label="Días del mes">${DS.map(d=>`<span>${d.slice(0,2)}</span>`).join('')}${'<i></i>'.repeat(pad)}${fs.map(f=>{const x=efDia(e.id,f);return `<button type="button" data-c="pk" data-f="${f}" aria-pressed="${A.picks.includes(f)}" class="${x.fest?'f':''} ${x.bloq?'nv':''}" ${x.bloq?'disabled':''} title="${esc([x.fest,x.nov.map(n=>n.texto).join(', ')].filter(Boolean).join(' · '))}">${+f.slice(8)}</button>`;}).join('')}</div>
   <div class="atj"><button type="button" data-c="pks" data-v="lv">Lunes a viernes</button><button type="button" data-c="pks" data-v="ls">Lunes a sábado</button><button type="button" data-c="pks" data-v="6">Sábados</button><button type="button" data-c="pks" data-v="7">Domingos</button><button type="button" data-c="pks" data-v="todo">Todo el mes</button><button type="button" data-c="pks" data-v="no">Ninguno</button></div>
   <label class="n" style="display:flex;gap:6px;align-items:center;margin:10px 0 0"><input type="checkbox" data-c="ap-f" ${A.fest?'checked':''}> Incluir festivos en los atajos</label></div></div>
   <div class="bar" style="margin-top:12px"><button type="button" class="primary" data-c="aplicar" ${n?'':'disabled'}>Aplicar a ${n} día${n===1?'':'s'}</button><button type="button" data-c="abase" ${n?'':'disabled'}>Volver al horario base</button><span class="n" style="margin:0">Los días con novedad no se cambian.</span></div></div>`;}
function tablaEq(L,ase){const fs=delMes();
  let h=`<div class="scroll eqw"><table class="eq"><thead><tr><th class="nm">Persona</th>${fs.map(f=>`<th class="${festivo(f)?'fs':''} ${dow(f)===7?'dom':''}" title="${esc(festivo(f)||'')}">${DS[dow(f)-1].slice(0,2)}<br>${+f.slice(8)}</th>`).join('')}<th>Ordin.</th><th title="Horas remuneradas: festivos no trabajados y días dados">Remun.</th><th title="Horas en domingos y festivos">Domin.</th><th title="Horas entre las 7:00 p. m. y las 6:00 a. m. (recargo nocturno del 35 %)">Noct.</th><th>Alertas</th></tr></thead><tbody>`;
  L.forEach(e=>{const al=alertasDe(e.id).length,tm=totMes(e.id);h+=`<tr><td class="nm">${esc(nombre(e))}<small>${esc(nomCargo(e))}</small></td>${fs.map(f=>{const x=efDia(e.id,f),bn=x.nov.find(n=>n.bloquea);
      if(bn){const Lt={vacaciones:'V',incapacidad:'I',licencia:'L',permiso:'P'}[bn.tipo]||'N';return `<td class="nv${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="${esc(bn.texto)}">${Lt}</td>`;}
      if(!x.trabaja)return x.rem?`<td class="d rm${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="Remunerado: no se trabaja, cuenta en la jornada">R</td>`:`<td class="d${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="Descansa">·</td>`;
      const c=x.turno==='tarde_noche'?'t2':x.turno==='manana_tarde'?'t1':'t0';
      return `<td class="${c}${x.fest?' f':''}" data-c="ir" data-v="${e.id}" title="${esc(`${x.entrada}–${x.salida}${x.turno?' · '+TURNOS[x.turno]:''}${x.rol?' · '+ROLES[x.rol]:''}${x.fest?' · festivo (dominical)':x.dom&&x.trabaja?' · domingo (dominical)':''}`)}">${ase?(x.rol==='clientes'?'C':x.rol==='leads'?'L':x.rol==='hibrido'?'H':'✓'):'✓'}</td>`;}).join('')}
      <td class="tot">${hN(tm.o)} h</td><td class="tot">${tm.r?hN(tm.r)+' h':'—'}</td><td class="tot fe">${tm.f?hN(tm.f)+' h':'—'}</td><td class="tot nc" title="${tm.nd?esc(hN(tm.n2)+' h en días hábiles · '+hN(tm.nd)+' h en domingos y festivos'):''}">${tm.noc?hN(tm.noc)+' h':'—'}</td><td class="tot" style="color:${al?'var(--mal)':'var(--gris)'}">${al||'—'}</td></tr>`;});
  const cnt=(f,fn)=>L.filter(e=>{const x=efDia(e.id,f);return !x.bloq&&x.trabaja&&fn(e,x);}).length;
  h+=`<tr class="cob"><td class="nm">Trabajan</td>${fs.map(f=>`<td>${cnt(f,()=>true)}</td>`).join('')}<td></td><td></td><td></td><td></td><td></td></tr>`;
  if(ase)Object.entries(ROLES).forEach(([k,t])=>{const usa=fs.some(f=>cnt(f,(e,x)=>x.rol===k)>0);
    h+=`<tr class="cob"><td class="nm">En ${t}</td>${fs.map(f=>{const n=cnt(f,(e,x)=>x.rol===k),lab=usa&&dow(f)<7&&!festivo(f);return `<td class="${!n&&lab?'cero':''}" title="${!n&&lab?'Nadie en '+t+' este día':''}">${n}</td>`;}).join('')}<td></td><td></td><td></td><td></td><td></td></tr>`;});
  return h+'</tbody></table></div>';}
function vEquipo(){
  let h=`<div class="thbar">${C.seg}<span class="sp"></span>${btnFest()}${navMes()}</div><div class="panel"><h2>Equipo · ${esc(nomMes(C.mes))}</h2><p class="sub">Cada fila es una persona y cada columna un día. Toque un día para abrir el calendario de la persona.</p>`;
  if(!C.emp.length)return root(h+'<div class="vacio">No hay personas con cargo de Comercial y logística.</div></div>');
  h+=`<div class="cbar">${filtroCargo()}</div><div class="ley"><span><i style="background:var(--t1f);border:1px solid var(--t1)"></i>Turno 1</span><span><i style="background:var(--t2f);border:1px solid var(--t2)"></i>Turno 2</span><span><b>C</b> Clientes · <b>L</b> Leads · <b>H</b> Híbrido · <b>✓</b> trabaja</span><span><b>·</b> descansa · <b>R</b> remunerado</span><span><i style="background:var(--nvf)"></i>V vacaciones · I incapacidad · L licencia · P permiso</span><span><i style="box-shadow:inset 0 0 0 2px #F2B45A"></i>Festivo</span><span><i style="background:#FDECEA"></i>Sin nadie en un rol</span></div>`;
  const G=grupos();if(!G.length)h+='<div class="vacio">No hay personas con ese cargo.</div>';
  G.forEach(([t,L],i)=>{h+=`<div class="grp">${t}</div>`+tablaEq(L,i===0&&esAsesor(L[0]));});
  root(h+'</div>');}
const btnFest=()=>C.edita?`<button type="button" data-c="festivos" title="Los asesores eligen por turnos el domingo o festivo que trabajan, en orden de comisión">Festivos de ${esc(nomMes(C.mes).split(' ')[0].toLowerCase())}</button>`:'';
function vMio(){const e=C.emp[0];
  let h=`<div class="panel"><div class="bar"><h2 style="margin:0">Mi horario</h2><span class="sp"></span>${navMes()}</div>`;
  if(!e)return root(h+'<p class="n">Tu usuario no está vinculado a un empleado de Talento humano. Pídele al coordinador que te agregue.</p></div>');
  const tm=totMes(e.id);
  h+=`<p class="sub">${esc(e.cargo||'')} · jornada de ${hN(jornada(e))} h por semana. Los días con borde punteado siguen tu horario base.</p>
    <div class="kp"><div><small>Horas del mes</small><b>${hN(tm.o)} h</b></div><div class="rm"><small>Horas remuneradas</small><b>${hN(tm.r)} h</b></div><div class="f"><small>Horas dominicales</small><b>${hN(tm.f)} h</b></div><div class="nc"><small>Horas nocturnas (7 p. m. a 6 a. m.)</small><b>${hN(tm.noc)} h</b></div><div><small>Días con novedad</small><b>${tm.n}</b></div></div>
    <div id="thfest"></div>${leyenda()}${calendario(e.id,false)}`;
  root(h+'</div>');if(window.THFEST)window.THFEST.mio(C.mes,()=>{C.cargado=null;mio();});}
function pintar(){if(C.mio)return vMio();return C.modo==='equipo'?vEquipo():vMes();}
async function abrir(modo,seg){C.mio=false;C.modo=modo;C.seg=seg||'';
  if(!$('thcal'))$('vista').innerHTML='<p class="n">Cargando…</p>';
  try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión.</div>';return;}
  pintar();}
async function mio(){C.mio=true;if(C.cargado!==C.mes+'m'){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar tu horario.</div>';return;}}pintar();}

/* ===== guardar ===== */
const fila=(id,f,x)=>({empleado_id:id,fecha:f,trabaja:!!x.trabaja,remunerado:!x.trabaja&&!!x.rem,turno:x.trabaja?(x.turno||null):null,rol:x.trabaja?(x.rol||null):null,entrada:x.trabaja?(x.entrada||null):null,salida:x.trabaja?(x.salida||null):null,
  almuerzo_inicio:x.trabaja?(x.alm_ini||null):null,almuerzo_min:x.trabaja?Math.max(0,Math.min(240,Number(x.alm)||0)):0,nota:x.nota||null,actualizado_por:T.yo.id,actualizado_en:new Date().toISOString()});
function porDefecto(e,f){const b=baseDe(e.id,f);if(b&&b.trabaja&&b.entrada)return {entrada:hT(b.entrada),salida:hT(b.salida),alm:Number(b.almuerzo_min)||0};
  const c=cargoDe(e.cargo_id);if(c&&c.entrada&&c.salida)return {entrada:hT(c.entrada),salida:hT(c.salida),alm:Number(c.almuerzo_min)||60};return {entrada:'07:00',salida:'16:24',alm:60};}
async function guardar(filas){const y=window.scrollY;await q(sb.from('th_semana_dia').upsert(filas,{onConflict:'empleado_id,fecha'}));
  filas.forEach(r=>{C.dias=C.dias.filter(d=>!(d.empleado_id===r.empleado_id&&d.fecha===r.fecha));C.dias.push(r);});pintar();window.scrollTo(0,y);}
async function cambiarDia(f,k,val){const e=empDe(C.sel);if(!e||!C.edita)return;const x=efDia(e.id,f);if(x.bloq)return;
  const n={trabaja:x.trabaja,rem:x.remM,turno:x.turno,rol:x.rol,entrada:x.entrada,salida:x.salida,alm_ini:x.alm_ini,alm:x.alm,nota:x.nota};
  if(k==='trabaja'){n.trabaja=val==='1';n.rem=val==='rem';if(n.trabaja&&(!n.entrada||!n.salida))Object.assign(n,porDefecto(e,f));}else n[k]=val;
  if(n.trabaja&&(!n.entrada||!n.salida))return aviso('Indica la hora de entrada y de salida.',true);
  try{await guardar([fila(e.id,f,n)]);}catch(err){pintar();}}
function marcar(v){const e=empDe(C.sel),fs=delMes();
  const ok=f=>v==='todo'||(v==='lv'&&dow(f)<=5)||(v==='ls'&&dow(f)<=6)||String(dow(f))===v;
  C.ap.picks=v==='no'?[]:fs.filter(f=>ok(f)&&!(e&&efDia(e.id,f).bloq)&&(C.ap.fest||!festivo(f)));}
async function aplicar(){const e=empDe(C.sel),A=C.ap;if(!e||!A.picks.length)return;
  if(A.trabaja&&(!A.entrada||!A.salida))return aviso('Indica la hora de entrada y de salida.',true);
  const dias=A.picks.filter(f=>!efDia(e.id,f).bloq),omit=A.picks.length-dias.length;
  if(!dias.length)return aviso('Los días marcados tienen novedad.',true);
  try{await guardar(dias.map(f=>fila(e.id,f,{trabaja:A.trabaja,rem:!!A.rem,turno:A.turno,rol:A.rol,entrada:A.entrada,salida:A.salida,alm_ini:A.alm_ini,alm:A.alm,nota:''})));
    A.picks=[];pintar();aviso(`Se aplicó a ${dias.length} día${dias.length>1?'s':''}${omit?` (se omitieron ${omit} con novedad)`:''}.`);}catch(err){}}
async function aBase(fs){const e=empDe(C.sel);if(!e)return;const L=fs.filter(f=>progDe(e.id,f));if(!L.length){aviso('Esos días ya siguen el horario base.');return;}
  try{await q(sb.from('th_semana_dia').delete().eq('empleado_id',e.id).in('fecha',L));C.dias=C.dias.filter(d=>!(d.empleado_id===e.id&&L.includes(d.fecha)));C.ap.picks=C.ap.picks.filter(f=>!L.includes(f));pintar();
    aviso(L.length===1?'El día volvió al horario base.':`${L.length} días volvieron al horario base.`);}catch(err){}}

/* ===== eventos (solo dentro del calendario) ===== */
$('vista').addEventListener('click',async ev=>{const b=ev.target.closest('#thcal [data-c]');if(!b||b.tagName==='INPUT'||b.tagName==='SELECT')return;const c=b.dataset.c,v=b.dataset.v;
  if(c==='mes'){C.mes=v==='0'?hoyCO().slice(0,7):movMes(C.mes,+v);C.ap.picks=[];C.mio?mio():abrir(C.modo,C.seg);}
  else if(c==='sel'){C.sel=v;C.ap.picks=[];pintar();}
  else if(c==='fc'){C.fc=v||'';C.ap.picks=[];pintar();}
  else if(c==='ir'){C.sel=v;C.modo='mes';if(window.NOMINA&&window.NOMINA.modo)window.NOMINA.modo('mes');else pintar();}
  else if(c==='dv'){const k=b.dataset.k;cambiarDia(b.dataset.f,k,k!=='trabaja'&&b.getAttribute('aria-pressed')==='true'?'':v);}
  else if(c==='apb'){const k=b.dataset.k;if(k==='trabaja'){C.ap.trabaja=v==='1';C.ap.rem=v==='rem';}else C.ap[k]=C.ap[k]===v?'':v;pintar();}
  else if(c==='base1')aBase([b.dataset.f]);
  else if(c==='pk'){const f=b.dataset.f,i=C.ap.picks.indexOf(f);if(i<0)C.ap.picks.push(f);else C.ap.picks.splice(i,1);pintar();}
  else if(c==='pks'){marcar(v);pintar();}
  else if(c==='aplicar')aplicar();
  else if(c==='festivos'){if(window.THFEST)window.THFEST.coord(C.mes,()=>{C.cargado=null;abrir(C.modo,C.seg);});}
  else if(c==='abase')aBase(C.ap.picks.slice());});
$('vista').addEventListener('change',ev=>{const el=ev.target.closest('#thcal [data-c]');if(!el)return;const c=el.dataset.c;
  if(c==='fc'){C.fc=el.value||'';C.ap.picks=[];pintar();return;}
  if(c==='sel'){C.sel=el.value;C.ap.picks=[];pintar();return;}
  if(c==='d')cambiarDia(el.dataset.f,el.dataset.k,el.value);
  else if(c==='ap'){C.ap[el.dataset.k]=el.value;const s=document.querySelector('#thcal #apH');if(s)s.textContent=hN(horas(C.ap.entrada,C.ap.salida,C.ap.alm))+' h';}
  else if(c==='ap-f'){C.ap.fest=el.checked;}});

return {abrir,mio,recargar:()=>{C.cargado=null;},festivo};
})();
