"""Textos de las cuatro propuestas. Escribe globalsys/shared/data/content.json y content.js.

Uso: python3 propuestas/globalsys-fuente/_content/build_content.py   (build.sh ya lo ejecuta)
"""
import json, datetime as dt
from pathlib import Path
PUB = Path(__file__).resolve().parents[2] / "globalsys"
SIZES = {"hero-landscape": (1536,1024), "hero-portrait": (1024,1536), "scene-fabrica": (1536,1024), "scene-papel-datos": (1536,1024)}
def img(name, alt):
    w,h = SIZES.get(name,(1024,1024))
    return {"name":name,"src":f"/propuestas/globalsys/shared/img/{name}.webp","src_1024":f"/propuestas/globalsys/shared/img/{name}-1024.webp","src_640":f"/propuestas/globalsys/shared/img/{name}-640.webp","w":w,"h":h,"alt":alt}
IMG = {
 "hero-landscape": img("hero-landscape","Globo formado por puntos de datos conectados, con pólizas y documentos que se convierten en información digital"),
 "hero-portrait": img("hero-portrait","Globo de puntos de datos conectados con pólizas digitales a su alrededor"),
 "aud-corredor": img("aud-corredor","Un corredor de seguros muestra las pólizas de una familia en una tableta"),
 "aud-agencia": img("aud-agencia","El equipo de una agencia de seguros trabaja sobre un mismo sistema de pólizas"),
 "aud-red": img("aud-red","La directora de una red de agencias revisa un mapa con sus sucursales conectadas"),
 "prod-cartera": img("prod-cartera","Pólizas de varias aseguradoras, calendario de renovaciones y gráfico de cobros"),
 "prod-siniestros": img("prod-siniestros","Un siniestro avanza por etapas hasta su cierre, con aviso al cliente"),
 "prod-documental": img("prod-documental","Documentos en papel que pasan a un archivo digital ordenado y compartido"),
 "scene-fabrica": img("scene-fabrica","Un equipo de desarrollo arma módulos de software como bloques"),
 "scene-papel-datos": img("scene-papel-datos","Pilas de papel que se transforman en tableros digitales ordenados"),
 "empty-state": img("empty-state","Ilustración amable para una sección sin contenido"),
}

# ---------- confirm items (motivo is shown to the client: keep it neutral) ----------
CONFIRM = [
 ("fundacion","Empresa","Fundada en marzo de 2003","Dato del sitio actual: confirmar fecha para publicarla destacada"),
 ("experiencia-25","Números","Más de 25 años de experiencia del equipo fundador","Frase del sitio actual: confirmar cómo expresarla hoy"),
 ("experiencia-30","Números","Más de 30 años asesorando al mercado asegurador","Frase de la presentación de Runner de 2019: confirmar si se mantiene"),
 ("corretajes-20","Números","Más de 20 empresas de corretaje con soporte","Cifra de la presentación de Runner de 2019: confirmar el número actual"),
 ("paises","Empresa","Presencia en Venezuela, Panamá y España","Confirmar países vigentes y los datos de contacto de España"),
 ("tel-panama","Contacto","Teléfono de Panamá","Confirmar que es el número comercial que desean publicar"),
 ("correo-clientes","Contacto","Correo atencionclientes@globalsysla.com","Aparece en la presentación de 2019: confirmar si sigue activo"),
 ("horario","Contacto","Horario de atención","El sitio actual no lo indica: indicar el horario por país"),
 ("redes","Contacto","Redes sociales y WhatsApp","No encontramos perfiles oficiales: indicar cuáles desean enlazar"),
 ("clientes","Clientes","Nombres de clientes","Figuran en el sitio actual: confirmar que siguen vigentes y que autorizan aparecer"),
 ("testimonios","Clientes","Testimonios","Espacio reservado: se completará con testimonios reales y autorizados"),
 ("nombre-insurisk","Productos","Nombre InsuRisk","El sitio usa InsuRisk e Insurisk: confirmar la forma oficial"),
 ("marca-registrada","Productos","Símbolo ® en los productos","Confirmar en qué países están registradas las marcas"),
 ("miweb-alcance","Productos","Alcance de MiWeb","El sitio lo describe como archivo digital y como gestión de oficina: confirmar el enfoque"),
 ("gami","Productos","Gami","No aparece en el listado principal actual: confirmar si se sigue ofreciendo"),
 ("multi-aseguradora","Funciones","Cotización en línea con varias aseguradoras","Se presenta como proyecto realizado: confirmar si es una función estándar y con qué aseguradoras"),
 ("comisiones-productor","Funciones","Comisiones por productor","El sitio habla de comisiones de la empresa y de sus agentes: confirmar el detalle en Runner"),
 ("red-consolidada","Funciones","Vista de toda la red","El sitio describe accesos para sucursales y agencias: confirmar los reportes consolidados"),
 ("movil","Funciones","Uso desde el teléfono","Hoy se accede por navegador: confirmar si existe o se prevé una aplicación propia"),
 ("migracion","Servicios","Migración de datos","El sitio actual no la describe como servicio: confirmar si se ofrece y su alcance"),
 ("planes","Productos","Planes por módulos","Agrupación propuesta para la conversación: confirmar cómo se comercializa cada módulo"),
 ("reportes-regulador","Funciones","Información para la Superintendencia","El sistema tiene un módulo con ese nombre: confirmar reportes y países cubiertos"),
 ("seguridad","Funciones","Respaldo, alojamiento y seguridad","Confirmar proveedor, frecuencia de respaldo y certificaciones, si las hay"),
]
confirm = [{"id":i,"grupo":g,"etiqueta":e,"motivo":m} for i,g,e,m in CONFIRM]
CID = {c["id"] for c in confirm}

company = {
 "nombre":"GlobalSys","descriptor":"Casa de Software","lema_actual":"Herramientas para una mejor gestión.",
 "resumen_corto":"Software para corredurías y agencias de seguros.",
 "resumen":"GlobalSys desarrolla software de gestión para corredores, corredurías y agencias de seguros: pólizas, recibos, cobranzas, comisiones, siniestros y documentos en un solo sistema en línea.",
 "origen":"La empresa nació en Venezuela con el desarrollo de software para compañías de seguros y corretajes, y hoy también construye soluciones a la medida para otros sectores.",
 "fundacion":{"texto":"Fundada en marzo de 2003","anio":2003,"confirm":"fundacion"},
 "equipo":{"texto":"Un equipo fundador con más de 25 años de experiencia en sistemas","confirm":"experiencia-25"},
 "paises":[{"id":"ve","nombre":"Venezuela","rol":"Origen de la empresa"},{"id":"pa","nombre":"Panamá","rol":"Oficina"},{"id":"es","nombre":"España","rol":"Presencia","confirm":"paises"}],
 "mision":"Ofrecer una solución global a empresas, profesionales y usuarios particulares con productos informáticos propios, aplicaciones de gestión, soluciones en internet y consultoría, con servicios confiables y de alto valor añadido.",
 "vision":"Ser un referente del sector de las tecnologías de información e incorporar nuevos servicios a medida que la tecnología lo exija.",
 "filosofia":"Mejorar en forma permanente y adaptar nuestros productos a un entorno tecnológico que cambia.",
 "valores":["Trabajo en equipo","Colaboración","Servicio al cliente","Innovación y mejora continua","Transparencia","Comunicación","Integridad y ética","Formación personal y profesional"],
 "cifras":[
  {"id":"anio","valor":2003,"prefijo":"","sufijo":"","etiqueta":"Año de fundación","animar":False,"confirm":"fundacion"},
  {"id":"corretajes","valor":20,"prefijo":"+","sufijo":"","etiqueta":"Empresas de corretaje con soporte","animar":True,"confirm":"corretajes-20"},
  {"id":"experiencia","valor":30,"prefijo":"+","sufijo":" años","etiqueta":"Asesorando al mercado asegurador","animar":True,"confirm":"experiencia-30"},
  {"id":"paises","valor":3,"prefijo":"","sufijo":"","etiqueta":"Países con presencia","animar":True,"confirm":"paises"}],
}
contacto = {
 "correo":"contacto@globalsysla.com",
 "correo_clientes":{"valor":"atencionclientes@globalsysla.com","confirm":"correo-clientes"},
 "web":"https://globalsysla.com/",
 "oficinas":[
  {"id":"ve","pais":"Venezuela","razon_social":"GLOBALSYS, C.A.","direccion":"Urb. La Floresta, Caracas","telefono":"+58 (212) 286.69.90","tel_href":"tel:+582122866990"},
  {"id":"pa","pais":"Panamá","razon_social":"GLOBALSYS LATINOAMERICANA, S.A.","direccion":"Urb. Los Ángeles, Ciudad de Panamá","telefono":"+507 6612-9995","tel_href":"tel:+50766129995","confirm":"tel-panama"}],
 "horario":{"texto":"Horario por confirmar","confirm":"horario"},
 "redes":{"items":[],"texto":"Redes sociales por confirmar","confirm":"redes"},
 "formulario":{
  "titulo":"Solicite una demostración","texto":"Cuéntenos cómo trabaja hoy su correduría y le mostramos GlobalSys con un caso parecido al suyo.",
  "campos":[
   {"id":"nombre","etiqueta":"Nombre completo","tipo":"text","autocomplete":"name","requerido":True},
   {"id":"empresa","etiqueta":"Correduría o agencia","tipo":"text","autocomplete":"organization","requerido":True},
   {"id":"email","etiqueta":"Correo electrónico","tipo":"email","autocomplete":"email","requerido":True},
   {"id":"telefono","etiqueta":"Teléfono","tipo":"tel","autocomplete":"tel","requerido":False},
   {"id":"ciudad","etiqueta":"Ciudad y país","tipo":"text","autocomplete":"off","requerido":False},
   {"id":"perfil","etiqueta":"¿Cuál es su perfil?","tipo":"select","opciones_de":"perfiles","requerido":True},
   {"id":"comentarios","etiqueta":"¿Qué le gustaría mejorar primero?","tipo":"textarea","autocomplete":"off","requerido":False}],
  "boton":"Solicitar una demo",
  "error_requerido":"Complete este campo.","error_email":"Escriba un correo válido, por ejemplo nombre@empresa.com.",
  "exito_titulo":"Gracias, así se vería la confirmación","exito_texto":"Este formulario es una demostración: no envía ni guarda datos. Para hablar con GlobalSys, escriba a contacto@globalsysla.com."}
}

def m(id, icon, nombre, corto, texto, puntos, confirm=None, image=None):
    d={"id":id,"icono":icon,"nombre":nombre,"corto":corto,"texto":texto,"puntos":puntos}
    if confirm: d["confirm"]=confirm
    if image: d["imagen"]=image
    return d
modulos = [
 m("cartera","layers","Cartera de pólizas","Pólizas y recibos juntos","La relación entre póliza y recibo es el centro del sistema. Usted sigue cada operación desde la suscripción hasta que el recibo queda cargado.",["Estado de cada póliza y recibo","Consulta por cliente, aseguradora o ramo","Pólizas individuales y colectivas"],image="prod-cartera"),
 m("renovaciones","calendar-clock","Renovaciones","Avisos antes del vencimiento","El sistema muestra las pólizas por vencer y permite avisar al cliente por correo o mensaje de texto con modelos ya preparados.",["Aviso 15 días antes del vencimiento","Aviso el mismo día del vencimiento","Agenda de gestiones con responsable y fecha"],image="prod-cartera"),
 m("cobros","wallet","Cobranzas","Qué se debe y quién debe","Consulte en una sola pantalla los recibos pendientes, las cuentas por cobrar y las cuentas por pagar.",["Recibos pendientes por cliente","Cuentas por cobrar y por pagar","Registro de pagos en el sistema"]),
 m("comisiones","percent","Comisiones","Las suyas y las de su equipo","Lleve el control de las comisiones de la correduría y de sus productores o agentes, vinculadas a cada recibo.",["Comisión por póliza y recibo","Comisiones por productor","Conexión con administración y contabilidad"],confirm="comisiones-productor"),
 m("siniestros","shield-alert","Siniestros","Cada caso con su historial","Registre avisos de daños y siniestros, adjunte los documentos y dé seguimiento hasta el cierre.",["Registro de avisos de daños","Expediente con documentos adjuntos","Seguimiento por fecha y responsable"],image="prod-siniestros"),
 m("multi-aseguradora","network","Varias aseguradoras","Un solo lugar para todas","Reúna las pólizas de todas las aseguradoras con las que trabaja. GlobalSys ya conectó un corretaje con aseguradoras para cotizar automóviles en línea.",["Cartera unificada por aseguradora","Conexiones por servicio web","Cotización de automóvil en línea"],confirm="multi-aseguradora"),
 m("documentos","folder-open","Archivo digital","Menos papel, todo a mano","Cada proceso guarda sus documentos en su expediente. Búsquelos por cliente, póliza, recibo, siniestro o tipo de documento.",["PDF, imágenes, audio, video y ofimática","Búsqueda por varios criterios","Acceso en línea desde cualquier lugar"],image="prod-documental"),
 m("clientes","users","Clientes","La ficha completa","Tenga en una ficha los datos del cliente, sus pólizas, recibos, siniestros, documentos y gestiones.",["Historial de gestiones","Mensaje de bienvenida y seguimiento","Datos de contacto actualizados"]),
 m("agenda","list-checks","Agenda y gestiones","Tareas con responsable","Programe tareas para usted o para su equipo. Al terminar, la tarea queda registrada como gestión realizada.",["Tareas visibles al abrir el sistema","Resultado con fecha y hora","Reportes de seguimiento"]),
 m("comunicaciones","message-square","Correos y mensajes","Avisos programados","Programe correos y mensajes de texto según el tipo de acción, la fecha y la hora. Use los modelos incluidos o agregue los suyos.",["Correo electrónico y SMS","Modelos de redacción editables","Envíos por fecha y hora"]),
 m("reportes","bar-chart-3","Reportes","Información para decidir","Reportes y estadísticas para la gerencia y para cada área, con información actualizada.",["Producción, cobranzas y comisiones","Consultas personalizadas","Estadísticas por período"]),
 m("contabilidad","calculator","Contabilidad","Integrada con la operación","El módulo contable trabaja junto con el administrativo, para que la operación y los números coincidan.",["Contabilidad y administración integradas","Cuentas por cobrar y por pagar","Auditoría de operaciones"]),
 m("accesos","key-round","Accesos por perfil","Cada quien ve lo suyo","Cree perfiles según las funciones de su oficina y dé a cada persona solo los permisos que necesita.",["Perfiles configurables","Acceso para sucursales y asociados","Permisos que se cambian en cualquier momento"]),
 m("colectivas","heart-pulse","Pólizas colectivas de salud","Altas y bajas con prorrateo","Gestione pólizas colectivas de salud (HCM): planes, tablas de primas y el grupo asegurado completo.",["Carga del grupo desde Excel","Altas y bajas con prorrateo automático","Planes distintos para titulares y beneficiarios"]),
 m("movil","smartphone","Acceso desde el móvil","Solo necesita internet","Entre desde el navegador de su computadora, tableta o teléfono, sin instalar programas ni comprar equipos.",["Funciona en el navegador","Sin equipos adicionales","Disponible en línea"],confirm="movil"),
 m("regulador","landmark","Superintendencia","Un módulo dedicado","El sistema incluye un módulo para la información relacionada con el ente regulador.",["Módulo propio en el menú","Reportes por confirmar","Países por confirmar"],confirm="reportes-regulador"),
]
MID=[x["id"] for x in modulos]

productos = [
 {"id":"runner","nombre":"Runner","principal":True,"etiqueta":"Para corredurías y agencias","titular":"Toda su correduría en un solo sistema","descriptor":"Herramienta de apoyo tecnológico para el corretaje de seguros",
  "descripcion":"Runner reúne el trabajo administrativo, comercial, contable y documental de su correduría. Usted controla cada póliza y cada recibo, sabe qué está por vencer y mantiene informados a sus clientes.",
  "para":["independiente","agencia","red"],"modulos":[x for x in MID],"imagen":"prod-cartera","imagenes":["prod-cartera","prod-siniestros","prod-documental"],
  "beneficios":["Ahorra tiempo en tareas administrativas","Ordena la comunicación interna y con el cliente","Da control de cada operación, con fecha y responsable"],"confirm":["marca-registrada"]},
 {"id":"insurisk","nombre":"InsuRisk","principal":False,"etiqueta":"Para aseguradoras y cooperativas","titular":"Gestión integral para la empresa de seguros","descriptor":"Herramienta de gestión integral para la empresa de seguros",
  "descripcion":"InsuRisk cubre la producción y la administración de empresas y cooperativas de seguros: cartera, renovaciones, comisiones de agentes, consultas y reportes, en línea y desde cualquier dispositivo con internet.",
  "para":[],"modulos":["cartera","renovaciones","comisiones","documentos","agenda","reportes","accesos"],"imagen":"scene-papel-datos","imagenes":["scene-papel-datos"],
  "beneficios":["Gestiona la cartera completa","Avisa a tiempo las renovaciones","Administra las comisiones de los agentes"],"confirm":["nombre-insurisk","marca-registrada"]},
 {"id":"miweb","nombre":"MiWeb","principal":False,"etiqueta":"Para oficinas y autónomos","titular":"Documentos y administración en orden","descriptor":"Herramienta para el ingreso y la gestión de archivos digitalizados",
  "descripcion":"MiWeb centraliza documentos digitalizados, agenda, administración y control de gestión. Sirve a oficinas y profesionales de cualquier sector.",
  "para":["independiente"],"modulos":["documentos","agenda","contabilidad","accesos"],"imagen":"prod-documental","imagenes":["prod-documental"],
  "beneficios":["Centraliza la información","Facilita el trabajo en equipo","Reduce el manejo de papel"],"confirm":["miweb-alcance","marca-registrada"]},
 {"id":"gami","nombre":"Gami","principal":False,"secundario":True,"etiqueta":"Para grupos de empresas","titular":"Control administrativo del grupo","descriptor":"Herramienta integradora para el control administrativo de grupos de empresas",
  "descripcion":"Gami reúne el control administrativo de varias empresas de un mismo grupo.","para":[],"modulos":[],"imagen":"aud-red","imagenes":["aud-red"],"beneficios":["Control administrativo unificado"],"confirm":["gami","marca-registrada"]},
]
comparativa = {"titulo":"Qué producto le conviene","nota":"Comparación orientativa: el alcance final se define en la demostración.","columnas":["runner","insurisk","miweb"],
 "valores":{"si":"Incluido","no":"No es su enfoque","confirmar":"Por confirmar"},
 "filas":[
  {"id":"publico","nombre":"Pensado para","textos":{"runner":"Corredores, corredurías y agencias","insurisk":"Aseguradoras y cooperativas de seguros","miweb":"Oficinas y profesionales de cualquier sector"}},
  {"id":"cartera","nombre":"Pólizas y recibos","runner":"si","insurisk":"si","miweb":"no"},
  {"id":"renovaciones","nombre":"Avisos de renovación","runner":"si","insurisk":"si","miweb":"no"},
  {"id":"comisiones","nombre":"Comisiones","runner":"si","insurisk":"si","miweb":"no"},
  {"id":"siniestros","nombre":"Siniestros","runner":"si","insurisk":"confirmar","miweb":"no"},
  {"id":"documentos","nombre":"Archivo digital","runner":"si","insurisk":"si","miweb":"si"},
  {"id":"agenda","nombre":"Agenda y gestiones","runner":"si","insurisk":"si","miweb":"si"},
  {"id":"contabilidad","nombre":"Contabilidad","runner":"si","insurisk":"si","miweb":"si"},
  {"id":"accesos","nombre":"Accesos por perfil","runner":"si","insurisk":"si","miweb":"si"},
  {"id":"reportes","nombre":"Reportes","runner":"si","insurisk":"si","miweb":"si"}]}
planes = {"titulo":"Empiece con lo que necesita","nota":"Agrupación propuesta. Los módulos se definen con usted.","confirm":"planes","items":[
 {"id":"esencial","nombre":"Esencial","para":"independiente","texto":"Lo básico para llevar su cartera al día.","modulos":["cartera","renovaciones","cobros","clientes","documentos","movil"]},
 {"id":"equipo","nombre":"Equipo","para":"agencia","texto":"Para repartir el trabajo y medir resultados.","incluye":"Todo lo de Esencial, más:","modulos":["comisiones","siniestros","agenda","comunicaciones","accesos","reportes"],"destacado":True},
 {"id":"red","nombre":"Red","para":"red","texto":"Para coordinar varias oficinas con una sola información.","incluye":"Todo lo de Equipo, más:","modulos":["multi-aseguradora","contabilidad","colectivas","regulador"]}]}

servicios = [
 {"id":"medida","icono":"code-2","nombre":"Desarrollo a la medida","corto":"Software según su proceso","texto":"Analizamos su proceso y construimos la aplicación web o móvil que necesita, con componentes propios ya probados.","puntos":["Análisis y levantamiento de procesos","Aplicaciones web y móviles","Bases de datos a la medida"],"imagen":"scene-fabrica"},
 {"id":"integracion","icono":"plug","nombre":"Integración","corto":"Sistemas que se hablan","texto":"Conectamos su sistema con aseguradoras y otras plataformas mediante servicios web.","puntos":["Conexión con aseguradoras","Consultas y servicios en línea","Aplicaciones móviles unidas a su sistema"],"imagen":"scene-fabrica"},
 {"id":"soporte","icono":"life-buoy","nombre":"Soporte","corto":"Tickets con seguimiento","texto":"Cada solicitud abre un ticket en línea. Todos los interesados reciben aviso al abrirlo y al resolverlo.","puntos":["Sistema de tickets en línea","Avisos de apertura y cierre","Informes de tiempos de atención"],"imagen":"aud-agencia"},
 {"id":"migracion","icono":"database","nombre":"Migración de datos","corto":"De Excel y papel al sistema","texto":"Llevamos su información actual al nuevo sistema, con revisión antes de empezar a trabajar.","puntos":["Revisión de los datos actuales","Carga inicial","Validación con su equipo"],"imagen":"scene-papel-datos","confirm":"migracion"},
 {"id":"automatizacion","icono":"workflow","nombre":"Automatización y documentos","corto":"Procesos sin papel","texto":"Estudiamos sus flujos de trabajo, digitalizamos los documentos y automatizamos los pasos repetidos.","puntos":["Estudio de flujos de trabajo","Digitalización de documentos","Disponibilidad en línea"],"imagen":"scene-papel-datos"},
 {"id":"infraestructura","icono":"server","nombre":"Infraestructura y alojamiento","corto":"Alojamiento y mantenimiento","texto":"Alojamos, administramos y damos mantenimiento a la solución contratada.","puntos":["Alojamiento de aplicaciones","Administración y mantenimiento","Asesoría para adquirir soluciones"],"imagen":"scene-fabrica"},
]
perfiles = [
 {"id":"independiente","nombre":"Corredor independiente","corto":"Trabajo por mi cuenta","icono":"user-round","imagen":"aud-corredor","titular":"Más tiempo para sus clientes, menos para el papeleo",
  "texto":"Usted atiende, cotiza, cobra y renueva. Un solo sistema le recuerda qué sigue y guarda todo en su lugar.",
  "dolores":["Las renovaciones dependen de su memoria o de un Excel","Los documentos están repartidos entre correo, teléfono y carpetas","Cuesta saber qué comisiones faltan por cobrar"],
  "resultados":["Avisos antes de cada vencimiento","Expediente digital por cliente","Comisiones vinculadas a cada recibo"],
  "producto":"runner","plan":"esencial","modulos":["renovaciones","clientes","cobros","documentos","movil"],"cta":"Ver Runner para corredores"},
 {"id":"agencia","nombre":"Agencia o correduría con equipo","corto":"Tengo un equipo","icono":"users-round","imagen":"aud-agencia","titular":"Todo el equipo trabaja con la misma información",
  "texto":"Recepción, ejecutivos, cobranzas y siniestros comparten un sistema. Cada persona ve lo que necesita y cada tarea tiene responsable.",
  "dolores":["Cada persona lleva su propio archivo","No queda claro quién atiende cada siniestro","La gerencia espera días por un reporte"],
  "resultados":["Tareas con responsable y fecha","Siniestros con historial completo","Reportes actualizados para la gerencia"],
  "producto":"runner","plan":"equipo","modulos":["agenda","siniestros","comisiones","accesos","reportes"],"cta":"Ver Runner para equipos"},
 {"id":"red","nombre":"Red de agencias","corto":"Coordino varias oficinas","icono":"building-2","imagen":"aud-red","titular":"Varias oficinas, una sola información",
  "texto":"Dé acceso a sucursales, agencias y asociados según su perfil, y revise los resultados de toda la red en un mismo lugar.",
  "dolores":["Cada oficina reporta en un formato distinto","Las comisiones de productores se calculan a mano","No hay una vista completa de la cartera"],
  "resultados":["Acceso por sucursal y perfil","Comisiones por productor","Cartera de la red en una sola vista"],
  "producto":"runner","plan":"red","modulos":["accesos","comisiones","multi-aseguradora","contabilidad","reportes"],"cta":"Ver Runner para redes","confirm":"red-consolidada"},
]
sin_con = [
 {"id":"renovaciones","tema":"Renovaciones","sin":"Se revisan en un Excel y alguna se pasa","con":"El sistema muestra las que vencen y prepara el aviso"},
 {"id":"cobros","tema":"Cobranzas","sin":"Hay que llamar para saber qué está pendiente","con":"Una consulta muestra lo que le deben y lo que debe"},
 {"id":"comisiones","tema":"Comisiones","sin":"Se calculan a mano a fin de mes","con":"Quedan vinculadas a cada recibo"},
 {"id":"siniestros","tema":"Siniestros","sin":"El caso vive en correos y llamadas","con":"El caso tiene expediente, gestiones y responsable"},
 {"id":"documentos","tema":"Documentos","sin":"Carpetas, correos y fotos en el teléfono","con":"Un expediente digital con búsqueda por varios criterios"},
 {"id":"reportes","tema":"Reportes","sin":"Se arman a mano con datos de varias fuentes","con":"Se consultan en el sistema con datos actualizados"},
]
historia = [
 {"id":"papel","paso":1,"titulo":"Todo empieza en papel","texto":"Una solicitud, una cédula, una foto del vehículo. Cada documento en un lugar distinto.","imagen":"scene-papel-datos","icono":"file-text"},
 {"id":"captura","paso":2,"titulo":"La póliza entra al sistema","texto":"Se registran el cliente, la póliza y el recibo. Los documentos se guardan en su expediente.","imagen":"prod-documental","icono":"scan-line","modulos":["documentos","clientes"]},
 {"id":"gestion","paso":3,"titulo":"El equipo la gestiona","texto":"Cobros, comisiones y tareas quedan conectados a la misma póliza.","imagen":"prod-cartera","icono":"layers","modulos":["cartera","cobros","comisiones"]},
 {"id":"siniestro","paso":4,"titulo":"Si algo pasa, hay respuesta","texto":"El siniestro se registra, avanza por etapas y el cliente recibe noticias.","imagen":"prod-siniestros","icono":"shield-alert","modulos":["siniestros","comunicaciones"]},
 {"id":"renovacion","paso":5,"titulo":"La renovación llega a tiempo","texto":"El aviso sale antes del vencimiento. Usted llega primero.","imagen":"prod-cartera","icono":"calendar-clock","modulos":["renovaciones","agenda"]},
 {"id":"reporte","paso":6,"titulo":"Los datos ayudan a decidir","texto":"Producción, cobranzas y comisiones se consultan en un solo tablero.","imagen":"hero-landscape","icono":"bar-chart-3","modulos":["reportes"]},
]
T_COR,T_COOP="Sociedad de corretaje","Cooperativa de seguros"
clientes = {"titulo":"Empresas que han confiado en GlobalSys","nota":"Nombres por confirmar antes de publicar.","confirm":"clientes","mostrar_como":"texto",
 "items":[{"id":i,"nombre":n,"tipo":t,"destacar":t==T_COR,"confirm":"clientes"} for i,n,t in [
  ("herrera","Herrera de la Sota & Asociados",T_COR),("lebran","Lebran",T_COR),("serviseguros","Serviseguros, C.A.",T_COR),("segucarro","Segucarro",T_COR),("autocasco","AutoCasco",T_COR),("vfs","VFS",T_COR),
  ("autoplus","AutoPlus",T_COOP),("epica","Épica Red Segura",T_COOP),("mediterraneo","Internacional Mediterráneo",T_COOP),("mundial-amigo","Mundial Amigo 0314",T_COOP),("proteccion-corp","Protección Corp de Venezuela",T_COOP),("global","Global Garantía y Solidez",T_COOP),("integral-089","Nacional La Integral 089",T_COOP),("mirandina","La Mirandina",T_COOP),
  ("gamon","Gamón","Por confirmar")]]}
testimonios = {"confirm":"testimonios","items":[
 {"id":"t1","ilustrativo":True,"texto":"Aquí irá el testimonio de una correduría cliente.","autor":"Nombre por confirmar","cargo":"Cargo y correduría por confirmar"},
 {"id":"t2","ilustrativo":True,"texto":"Aquí irá el testimonio de una agencia con equipo.","autor":"Nombre por confirmar","cargo":"Cargo y agencia por confirmar"}]}
casos = [
 {"id":"cotizacion-auto","titulo":"Cotización de automóvil en línea","texto":"GlobalSys conectó un corretaje con varias aseguradoras por servicio web para emitir cotizaciones de automóvil en línea.","etiqueta":"Integración","confirm":"multi-aseguradora"},
 {"id":"tickets","titulo":"Soporte con tickets en línea","texto":"Un sistema propio registra las solicitudes de varias empresas a la vez e informa los tiempos de atención.","etiqueta":"Soporte"},
 {"id":"archivo-audiovisual","titulo":"Archivo audiovisual con búsqueda","texto":"GlobalSys diseñó y operó un sitio privado para consultar material audiovisual con transcripción y búsqueda por palabras.","etiqueta":"Desarrollo a la medida","secundario":True}]
faqs = [
 {"id":"instalar","p":"¿Necesito instalar algo o comprar equipos?","r":"No. Los sistemas funcionan en línea. Solo necesita un navegador y conexión a internet."},
 {"id":"movil","p":"¿Puedo usarlo desde el teléfono?","r":"Sí, desde el navegador de su teléfono o tableta. La disponibilidad de una aplicación propia está por confirmar.","confirm":"movil"},
 {"id":"aseguradoras","p":"¿Puedo llevar pólizas de varias aseguradoras?","r":"Sí. Usted registra las aseguradoras con las que trabaja y consulta toda su cartera en un solo lugar. Las conexiones automáticas se evalúan con cada aseguradora.","confirm":"multi-aseguradora"},
 {"id":"renovaciones","p":"¿El sistema avisa las renovaciones?","r":"Sí. Hay mensajes ya definidos para contratos por vencer, incluido uno 15 días antes, y usted puede agregar sus propios modelos."},
 {"id":"excel","p":"Hoy trabajo con Excel. ¿Cómo empiezo?","r":"En la demostración revisamos cómo tiene su información y qué conviene cargar primero. En pólizas colectivas, el grupo asegurado ya se puede cargar desde Excel.","confirm":"migracion"},
 {"id":"permisos","p":"¿Puedo decidir qué ve cada persona?","r":"Sí. El administrador crea perfiles según las funciones de la oficina y cambia los permisos cuando lo necesita."},
 {"id":"sucursales","p":"¿Sirve para varias oficinas?","r":"Sí. Puede dar acceso a sucursales, agencias y otros asociados según su perfil."},
 {"id":"colectivas","p":"¿Maneja pólizas colectivas de salud?","r":"Sí. Permite cargar planes y tablas de primas, registrar altas y bajas con prorrateo automático y modificar planes por asegurado."},
 {"id":"soporte","p":"¿Cómo funciona el soporte?","r":"Por un sistema de tickets en línea. Los interesados reciben aviso cuando se abre la solicitud y cuando se resuelve."},
 {"id":"medida","p":"¿Pueden adaptar el sistema a mi correduría?","r":"Sí. Los sistemas son configurables y GlobalSys también desarrolla software a la medida."},
 {"id":"datos","p":"¿Dónde se guardan mis datos?","r":"GlobalSys ofrece alojamiento y mantenimiento de sus soluciones. Los detalles de respaldo y seguridad están por confirmar.","confirm":"seguridad"},
]

# ---------- demo dashboard (all fictional; aggregates computed here) ----------
REF = dt.date(2027,1,15)
ASEG = [("a1","Aseguradora Demo Norte"),("a2","Aseguradora Demo Sur"),("a3","Aseguradora Demo Central"),("a4","Aseguradora Demo Vida")]
RAMOS=[("auto","Automóvil","car"),("salud","Salud","heart-pulse"),("vida","Vida","heart-handshake"),("hogar","Hogar","house"),("empresa","Empresa","briefcase")]
EST={"vigente":("Vigente","--estado-vigente"),"por-vencer":("Por vencer","--estado-por-vencer"),"vencida":("Vencida","--estado-vencida")}
MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"]
f=lambda d:f"{d.day} {MES[d.month-1]} {d.year}"
usd=lambda n:"USD "+f"{n:,.0f}".replace(",",".")
def dl(n): return "Vence hoy" if n==0 else (f"Vence en {n} día" + ("s" if n!=1 else "") if n>0 else f"Venció hace {-n} día"+("s" if n!=-1 else ""))
raw=[("Lucía Ferrer Montes","auto","a1",3,640,12,"Paula Ríos"),("Transportes El Faro Demo","empresa","a3",6,4200,10,"Andrés Luna"),("Hernán Ocampo Vidal","salud","a2",9,1850,15,"Paula Ríos"),("Panadería La Espiga Demo","empresa","a1",14,980,10,"Andrés Luna"),("Rosa Elvira Quintana","hogar","a2",15,320,18,"Marta Salas"),("Tomás Aguilar Peña","auto","a3",21,710,12,"Marta Salas"),("Clínica Dental Sonría Demo","salud","a4",28,5400,8,"Andrés Luna"),
 ("Ignacio Beltrán Cruz","vida","a4",74,900,20,"Paula Ríos"),("Familia Duarte Solís","salud","a2",112,2300,15,"Paula Ríos"),("Constructora Horizonte Demo","empresa","a3",150,8600,9,"Andrés Luna"),("Marina Lozano Rey","auto","a1",203,580,12,"Marta Salas"),("Óscar Pineda León","hogar","a1",265,410,18,"Marta Salas"),
 ("Gabriela Navas Ortiz","auto","a2",-2,690,12,"Marta Salas"),("Julio César Mora","vida","a4",-5,760,20,"Paula Ríos")]
an=dict(ASEG); rn={r[0]:r[1] for r in RAMOS}
polizas=[]
for k,(c,r,a,d,p,pc,ej) in enumerate(raw,1):
    e="vencida" if d<0 else "por-vencer" if d<=30 else "vigente"; v=REF+dt.timedelta(days=d)
    polizas.append({"id":f"p{k:02d}","numero":f"DEMO-{1000+k*37}","cliente":c,"ramo":r,"ramo_label":rn[r],"aseguradora":a,"aseguradora_label":an[a],"vence":v.isoformat(),"vence_label":f(v),"dias":d,"dias_label":dl(d),"prima":p,"prima_label":usd(p),"comision_pct":pc,"comision":round(p*pc/100),"comision_label":usd(round(p*pc/100)),"estado":e,"estado_label":EST[e][0],"estado_var":EST[e][1],"ejecutivo":ej})
TOTAL=248
por_ramo=[("auto",112),("salud",54),("vida",31),("hogar",29),("empresa",22)]; por_aseg=[("a1",83),("a2",71),("a3",58),("a4",36)]; por_est=[("vigente",225),("por-vencer",18),("vencida",5)]
for s in (por_ramo,por_aseg,por_est): assert sum(n for _,n in s)==TOTAL
for e,n in por_est: assert n>=sum(p["estado"]==e for p in polizas)
pct=lambda n:round(100*n/TOTAL,1)
meses=[("ago 2026",9100,1130),("sep 2026",10400,1290),("oct 2026",9800,1215),("nov 2026",11900,1480),("dic 2026",12600,1560),("ene 2027",8200,1010)]
cobros=[("al-dia","Al día",41200,"--estado-vigente"),("1-30","1 a 30 días",7300,"--estado-por-vencer"),("31-60","31 a 60 días",2900,"--estado-por-vencer"),("mas-60","Más de 60 días",1400,"--estado-vencida")]
pend=sum(c[2] for c in cobros[1:])
ET=["Aviso recibido","Documentos completos","En la aseguradora","Respuesta","Cerrado"]
sraw=[("s1","Tomás Aguilar Peña","Automóvil","Choque leve",3,"2027-01-06","Marta Salas","Esperamos la respuesta de la aseguradora"),("s2","Familia Duarte Solís","Salud","Reembolso médico",2,"2027-01-11","Paula Ríos","Falta enviar una factura"),("s3","Rosa Elvira Quintana","Hogar","Daño por agua",1,"2027-01-14","Marta Salas","Solicitar fotos al cliente"),("s4","Transportes El Faro Demo","Empresa","Robo de mercancía",4,"2026-12-18","Andrés Luna","Revisar la oferta con el cliente"),("s5","Marina Lozano Rey","Automóvil","Rotura de cristal",5,"2026-12-09","Marta Salas","Caso cerrado y cliente informado")]
siniestros=[]
for i,c,r,t,et,ab,ej,sig in sraw:
    est=("Cerrado","--estado-neutro") if et==5 else ("En trámite","--estado-tramite")
    siniestros.append({"id":i,"numero":f"SIN-DEMO-{i[1:]}","cliente":c,"ramo_label":r,"tipo":t,"etapa":et,"etapa_label":ET[et-1],"abierto":ab,"abierto_label":f(dt.date.fromisoformat(ab)),"ejecutivo":ej,"siguiente":sig,"estado_label":est[0],"estado_var":est[1]})
demo={"etiqueta":"Demo","aviso":"Demostración con datos ficticios. Las personas, empresas, aseguradoras y cifras no son reales.","producto":"Runner","titulo":"Tablero de su correduría","fecha_referencia":REF.isoformat(),"fecha_label":f(REF),"moneda":"USD",
 "usuario":{"nombre":"Paula Ríos","rol":"Ejecutiva de cuentas"},
 "menu":[{"id":"resumen","nombre":"Resumen","icono":"layout-dashboard"},{"id":"polizas","nombre":"Pólizas","icono":"layers"},{"id":"renovaciones","nombre":"Renovaciones","icono":"calendar-clock"},{"id":"cobros","nombre":"Cobranzas","icono":"wallet"},{"id":"siniestros","nombre":"Siniestros","icono":"shield-alert"},{"id":"documentos","nombre":"Documentos","icono":"folder-open"}],
 "kpis":[{"id":"polizas","etiqueta":"Pólizas en cartera","valor":TOTAL,"valor_label":str(TOTAL)},{"id":"por-vencer","etiqueta":"Vencen en 30 días","valor":18,"valor_label":"18","color_var":"--estado-por-vencer"},{"id":"pendiente","etiqueta":"Cobros atrasados","valor":pend,"valor_label":usd(pend),"color_var":"--estado-vencida"},{"id":"comisiones","etiqueta":"Comisiones de enero","valor":meses[-1][2],"valor_label":usd(meses[-1][2]),"nota":"Mes en curso"},{"id":"siniestros","etiqueta":"Siniestros en trámite","valor":sum(s["etapa"]<5 for s in siniestros),"valor_label":str(sum(s["etapa"]<5 for s in siniestros)),"color_var":"--estado-tramite"}],
 "ramos":[{"id":a,"nombre":b,"icono":c} for a,b,c in RAMOS],"aseguradoras":[{"id":a,"nombre":b} for a,b in ASEG],
 "por_ramo":[{"id":i,"nombre":rn[i],"polizas":n,"pct":pct(n)} for i,n in por_ramo],"por_aseguradora":[{"id":i,"nombre":an[i],"polizas":n,"pct":pct(n)} for i,n in por_aseg],"por_estado":[{"id":i,"nombre":EST[i][0],"polizas":n,"pct":pct(n),"color_var":EST[i][1]} for i,n in por_est],
 "por_mes":[{"mes":a,"primas":b,"primas_label":usd(b),"comisiones":c,"comisiones_label":usd(c),"parcial":a=="ene 2027"} for a,b,c in meses],
 "cobros":[{"id":a,"nombre":b,"monto":c,"monto_label":usd(c),"color_var":d} for a,b,c,d in cobros],
 "tabla_nota":f"Muestra de {len(polizas)} de {TOTAL} pólizas","polizas":polizas,"etapas_siniestro":ET,"siniestros":siniestros,
 "documentos":[{"id":"d1","nombre":"Póliza DEMO-1037.pdf","tipo":"Póliza","cliente":"Lucía Ferrer Montes","fecha_label":"12 ene 2027"},{"id":"d2","nombre":"Factura médica.pdf","tipo":"Siniestro","cliente":"Familia Duarte Solís","fecha_label":"11 ene 2027"},{"id":"d3","nombre":"Fotos del vehículo.jpg","tipo":"Siniestro","cliente":"Tomás Aguilar Peña","fecha_label":"6 ene 2027"},{"id":"d4","nombre":"Recibo de pago.pdf","tipo":"Recibo","cliente":"Ignacio Beltrán Cruz","fecha_label":"5 ene 2027"}],
 "tareas":[{"id":"g1","texto":"Llamar a Lucía Ferrer por la renovación de su automóvil","responsable":"Paula Ríos","cuando":"Hoy","modulo":"renovaciones"},{"id":"g2","texto":"Pedir la factura faltante a la familia Duarte","responsable":"Paula Ríos","cuando":"Hoy","modulo":"siniestros"},{"id":"g3","texto":"Enviar la propuesta a Transportes El Faro Demo","responsable":"Andrés Luna","cuando":"Mañana","modulo":"renovaciones"}],
 "guion":{"titulo":"Renueve una póliza en cuatro pasos","poliza":"p01","pasos":[
   {"id":"g-1","titulo":"El tablero avisa","texto":"La póliza de Lucía Ferrer vence en 3 días.","vista":"renovaciones"},
   {"id":"g-2","titulo":"Usted abre la ficha","texto":"Ve la póliza, los recibos y los documentos en un solo lugar.","vista":"polizas"},
   {"id":"g-3","titulo":"Envía el aviso","texto":"El mensaje ya está redactado. Usted lo revisa y lo envía.","vista":"renovaciones","mensaje":"Estimada Lucía: su póliza de automóvil vence el 18 de enero. ¿Desea que preparemos la renovación? Quedamos a su orden."},
   {"id":"g-4","titulo":"Todo queda registrado","texto":"La gestión se guarda con fecha, hora y responsable.","vista":"resumen"}],"final":"Así se vería una renovación en GlobalSys."}}
assert polizas[0]["dias"]==3 and polizas[0]["vence"]=="2027-01-18"; assert polizas[0]["numero"]=="DEMO-1037"

# ---------- wizard: every combination pre-computed ----------
Q2=[("renovaciones","Renovaciones y cobros","Se me pasan vencimientos o pagos",["renovaciones","cobros","comunicaciones"],"tener al día renovaciones y cobros"),("siniestros","Siniestros","Cuesta dar seguimiento a cada caso",["siniestros","agenda","documentos"],"dar seguimiento a cada siniestro"),("comisiones","Comisiones y cuentas","Calculo comisiones a mano",["comisiones","contabilidad","reportes"],"tener claras comisiones y cuentas"),("documentos","Papeles y archivos","No encuentro los documentos",["documentos","clientes","movil"],"encontrar cada documento")]
Q3=[("excel","Excel, papel y correo","migracion","Para empezar, revisamos con usted sus archivos actuales y qué conviene cargar primero."),("otro","Otro sistema","migracion","Para empezar, revisamos qué información conviene traer de su sistema actual."),("propio","Un sistema propio que quiero conservar","integracion","Para empezar, evaluamos cómo conectar GlobalSys con el sistema que ya usa.")]
EXTRA={"independiente":["movil"],"agencia":["accesos"],"red":["accesos","multi-aseguradora"]}
SUJ={"independiente":"Como corredor independiente","agencia":"Para una agencia o correduría con equipo","red":"Para una red de agencias"}
comb={}
for p in perfiles:
    for q,_,_,mods,obj in Q2:
        for h,_,serv,ini in Q3:
            ms=list(dict.fromkeys(mods+EXTRA[p["id"]]))
            comb[f"{p['id']}|{q}|{h}"]={"producto":"runner","plan":p["plan"],"servicio":serv,"modulos":ms,"titulo":"Le recomendamos Runner","texto":f"{SUJ[p['id']]}, lo primero es {obj}. {ini}","imagen":p["imagen"],"confirm":[c for c in ["planes","migracion" if serv=="migracion" else None,"multi-aseguradora" if "multi-aseguradora" in ms else None] if c]}
wizard={"titulo":"Encuentre su punto de partida","texto":"Tres preguntas y una recomendación. No le pedimos datos personales.","aviso":"Recomendación orientativa.","clave":"perfil|necesidad|hoy",
 "preguntas":[{"id":"perfil","pregunta":"¿Cómo trabaja usted?","opciones":[{"id":p["id"],"nombre":p["nombre"],"ayuda":p["corto"],"icono":p["icono"]} for p in perfiles]},
  {"id":"necesidad","pregunta":"¿Qué le quita más tiempo hoy?","opciones":[{"id":a,"nombre":b,"ayuda":c,"icono":{"renovaciones":"calendar-clock","siniestros":"shield-alert","comisiones":"percent","documentos":"folder-open"}[a]} for a,b,c,_,_ in Q2]},
  {"id":"hoy","pregunta":"¿Con qué lleva su cartera?","opciones":[{"id":a,"nombre":b,"ayuda":c,"icono":i} for (a,b,_,_),c,i in zip(Q3,["Archivos sueltos","Quiero cambiar o comparar","Busco conectarlo"],["file-spreadsheet","monitor","plug"])]}],
 "botones":{"siguiente":"Siguiente","atras":"Atrás","reiniciar":"Empezar de nuevo","cta":"Solicitar una demo"},"resultados":comb,
 "aseguradora":{"texto":"¿Representa a una aseguradora o cooperativa?","enlace":"Conozca InsuRisk","producto":"insurisk"}}

sitio={"titulo":"GlobalSys | Software para corredurías y agencias de seguros","descripcion":"Pólizas, renovaciones, cobranzas, comisiones, siniestros y documentos en un solo sistema en línea para corredores, corredurías y agencias de seguros.",
 "menu_actual":[{"id":"inicio","nombre":"Inicio"},{"id":"empresa","nombre":"La Empresa"},{"id":"fabrica","nombre":"Fábrica de Software"},{"id":"productos","nombre":"Productos"},{"id":"clientes","nombre":"Clientes"},{"id":"contacto","nombre":"Contáctenos"}],
 "heroes":[{"id":"h1","titulo":"El software que ordena su correduría","texto":"Pólizas, renovaciones, cobranzas, comisiones y siniestros en un solo lugar.","para":"p01-clasico"},{"id":"h2","titulo":"Vea toda su cartera en una pantalla","texto":"Runner conecta cada póliza con sus recibos, comisiones, siniestros y documentos.","para":"p02-producto"},{"id":"h3","titulo":"¿Cómo trabaja su correduría?","texto":"Cuéntenos quién es y le mostramos por dónde empezar.","para":"p03-perfil"},{"id":"h4","titulo":"Del papel a los datos","texto":"Siga la vida de una póliza, desde la primera firma hasta la renovación.","para":"p04-historia"}],
 "cta":{"principal":"Solicitar una demo","secundario":"Ver cómo funciona","contacto":"Hablar con GlobalSys","productos":"Ver productos"},
 "tambien":{"titulo":"También hacemos software a la medida","texto":"Además de los productos para seguros, GlobalSys desarrolla aplicaciones, integra sistemas y digitaliza documentos."},
 "etiquetas":{"demo":"Demo","por_confirmar":"Por confirmar","ilustrativo":"Texto ilustrativo"},
 "pie":"Propuesta para conversación · contenido borrador"}
ventajas=[{"id":"en-linea","icono":"globe","titulo":"En línea","texto":"Solo necesita un navegador y conexión a internet."},{"id":"configurable","icono":"sliders-horizontal","titulo":"Configurable","texto":"Se adapta a la forma de trabajar de su oficina."},{"id":"sin-papel","icono":"files","titulo":"Menos papel","texto":"Los documentos viven en el expediente digital."},{"id":"control","icono":"shield-check","titulo":"Control por perfil","texto":"Cada persona accede solo a lo que necesita."},{"id":"especialistas","icono":"badge-check","titulo":"Origen en seguros","texto":"El corretaje es parte de la empresa desde sus inicios."}]

data={"meta":{"cliente":"GlobalSys","titulo":"GlobalSys: propuestas de sitio web","idioma":"es-419","trato":"usted","aviso_prototipo":"Propuesta para conversación · contenido borrador","fecha_contenido":"2026-12-22","fuente":"https://globalsysla.com/"},
 "sitio":sitio,"empresa":company,"contacto":contacto,"ventajas":ventajas,"modulos":modulos,"productos":productos,"comparativa":comparativa,"planes":planes,"servicios":servicios,"perfiles":perfiles,"sin_con":sin_con,"historia":historia,"clientes":clientes,"testimonios":testimonios,"casos":casos,"faqs":faqs,"asistente":wizard,"demo":demo,"imagenes":IMG,"confirm":confirm}

# ---------- validation ----------
import re
for n in IMG: assert all((PUB/"shared/img"/f"{n}{s}.webp").exists() for s in ("","-1024","-640")),n
css=open(PUB/"shared/brand/tokens.css",encoding="utf-8").read(); used=set(); icons=set()
def walk(o,k=None):
    if isinstance(o,dict):
        for a,b in o.items(): walk(b,a)
    elif isinstance(o,list):
        for b in o: walk(b,k)
    elif isinstance(o,str):
        if k in("confirm",): used.add(o)
        if k in("imagen","imagenes"): assert o in IMG,o
        if k in("estado_var","color_var"): assert re.search(re.escape(o)+r":",css),o
        if k=="modulos": assert o in MID,o
        if k=="icono": icons.add(o)
        assert not re.search(r"(?:\b\w ){6,}",o),o
        assert "—" not in o,o
walk({k:v for k,v in data.items() if k!="confirm"})
assert used<=CID,used-CID; print("confirm not referenced from an entity:",CID-used)
for a in (modulos,productos,servicios,perfiles,faqs,confirm): assert len({x["id"] for x in a})==len(a)
s=json.dumps(data,ensure_ascii=False,indent=1); out=str(PUB/"shared/data")+"/"
open(out+"content.json","w",encoding="utf-8",newline="\n").write(s+"\n"); open(out+"content.js","w",encoding="utf-8",newline="\n").write("window.GS_CONTENT = "+s+";\n")
assert json.loads(open(out+"content.js",encoding="utf-8").read()[len("window.GS_CONTENT = "):-2])==data
print({k:len(v) for k,v in data.items() if isinstance(v,(list,dict))},"wizard",len(comb),"demo pol",len(polizas),"bytes",len(s.encode()))
