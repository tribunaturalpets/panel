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
  var GRAMOS = {NC150:157,NC300:317,NC600:620,NS150:157,NS300:314,NS600:620,NM150:157,NM300:316,NM600:620,NGM150:161,NGM300:315,NGS150:161,NGS300:315,AC350:370,DC04:40,DP04:40,DS04:40,DGM04:40,DGS04:40,DC90:911,DP90:911,DS90:911,DC230:2269,DP230:2269,DS230:2269};
  var GRATIS_DESDE = 240000;
  /* Tarifas de la tienda Shopify (Configuración → Envíos, «Perfil general»), copiadas el 12-dic-2026.
     Rangos por peso total del pedido en gramos: [hasta, valor]; hasta = null es «en adelante». gratis: envío $ 0 desde GRATIS_DESDE. */
  var SHOPIFY = [
    { z:'Nacional 1 (Centro)', d:['Antioquia','Bogota','Cauca','Cundinamarca','Huila','Tolima','Valle del Cauca'], gratis:true, r:[[1500,12000],[2500,14000],[3500,17000],[null,20000]] },
    { z:'Nacional 2', d:['Atlantico','Bolivar','Cesar','Magdalena','Nariño'], gratis:true, r:[[1500,12000],[2500,14000],[3500,17000],[5500,20000],[null,34000]] },
    { z:'Regional 1 (Eje)', d:['Caldas','Quindio'], gratis:true, r:[[1500,7000],[2500,8000],[3500,10000],[4500,12000],[null,14000]] },
    { z:'Risaralda (otros municipios)', d:['Risaralda'], gratis:true, r:[[1500,7000],[2500,8000],[3500,10000],[null,12000]] },
    { z:'Zonal 1 (Oriente)', d:['Boyaca','Meta','Norte de Santander','Santander'], gratis:true, r:[[1500,12000],[2500,14000],[3500,17000],[5500,20000],[null,30000]] },
    { z:'Zonal 2', d:['Caqueta','Cordoba','Sucre','Casanare'], gratis:true, r:[[1500,14000],[2500,16000],[3500,20000],[4500,22000],[5500,26000],[null,34000]] },
    { z:'Especial Putumayo', d:['Putumayo'], gratis:false, r:[[1500,14000],[3500,16000],[4500,20000],[5500,24000],[6500,28000],[7500,30000],[8500,36000],[9500,40000],[null,42000]] },
    { z:'Chocó', d:['Choco'], gratis:false, r:[[1500,14000],[2500,16000],[3500,20000],[4500,22000],[5500,26000],[6500,30000],[7500,33000],[8500,36000],[9500,40000],[null,42000]] },
    { z:'Especial Amazonas', d:['Amazonas','Guainia'], gratis:false, r:[[1500,29000],[2500,45000],[3500,55000],[4500,65000],[5500,75000],[6500,82000],[7500,95000],[8500,108000],[9500,121000],[10500,133000]] },
    { z:'Otros', d:['Arauca','Guaviare','Vaupes','Vichada','La Guajira','San Andres'], gratis:false, r:[[1500,18000],[2500,22000],[3500,24000],[4500,27000],[5500,30000],[6500,33000],[7500,35000],[8500,37000],[9500,39000],[null,42000]] }
  ];
  var kgTxt = function (g) { return (g / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 }); };
  /* Envío esperado según Shopify (mismo resultado que vería el cliente en la tienda) */
  function esperadoShopify(depto, gramos, productosConIva, ciudad, fecha) {
    var loc = localDe(ciudad, fecha);
    if (loc != null) {   // Pereira y Dosquebradas: domicilio con valor fijo
      if (productosConIva >= GRATIS_DESDE) return { valor: 0, gratis: true, zona: 'Domicilio local', tarifa: loc, local: true };
      return { valor: loc, zona: 'Domicilio local', local: true };
    }
    if (!depto) return { valor: null, motivo: 'sin_destino' };
    var t = SHOPIFY.filter(function (x) { return x.d.indexOf(depto) >= 0; })[0];
    if (!t) return { valor: null, motivo: 'sin_tarifa' };
    if (!(gramos > 0)) return { valor: null, motivo: 'sin_tarifa', zona: t.z };
    var desde = 0, r = null;
    for (var i = 0; i < t.r.length; i++) { if (t.r[i][0] == null || gramos <= t.r[i][0]) { r = t.r[i]; break; } desde = t.r[i][0]; }
    if (!r) return { valor: null, motivo: 'sin_tarifa', zona: t.z, rango: 'más de ' + kgTxt(desde) + ' kg' };
    var rango = r[0] == null ? 'más de ' + kgTxt(desde) + ' kg' : (desde ? kgTxt(desde) + ' a ' : 'hasta ') + kgTxt(r[0]) + ' kg';
    if (t.gratis && productosConIva >= GRATIS_DESDE) return { valor: 0, gratis: true, zona: t.z, tarifa: r[1], rango: rango };
    return { valor: r[1], zona: t.z, rango: rango, sinGratis: !t.gratis };
  }
  /* Domicilios locales: valor fijo por ciudad (no aplica la matriz por kilos) */
  var LOCALES = { pereira: 8000, dosquebradas: 8000 };
  /* Valores anteriores, para revisar validaciones de fechas pasadas: Dosquebradas fue $ 7.000 hasta el 12-dic-2026 */
  var LOCALES_ANTES = [{ hasta: '2026-12-12', ciudad: 'dosquebradas', valor: 7000 }];
  function localDe(ciudad, fecha) { var c = ciudadClave(ciudad), a = LOCALES_ANTES.filter(function (x) { return x.ciudad === c && fecha && fecha <= x.hasta; })[0]; return a ? a.valor : LOCALES[c]; }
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
  window.TribuEnvios = { esperadoShopify: esperadoShopify, shopify: SHOPIFY, tarifas: TAR, locales: LOCALES, gramos: GRAMOS, gratisDesde: GRATIS_DESDE, deptoDeCiudad: deptoDeCiudad, esperado: esperado };
})();
