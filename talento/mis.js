/* Talento humano · páginas personales que ve todo el equipo: Mis vacaciones y Mis ausencias (incapacidades, permisos y licencias).
   Antes «Mis vacaciones» era una página aparte (vacaciones/); ahora vive aquí. */
(function(){
const st=document.createElement('style');st.textContent='.mis button{cursor:pointer;border:1px solid var(--borde);background:#fff;border-radius:8px;padding:8px 14px;font-weight:500}\n.mis button:hover{border-color:var(--azul)}\n.mis button:disabled{opacity:.55;cursor:default}\n.mis button.primary{background:var(--azul);color:#fff;border-color:var(--azul)}\n.mis button.primary:hover{background:var(--azul)}\n.mis button.mal{color:var(--mal)}\n.mis .panel{background:#fff;border-radius:16px;padding:18px 20px;margin-bottom:14px;box-shadow:var(--sombra)}\n.mis .panel h3{font-size:16px;font-weight:600;color:var(--azul);margin:0 0 10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.mis .panel h3 .cnt{background:var(--azulf);border-radius:99px;padding:1px 9px;font-size:12.5px}\n.mis .n{color:var(--gris);font-size:13.5px;margin:0 0 10px}\n.mis .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.mis .bar .sp{flex:1}\n.mis .vkp{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px}\n.mis .vkp div{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:var(--sombra)}\n.mis .vkp small{display:block;color:var(--gris);font-size:12.5px}\n.mis .vkp b{font-size:24px;color:var(--azul)}\n.mis .vkp b.t{font-size:15px}\n.mis .chip{display:inline-block;font-size:12px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--neuf);color:var(--gris);white-space:nowrap}\n.mis .chip.ok{background:#E3F4E1;color:#25632A}\n.mis .chip.mal{background:#FDECEA;color:#9B1C1C}\n.mis .chip.pen{background:#FFF3D6;color:#7A4B00}\n.mis .chip.vi{background:var(--azulf);color:var(--azul)}\n.mis .ruta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin:6px 0 0;font-size:13.5px}\n.mis .ruta .pa{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:#f1f1ee;color:#555}\n.mis .ruta .pa.ok{background:#E3F4E1;color:#25632A}\n.mis .ruta .pa.act{background:#FFF3D6;color:#7A4B00;font-weight:700;outline:2px solid #F2C14E}\n.mis .ruta .pa.mal{background:#FDECEA;color:#9B1C1C}\n.mis .ruta .fl{color:#999}\n.mis .vcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}\n.mis .vcard{border:1px solid #E2E8DC;border-radius:14px;padding:12px 14px;background:#fff}\n.mis .vcard h4{margin:0 0 4px;font-size:15px}\n.mis .vcard .vmeta{font-size:13.5px;color:var(--gris);line-height:1.55;margin-bottom:6px}\n.mis .vcard .acc{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}\n.mis .vchk{list-style:none;margin:6px 0 0;padding:0}\n.mis .vchk li{padding:6px 0;border-top:1px solid #F0F2EC;font-size:14px}\n.mis .vchk label{display:flex;gap:8px;align-items:flex-start;cursor:pointer}\n.mis .vchk li.ok span{text-decoration:line-through;color:var(--gris)}\n.mis .vchk small{display:block;color:var(--gris);font-size:12px}\n.mis .vchk.ro li{padding-left:2px}\n.mis .tbl{border-collapse:collapse;width:100%;font-size:14px}\n.mis .tbl th{font-size:11.5px;text-transform:uppercase;letter-spacing:.03em;color:var(--gris);text-align:left;padding:7px 8px;border-bottom:1px solid var(--borde);white-space:nowrap}\n.mis .tbl td{padding:7px 8px;border-bottom:1px solid #EFEDF4;vertical-align:middle}\n.mis .tbl .num{text-align:right;white-space:nowrap}\n.mis .tbl small{display:block;color:var(--gris)}\n.mis .scroll{overflow:auto}\n.mis .vacio{color:var(--gris);font-size:14px;padding:14px;border:1px dashed var(--borde);border-radius:12px;text-align:center}\n.vdlg.mis{border:0;border-radius:16px;padding:18px 20px;width:min(520px,94vw);max-height:94vh;overflow:auto;box-shadow:0 20px 50px rgba(0,0,0,.25)}\n.vdlg.mis::backdrop{background:rgba(20,30,20,.35)}\n.vdlg.mis h3{margin:0 0 10px;color:var(--azul)}\n.vdlg.mis form{display:flex;flex-direction:column;gap:10px}\n.vdlg.mis label{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--gris);font-weight:600}\n.vdlg.mis .dos{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.vdlg.mis .info{background:#F3F7EE;border-radius:10px;padding:8px 12px;font-size:13.5px;margin:0}\n.vdlg.mis .err{color:var(--mal);font-size:13.5px;min-height:18px;margin:0}\n.vdlg.mis fieldset{border:1px solid #E2E8DC;border-radius:12px;padding:10px 12px;margin:0;display:flex;flex-direction:column;gap:8px}\n.vdlg.mis legend{font-size:13px;font-weight:700;padding:0 4px}\n.mis .itipo{display:grid;grid-template-columns:1fr 1fr;gap:6px}\n.mis .itipo label{flex-direction:row;align-items:center;gap:8px;font-weight:500;color:var(--texto);border:1px solid var(--borde);border-radius:10px;padding:8px 10px;cursor:pointer}\n.mis .itipo label:has(input:checked){border-color:var(--azul);background:var(--azulf)}\n.mis .ifile{border:1px dashed var(--borde);border-radius:12px;padding:10px 12px;background:#FAFBF8}\n.mis .ifile input{border:0;padding:4px 0;background:none}\n.mis .vent{display:flex;flex-direction:column;gap:6px}\n.mis .vent .ve{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}\n.mis .vent input{width:100%}\n@media (max-width:560px){.mis .itipo{grid-template-columns:1fr}}\n@media (max-width:560px){.mis .panel{padding:14px}.vdlg.mis .dos{grid-template-columns:1fr}}'+'\n.mis{--sombra:0 1px 2px rgba(16,24,40,.06),0 2px 8px rgba(16,24,40,.05)}.mis .vcard .acc{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.mis td small,.mis .tbl small{display:block;color:var(--gris)}'
  +'.mis .acls{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:12px}.mis .acls button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid var(--borde)}.mis .acls button b{font-size:15.5px;color:var(--azul)}.mis .acls button small{color:var(--gris);font-size:12.5px;line-height:1.35}.mis .acls button small.rt{margin-top:4px;color:var(--texto,#313030)}.mis .acls button:hover{border-color:var(--azul);background:var(--azulf)}'
  +'.vdlg.mis .chkl{flex-direction:row!important;align-items:center;gap:8px;font-weight:500;color:var(--texto,#313030)}.vdlg.mis .info{background:#F3F7EE;border-radius:10px;padding:8px 12px;font-size:13.5px;margin:0}.vdlg.mis .err{color:var(--mal);font-size:13.5px;min-height:18px;margin:0}';
document.head.appendChild(st);
const F='th';
async function rpc(f,a){const r=await sb.rpc(f,a||{});if(r.error){aviso(traducir(r.error),true);throw r.error;}return r.data;}
const hoyCO=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
const fCorta=f=>f?`${f.slice(8,10)}/${f.slice(5,7)}/${f.slice(0,4)}`:'';
const fLarga=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CO',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fMedia=f=>new Date(f+'T12:00:00Z').toLocaleDateString('es-CO',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
const diasEntre=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5)+1;
const hN=n=>(Math.round(n*100)/100).toLocaleString('es-CO');
/* ===== festivos de Colombia y días hábiles de vacaciones (lunes a sábado, sin domingos ni festivos), igual que en Gestión Humana ===== */
function pascua(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dia=((h+l-7*m+114)%31)+1;return new Date(Date.UTC(y,mes-1,dia));}
const fkV=d=>d.toISOString().slice(0,10),masDV=(d,n)=>new Date(d.getTime()+n*864e5),lunesV=d=>{const w=d.getUTCDay();return w===1?d:masDV(d,(8-w)%7);};
const FESTV={};
function festivos(y){if(FESTV[y])return FESTV[y];const m={},F=(mm,dd)=>new Date(Date.UTC(y,mm-1,dd)),pon=(d,n)=>{m[fkV(d)]=n;},e=pascua(y);
  pon(F(1,1),'Año Nuevo');pon(lunesV(F(1,6)),'Reyes Magos');pon(lunesV(F(3,19)),'San José');pon(masDV(e,-3),'Jueves Santo');pon(masDV(e,-2),'Viernes Santo');
  pon(F(5,1),'Día del Trabajo');pon(masDV(e,43),'Ascensión');pon(masDV(e,64),'Corpus Christi');pon(masDV(e,71),'Sagrado Corazón');pon(lunesV(F(6,29)),'San Pedro y San Pablo');
  pon(F(7,20),'Independencia');pon(F(8,7),'Batalla de Boyacá');pon(lunesV(F(8,15)),'Asunción');pon(lunesV(F(10,12)),'Día de la Raza');
  pon(lunesV(F(11,1)),'Todos los Santos');pon(lunesV(F(11,11)),'Independencia de Cartagena');pon(F(12,8),'Inmaculada Concepción');pon(F(12,25),'Navidad');return FESTV[y]=m;}
const esHabil=f=>{const d=new Date(f+'T12:00:00Z');return d.getUTCDay()!==0&&!festivos(d.getUTCFullYear())[f];};
const sumD=(f,n)=>{const d=new Date(f+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
function habilesVac(a,b){let n=0;for(let f=a;f<=b;f=sumD(f,1))if(esHabil(f))n++;return n;}
function regreso(b){let f=sumD(b,1);while(!esHabil(f))f=sumD(f,1);return f;}
function ultimoAntes(a){let f=sumD(a,-1);while(!esHabil(f))f=sumD(f,-1);return f;}
const masAnio=(f,n)=>{const y=+f.slice(0,4)+n;let r=`${y}${f.slice(4)}`;if(f.slice(5)==='02-29'&&!(y%4===0&&(y%100!==0||y%400===0)))r=`${y}-02-28`;return r;};
const entDe=v=>Array.isArray(v.entregables)?v.entregables:[];
const entResumen=v=>{const l=entDe(v),ok=l.filter(x=>x.ok).length;return {n:l.length,ok,falta:l.length-ok,lim:v.desde?ultimoAntes(v.desde):null};};

const M={d:null};
/* periodos: cada año desde el inicio configurado por Gestión Humana */
function periodos(){const d=M.d,y=d.yo,hoy=d.hoy||hoyCO(),T=d.vacaciones||[];if(!y.vac_inicio)return [];
  const out=[];let ini=y.vac_inicio;const tope=T.reduce((m,v)=>v.periodo_inicio>m?v.periodo_inicio:m,hoy);
  while(ini<=tope){const fin=sumD(masAnio(ini,1),-1),der=Number(y.vac_dias_anio)||15,cumplido=fin<hoy,enCurso=ini<=hoy&&!cumplido;
    const tr=diasEntre(ini,hoy<fin?hoy:fin),caus=cumplido?der:0;   /* los días se habilitan completos al terminar el periodo */
    const mias=T.filter(v=>v.periodo_inicio===ini),dis=mias.filter(v=>v.tipo==='disfrute').reduce((a,v)=>a+Number(v.dias),0),com=mias.filter(v=>v.tipo==='compensadas').reduce((a,v)=>a+Number(v.dias),0);
    out.push({ini,fin,der,cumplido,enCurso,caus,dis,com,usados:dis+com,pend:der-dis-com});ini=masAnio(ini,1);}
  return out;}
function resumen(){const P=periodos(),hoy=M.d.hoy,T=(M.d.vacaciones||[]).filter(v=>v.tipo==='disfrute');
  const cumplidos=P.filter(p=>p.cumplido),pend=cumplidos.reduce((a,p)=>a+p.pend,0),cur=P.find(p=>p.enCurso);
  const ahora=T.find(v=>v.desde<=hoy&&v.hasta>=hoy),prox=T.filter(v=>v.desde>hoy).sort((a,b)=>a.desde<b.desde?-1:1)[0];
  const solPend=(M.d.solicitudes||[]).filter(s=>s.estado==='pendiente').reduce((a,s)=>a+Number(s.dias),0);
  return {P,pend,cur,ahora,prox,solPend,disp:pend+(cur?cur.caus-cur.usados:0)};}

const ESTADO={pendiente:['pen','En aprobación (aún no aprobada)'],aprobada:['ok','Aprobada'],rechazada:['mal','No aprobada'],cancelada:['','Cancelada']};
/* tarjeta de unas vacaciones con su reemplazo y su lista de entregas (marcar: quien sale, su reemplazo, su jefe o Gestión Humana) */
/* recorrido de aprobación: jefe directo → jefe del jefe → Gestión Humana. Solo queda aprobada cuando aprueba el último paso */
function ruta(pasos,actual,estado){if(!Array.isArray(pasos)||!pasos.length)return '';
  return `<div class="ruta" aria-label="Recorrido de aprobación">${pasos.map((p,i)=>{const c=p.estado==='aprobado'?'ok':p.estado==='rechazado'?'mal':(estado==='pendiente'&&i===actual)?'act':'';
    const t=p.estado==='aprobado'?'✓ ':p.estado==='rechazado'?'✗ ':(estado==='pendiente'&&i===actual)?'⏳ ':'';
    return `${i?'<span class="fl">→</span>':''}<span class="pa ${c}" title="${esc(p.titulo)}${p.en?' · '+fCorta(String(p.en).slice(0,10)):''}">${t}${i+1}. ${esc(p.por_nombre||p.nombre)}</span>`;}).join('')}</div>`;}
function rutaTxt(pasos){return (pasos||[]).map(p=>p.nombre).join(' → ');}
function tarjeta(v,titulo,extra){const er=entResumen(v),hoy=M.d.hoy,salio=v.desde<=hoy,venc=er.falta&&er.lim<hoy&&!salio;
  const est=er.n?(er.falta?(venc?`<span class="chip mal">Vencido · faltan ${er.falta}</span>`:salio?`<span class="chip mal">Salió con ${er.falta} sin entregar</span>`:`<span class="chip pen">Faltan ${er.falta} de ${er.n}</span>`):'<span class="chip ok">Todo entregado</span>'):'<span class="chip">Sin entregas definidas</span>';
  return `<div class="vcard"><h4>${titulo}</h4><div class="vmeta">Del <b>${fMedia(v.desde)}</b> al <b>${fMedia(v.hasta)}</b> · ${hN(v.dias)} días hábiles · regresa el ${fMedia(regreso(v.hasta))}<br>
    ${extra||''}Entregar a más tardar el <b>${fMedia(er.lim)}</b> ${est}</div>
    ${er.n?`<ul class="vchk">${entDe(v).map((x,i)=>`<li class="${x.ok?'ok':''}"><label><input type="checkbox" data-ent="${v.id}" data-i="${i}"${x.ok?' checked':''}><span>${esc(x.t)}${x.ok&&x.por?`<small>Entregado · ${esc(x.por)}${x.en?' · '+fCorta(String(x.en).slice(0,10)):''}</small>`:''}</span></label></li>`).join('')}</ul>`:''}</div>`;}

function pintar(){const d=M.d,y=d.yo,v=$('vista');
  if(!y||!y.empleado){v.innerHTML=`<div class="panel"><h3>Aún no estás en Gestión Humana</h3><p class="n">Para ver y solicitar tus vacaciones, Gestión Humana debe agregarte como colaborador. Pídeselo a tu jefe o a Gestión Humana.</p></div>${extras()}`;return;}
  if(!y.vac_inicio){v.innerHTML=`<div class="panel"><h3>Falta configurar tu periodo</h3><p class="n">Gestión Humana aún no ha escrito la fecha de inicio de tu periodo de vacaciones, así que no se pueden calcular tus días. Pídeselo a Gestión Humana.</p></div>${extras()}`;return;}
  const r=resumen(),hoy=d.hoy,mias=(d.vacaciones||[]).filter(x=>x.tipo==='disfrute'&&x.hasta>=hoy).sort((a,b)=>a.desde<b.desde?-1:1);
  const sols=d.solicitudes||[],pend=sols.filter(s=>s.estado==='pendiente');
  v.innerHTML=`<div class="vkp"><div><small>Disponibles hoy</small><b>${hN(r.disp)}</b><small>días hábiles</small></div><div><small>De periodos cumplidos</small><b>${hN(r.pend)}</b><small>pendientes por disfrutar</small></div>
      <div><small>Periodo en curso</small><b>${r.cur?hN(r.cur.der):'—'}</b><small>${r.cur?`se habilitan el ${fMedia(sumD(r.cur.fin,1))}${r.cur.usados?` (ya usaste ${hN(r.cur.usados)} por anticipado)`:''}`:''}</small></div>
      <div><small>Estado</small><b class="t">${r.ahora?'De vacaciones hasta el '+fMedia(r.ahora.hasta):r.prox?'Próximas: '+fMedia(r.prox.desde):pend.length?'Solicitud en espera':'Trabajando'}</b><small>${y.ruta&&y.ruta.length?'Aprueban en orden: '+esc(rutaTxt(y.ruta)):y.jefe_nombre?'Aprueba: '+esc(y.jefe_nombre):'Aprueba: Gestión Humana'}</small></div></div>
    <div class="panel"><div class="bar"><h3 style="margin:0">Solicitar vacaciones</h3><span class="sp"></span><button type="button" class="primary" data-mv="solicitar">Solicitar vacaciones</button></div>
      <p class="n" style="margin:8px 0 0">Elige las fechas, quién te reemplaza y lo que vas a dejar entregado. ${y.ruta&&y.ruta.length>1?`La aprueban en orden <b>${esc(rutaTxt(y.ruta))}</b>. Cada uno recibe la solicitud cuando aprueba el anterior, y <b>solo queda aprobada cuando aprueba el último</b>. Te avisamos en cada paso, y a tu reemplazo cuando quede aprobada.`:`Le llega a ${y.ruta&&y.ruta.length?'<b>'+esc(rutaTxt(y.ruta))+'</b>':y.jefe_nombre?'<b>'+esc(y.jefe_nombre)+'</b>':'<b>Gestión Humana</b>'} para aprobarla; cuando la aprueben, te avisamos a ti y a tu reemplazo.`}${r.solPend?` Tienes ${hN(r.solPend)} días en solicitudes pendientes.`:''}</p></div>
    ${(d.por_aprobar||[]).length?`<div class="panel"><h3>Por aprobar <span class="cnt">${d.por_aprobar.length}</span></h3><p class="n">Solicitudes de vacaciones que te toca revisar. Se aprueban por pasos: jefe directo, jefe del jefe directo y Gestión Humana. Solo quedan aprobadas cuando aprueba el último paso.</p><div class="vcards">${d.por_aprobar.map(s=>{const lim=ultimoAntes(s.desde);
      const n=(s.pasos||[]).length,ult=!n||s.paso>=n-1;
      return `<div class="vcard"><h4>${esc(s.nombre)}</h4>${n?`<div class="vmeta"><b>Paso ${s.paso+1} de ${n}</b> · te toca como ${esc(((s.pasos[s.paso]||{}).titulo||'').toLowerCase())}${ult?' · <b>eres el último paso</b>':''}</div>${ruta(s.pasos,s.paso,s.estado)}`:''}<div class="vmeta">Del <b>${fMedia(s.desde)}</b> al <b>${fMedia(s.hasta)}</b> · ${hN(s.dias)} días hábiles · regresa el ${fMedia(regreso(s.hasta))}<br>Reemplazo: <b>${esc(s.reemplazo_nombre||'—')}</b><br>Entregará a más tardar el ${fMedia(lim)}:</div>
        <ul class="vchk ro">${entDe(s).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul>${s.nota?`<p class="n" style="margin:6px 0 0">Nota: ${esc(s.nota)}</p>`:''}
        <div class="acc"><button type="button" class="primary" data-mv="aprobar" data-id="${s.id}">${ult?'Aprobar':`Aprobar paso ${s.paso+1} de ${n}`}</button><button type="button" class="mal" data-mv="rechazar" data-id="${s.id}">Rechazar</button></div></div>`;}).join('')}</div></div>`:''}
    ${sols.length?`<div class="panel"><h3>Mis solicitudes</h3><div class="scroll"><table class="tbl"><thead><tr><th>Fechas</th><th class="num">Días</th><th>Reemplazo</th><th>Estado</th><th>Respuesta</th><th></th></tr></thead><tbody>
      ${sols.map(s=>{const e=ESTADO[s.estado]||['',s.estado];return `<tr><td>${fCorta(s.desde)} – ${fCorta(s.hasta)}<small>Solicitada el ${fCorta(String(s.creado_en).slice(0,10))}</small></td><td class="num">${hN(s.dias)}</td><td>${esc(s.reemplazo_nombre||'—')}</td>
        <td><span class="chip ${e[0]}">${e[1]}</span>${s.estado==='pendiente'&&!(s.pasos||[]).length?`<small>La revisa ${esc(s.aprobador_nombre)}</small>`:''}${(s.pasos||[]).length?ruta(s.pasos,s.paso,s.estado)+(s.estado==='pendiente'?`<small>Va en el paso ${s.paso+1} de ${s.pasos.length}: la revisa ${esc(s.aprobador_nombre)}</small>`:''):''}</td><td>${s.respondida_nombre&&s.estado!=='cancelada'?esc(s.respondida_nombre)+(s.comentario?': '+esc(s.comentario):''):''}</td>
        <td>${s.estado==='pendiente'?`<button type="button" data-mv="cancelar" data-id="${s.id}">Cancelar</button>`:''}</td></tr>`;}).join('')}</tbody></table></div></div>`:''}
    ${mias.length?`<div class="panel"><h3>Antes de salir</h3><p class="n">Marca cada cosa cuando la entregues. Tu reemplazo y tu jefe también la ven.</p><div class="vcards">${mias.map(x=>tarjeta(x,x.desde<=hoy?'Estás de vacaciones':'Tus próximas vacaciones',`Reemplazo: <b>${esc(x.reemplazo_nombre||'Sin definir')}</b><br>`)).join('')}</div></div>`:''}
    ${extras()}
    <div class="panel"><h3>Mis periodos</h3><p class="n">Por cada año de servicio corresponden ${hN(Number(y.vac_dias_anio)||15)} días hábiles (lunes a sábado, sin domingos ni festivos), que se habilitan al terminar el periodo.</p><div class="scroll"><table class="tbl"><thead><tr><th>Periodo</th><th class="num">Días</th><th class="num">Disfrutados</th><th class="num">Compensados</th><th class="num">Pendientes</th><th>Estado</th></tr></thead><tbody>
      ${r.P.slice().reverse().map(p=>`<tr><td>${fCorta(p.ini)} – ${fCorta(p.fin)}</td><td class="num">${hN(p.der)}</td><td class="num">${hN(p.dis)}</td><td class="num">${hN(p.com)}</td><td class="num"><b>${hN(p.pend)}</b></td>
        <td>${p.cumplido?(p.pend>0?'<span class="chip pen">Cumplido con días pendientes</span>':'<span class="chip ok">Cumplido</span>'):p.enCurso?`<span class="chip vi">En curso · se habilitan el ${fCorta(sumD(p.fin,1))}</span>`:'<span class="chip">Futuro</span>'}</td></tr>`).join('')}</tbody></table></div>
      ${(d.vacaciones||[]).length?`<h3 style="margin-top:16px">Historial</h3><div class="scroll"><table class="tbl"><thead><tr><th>Fechas</th><th>Tipo</th><th class="num">Días</th><th>Regresó / regresa</th><th>Reemplazo</th></tr></thead><tbody>
      ${d.vacaciones.slice().sort((a,b)=>(b.desde||b.periodo_inicio)<(a.desde||a.periodo_inicio)?-1:1).map(x=>`<tr><td>${x.desde?fCorta(x.desde)+' – '+fCorta(x.hasta):'—'}</td><td>${x.tipo==='disfrute'?'<span class="chip vi">Disfrute</span>':'<span class="chip pen">Compensadas en dinero</span>'}</td><td class="num">${hN(x.dias)}</td><td>${x.hasta?fCorta(regreso(x.hasta)):''}</td><td>${esc(x.reemplazo_nombre||'')}</td></tr>`).join('')}</tbody></table></div>`:''}</div>`;}
/* lo que no depende de tener periodo: reemplazos y equipo */
function extras(){const d=M.d;let h='';
  if((d.reemplazos||[]).length)h+=`<div class="panel"><h3>Vas a reemplazar a</h3><p class="n">Lo que te deben entregar antes de salir. Márcalo cuando lo recibas.</p><div class="vcards">${d.reemplazos.map(x=>tarjeta(x,esc(x.nombre),'')).join('')}</div></div>`;
  if((d.equipo||[]).length)h+=`<div class="panel"><h3>Vacaciones de mi equipo</h3><div class="vcards">${d.equipo.map(x=>tarjeta(x,esc(x.nombre),`Reemplazo: <b>${esc(x.reemplazo_nombre||'Sin definir')}</b><br>`)).join('')}</div></div>`;
  return h;}

function dlgSolicitar(){const d=M.d,y=d.yo,P=periodos(),hoy=d.hoy;let g=$('dSol');if(!g){g=document.createElement('dialog');g.id='dSol';g.className='vdlg mis';document.body.appendChild(g);}
  const sig=P.length?masAnio(P[P.length-1].ini,1):d.yo.vac_inicio,ops=P.filter(p=>p.cumplido||p.enCurso).map(p=>p.ini).concat([sig]);
  const pDef=(P.find(p=>p.cumplido&&p.pend>0)||P.find(p=>p.enCurso)||{ini:sig}).ini;
  g.innerHTML=`<form><h3>Solicitar vacaciones</h3>
    <label>Periodo<select id="sP">${ops.map(i=>{const p=P.find(x=>x.ini===i);return `<option value="${i}"${i===pDef?' selected':''}>${fCorta(i)} – ${fCorta(sumD(masAnio(i,1),-1))}${p?(p.cumplido?` · pendientes ${hN(p.pend)}`:` · en curso (se habilita el ${fCorta(sumD(p.fin,1))}, anticipadas)`):' · siguiente (anticipadas)'}</option>`;}).join('')}</select></label>
    <div class="dos"><label>Desde<input type="date" id="sD" min="${sumD(hoy,1)}"></label><label>Hasta<input type="date" id="sH" min="${sumD(hoy,1)}"></label></div>
    <p class="info" id="sI">Elige las fechas: los días hábiles se calculan solos (lunes a sábado, sin domingos ni festivos).</p>
    <label>¿Quién te reemplaza?<select id="sR"><option value="">Elige a tu reemplazo…</option>${(d.personas||[]).map(p=>`<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select></label>
    <fieldset><legend>Lo que vas a entregar antes de salir</legend><p class="n" id="sLim" style="margin:0">Debes dejarlo entregado a más tardar el último día hábil antes de salir.</p>
      <div class="vent" id="sEnt"></div><div><button type="button" id="sMas">+ Agregar entrega</button></div></fieldset>
    <label>Nota para quien aprueba (opcional)<input id="sO" maxlength="500"></label>
    <p class="err" id="sE" role="alert"></p><div class="bar" style="justify-content:flex-end"><button type="button" id="sNo">Cancelar</button><button type="submit" class="primary">Enviar solicitud</button></div></form>`;
  let ent=[''];
  const leer=()=>{ent=[...g.querySelectorAll('#sEnt input')].map(x=>x.value);};
  const pinta=()=>{$('sEnt').innerHTML=ent.map((t,i)=>`<div class="ve"><input value="${esc(t)}" maxlength="300" placeholder="Ej. Informe de cierre, pendientes de clientes…" aria-label="Entrega ${i+1}"><button type="button" data-q="${i}" title="Quitar" aria-label="Quitar entrega ${i+1}">×</button></div>`).join('');
    g.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{leer();ent.splice(+b.dataset.q,1);if(!ent.length)ent=[''];pinta();});};
  const calc=()=>{const a=$('sD').value,b=$('sH').value,i=$('sI');
    $('sLim').innerHTML=a?`Debes dejarlo entregado a más tardar el <b>${fLarga(ultimoAntes(a))}</b> (último día hábil antes de salir).`:'Debes dejarlo entregado a más tardar el último día hábil antes de salir.';
    if(a&&b&&b>=a){const n=habilesVac(a,b),fs=[];for(let f=a;f<=b;f=sumD(f,1)){const x=festivos(+f.slice(0,4))[f];if(x)fs.push(`${fCorta(f)} ${x}`);}
      const p=periodos().find(x=>x.ini===$('sP').value),disp=p?(p.cumplido?p.pend:p.caus-p.usados):0;
      i.innerHTML=`<b>${n} días hábiles</b>${fs.length?' (sin festivos: '+esc(fs.join(', '))+')':''}. Regresas a trabajar el ${fLarga(regreso(b))}.${p&&n>disp?` <br><b style="color:#9B1C1C">Este periodo tiene ${hN(Math.max(0,disp))} días disponibles: quien aprueba lo revisará.</b>`:''}`;i.dataset.n=n;}
    else{i.textContent='Elige las fechas: los días hábiles se calculan solos (lunes a sábado, sin domingos ni festivos).';i.dataset.n='';}};
  $('sD').onchange=()=>{if(!$('sH').value||$('sH').value<$('sD').value)$('sH').value=$('sD').value;$('sH').min=$('sD').value;calc();};$('sH').onchange=calc;$('sP').onchange=calc;
  $('sMas').onclick=()=>{leer();ent.push('');pinta();const l=g.querySelectorAll('#sEnt input');l[l.length-1].focus();};$('sNo').onclick=()=>g.close();
  g.querySelector('form').onsubmit=async ev=>{ev.preventDefault();leer();const err=$('sE');err.textContent='';
    const a=$('sD').value,b=$('sH').value,n=Number($('sI').dataset.n),items=ent.map(t=>t.trim()).filter(Boolean);
    if(!a||!b||b<a){err.textContent='Revisa las fechas.';return;}if(a<=hoy){err.textContent='La fecha de salida debe ser después de hoy.';return;}
    if(!(n>0)){err.textContent='Esas fechas no tienen días hábiles.';return;}
    if(!$('sR').value){err.textContent='Elige quién te reemplaza durante las vacaciones.';$('sR').focus();return;}
    if(!items.length){err.textContent='Escribe lo que vas a entregar antes de salir (al menos una cosa).';const x=g.querySelector('#sEnt input');if(x)x.focus();return;}
    const bt=g.querySelector('[type=submit]');bt.disabled=true;
    try{await rpc(F+'_vac_solicitar',{p_periodo:$('sP').value,p_desde:a,p_hasta:b,p_dias:n,p_reemplazo:$('sR').value,p_entregables:items.map(t=>({t})),p_nota:$('sO').value.trim()||null});
      g.close();aviso(`Solicitud enviada a ${y.jefe_nombre||'Gestión Humana'}. Te avisamos cuando la respondan.`);await cargar();}catch(e){err.textContent=traducir(e);}finally{bt.disabled=false;}};
  pinta();calc();g.showModal();}

function dlgRechazar(s){let g=$('dRech');if(!g){g=document.createElement('dialog');g.id='dRech';g.className='vdlg mis';document.body.appendChild(g);}
  g.innerHTML=`<form><h3>Rechazar vacaciones de ${esc(s.nombre)}</h3><p class="n">Del ${fMedia(s.desde)} al ${fMedia(s.hasta)}. Le llega tu respuesta para que pueda pedir otras fechas.</p>
    <label>Motivo<textarea id="rM" rows="3" maxlength="1000" required></textarea></label><p class="err" id="rE"></p>
    <div class="bar" style="justify-content:flex-end"><button type="button" id="rNo">Cancelar</button><button type="submit" class="primary">Rechazar</button></div></form>`;
  $('rNo').onclick=()=>g.close();
  g.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const m=$('rM').value.trim();if(!m){$('rE').textContent='Escribe el motivo.';return;}
    try{await rpc(F+'_vac_sol_responder',{p_id:s.id,p_aprobar:false,p_comentario:m});g.close();aviso('Solicitud rechazada. Le avisamos a '+s.nombre+'.');await cargar();}catch(e){$('rE').textContent=traducir(e);}};
  g.showModal();setTimeout(()=>$('rM').focus(),50);}

$('vista').addEventListener('click',async ev=>{if(T.tab!=='mis-vacaciones')return;const b=ev.target.closest('[data-mv]');if(!b)return;const a=b.dataset.mv,id=Number(b.dataset.id);
  if(a==='solicitar')dlgSolicitar();
  else if(a==='aprobar'){const s=M.d.por_aprobar.find(x=>x.id===id);const np=(s&&s.pasos||[]).length,falta=np?s.pasos.slice(s.paso+1).map(p=>p.nombre):[];
    if(!s||!confirm(falta.length?`¿Aprobar el paso ${s.paso+1} de ${np} de las vacaciones de ${s.nombre} (del ${fMedia(s.desde)} al ${fMedia(s.hasta)})?\n\nTodavía NO quedan aprobadas: después le llega a ${falta.join(' y luego a ')}.`:`¿Aprobar las vacaciones de ${s.nombre} del ${fMedia(s.desde)} al ${fMedia(s.hasta)}? Eres el último paso: quedan aprobadas, registradas con su novedad de nómina, y le avisamos a su reemplazo.`))return;
    b.disabled=true;try{await rpc(F+'_vac_sol_responder',{p_id:id,p_aprobar:true});aviso(falta.length?`Aprobaste el paso ${s.paso+1} de ${np}. Ahora le llega a ${falta[0]}.`:'Vacaciones aprobadas.');await cargar();}catch(e){b.disabled=false;}}
  else if(a==='rechazar'){const s=M.d.por_aprobar.find(x=>x.id===id);if(s)dlgRechazar(s);}
  else if(a==='cancelar'){if(!confirm('¿Cancelar esta solicitud de vacaciones?'))return;b.disabled=true;try{await rpc(F+'_vac_sol_cancelar',{p_id:id});aviso('Solicitud cancelada.');await cargar();}catch(e){b.disabled=false;}}
});
$('vista').addEventListener('change',async ev=>{if(T.tab!=='mis-vacaciones')return;const c=ev.target;if(!c.matches('[data-ent]'))return;c.disabled=true;
  try{await rpc(F+'_vac_entrega_marcar',{p_vac:Number(c.dataset.ent),p_i:Number(c.dataset.i),p_ok:c.checked});aviso(c.checked?'Marcado como entregado.':'Marcado como pendiente.');await cargar();}catch(e){c.checked=!c.checked;c.disabled=false;}});

async function cargar(){try{M.d=await rpc(F+'_mis_vacaciones');if(T.tab!=='mis-vacaciones')return;pintar();$('vista').insertAdjacentHTML('afterbegin','<h2 class="saludo" style="margin:4px 0 2px">Mis vacaciones</h2><p class="n">Tus días disponibles, tus solicitudes y lo que debes entregar antes de salir.</p>');}catch(e){$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión y recarga la página.</div>';}}


/* ===================== MIS AUSENCIAS: incapacidades, permisos y licencias =====================
   Incapacidad: la revisa Gestión Humana (certificado obligatorio) y se le avisa al jefe.
   Permiso y licencia: aprueba el jefe directo y luego Gestión Humana. Al aprobar el último paso queda la novedad de nómina. */
const CLASES=[['incapacidad','Incapacidad','Por enfermedad o accidente, con el certificado de tu EPS o ARL'],['permiso','Permiso','Unas horas o días para una cita, una diligencia o estudio'],['licencia','Licencia','Remunerada o no, luto, calamidad doméstica o matrimonio']];
const NOM_CL={incapacidad:'Incapacidad',permiso:'Permiso',licencia:'Licencia'};
const EST_A={pendiente:['pen','En revisión'],aprobada:['ok','Aprobada'],rechazada:['mal','No aprobada'],cancelada:['','Cancelada']};
const A={d:null,uid:null};
const diasTxt=n=>hN(n)+(Number(n)===1?' día':' días');
const horas=a=>a.hora_desde?` · de ${String(a.hora_desde).slice(0,5)} a ${String(a.hora_hasta).slice(0,5)}`:'';
const fechasA=a=>a.desde===a.hasta?fCorta(a.desde):`${fCorta(a.desde)} – ${fCorta(a.hasta)}`;
const cuantoA=a=>a.hora_desde?'Unas horas':a.dias==null?'':diasTxt(a.dias);
async function cargarAus(){try{A.d=await rpc('th_mis_ausencias');if(T.tab==='mis-ausencias')pintarAus();}catch(e){if(T.tab==='mis-ausencias')$('vista').innerHTML='<div class="vacio">No se pudo cargar. Revisa la conexión y recarga la página.</div>';}}
function pintarAus(){const d=A.d,v=$('vista');
  const head='<h2 class="saludo" style="margin:4px 0 2px">Mis ausencias</h2><p class="n">Incapacidades, permisos y licencias. Repórtalas o pídelas aquí y te avisamos cuando las revisen.</p>';
  if(!d.empleado){v.innerHTML=head+'<div class="panel"><h3>Aún no estás en Talento humano</h3><p class="n">Para pedir permisos o reportar incapacidades, Gestión Humana debe agregarte como colaborador. Pídeselo a tu jefe o a Gestión Humana.</p></div>';return;}
  const L=d.mias||[],R=d.registradas||[],P=d.por_aprobar||[],rutaTx=c=>((d.rutas||{})[c]||[]).map(p=>p.nombre).join(' → ')||'Gestión Humana';
  v.innerHTML=head+`<div class="panel"><div class="bar"><h3 style="margin:0">Pedir o reportar</h3></div>
      <div class="acls">${CLASES.map(([k,t,s])=>`<button type="button" data-ma="nueva" data-c="${k}"><b>${t}</b><small>${s}</small><small class="rt">${k==='incapacidad'?'La revisa: ':'Aprueban en orden: '}${esc(rutaTx(k))}</small></button>`).join('')}</div></div>
    ${P.length?`<div class="panel"><h3>Por aprobar <span class="cnt">${P.length}</span></h3><p class="n">Permisos y licencias de tu equipo que te toca revisar. Después de ti pasan a Gestión Humana.</p><div class="vcards">${P.map(a=>{const n=(a.pasos||[]).length,ult=a.paso>=n-1;
      return `<div class="vcard"><h4>${esc(a.nombre)}</h4><div class="vmeta"><b>${NOM_CL[a.clase]} · ${esc(a.tipo)}</b><br>${fechasA(a)}${horas(a)} · ${cuantoA(a)}</div>${ruta(a.pasos,a.paso,a.estado)}${a.nota?`<p class="n" style="margin:6px 0 0">Nota: ${esc(a.nota)}</p>`:''}
        <div class="acc"><button type="button" class="primary" data-ma="aprobar" data-id="${a.id}">${ult?'Aprobar':`Aprobar paso ${a.paso+1} de ${n}`}</button><button type="button" class="mal" data-ma="rechazar" data-id="${a.id}">Rechazar</button></div></div>`;}).join('')}</div></div>`:''}
    <div class="panel"><h3>Mis solicitudes</h3>${L.length?`<div class="scroll"><table class="tbl"><thead><tr><th>Qué</th><th>Fechas</th><th class="num">Tiempo</th><th>Soporte</th><th>Estado</th><th></th></tr></thead><tbody>
      ${L.map(a=>{const e=EST_A[a.estado]||['',a.estado];return `<tr><td><b>${NOM_CL[a.clase]}</b><small>${esc(a.tipo)}${a.nota?' · '+esc(a.nota):''}</small></td><td>${fechasA(a)}${horas(a)}<small>Pedida el ${fCorta(String(a.creado_en).slice(0,10))}</small></td><td class="num">${cuantoA(a)}</td>
        <td>${a.archivo?`<button type="button" data-ma="ver" data-id="${a.id}">Ver</button>`:'—'}</td>
        <td><span class="chip ${e[0]}">${a.estado==='aprobada'&&a.clase==='incapacidad'?'Registrada':e[1]}</span>${(a.pasos||[]).length>1?ruta(a.pasos,a.paso,a.estado):''}${a.estado==='pendiente'?`<small>La revisa ${esc(((a.pasos||[])[a.paso]||{}).nombre||'Gestión Humana')}</small>`:''}${a.comentario&&a.estado!=='cancelada'?`<small>${esc(a.respondida_nombre||'')}: ${esc(a.comentario)}</small>`:''}</td>
        <td>${a.estado==='pendiente'?`<button type="button" data-ma="cancelar" data-id="${a.id}">Cancelar</button>`:''}</td></tr>`;}).join('')}</tbody></table></div>`:'<div class="vacio">Todavía no has pedido ni reportado ninguna ausencia.</div>'}</div>
    ${R.length?`<div class="panel"><h3>Registradas por Gestión Humana</h3><div class="scroll"><table class="tbl"><thead><tr><th>Qué</th><th>Fechas</th><th class="num">Días</th></tr></thead><tbody>
      ${R.map(r=>`<tr><td><b>${esc(r.tipo==='incapacidad'?'Incapacidad':r.tipo==='licencia'?'Licencia':r.tipo)}</b><small>${esc(r.subtipo||'')}</small></td><td>${r.hasta&&r.hasta!==r.desde?fCorta(r.desde)+' – '+fCorta(r.hasta):fCorta(r.desde)}</td><td class="num">${r.dias==null?'':hN(r.dias)}</td></tr>`).join('')}</tbody></table></div></div>`:''}`;}
function dlgAus(clase){const d=A.d,hoy=d.hoy||hoyCO();let g=$('dAus');if(!g){g=document.createElement('dialog');g.id='dAus';g.className='vdlg mis';document.body.appendChild(g);}
  const inc=clase==='incapacidad',per=clase==='permiso',tipos=(d.tipos||{})[clase]||[];
  g.innerHTML=`<form><h3>${inc?'Reportar incapacidad':per?'Pedir permiso':'Pedir licencia'}</h3>
    <fieldset><legend>Tipo</legend><div class="itipo">${tipos.map((t,i)=>`<label><input type="radio" name="aT" value="${esc(t)}"${i?'':' checked'}>${esc(t)}</label>`).join('')}</div></fieldset>
    <div class="dos"><label>Desde<input type="date" id="aD" value="${inc?hoy:sumD(hoy,1)}" min="${inc?sumD(hoy,-60):sumD(hoy,-7)}"></label><label>Hasta<input type="date" id="aH" value="${inc?hoy:sumD(hoy,1)}"></label></div>
    ${per?`<label class="chkl"><input type="checkbox" id="aHr"> Solo unas horas (un solo día)</label><div class="dos" id="aHoras" hidden><label>Hora de inicio<input type="time" id="aH1" value="08:00"></label><label>Hora de fin<input type="time" id="aH2" value="10:00"></label></div>`:''}
    <p class="info" id="aI"></p>
    <label>${inc?'Certificado de incapacidad (foto o PDF, obligatorio)':'Soporte (foto o PDF, opcional)'}<span class="ifile"><input type="file" id="aA" accept="image/*,application/pdf"></span></label>
    <label>${inc?'Nota para Gestión Humana (opcional)':'Motivo o nota (opcional)'}<input id="aN" maxlength="500" placeholder="${inc?'Ej. número de la incapacidad, si es prórroga…':'Ej. cita en la EPS, trámite en el banco…'}"></label>
    <p class="n" style="margin:0">${inc?'La revisa: ':'Aprueban en orden: '}<b>${esc(((d.rutas||{})[clase]||[]).map(p=>p.nombre).join(' → ')||'Gestión Humana')}</b>.${inc?' Al registrarla le avisamos a tu jefe.':' Solo queda aprobada cuando aprueba el último.'}</p>
    <p class="err" id="aE" role="alert"></p><div class="bar" style="justify-content:flex-end"><button type="button" id="aNo">Cancelar</button><button type="submit" class="primary">${inc?'Enviar reporte':'Enviar solicitud'}</button></div></form>`;
  const soloHoras=()=>per&&$('aHr').checked;
  const calc=()=>{const a=$('aD').value,b=$('aH').value,i=$('aI');if(!(a&&b&&b>=a)){i.textContent='Elige las fechas.';i.dataset.n='';return;}
    if(inc){i.innerHTML=`<b>${diasTxt(diasEntre(a,b))}</b> de incapacidad (se cuentan todos los días, también domingos y festivos).`;i.dataset.n=diasEntre(a,b);return;}
    if(soloHoras()){i.innerHTML=`Permiso por horas el <b>${fLarga(a)}</b>.`;i.dataset.n='0';return;}
    const n=habilesVac(a,b);i.innerHTML=`<b>${diasTxt(n)} hábiles</b> (lunes a sábado, sin domingos ni festivos).`;i.dataset.n=n;};
  $('aD').onchange=()=>{if(!$('aH').value||$('aH').value<$('aD').value||soloHoras())$('aH').value=$('aD').value;$('aH').min=$('aD').value;calc();};$('aH').onchange=calc;
  if(per)$('aHr').onchange=()=>{$('aHoras').hidden=!soloHoras();if(soloHoras())$('aH').value=$('aD').value;$('aH').disabled=soloHoras();calc();};
  $('aNo').onclick=()=>g.close();
  g.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const err=$('aE');err.textContent='';
    const a=$('aD').value,b=$('aH').value,f=$('aA').files[0],tipo=(g.querySelector('[name=aT]:checked')||{}).value,n=Number($('aI').dataset.n),sh=soloHoras();
    if(!a||!b||b<a){err.textContent='Revisa las fechas: «hasta» no puede ser antes de «desde».';return;}
    if(!inc&&!sh&&!(n>0)){err.textContent='Esas fechas no tienen días hábiles.';return;}
    if(sh&&!($('aH1').value&&$('aH2').value&&$('aH2').value>$('aH1').value)){err.textContent='Revisa las horas: la de fin debe ser después de la de inicio.';return;}
    if(inc&&!f){err.textContent='Adjunta la foto o el PDF del certificado.';$('aA').focus();return;}
    if(f&&f.size>10*1024*1024){err.textContent='El archivo pesa más de 10 MB. Toma una foto más liviana o comprime el PDF.';return;}
    if(f&&!/^image\/|^application\/pdf$/.test(f.type||'')){err.textContent='El soporte debe ser una foto o un PDF.';return;}
    const bt=g.querySelector('[type=submit]'),txt=bt.textContent;bt.disabled=true;
    try{let arch=null;
      if(f){bt.textContent='Subiendo soporte…';if(!A.uid)A.uid=(await sb.auth.getSession()).data.session.user.id;
        const ext=((f.name.match(/\.([a-z0-9]{1,5})$/i)||[])[1]||(f.type==='application/pdf'?'pdf':'jpg')).toLowerCase();
        const id='aus/'+A.uid+'/'+Array.from(crypto.getRandomValues(new Uint8Array(12))).map(x=>x.toString(36).padStart(2,'0')).join('')+'.'+ext;
        const up=await sb.storage.from('documentos').upload(id,f,{contentType:f.type,upsert:false});if(up.error)throw up.error;arch={id,nombre:f.name,tipo:f.type,peso:f.size};}
      bt.textContent='Enviando…';
      await rpc('th_aus_solicitar',{p_clase:clase,p_tipo:tipo,p_desde:a,p_hasta:sh?a:b,p_dias:inc?null:(sh?0:n),p_hora_desde:sh?$('aH1').value:null,p_hora_hasta:sh?$('aH2').value:null,p_archivo:arch,p_nota:$('aN').value.trim()||null});
      g.close();aviso(inc?'Incapacidad reportada. Gestión Humana la revisa y te avisa.':'Solicitud enviada. Te avisamos cuando la revisen.');await cargarAus();}
    catch(e){err.textContent=traducir(e);}finally{bt.disabled=false;bt.textContent=txt;}};
  calc();g.showModal();}
function dlgRechAus(a){let g=$('dRechA');if(!g){g=document.createElement('dialog');g.id='dRechA';g.className='vdlg mis';document.body.appendChild(g);}
  g.innerHTML=`<form><h3>Rechazar ${NOM_CL[a.clase].toLowerCase()} de ${esc(a.nombre)}</h3><p class="n">${esc(a.tipo)} · ${fechasA(a)}${horas(a)}. Le llega tu motivo.</p>
    <label>Motivo<textarea id="raM" rows="3" maxlength="1000"></textarea></label><p class="err" id="raE"></p>
    <div class="bar" style="justify-content:flex-end"><button type="button" id="raNo">Cancelar</button><button type="submit" class="primary">Rechazar</button></div></form>`;
  $('raNo').onclick=()=>g.close();
  g.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const m=$('raM').value.trim();if(!m){$('raE').textContent='Escribe el motivo.';return;}
    try{await rpc('th_aus_responder',{p_id:a.id,p_aprobar:false,p_comentario:m});g.close();aviso('Listo: le avisamos a '+a.nombre+'.');await cargarAus();}catch(e){$('raE').textContent=traducir(e);}};
  g.showModal();setTimeout(()=>$('raM').focus(),50);}
$('vista').addEventListener('click',async ev=>{if(T.tab!=='mis-ausencias')return;const b=ev.target.closest('[data-ma]');if(!b)return;const a=b.dataset.ma,id=Number(b.dataset.id);
  if(a==='nueva')return dlgAus(b.dataset.c);
  const x=(A.d.mias||[]).concat(A.d.por_aprobar||[]).find(y=>y.id===id);if(!x)return;
  if(a==='ver'){const w=window.open('','_blank');const u=await sb.storage.from('documentos').createSignedUrl(x.archivo.id,300);if(u.error){if(w)w.close();aviso(traducir(u.error),true);return;}if(w)w.location=u.data.signedUrl;else location.href=u.data.signedUrl;}
  else if(a==='cancelar'){if(!confirm('¿Cancelar esta solicitud?'))return;b.disabled=true;try{await rpc('th_aus_cancelar',{p_id:id});aviso('Solicitud cancelada.');await cargarAus();}catch(e){b.disabled=false;}}
  else if(a==='rechazar')dlgRechAus(x);
  else if(a==='aprobar'){const n=(x.pasos||[]).length,falta=(x.pasos||[]).slice(x.paso+1).map(p=>p.nombre);
    if(!confirm(falta.length?`¿Aprobar el paso ${x.paso+1} de ${n} del ${NOM_CL[x.clase].toLowerCase()} de ${x.nombre}?\n\nTodavía NO queda aprobado: después le llega a ${falta.join(' y luego a ')}.`:`¿Aprobar el ${NOM_CL[x.clase].toLowerCase()} de ${x.nombre}? Eres el último paso: queda aprobado.`))return;
    b.disabled=true;try{await rpc('th_aus_responder',{p_id:id,p_aprobar:true});aviso(falta.length?`Aprobaste el paso ${x.paso+1}. Ahora le llega a ${falta[0]}.`:'Aprobado.');await cargarAus();}catch(e){b.disabled=false;}}});

window.THMIS={vac:()=>{$('vista').innerHTML='<p class="n">Cargando…</p>';cargar();},aus:()=>{$('vista').innerHTML='<p class="n">Cargando…</p>';cargarAus();},recargar:()=>{if(T.tab==='mis-vacaciones')cargar();if(T.tab==='mis-ausencias')cargarAus();}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window.THMIS&&(T.tab==='mis-vacaciones'||T.tab==='mis-ausencias'))window.THMIS.recargar();});
})();
