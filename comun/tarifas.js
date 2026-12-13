/* Tarifas de envío de Tribu (las mismas del cotizador de Ecommerce) para revisar el envío cobrado en la Validación.
   Valores con IVA, por departamento y kilos (1 a 20; más de 20 kg usa la de 20). Envío gratis desde GRATIS_DESDE en productos (con IVA). */
(function () {
  'use strict';
  const rep=(a,v,n)=>a.concat(Array(n).fill(v)).map(x=>x*1000);
const Z={
 eje:rep([6,8,10,12,14],14,15), put:rep([14,16,16,20,24,28,30,36,40,42,42],20,9), cen:rep([12,14,17,20],20,16),
 val:rep([12,14,17,20,20,20,20,20,20,20,20],30,9), ori:rep([12,14,17,20,20],30,15), san:rep([12,14,17,20,20,30,30,30,30,30,30],34,9),
 n2:rep([12,14,17,20,20],34,15), z2:rep([14,16,20,22,26],34,15), cas:rep([14,16,20,22,26,34,34,34,34,34,34],42,9),
 cho:rep([14,16,20,22,26,30,33,36,40,42],42,10), ara:rep([14,18,24,30,34,48,52,62],62,12), ama:rep([29,45,55,65,75,82,95,108,121,133],133,10), no:Array(20).fill(null)
};
const TAR=[['Caldas','Regional 1 (Eje)','eje'],['Quindio','Regional 1 (Eje)','eje'],['Risaralda','Regional 1 (Eje)','eje'],['Putumayo','Especial Putumayo','put'],
 ['Antioquia','Nacional 1 (Centro)','cen'],['Cauca','Nacional 1 (Centro)','cen'],['Cundinamarca','Nacional 1 (Centro)','cen'],['Huila','Nacional 1 (Centro)','cen'],['Tolima','Nacional 1 (Centro)','cen'],['Valle del Cauca','Nacional 1 (Centro)','val'],
 ['Boyaca','Zonal 1 (Oriente)','ori'],['Meta','Zonal 1 (Oriente)','ori'],['Norte de Santander','Zonal 1 (Oriente)','ori'],['Santander','Zonal 1 (Oriente)','san'],
 ['Atlantico','Nacional 2','n2'],['Bolivar','Nacional 2','n2'],['Cesar','Nacional 2','n2'],['Magdalena','Nacional 2','n2'],['Nariño','Nacional 2','n2'],
 ['Caqueta','Zonal 2','z2'],['Cordoba','Zonal 2','z2'],['La Guajira','Zonal 2','z2'],['Sucre','Zonal 2','z2'],['Casanare','Zonal 2','cas'],
 ['Choco','Especial Choco','cho'],['Arauca','Especial Arauca','ara'],['Amazonas','Especial Amazonas','ama'],['Guainia','Especial Amazonas','ama'],
 ['Guaviare','','no'],['San Andres','','no'],['Vaupes','','no'],['Vichada','','no']].map(r=>({d:r[0],z:r[1],v:Z[r[2]].slice()}));
  var GRAMOS = {NC150:157,NC300:314,NC600:620,NS150:157,NS300:311,NS600:620,NM150:157,NM300:315,NM600:620,NGM150:155,NGM300:318,NGS150:155,NGS300:318,AC350:370,DC04:40,DP04:40,DS04:40,DGM04:40,DGS04:40,DC90:911,DP90:911,DS90:911,DC230:2269,DP230:2269,DS230:2269};
  var GRATIS_DESDE = 240000;
  /* Domicilios locales: valor fijo por ciudad (no aplica la matriz por kilos) */
  var LOCALES = { pereira: 8000, dosquebradas: 7000 };
  function ciudadClave(ciudad) { return String(ciudad || '').split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  /* Código de departamento que trae la ciudad de Respond («Cali, VAC») → departamento de la tabla de tarifas */
  var DEPTOS = { ANT:'Antioquia', ATL:'Atlantico', DC:'Cundinamarca', BOG:'Cundinamarca', CUN:'Cundinamarca', BOL:'Bolivar', BOY:'Boyaca', CAL:'Caldas', CAQ:'Caqueta', CAS:'Casanare',
    CAU:'Cauca', CES:'Cesar', CHO:'Choco', COR:'Cordoba', GUA:'Guainia', GUV:'Guaviare', HUI:'Huila', LAG:'La Guajira', MAG:'Magdalena', MET:'Meta', NAR:'Nariño', NSA:'Norte de Santander',
    PUT:'Putumayo', QUI:'Quindio', RIS:'Risaralda', SAP:'San Andres', SAN:'Santander', SUC:'Sucre', TOL:'Tolima', VAC:'Valle del Cauca', VAL:'Valle del Cauca', VAU:'Vaupes', VID:'Vichada', VIC:'Vichada', ARA:'Arauca', AMA:'Amazonas' };
  function deptoDeCiudad(ciudad) { var c = String(ciudad || '').split(','); if (c.length < 2) return null; return DEPTOS[c[c.length - 1].trim().toUpperCase()] || null; }
  /* Envío esperado: gratis si los productos (con IVA) llegan al mínimo y el destino tiene tarifa; si no, la tarifa por kilos */
  function esperado(depto, gramos, productosConIva, ciudad) {
    var t = TAR.filter(function (x) { return x.d === depto; })[0], kg = gramos > 0 ? Math.max(1, Math.ceil(gramos / 1000 - 1e-9)) : 0;
    var loc = LOCALES[ciudadClave(ciudad)];
    if (loc != null) {   // Pereira y Dosquebradas: domicilio con valor fijo
      if (productosConIva >= GRATIS_DESDE) return { kg: kg, valor: 0, gratis: true, zona: 'Domicilio local', tarifa: loc, local: true };
      return { kg: kg, valor: loc, zona: 'Domicilio local', local: true };
    }
    if (!depto) return { kg: kg, valor: null, motivo: 'sin_destino' };
    var v = t && kg ? t.v[Math.min(kg, 20) - 1] : null;
    if (v == null) return { kg: kg, valor: null, motivo: 'sin_tarifa', zona: t ? t.z : '' };
    if (productosConIva >= GRATIS_DESDE) return { kg: kg, valor: 0, gratis: true, zona: t.z, tarifa: v };
    return { kg: kg, valor: v, zona: t.z, mas20: kg > 20 };
  }
  window.TribuEnvios = { tarifas: TAR, locales: LOCALES, gramos: GRAMOS, gratisDesde: GRATIS_DESDE, deptoDeCiudad: deptoDeCiudad, esperado: esperado };
})();
