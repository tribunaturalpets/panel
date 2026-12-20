/* Talento humano: Informes (los mismos del panel de expedientes, más horas extras) y Ajustes. */
window.THINF=(function(){
const css=document.createElement('style');css.textContent=`
.inf{display:grid;grid-template-columns:280px minmax(0,1fr);gap:14px;align-items:start}
@media(max-width:900px){.inf{grid-template-columns:1fr}}
.inflist{display:flex;flex-direction:column;gap:2px;padding:8px!important}
.inflist button{display:block;text-align:left;border:0;background:none;padding:9px 10px;border-radius:10px;cursor:pointer;font:inherit}
.inflist button:hover{background:#f6f4fa}.inflist button[aria-current="true"]{background:var(--azulf);color:var(--azul)}
.inflist button b{display:block;font-size:14px}.inflist button small{display:block;color:var(--gris);font-size:12.5px;margin-top:1px}
.infres{display:grid;grid-template-columns:auto auto;gap:4px 18px;justify-content:start;font-size:14px;margin:0 0 12px}.infres dd{margin:0;font-weight:600}
.ajgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;align-items:start}
`;document.head.appendChild(css);

const A=()=>window.THPANEL.api;
const R={ok:false,novs:[],docs:[],cargos:[],extras:[],rep:'planta',p:{dias:90,desde:'',hasta:'',tipo:'',anio:+hoyCO().slice(0,4),mes:+hoyCO().slice(5,7)-1}};
async function cargar(){if(!window.THPANEL.api.P.ok)await A().cargar();
  const [n,d,c,x]=await Promise.all([q(sb.from('th_novedades').select('*')),q(sb.from('th_documentos').select('empleado_id,categoria,vence')),q(sb.from('th_cargos').select('*').order('nombre')),q(sb.from('th_extras').select('*'))]);
  R.novs=n||[];R.docs=d||[];R.cargos=c||[];R.extras=x||[];R.ok=true;}
const dmy=f=>f?fCorta(String(f).slice(0,10)):'';
const act=()=>A().activos();
const cargoN=e=>(cargoDe(e.cargo_id)||{}).nombre||e.cargo||'';
const jefeN=e=>{const j=empDe(e.jefe_id);return j?nombre(j):(e.jefe_texto||'');};
const porArea=(a,b)=>(a.area||'').localeCompare(b.area||'')||nombre(a).localeCompare(nombre(b),'es');
const cfg=()=>A().P.cfg;
function rowPlanta(e){const c=A().vig(e)||{};return {'Nombres':e.nombres||'','Apellidos':e.apellidos||'','Tipo doc.':e.tipo_doc||'','Documento':e.documento||'','Cargo':cargoN(e),'Área':e.area||'','Jefe inmediato':jefeN(e),'Fecha ingreso':dmy(e.fecha_ingreso),'Antigüedad':antig(e),
  'Tipo contrato':c.tipo||'','Fin contrato':dmy(c.fin),'Renovaciones':c.tipo==='Término fijo'?A().renov(e):'','Salario básico':Number(e.salario)||'','Aux. transporte':A().aplicaAux(e)?Number(cfg().auxTransporte):0,
  'EPS':e.eps||'','AFP':e.afp||'','Cesantías':e.cesantias||'','ARL':e.arl||'','Riesgo ARL':e.riesgo_arl||'','Caja compensación':e.ccf||'','Celular':e.telefono||'','Correo':e.email||'','Municipio':e.ciudad||'',
  'Fecha nacimiento':dmy(e.fecha_nacimiento),'Contacto emergencia':[e.emerg_nombre,e.emerg_parentesco,e.emerg_tel].filter(Boolean).join(' · '),'RH':e.rh||'','Usuario de la app':e.usuario_id?'Sí':'No'};}
const enRango=(f,p)=>(!p.desde||f>=p.desde)&&(!p.hasta||f<=p.hasta);
const cumpl=(k,v)=>{const m=Number(k.meta),x=Number(v);if(v===''||v==null||isNaN(x)||k.meta===''||k.meta==null||isNaN(m))return null;
  if(k.sentido==='menor'){if(x<=m)return 100+(m?Math.min(50,(m-x)/m*100):0);return m===0?0:m/x*100;}if(m===0)return x>=0?100:0;return x/m*100;};
const metaTxt=k=>`${k.sentido==='menor'?'≤':'≥'} ${k.meta===''||k.meta==null?'—':Number(k.meta).toLocaleString('es-CO')} ${k.unidad||''}`.trim();
const TIPO_X={diurna:'Extra diurna',nocturna:'Extra nocturna',dominical_diurna:'Dominical o festiva diurna',dominical_nocturna:'Dominical o festiva nocturna'};
const EST_X={reportada:'Por aprobar',aprobada:'Aprobada',rechazada:'Rechazada'};

const INFORMES=[
 {id:'planta',nombre:'Planta de personal',desc:'Activos con cargo, contrato, salario y seguridad social',build:()=>({rows:act().sort(porArea).map(rowPlanta)})},
 {id:'vencimientos',nombre:'Vencimientos y fechas clave',desc:'Contratos, periodos de prueba y documentos por vencer',params:['dias'],build:p=>{const t=hoyCO(),lim=sumD(t,Number(p.dias)||90),rows=[];
   for(const e of act()){const c=A().vig(e),base={'Empleado':nombre(e),'Cargo':cargoN(e),'Área':e.area||''};
     if(c&&c.fin&&c.fin<=lim)rows.push({'Fecha':c.fin,'Evento':`Fin de contrato (${c.tipo})`,...base,'Preaviso hasta':c.tipo==='Término fijo'?dmy(sumD(c.fin,-30)):'','Renovaciones':c.tipo==='Término fijo'?A().renov(e):''});
     const fp=A().finPrueba(e);if(fp&&fp>=t&&fp<=lim)rows.push({'Fecha':fp,'Evento':'Fin del periodo de prueba',...base,'Preaviso hasta':'','Renovaciones':''});
     for(const d of R.docs.filter(x=>x.empleado_id===e.id&&x.vence&&x.vence<=lim))rows.push({'Fecha':d.vence,'Evento':`Vence ${d.categoria}`,...base,'Preaviso hasta':'','Renovaciones':''});}
   rows.sort((a,b)=>a.Fecha.localeCompare(b.Fecha));rows.forEach(r=>r.Fecha=dmy(r.Fecha));return {rows};}},
 {id:'novedades',nombre:'Novedades por periodo',desc:'Incapacidades, licencias, vacaciones, permisos y demás en un rango',params:['desde','hasta','tipo'],build:p=>{const rows=[];
   for(const n of R.novs){const e=empDe(n.empleado_id);if(!e||(p.tipo&&n.tipo!==p.tipo))continue;if(p.desde&&(n.hasta||n.desde||'')<p.desde)continue;if(p.hasta&&(n.desde||'')>p.hasta)continue;
     rows.push({'Desde':n.desde||'','Hasta':dmy(n.hasta),'Tipo':tipoNov(n.tipo),'Clase':n.subtipo||'','Empleado':nombre(e),'Documento':e.documento||'','Área':e.area||'','Días':Number(n.dias)||'','Valor':Number(n.valor)||'','Cuotas':n.cuotas||'','Detalle':n.descripcion||'','Soporte':n.archivo&&n.archivo.id?'Sí':'No','Registró':n.creado_nombre||''});}
   rows.sort((a,b)=>a.Desde.localeCompare(b.Desde));rows.forEach(r=>r.Desde=dmy(r.Desde));return {rows};}},
 {id:'vacaciones',nombre:'Saldo de vacaciones',desc:'Periodos cumplidos, días disfrutados, pagados en dinero y pendientes',build:()=>({rows:act().map(e=>{const r=resumenTH(e),P=r.P.filter(x=>x.cumplido),
   dis=r.P.reduce((a,x)=>a+x.dis,0),com=r.P.reduce((a,x)=>a+x.com,0),val=V.vac.filter(v=>v.empleado_id===e.id&&v.tipo==='compensadas').reduce((a,v)=>a+(Number(v.valor)||0),0);
   return {'Empleado':nombre(e),'Documento':e.documento||'','Área':e.area||'','Fecha ingreso':dmy(e.fecha_ingreso),'Periodos cumplidos':P.length,'Días causados':P.reduce((a,x)=>a+x.der,0),'Disfrutados':dis,'Pagados en dinero':com,'Valor pagado':val||'',
     'Pendientes (periodos cumplidos)':r.pend,'Periodos con días pendientes':r.nPend,'Próximas vacaciones':r.prox?`${dmy(r.prox.desde)} a ${dmy(r.prox.hasta)}`:''};}).sort((a,b)=>b['Pendientes (periodos cumplidos)']-a['Pendientes (periodos cumplidos)'])})},
 {id:'retiros',nombre:'Retiros y rotación',desc:'Salidas del año, motivos e índice de rotación',params:['anio'],build:p=>{const y=Number(p.anio)||+hoyCO().slice(0,4),ini=`${y}-01-01`,fin=`${y}-12-31`<hoyCO()?`${y}-12-31`:hoyCO();
   const rf=e=>e.estado==='retirado'&&T.ret[e.id]?T.ret[e.id].fecha:null;
   const en=d=>T.emp.filter(e=>e.fecha_ingreso&&e.fecha_ingreso<=d&&!(rf(e)&&rf(e)<=d)).length;
   const ret=T.emp.filter(e=>rf(e)&&rf(e).slice(0,4)===String(y)),ing=T.emp.filter(e=>(e.fecha_ingreso||'').slice(0,4)===String(y)).length,prom=(en(ini)+en(fin))/2;
   return {resumen:[['Año',y],['Ingresos',ing],['Retiros',ret.length],['Promedio de personal',prom.toFixed(1)],['Índice de rotación',(prom?ret.length/prom*100:0).toFixed(1)+' %']],
     rows:ret.map(e=>{const r=T.ret[e.id];return {'Empleado':nombre(e),'Documento':e.documento||'','Cargo':cargoN(e),'Área':e.area||'','Ingreso':dmy(e.fecha_ingreso),'Retiro':dmy(r.fecha),'Antigüedad':antig(e),'Motivo':r.motivo||'',
       ...Object.fromEntries(CHECK_RETIRO.map(([k,l])=>[l,(r.archivos||{})[k]?'Sí, con soporte':r[k]?'Sí':'No']))};})};}},
 {id:'documentos',nombre:'Documentos faltantes',desc:'Qué le falta al expediente de cada persona',build:()=>({rows:act().sort(porArea).map(e=>{const cats=new Set(R.docs.filter(d=>d.empleado_id===e.id).map(d=>d.categoria)),falt=DOCS_REQ.filter(c=>!cats.has(c)),
   sinF=A().P.con.filter(c=>c.empleado_id===e.id&&!c.archivo).length;return {'Empleado':nombre(e),'Área':e.area||'','Completos':`${DOCS_REQ.length-falt.length}/${DOCS_REQ.length}`,'Contratos sin documento firmado':sinF,'Faltan':falt.join(', ')};}).filter(r=>r.Faltan||r['Contratos sin documento firmado'])})},
 {id:'cumpleanos',nombre:'Cumpleaños y aniversarios',desc:'Para celebrar en el mes',params:['mes'],build:p=>{const m=Number(p.mes)+1,y=+hoyCO().slice(0,4),rows=[];
   for(const e of act()){if(e.fecha_nacimiento&&+e.fecha_nacimiento.slice(5,7)===m)rows.push({'Día':+e.fecha_nacimiento.slice(8,10),'Evento':'Cumpleaños','Empleado':nombre(e),'Área':e.area||'','Detalle':`${y-+e.fecha_nacimiento.slice(0,4)} años`});
     if(e.fecha_ingreso&&+e.fecha_ingreso.slice(5,7)===m&&+e.fecha_ingreso.slice(0,4)<y){const n=y-+e.fecha_ingreso.slice(0,4);rows.push({'Día':+e.fecha_ingreso.slice(8,10),'Evento':'Aniversario en ASPM','Empleado':nombre(e),'Área':e.area||'','Detalle':`${n} año${n>1?'s':''}`});}}
   return {rows:rows.sort((a,b)=>a['Día']-b['Día'])};}},
 {id:'preavisos',nombre:'Preavisos de no renovación',desc:'Enviados como evidencia y los que están por enviarse',build:()=>{const rows=[],vistos=new Set(),P=A().P;
   for(const p of P.pre){const e=T.emp.find(x=>(x.exp_id||x.id)===p.empleado_id);vistos.add(p.empleado_id+'|'+p.contrato_id);
     rows.push({'Empleado':e?nombre(e):'','Documento':e?(e.documento||''):'','Cargo':e?cargoN(e):'','Correo':p.email,'Fin del contrato':p.fecha_fin||'','Fecha de envío':dmy(p.enviado_en),'Estado':'Enviado'});}
   for(const e of act()){const c=A().vig(e);if(!c||c.tipo!=='Término fijo'||!c.fin||c.fin<hoyCO()||vistos.has(A().pvId(e,c).join('|')))continue;const ep=A().preaviso(e,c);
     rows.push({'Empleado':nombre(e),'Documento':e.documento||'','Cargo':cargoN(e),'Correo':e.email||'','Fin del contrato':c.fin,'Fecha de envío':dmy(sumD(c.fin,-A().DIAS_PREAVISO)),
       'Estado':ep?({programado:'Programado',excluido:'Excluido (se renueva)',sincorreo:'Sin correo',tarde:'Fuera de plazo'}[ep.k]||ep.k):'Sin envío automático: entregar a mano'});}
   rows.sort((a,b)=>String(b['Fin del contrato']).localeCompare(String(a['Fin del contrato'])));rows.forEach(r=>r['Fin del contrato']=dmy(r['Fin del contrato']));return {rows};}},
 {id:'disciplinario',nombre:'Historia disciplinaria',desc:'Llamados de atención y procesos con sus etapas',params:['desde','hasta'],build:p=>{const rows=[];
   for(const d of A().P.disc){const e=empDe(d.empleado_id);if(!e)continue;const f=d.fecha_hechos||d.fecha||'';if(!enRango(f,p))continue;
     rows.push({'Fecha hechos':f,'Empleado':nombre(e),'Documento':e.documento||'','Área':e.area||'','Cargo':cargoN(e),'Registro':d.clase==='proceso'?'Proceso disciplinario':'Llamado de atención '+String(d.modalidad||'').toLowerCase(),'Gravedad':d.gravedad||'','Hechos o motivo':d.hechos||d.motivo||'','Faltas':d.faltas||'',
       'Citación':d.citacion?dmy(d.citacion.fecha):'','Diligencia':d.citacion?dmy(d.citacion.fechaDescargos):'','Días hábiles de plazo':d.citacion?A().habiles(d.citacion.fecha,d.citacion.fechaDescargos):'','Descargos':d.descargos?dmy(d.descargos.fecha)+' · '+(d.descargos.asistio||''):'',
       'Decisión':d.decision?d.decision.resultado:'','Días suspensión':d.decision&&d.decision.dias?Number(d.decision.dias):'','Fecha decisión':d.decision?dmy(d.decision.fecha):'','Notificación':d.notificacion?dmy(d.notificacion.fecha)+' · '+(d.notificacion.medio||''):'','Recurso':d.recurso?(d.recurso.resultado||''):'','Estado':window.THPANEL.estadoDisc(d).txt});}
   rows.sort((a,b)=>b['Fecha hechos'].localeCompare(a['Fecha hechos']));rows.forEach(r=>r['Fecha hechos']=dmy(r['Fecha hechos']));return {rows};}},
 {id:'extras',nombre:'Horas extras por periodo',desc:'Reportes de horas extras con su estado y quién las reportó',params:['desde','hasta'],build:p=>{const rows=R.extras.filter(x=>enRango(x.fecha,p)).map(x=>{const e=empDe(x.empleado_id)||{};
   return {'Fecha':x.fecha,'Empleado':nombre(e),'Cargo':cargoN(e),'Área':e.area||'','Horas':Number(x.horas),'Tipo':TIPO_X[x.tipo]||x.tipo,'Motivo':x.motivo||'','Reportó':x.reportado_nombre||'','Estado':EST_X[x.estado]||x.estado,'Nota de revisión':x.nota_revision||''};}).sort((a,b)=>b.Fecha.localeCompare(a.Fecha));
   const sum=k=>rows.filter(r=>r.Estado===k).reduce((a,r)=>a+r.Horas,0);rows.forEach(r=>r.Fecha=dmy(r.Fecha));
   return {resumen:[['Horas aprobadas',hN(sum('Aprobada'))],['Por aprobar',hN(sum('Por aprobar'))],['Rechazadas',hN(sum('Rechazada'))]],rows};}},
 {id:'tallas',nombre:'Tallas de dotación',desc:'Camisa, pantalón y calzado de quienes reciben dotación',build:()=>({rows:act().sort(porArea).map(e=>({'Empleado':nombre(e),'Documento':e.documento||'','Área':e.area||'','Cargo':cargoN(e),'Recibe dotación':A().aplicaAux(e)?'Sí':'No','Camisa':e.talla_camisa||'','Pantalón':e.talla_pantalon||'','Calzado':e.talla_calzado||''}))})},
 {id:'manuales',nombre:'Manuales de funciones',desc:'Cargos, quién los ocupa y estado de su perfil',build:()=>({rows:R.cargos.slice().sort((a,b)=>(a.area||'').localeCompare(b.area||'')||(a.nombre||'').localeCompare(b.nombre||'')).map(c=>{
   const fn=String(c.funciones||'').split('\n').map(s=>s.trim()).filter(Boolean);return {'Cargo':c.nombre||'','Área':c.area||'','Reporta a':c.reporta_a||'','Versión':c.version||'','Actualizado':dmy(c.fecha_actualizacion),'Personas':act().filter(e=>e.cargo_id===c.id).map(nombre).join(', '),
     'Manual PDF':c.manual&&c.manual.id?'Sí':'No','N.º funciones':fn.length,'N.º KPI':(c.kpis||[]).length,'Jornada semanal (h)':c.jornada_semanal??'','Objetivo':c.objetivo||'','Funciones':fn.join(' | '),'Requisitos':c.requisitos||''};})})},
 {id:'kpi',nombre:'Resultados de KPI',desc:'Resultados y cumplimiento por cargo y persona',params:['desde','hasta'],build:p=>{const rows=[];
   for(const c of R.cargos)for(const m of (c.mediciones||[])){const k=(c.kpis||[]).find(x=>x.id===m.kpiId);if(!k)continue;const per=String(m.periodo||'');if(p.desde&&per<p.desde.slice(0,per.length))continue;if(p.hasta&&per>p.hasta.slice(0,per.length))continue;
     const pc=cumpl(k,m.valor),e=empDe(m.empleadoId)||T.emp.find(x=>x.exp_id===m.empleadoId);
     rows.push({'Periodo':per,'Frecuencia':k.frecuencia||'','Cargo':c.nombre,'Área':c.area||'','Indicador':k.nombre,'Medido a':m.empleadoId?(e?nombre(e):'Persona retirada'):'Todo el cargo','Meta':metaTxt(k),'Resultado':Number(m.valor),'Unidad':k.unidad||'','Cumplimiento %':pc==null?'':Math.round(Math.min(pc,150)),'Estado':pc==null?'':pc>=100?'Cumple':pc>=80?'En riesgo':'No cumple','Observación':m.nota||''});}
   rows.sort((a,b)=>b.Periodo.localeCompare(a.Periodo)||a.Cargo.localeCompare(b.Cargo));return {rows};}},
 {id:'alertas',nombre:'Alertas abiertas',desc:'Todo lo pendiente, ordenado por urgencia',build:()=>({rows:A().todas().map(a=>({'Urgencia':{crit:'Urgente',warn:'Atención',info:'Pendiente'}[a.n],'Alerta':a.tipo,'Empleado':nombre(a.e),'Área':a.e.area||'','Fecha':dmy(a.fecha),'Detalle':a.txt}))})},
];
function ctl(k){const p=R.p;
  if(k==='dias')return `<label>Próximos días<select data-p="dias">${[30,60,90,180,365].map(n=>`<option${n==p.dias?' selected':''}>${n}</option>`).join('')}</select></label>`;
  if(k==='desde')return `<label>Desde<input type="date" data-p="desde" value="${p.desde}"></label>`;
  if(k==='hasta')return `<label>Hasta<input type="date" data-p="hasta" value="${p.hasta}"></label>`;
  if(k==='tipo'){const ts=[...new Set(R.novs.map(n=>n.tipo))].sort((a,b)=>tipoNov(a).localeCompare(tipoNov(b),'es'));return `<label>Tipo<select data-p="tipo"><option value="">Todas</option>${ts.map(t=>`<option value="${esc(t)}"${t===p.tipo?' selected':''}>${esc(tipoNov(t))}</option>`).join('')}</select></label>`;}
  if(k==='anio'){const y=+hoyCO().slice(0,4);return `<label>Año<select data-p="anio">${[y,y-1,y-2,y-3].map(n=>`<option${n==p.anio?' selected':''}>${n}</option>`).join('')}</select></label>`;}
  if(k==='mes')return `<label>Mes<select data-p="mes">${A().MESES.map((m,i)=>`<option value="${i}"${i==p.mes?' selected':''}>${m}</option>`).join('')}</select></label>`;return '';}
const dinero=c=>/Salario|Aux\.|Valor/.test(c);
function vInformes(){const I=INFORMES.find(r=>r.id===R.rep)||INFORMES[0],out=I.build(R.p),rows=out.rows,cols=rows.length?Object.keys(rows[0]):[];
  $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Informes</h2><span class="sp"></span><button type="button" data-a="inf-todo">Descargar informe completo</button></div>
  <div class="inf"><div class="panel inflist" role="list">${INFORMES.map(r=>`<button type="button" data-a="inf-ver" data-id="${r.id}" aria-current="${r.id===I.id}"><b>${esc(r.nombre)}</b><small>${esc(r.desc)}</small></button>`).join('')}</div>
  <div class="panel" style="min-width:0"><div class="thbar" style="margin-top:0"><div><h3 style="margin:0">${esc(I.nombre)}</h3><span class="n" style="margin:0">${rows.length} registro${rows.length===1?'':'s'} · generado ${fCorta(hoyCO())}</span></div><span class="sp"></span><button type="button" class="primary" data-a="inf-xlsx">Descargar Excel</button></div>
    ${(I.params||[]).length?`<div class="thgrid" id="infPar" style="margin-bottom:12px">${I.params.map(ctl).join('')}</div>`:''}
    ${out.resumen?`<dl class="infres">${out.resumen.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}
    ${rows.length?`<div class="scroll"><table class="tbl"><thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,100).map(r=>`<tr>${cols.map(c=>`<td class="${typeof r[c]==='number'?'num':''}">${esc(typeof r[c]==='number'&&dinero(c)?cop(r[c]):r[c])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${rows.length>100?'<p class="n">Vista previa de 100 filas. El Excel trae todas.</p>':''}`
      :'<div class="vacio"><b>Sin registros</b><br>No hay datos para este informe con los filtros elegidos.</div>'}</div></div>`;
  const pp=$('infPar');if(pp)pp.addEventListener('change',ev=>{const k=ev.target.dataset.p;if(!k)return;R.p[k]=ev.target.value;vInformes();});}
function hoja(titulo,rows,resumen){const head=[[cfg().empresa||'Alimentos Saludables para Mascotas S.A.S.'],[titulo],['Generado: '+fCorta(hoyCO())],[]];if(resumen){resumen.forEach(r=>head.push(r));head.push([]);}
  const ws=XLSX.utils.aoa_to_sheet(head),data=rows.length?rows:[{'Resultado':'Sin registros'}];XLSX.utils.sheet_add_json(ws,data,{origin:'A'+(head.length+1)});
  const cols=Object.keys(data[0]);ws['!cols']=cols.map(c=>({wch:Math.min(48,Math.max(c.length+2,...data.map(r=>String(r[c]??'').length+1)))}));return ws;}
function libro(nombre,hojas){if(!window.XLSX){aviso('No cargó el generador de Excel. Recargue la página.',true);return;}const wb=XLSX.utils.book_new(),usados=new Set();
  hojas.forEach(h=>{let n=h.nombre.replace(/[\\/?*[\]:]/g,'').slice(0,31),i=2;while(usados.has(n))n=n.slice(0,28)+' '+i++;usados.add(n);XLSX.utils.book_append_sheet(wb,hoja(h.titulo,h.rows,h.resumen),n);});
  XLSX.writeFile(wb,nombre);aviso('Excel descargado.');}

/* ===== Ajustes ===== */
const TABLAS=[['th_empleados','Empleados'],['th_contratos','Contratos'],['th_documentos','Documentos'],['th_novedades','Novedades'],['th_vacaciones','Vacaciones'],['th_disciplinarios','Disciplinario'],['th_retiros','Retiros'],['th_cargos','Cargos'],['th_horarios','Horario base'],['th_semana_dia','Programación semanal'],['th_extras','Horas extras']];
function vAjustes(){const c=cfg(),y=hoyCO().slice(0,4);
  $('vista').innerHTML=`<div class="thbar"><h2 class="saludo" style="margin:0">Ajustes</h2></div><div class="ajgrid">
  <form class="panel" id="ajForm"><h3 style="margin-top:0">Parámetros ${y}</h3><div class="thgrid">
    <label>Salario mínimo (SMMLV)<input type="number" name="smmlv" min="0" step="1" required value="${esc(c.smmlv)}"><small class="thsub">Sirve para la dotación y el auxilio de transporte (hasta 2 SMMLV).</small></label>
    <label>Auxilio de transporte<input type="number" name="auxTransporte" min="0" step="1" required value="${esc(c.auxTransporte)}"></label>
    <label>Avisar renovaciones con<input type="number" name="diasAlerta" min="5" max="120" required value="${esc(c.diasAlerta)}"><small class="thsub">días de anticipación al preaviso, en el Panel.</small></label>
    <label>Razón social en informes<input name="empresa" required value="${esc(c.empresa||'')}"></label></div>
    <div class="thbar"><span class="sp"></span><button class="primary" type="submit">Guardar parámetros</button></div></form>
  <div class="panel"><h3 style="margin-top:0">Datos</h3><dl class="pnkv">${TABLAS.slice(0,8).map(([t,l])=>`<dt>${l}</dt><dd id="aj-${t}">…</dd>`).join('')}</dl>
    <div class="thbar"><button type="button" data-a="aj-respaldo">Descargar respaldo en Excel</button></div>
    <p class="n" style="margin:0">El respaldo trae todas las tablas de Talento humano (sin los archivos cargados, que siguen en el almacenamiento). Son datos personales protegidos por la Ley 1581 de 2012: dé acceso solo a quien maneje gestión humana o nómina. Quién entra a Talento humano se define con el permiso de Gestión Humana en la app principal.</p></div>
  </div><div id="ajExtra"></div>`;
  if(window.THEXTRA)THEXTRA.pintarAjustes();
  $('ajForm').onsubmit=async ev=>{ev.preventDefault();const fd=new FormData(ev.target),b=ev.target.querySelector('[type=submit]');b.disabled=true;
    const filas=[['smmlv',Number(fd.get('smmlv'))],['auxTransporte',Number(fd.get('auxTransporte'))],['diasAlerta',Number(fd.get('diasAlerta'))],['empresa',String(fd.get('empresa')).trim()]].map(([clave,valor])=>({clave,valor,actualizado_en:new Date().toISOString(),actualizado_por:T.yo.nombre}));
    try{await q(sb.from('th_config').upsert(filas,{onConflict:'clave'}));filas.forEach(f=>{cfg()[f.clave]=f.valor;});aviso('Parámetros guardados.');}catch(x){}finally{b.disabled=false;}};
  TABLAS.slice(0,8).forEach(async([t])=>{try{const r=await sb.from(t).select('*',{count:'exact',head:true});const el=$('aj-'+t);if(el)el.textContent=r.error?'—':r.count;}catch(e){}});}
async function respaldo(btn){btn.disabled=true;try{const hojas=[];for(const [t,l] of TABLAS){const rows=await q(sb.from(t).select('*'))||[];
    hojas.push({nombre:l,titulo:`${l} (${t})`,rows:rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v!==null&&typeof v==='object'?JSON.stringify(v):v])))});}
  libro(`Respaldo Talento humano ${hoyCO()}.xlsx`,hojas);}catch(x){}finally{btn.disabled=false;}}

$('vista').addEventListener('click',async ev=>{if(!['informes','ajustes'].includes(T.tab))return;const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='inf-ver'){R.rep=b.dataset.id;vInformes();}
  else if(a==='inf-xlsx'){const I=INFORMES.find(r=>r.id===R.rep),o=I.build(R.p);libro(`${I.nombre} ${hoyCO()}.xlsx`,[{nombre:I.nombre,titulo:I.nombre,rows:o.rows,resumen:o.resumen}]);}
  else if(a==='inf-todo')libro(`Informe completo Talento humano ${hoyCO()}.xlsx`,INFORMES.map(I=>{const o=I.build(R.p);return {nombre:I.nombre,titulo:I.nombre,rows:o.rows,resumen:o.resumen};}));
  else if(a==='aj-respaldo')respaldo(b);});

async function abrir(tab){if(!R.ok||tab==='informes'){$('vista').innerHTML='<p class="n">Cargando…</p>';try{await cargar();}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión y recarga.</div>';return;}}
  if(T.tab!==tab)return;tab==='informes'?vInformes():vAjustes();}
return {abrir};
})();
