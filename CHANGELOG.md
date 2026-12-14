# Changelog

Versionado semántico: MAYOR.MENOR.PARCHE. Cada versión indica su fecha de publicación.

## [0.23.1] - 2026-12-14

### Mejorado
- **Nuevo estilo de login «Servidor», ahora el predeterminado:**
  - un servidor de cuatro unidades dibujado en 3D isométrico, con discos y **luces que parpadean**, sobre un piso con rejilla;
  - un cable lleva **paquetes de datos** hasta una **terminal flotante** que escribe comandos y muestra su resultado (`uptime`, `docker ps`, `df -h`, un respaldo con barra de progreso, `ufw status`…);
  - una barra de estado con CPU y RAM que cambian; mientras corre un comando, las luces y el cable se aceleran;
  - todo son datos de ejemplo, no del servidor real, porque la página es pública;
  - se ve en claro y en oscuro, y queda quieto con «movimiento reducido»;
  - los demás estilos siguen disponibles en **Apariencia → Pantalla de inicio de sesión**.

### Corregido
- **Los textos del login se pueden quitar:** antes, un campo vacío volvía al texto original, así que no había forma de ocultarlo. Ahora, si dejas vacío el lema, el titular, la descripción, el título o el subtítulo de la tarjeta, ese texto **no aparece** en el login. «Restablecer login» devuelve los textos originales.

## [0.23.0] - 2026-12-14

### Mejorado
- **Animaciones y detalles en todo el panel:**
  - al abrir una pantalla, el título y las tarjetas **entran en cascada** con un fundido suave;
  - en el **Dashboard**, los números de los medidores **cuentan hasta su valor** junto con la aguja;
  - el **menú lateral** marca la sección activa con una barra de acento, y los iconos se mueven un poco al pasar el ratón; la «M» de la marca tiene degradado y gira levemente al pasar;
  - las tarjetas de números y medidores **se elevan** al pasar el ratón, y los botones principales muestran un **brillo** que los cruza;
  - los diálogos aparecen con fundido.
- **Panel más vistoso, sobre todo en modo claro:**
  - el tema claro deja el tono crema y pasa a una **paleta menta y blanca**, la misma del login;
  - **aurora de fondo** (verde, cian y azul) detrás del contenido, también en oscuro;
  - **barra superior de vidrio**: translúcida y desenfocada;
  - tarjetas con **sombra en capas** y esquinas más redondas; los medidores y números llevan una **línea de luz** de acento arriba;
  - los títulos de las tarjetas llevan una marca de acento, y las tablas una **cabecera tintada** con fila resaltada al pasar;
  - **menú lateral** con degradado y un resplandor al pie; la sección activa va resaltada con acento;
  - **botón principal en degradado**, como el del login.

  Todo sale del color de acento elegido en **Apariencia**.
- **Login con seis estilos a elegir y textos propios** (Apariencia → **Pantalla de inicio de sesión**, solo administradores; vale para todos los usuarios):
  - **Aurora** (predeterminado): manchas de color que se mueven, red animada, fichas y una terminal que escribe sola;
  - **Núcleo 3D**: esfera de puntos de luz que gira, con pulsos de datos y dos anillos con satélites (nginx, docker…);
  - **Ondas**: capas de ondas de luz que fluyen por la parte baja de la pantalla;
  - **Fluido**: colores intensos que se mezclan, con la tarjeta de cristal al centro;
  - **Terminal**: consola de fósforo verde, siempre oscura, con el arranque del sistema corriendo detrás;
  - **Minimalista**: limpio y sin animaciones.

  Cada estilo tiene **vista previa** (abre el login con ese estilo sin guardarlo). También se pueden cambiar los **textos**: el lema bajo el nombre, el titular (dos líneas, la segunda resaltada), la descripción y el título y subtítulo de la tarjeta. Se guardan en `prefs.json`, así que entran en los respaldos del panel.
- **Login renovado en todos los estilos**: tarjeta de cristal con borde en degradado, campos con icono y botón en degradado con flecha; se ve bien **en modo claro** (antes quedaba lavado) y en el móvil; el aviso «Conexión cifrada» solo aparece en HTTPS.

### Corregido
- Archivos de contenedores: los mensajes «Elige un contenedor» y «No hay contenedores en marcha» ocupan todo el ancho de la tabla. Desde que hay casillas, ocupaban una columna menos.

## [0.22.0] - 2026-12-14

### Mejorado
- **Inicio de sesión renovado**, también en la verificación 2FA:
  - **diseño en dos columnas**: a la izquierda, una red de servidores animada, donde viajan «paquetes» y los nodos laten al recibirlos, y una terminal que escribe comandos sola (frases de ejemplo: la página es pública y no muestra datos del servidor); a la derecha, el formulario, que entra con una animación suave;
  - **mostrar u ocultar la contraseña** y aviso de **Bloq Mayús activado**;
  - al enviar, el botón dice **Verificando…** con un indicador y no se puede pulsar dos veces;
  - si el acceso falla, la tarjeta se sacude, **el usuario escrito se conserva** y el foco pasa a la contraseña;
  - en móvil, una sola columna con la red de fondo;
  - respeta el tema claro u oscuro y «reducir movimiento» (sistema o Apariencia). La animación se pausa con la pestaña oculta, y no usa nada externo.

## [0.21.0] - 2026-12-08

### Añadido
- Archivos de contenedores: **selección múltiple** con casillas, y con lo seleccionado:
  - **Copiar** / **Cortar** y **Pegar aquí** en otra carpeta del mismo contenedor. Copiar conserva dueño y permisos. No pisa nada: si en el destino ya existe un nombre, no pega y lo dice. Tampoco deja pegar una carpeta dentro de sí misma.
  - **Eliminar por lotes**, con una sola confirmación.

## [0.20.9] - 2026-12-08

### Corregido
- Archivos de contenedores: la lista mostraba **solo las carpetas**, nunca los archivos. El script marcaba cada archivo con `printf "-|"`, y `sh` toma un formato que empieza con guion por una opción. Por eso los archivos subidos «no aparecían» aunque estaban en el contenedor. Ahora se listan todos, y una prueba con un `sh` real lo comprueba.

## [0.20.8] - 2026-12-08

### Corregido
- Archivos de contenedores → **Subir**: decía «subido», pero el archivo no aparecía en carpetas de un volumen, como `storage`. `docker cp` lo dejaba en la capa del contenedor, debajo del volumen montado. Ahora se escribe con `docker exec`, igual que **Guardar**: llega al volumen, queda con el dueño de la carpeta y se escribe primero a un temporal, para no dejar un archivo a medias si la subida se corta.

## [0.20.7] - 2026-12-08

### Añadido
- Archivos de contenedores: **Descomprimir** en los `.zip`. Los extrae en una carpeta nueva junto al ZIP y con el dueño de la carpeta (`www-data` en las apps). Usa `unzip`, `bsdtar`, PHP (ZipArchive) o Python, lo que tenga el contenedor. Las rutas `../` dentro del ZIP no salen de la carpeta.

## [0.20.6] - 2026-12-08

### Mejorado
- Archivos de contenedores → **Subir**: el límite pasa de 100 MB a **1 GB por subida**, igual que en Archivos, para subir ZIP grandes. La subida se prepara en `/var/tmp`, que está en disco, y no en `/tmp`, que en Debian 13 está en RAM.

## [0.20.5] - 2026-12-08

### Corregido
- Archivos de contenedores → **Subir**:
  - los errores ya no se muestran como «SyntaxError: … `<!doctype` … is not valid JSON»: el aviso dice la causa real (por ejemplo, falta de espacio en el servidor) y queda en el registro del panel;
  - los archivos subidos quedan con el **dueño de la carpeta** (`www-data` en las apps), como se pretendía. Antes quedaban como `root` y la app no podía modificarlos ni borrarlos;
  - la lista se recarga también tras un error, para ver lo que sí se subió;
  - aviso antes de subir a una carpeta que no es un volumen, porque se perdería en el siguiente despliegue.

## [0.20.4] - 2026-12-01

### Mejorado
- Respaldos de apps → Recuperación ante desastres: la lista de servidores muestra la **carpeta** de cada uno (`\\servidor\cbu\Desarrollo…`), no solo su nombre, para saber de dónde se recupera cuando hay varias carpetas (Desarrollo y Producción) en el mismo equipo.

## [0.20.3] - 2026-12-01

### Añadido
- Respaldos de apps → Recuperación ante desastres: **Reemplazar…** en las apps que ya existen en este servidor. Elimina la app local, con su base y sus archivos, y la recupera completa desde el respaldo. Antes solo se podía recuperar una app que no existiera. El respaldo se valida antes de borrar nada.

## [0.20.2] - 2026-12-01

### Corregido
- Respaldos de apps, servidor Windows o NAS: **Recurso compartido** acepta `Recurso\Subcarpeta` y también la ruta copiada del Explorador de Windows (`\\servidor\Recurso\Subcarpeta`). El recurso es el primer nombre, y las subcarpetas se agregan delante de «Carpeta dentro del recurso». Antes daba «Recurso compartido inválido».

## [0.20.1] - 2026-11-24

### Corregido
- Despliegues en **Ubuntu** (y Debian 12): fallaban en las migraciones con `'name' does not match any of the regexes`. El panel instalaba y aceptaba el paquete `docker-compose`, que ahí es la versión 1.x. Ahora:
  - **Instalar** pone Compose v2 probando `docker-compose-v2` (Ubuntu), `docker-compose-plugin` (repositorio de Docker) y `docker-compose` (Debian 13), y comprueba que quedó la versión 2;
  - un `docker-compose` 1.x ya no cuenta como instalado: Requisitos lo dice y ofrece instalar la versión 2.

## [0.20.0] - 2026-11-24

### Añadido
- ☁️ **Contabo (VPS)** — nuevo módulo en **Red y acceso** para controlar por fuera los VPS de tu cuenta de Contabo, usando su API:
  - lista de todos los VPS con estado, IP, núcleos, memoria, disco, plan y región; el servidor donde corre el panel se marca como **Este servidor**;
  - **Encender**, **Reiniciar**, **Apagar** y **Forzar apagado**;
  - **Snapshots**: crear, revertir y eliminar;
  - apagar o revertir el propio servidor del panel exige escribir una confirmación, porque el panel se apaga con él;
  - las credenciales se prueban contra Contabo antes de guardarse, quedan en un archivo que solo lee root y no se muestran ni se registran;
  - respeta los permisos (solo lectura ve, no cambia), queda en la Auditoría y avisa por correo como cambio delicado.
- Ayuda: capítulo **Contabo (VPS)**.

## [0.19.2] - 2026-11-24

### Añadido
- Despliegues: **PHP 8.5** en la versión de PHP de las apps (imágenes `serversideup/php:8.5-fpm-nginx` y `8.5-fpm-apache`).
- Ayuda: **Cambiar la versión de PHP**. Incluye qué revisar antes, qué pasa si falla (la versión anterior sigue en línea) y que los parches (8.4.x) llegan solos en cada despliegue.

## [0.19.1] - 2026-11-23

### Mejorado
- Docker → **Volúmenes**:
  - por cada volumen dice **de quién es** (app de Despliegues, app ya eliminada, stack, anónimo…), **cuánto pesa** y **si está en uso** y por qué contenedores;
  - arriba suma lo que ocupan los que no se usan;
  - **Ver contenido** los abre en Archivos;
  - **Eliminar** borra los que no se usan, comprobándolo de nuevo y con un aviso fuerte si son de una app que existe;
  - **Eliminar los anónimos sin usar** borra solo volúmenes sin nombre, con Docker 23 o superior.
- Discos: «Volúmenes de Docker sin usar» lleva directo a esa tabla, filtrada, con el botón **Revisar y eliminar**.
- Bases de datos:
  - nueva tarjeta **Bases de las apps (Despliegues)**, con lo que ocupan los **datos** y el **volumen en disco** de cada app, y **Ver tablas** en el Explorador BD;
  - las bases del servidor se ordenan por tamaño;
  - aviso cuando los **binlogs** de MariaDB/MySQL ocupan más de 100 MB.
- Ayuda: «Volúmenes» en Docker y «Cuánto ocupa cada base» en Bases de datos, con las causas típicas de crecimiento y cómo liberar espacio.

## [0.19.0] - 2026-11-19

### Añadido
- **Archivos de contenedores** (menú **Archivos y discos**; también los botones **Archivos** de Docker y de la tabla Contenedores de cada app):
  - es un gestor de archivos dentro de cualquier contenedor en marcha;
  - permite navegar, abrir y editar texto (hasta 2 MB, avisando si el archivo cambió mientras se editaba), descargar archivos o carpetas (`.tar`), subir, crear, renombrar y eliminar;
  - lo nuevo queda con el dueño de la carpeta (`www-data` en las apps);
  - marca qué carpetas son **volúmenes** (se conservan) y avisa de que el resto se pierde al volver a desplegar.

  Funciona con `docker exec` y `docker cp`, así que los enlaces simbólicos se resuelven dentro del contenedor. El rol Solo lectura no tiene acceso.
- Almacenamiento → **Mover la swap a un archivo y ampliar**: para Debian sin LVM, con la swap después de la raíz. El panel respalda la tabla, `fstab` y `resume`, apaga la swap y borra su partición y la extendida. Después amplía la raíz en línea, crea `/swapfile` del mismo tamaño y actualiza `fstab` y el initramfs. Solo se ofrece si la swap en uso cabe en la RAM.
- Si una operación de Almacenamiento falla, el aviso muestra el comando que falló y su salida.

### Corregido
- Almacenamiento: la **partición extendida** de MBR (`sda2`, 1 KB) aparecía como «libre» con el botón **Crear PV**, y crear un PV ahí podía romper las particiones lógicas, como la swap. Ahora aparece como **extendida**, sin acciones.

## [0.18.1] - 2026-11-12

### Documentación
- Respaldos de apps: nueva pregunta frecuente **¿Puedo pasar las apps a otro servidor con MatiPanel?**, con el paso a paso de **Recuperación ante desastres** para mudar apps y el cambio definitivo. Reemplaza la respuesta vieja, que decía que había que hacerlo a mano. También se aclara dónde está la tarjeta: al final de **Respaldos de apps**, no en **Respaldos**.
- Migrar proyectos: aviso al inicio para las apps que ya están en otro MatiPanel.

## [0.18.0] - 2026-11-09

### Añadido
- Almacenamiento → **Discos y LVM**: nueva tarjeta **Espacio sin usar en los discos**, para usar el espacio de un disco agrandado en el hipervisor.
  - **Detectar espacio nuevo** hace que el kernel vuelva a leer el tamaño de los discos (`device/rescan`).
  - **Ampliar** respalda la tabla de particiones con `sfdisk`, prueba con `growpart --dry-run` y amplía la última partición hasta el final del disco. En MBR con partición lógica, amplía antes la extendida.
  - Después amplía el contenido (`pvresize`, `resize2fs`, `xfs_growfs` o `btrfs filesystem resize max`). Si es LVM, ofrece dar el espacio nuevo a un volumen lógico, por defecto el de `/`.
  - Todo se hace en línea. Si no se puede (por ejemplo, Debian sin LVM con la swap después de la raíz), explica el motivo en lugar de intentarlo.
- `cloud-guest-utils` (growpart) se puede instalar desde Almacenamiento.

## [0.17.0] - 2026-11-05

### Añadido
- Despliegues → **Importar**: **Copiar la base de datos** también funciona cuando la app nueva usa **PostgreSQL** y la vieja usaba MariaDB/MySQL en el mismo servidor. Convierte los datos con **pgloader** (lo instala si falta) sobre una copia temporal de la base vieja, de la que quita las tablas y columnas que ya no existen en el código, por ejemplo de migraciones borradas después de ejecutarse. Avisa de las columnas que la base vieja no tiene y marca la importación como fallida si pgloader informa errores. Al terminar, siempre borra la copia, el usuario temporal y el archivo de configuración. La base vieja no se modifica.
- **Analizar** lista las consultas del código que PostgreSQL no entiende (`FIELD`, `DATE_FORMAT`, `GROUP_CONCAT`, `IFNULL`, `STR_TO_DATE`) y recuerda que `like` distingue mayúsculas.

## [0.16.3] - 2026-11-04

### Corregido
- Despliegues: con HTTPS y **Redirigir HTTP a HTTPS**, el puerto propio de la app (`http://servidor:8081`) redirigía con 301. El navegador guarda las 301 para siempre, así que, al quitar después el nombre o el HTTPS, seguía mandando cada ruta ya visitada al nombre viejo, aunque el servidor ya no redirigiera. Ahora esa redirección es 302 (temporal). La documentación explica cómo limpiar las 301 que ya guardó el navegador.

## [0.16.2] - 2026-11-03

### Documentación
- Guía de migración de proyectos: nueva sección **De MariaDB o MySQL a PostgreSQL**. Incluye un script con pgloader que trabaja sobre una copia temporal de la base vieja y omite las tablas y columnas que ya no existen en el código (migraciones borradas después de ejecutarse). También tiene una tabla de consultas que cambian entre las dos bases (`FIELD`, `DATE_FORMAT`, `like` y mayúsculas).
- Preguntas frecuentes: **Nadie puede iniciar sesión con la misma contraseña de siempre**. Cubre la extensión `ldap` que falta en el contenedor (login por Active Directory), las mayúsculas en PostgreSQL y cómo comprobar cada caso desde la Terminal.

## [0.16.1] - 2026-11-03

### Corregido
- Despliegues: los **starter kits de Laravel 12** (Vue, React o Livewire con **Wayfinder**) fallaban en `npm run build` con `php: not found`, porque el plugin de Vite de Wayfinder ejecuta `php artisan wayfinder:generate` y los assets se compilaban en una imagen de Node sin PHP. Ahora el panel lo detecta (`package.json` o `vite.config`) y compila los assets sobre la imagen PHP de la app, con Node 22; el resto de los proyectos se compila igual que antes.

## [0.16.0] - 2026-11-02

### Añadido
- 📥 **Importar un proyecto que ya está en el servidor** — nueva pestaña **Importar** en cada app de Despliegues: analiza la carpeta de Apache (`/var/www/…`) y copia el `.env` con la misma `APP_KEY` (sin pisar lo que maneja el panel; con la base del servidor cambia `localhost` por `host.docker.internal`), la base de MariaDB/MySQL del servidor al contenedor de la app (con progreso en vivo y corrección de la collation de MySQL 8) y `storage/app` al volumen. Avisa de cambios sin subir a git, subidas en `public/` que se perderían, Laravel Mix sin `build`, y del cron, Supervisor y sitio de Apache que habrá que desactivar.
- 🔒 **HTTPS por app** — tarjeta **HTTPS** en Configuración: **Let's Encrypt** (instala certbot, valida por el puerto 80 y se renueva solo), **autofirmado** para la red interna o **certificado propio** (CA del Active Directory, comprado o comodín; se valida clave, nombre y vigencia). Redirección de HTTP a HTTPS opcional (también del puerto propio). Funciona con Nginx o con Apache en el 80/443. Los certificados de las apps se vigilan en Notificaciones.
- 🗂️ **Respaldo de la configuración del panel** — en Respaldos de apps: usuarios con 2FA, permisos, notificaciones y umbrales, apariencia, monitor, multiservidor, respaldos, stacks y certificado HTTPS a los mismos servidores de respaldo (SSH o Windows), programado o al momento; restauración verificada con SHA-256 que conserva los servidores de respaldo actuales y reinicia el panel, también en un servidor nuevo para la recuperación ante desastres.

### Mejorado
- 🧰 **Instalador más listo** — recuerda el puerto en `/etc/default/matipanel` (las actualizaciones ya no necesitan `MATIPANEL_PORT`; en instalaciones anteriores lo toma de la unidad systemd) y muestra cuál usará y de dónde salió; si el puerto lo ocupa otro programa se detiene antes de instalar, dice cuál es y sugiere uno libre; avisa si el usuario no tiene contraseña de Linux (VPS con clave SSH) y ofrece ponérsela; y si se instala desde `/tmp` sugiere moverlo a `/opt/matipanel-src`. La guía de instalación usa ahora `/opt/matipanel-src`.

### Corregido
- Con el nombre interno atendido por **Apache**, la app recibe el esquema y el puerto originales (`X-Forwarded-Proto`/`X-Forwarded-Port`) y ya no genera enlaces con el puerto propio (`http://nombre:8081/…`).

## [0.15.2] - 2026-11-02

### Documentación
- 📦 **Migrar proyectos existentes a Despliegues** — nueva guía en la Ayuda para pasar proyectos Laravel que están en la carpeta de Apache (con la base en el mismo servidor) a Despliegues con git: inventario, subir el código a GitHub, usar la base del servidor o una propia (con importación del volcado), copiar la `APP_KEY` y los archivos subidos, probar en paralelo, cambiar el tráfico, volver atrás, PHP 8.1 o anterior, Laravel Mix y proyectos PHP.

## [0.15.1] - 2026-10-28

### Corregido
- Artisan: `migrate`, `db:seed`, `migrate --seed` y similares ya no se cancelan en producción («Command cancelled»); el panel les agrega `--force` (los destructivos siguen pidiendo confirmación en el panel) y muestra el comando tal como se ejecutó.

## [0.15.0] - 2026-10-28

### Añadido
- 🐘 **PHP del contenedor** — en Configuración de cada app: versión, extensiones extra, ajustes de `php.ini` (memoria, subida máxima, tiempo máximo y zona horaria, aplicables sin compilar) y paquetes del sistema (apt) dentro de la imagen; botón para ver la versión, las extensiones cargadas y el `php.ini` efectivo del contenedor en marcha.
- 🔍 **Extensiones detectadas desde composer** — las extensiones que piden `composer.json` y `composer.lock` (por ejemplo `ext-gd` de phpspreadsheet) se instalan solas en la imagen generada; el log dice cuáles.

## [0.14.0] - 2026-10-28

### Añadido
- 🗄️ **Elegir la base de datos al crear una app** — con MariaDB o PostgreSQL propia, el **nombre de la base** (también su usuario) se elige en el asistente; o, con **base externa**, motor, servidor, puerto, base, usuario y contraseña se escriben solos en el `.env` (en proyectos PHP también en sus propias variables, como `DB_NAME`/`DB_USER`/`DB_PASS`). La contraseña externa se guarda aparte, no en la configuración.
- Los contenedores de las apps ven al servidor como `host.docker.internal`, para usar una base de datos instalada en el mismo servidor.
- El Resumen de la app muestra el nombre de la base o los datos de la base externa.

## [0.13.0] - 2026-10-28

### Añadido
- 🐳 **Terminal dentro de los contenedores** — en la Terminal, el selector **Dónde** lista los contenedores en marcha agrupados por proyecto; elige uno y la consola se abre dentro (`docker exec`), con el usuario de la imagen (`www-data` en las apps) o **como root** del contenedor. Botón **consola** en Docker y **Consola** en los contenedores de cada app de Despliegues. Requiere permiso de Terminal y de Docker y queda en la Auditoría.

### Cambiado
- La terminal se cierra en el navegador cuando el programa termina (`exit`), en vez de quedar abierta sin responder.

## [0.12.1] - 2026-10-28

### Corregido
- Despliegues de Laravel: si `package-lock.json` no coincide con `package.json`, la imagen ya no falla en `npm ci`: usa `npm install` y deja un aviso claro en el log para corregir el lock en el repositorio.

## [0.12.0] - 2026-10-27

### Añadido
- 💽 **Qué ocupa más espacio** — en Discos: carpetas y archivos ordenados por tamaño con su porcentaje, navegables carpeta por carpeta (sin pasar a otras particiones, con prioridad baja y guardado 10 min), enlace a Archivos y lista de archivos de más de 50 MB.
- 🧹 **Qué se puede limpiar** — tamaño y botón para cada limpieza segura: caché de APT/DNF, journal (deja 200 MB), logs rotados, volcados de memoria, caché de compilación e imágenes de Docker, paquetes huérfanos y kernels viejos, caché de root y papeleras; volúmenes de Docker y respaldos locales solo se informan. Dice cuánto espacio se liberó.
- 🧠 **¿En qué se usa la memoria?** — en Procesos: reparto entre programas, caché (que se libera sola), disponible y swap; memoria por programa agrupando sus procesos (PSS, sin contar dos veces la compartida) con consejos para MariaDB, PHP-FPM, Apache, Java y otros; memoria de cada contenedor de Docker con su proyecto y límite.

### Cambiado
- La lista de procesos muestra la memoria en MB/GB, se puede ordenar por ella y ya no se corta en 200 procesos.
- Los correos de memoria, CPU y carga llevan a Procesos, y los de disco e inodos a Discos.

## [0.11.0] - 2026-10-27

### Añadido
- 🎚️ **Umbrales del servidor configurables** — en Notificaciones: aviso y grave para CPU, memoria, swap, carga (por núcleo), disco, inodos y temperatura de la CPU, con tiempo **sostenido** (promedio de 1 a 60 min) para no avisar por picos; activar o no servicios caídos y contenedores con error. Cada partición puede usar el umbral general, uno propio o no vigilarse. Se ve el valor actual en color junto a cada umbral.
- La barra de estado y los correos usan los mismos umbrales; se puede elegir recibir correo solo de los problemas graves.
- Correo «Empeoró» cuando un aviso pasa a problema grave, y cada correo de problema indica el umbral que lo disparó.

### Cambiado
- Valores por defecto: CPU aviso 85 % / grave 95 % sostenido 5 min (antes 90 % durante 30 s, solo aviso); carga sostenida 5 min con nivel grave a 3 × núcleos; nuevas métricas de inodos y temperatura.

## [0.10.1] - 2026-10-27

### Cambiado
- 🧭 **Menú compacto rediseñado** — un icono por sección (seis en total, sin barras de desplazamiento) con la sección actual resaltada; al pasar el mouse se abre un panel flotante con el nombre de la sección y sus módulos.
- 🏷️ **Versión visible** — junto al nombre MatiPanel en el menú (debajo de la «M» en el menú compacto) y en la pantalla de inicio de sesión; lleva a «Acerca de».

## [0.10.0] - 2026-10-27

### Añadido
- ↔️ **Colapsar el menú a un clic** — botón en la barra superior (en cualquier pantalla) que deja el menú solo con iconos y lo vuelve a expandir; se recuerda por usuario.
- ⛶ **Pantalla completa en el Explorador BD** — oculta el menú y la barra superior y usa toda la pantalla para el árbol, los datos, las consultas y el diagrama; se sale con **Salir** o **Esc**.

## [0.9.0] - 2026-10-27

### Añadido
- ✉️ **Correos con diseño** — cada aviso llega en HTML (y en texto para los programas que no lo muestran): franja y símbolo de color según el tipo (problema, aviso, correcto, información, también en el asunto), tabla de detalles, el registro del error en un bloque aparte y botón **Abrir en MatiPanel** a la pantalla correspondiente.
- 👁️ **Vista previa** — en Notificaciones, «Ver ejemplo» muestra cómo llega cada aviso y permite enviarlo de prueba.
- 🔔 **Avisos nuevos**:
  - El servidor se reinició (cuánto estuvo fuera de servicio).
  - Certificados SSL por vencer o vencidos (Let's Encrypt y el del panel).
  - Inicio de sesión en el panel desde una IP nueva y, opcionalmente, cada inicio de sesión.
  - Inicios de sesión por SSH en el servidor.
  - Cambios delicados hechos en el panel: usuarios, permisos, firewall, SSH, apagado, borrados y restauraciones, con quién y desde dónde.
  - Activar o desactivar el 2FA.
  - Respaldos programados de carpetas, correctos o fallidos.
  - **Resumen diario** a la hora elegida: estado, recursos, respaldos, despliegues, actualizaciones, monitor y seguridad de las últimas 24 h.
- 🐳 La barra de estado (y el aviso de problemas) incluye los contenedores de Docker que se reinician sin parar, se detienen con error o no responden.

### Cambiado
- Los avisos de despliegues, respaldos, monitor, actualizaciones, bloqueos y versión nueva traen sus datos en tablas; las actualizaciones de seguridad van en su propia tabla y en rojo.
- La pantalla de Notificaciones agrupa los avisos (Servidor, Seguridad, Apps y respaldos, Resumen).

## [0.8.0] - 2026-10-27

### Añadido
- 🆘 **Recuperación ante desastres** — en Respaldos de apps: con un MatiPanel recién instalado y el mismo servidor de respaldos, lista las apps respaldadas y las recrea con un clic: configuración original, base de datos y archivos restaurados **antes** del primer despliegue (las migraciones corren sobre los datos recuperados) y despliegue desde GitHub. Si el puerto está ocupado asigna otro; si algo falla deshace todo para reintentar. Guía paso a paso en la Ayuda.
- 🔑 El respaldo de configuración incluye la clave de despliegue de GitHub, para volver a clonar repositorios privados en otro servidor.

### Seguridad
- La configuración recuperada se lee en memoria (sin extraer rutas ni enlaces del archivo) y su `app.json` se valida campo por campo antes de crear nada.

### Cambiado
- Un respaldo incompleto o borrado muestra un mensaje claro en vez del error de `cat`.

## [0.7.0] - 2026-10-27

### Añadido
- 🪟 **Respaldos de apps en Windows** — carpetas compartidas (SMB) de Windows Server o NAS con una cuenta del Active Directory (`DOMINIO\usuario`), cifrado SMB 3, prueba de conexión que escribe un archivo real y mensajes claros para cada error (credenciales, recurso, firewall, SMB antiguo).
- 🗂️ **Varios servidores de respaldo** — Linux/Unix por SSH y Windows/NAS por SMB a la vez; cada app elige su servidor y la lista de respaldos permite ver, restaurar y eliminar en cualquiera de ellos. La configuración anterior se migra sola como primer servidor.

### Seguridad
- La contraseña de la cuenta de Windows se guarda solo en el servidor (0600), nunca vuelve al navegador ni a la Auditoría, y se entrega a `mount.cifs` en un archivo temporal, no en la línea de órdenes.
- Sobre la carpeta compartida montada, las órdenes se ejecutan como `nobody`: un enlace simbólico puesto en el servidor remoto no puede leer ni escribir archivos de root de este equipo.

### Cambiado
- El instalador agrega `cifs-utils`.

## [0.6.0] - 2026-10-27

### Añadido
- 🎨 **Estilo «Moderno»** — en Apariencia → Estilo, un aspecto nuevo para toda la interfaz inspirado en TailAdmin: menú claro, barra superior blanca, tarjetas con sombra suave y esquinas amplias, tablas con cabecera tintada, controles segmentados y versión oscura en azul noche. Se elige por usuario, se puede volver a «Clásico» en un clic y respeta acento, tema, tamaño, densidad y bordes.

## [0.5.1] - 2026-10-26

### Cambiado
- 💙 **Favicon nuevo** — la «M» de Matías con un corazón azul, en vectores (nítido en pestañas claras y oscuras), con versiones PNG/ICO para todos los navegadores y el ícono de acceso directo en móviles; ahora también en las pantallas de inicio de sesión.

## [0.5.0] - 2026-10-26

### Añadido
- 🏷️ **Versión e historial de actualizaciones** — «Acerca de» muestra la versión, el commit, la fecha de instalación, cada actualización y las novedades; la actualización queda en la Auditoría y avisa por correo.
- 🔗 **Diagrama: relaciones deducidas y lista de relaciones** — para bases sin claves foráneas declaradas (Laravel/PHP), con prefijos de tablas; líneas visibles con cualquier zoom, menos cruces y tabla de relaciones con clic para ubicarlas.
- 🗺️ **Diagrama entidad-relación** — pestaña «Diagrama» en el Explorador BD (MariaDB/MySQL y PostgreSQL): tablas con PK/FK, relaciones, distribución automática padre→hijo, mover, zoom, búsqueda, solo columnas clave y exportación a SVG/PNG.
- 📦 **Aviso de actualizaciones** — revisión horaria de paquetes (APT/DNF) con correo cuando aparecen versiones nuevas, las de seguridad primero; cada versión se avisa una sola vez y la barra de estado indica las de seguridad pendientes.
- 📡 **Monitor de servicios** — comprueba URLs (HTTP/HTTPS con código y palabra clave), puertos TCP y equipos (ping) de tu red; disponibilidad 24 h/7 d/30 d, latencia, incidentes, aviso por correo y en la barra de estado.
- 🛡️ **Seguridad del servidor** — chequeo con semáforo y puntuación (SSH, firewall, actualizaciones de seguridad, reinicio pendiente, puertos expuestos, cuentas) con correcciones validadas y gestión de fail2ban (jaula SSH, bloquear y desbloquear IPs).
- 🔐 **Permisos del panel** — roles por usuario: administrador, solo lectura (sin terminal, archivos ni datos), módulos concretos o sin acceso; el menú muestra solo lo permitido.
- 🔑 **Claves SSH** — en Usuarios y grupos: ver, agregar y quitar las claves autorizadas de cada usuario, con huella SHA-256 y escritura segura frente a enlaces simbólicos.
- 🧱 **Stacks** — proyectos de Docker Compose propios con plantillas, validación, avisos de configuraciones peligrosas, logs y acciones.
- 🖥️ **Sistema renovado** — resumen del equipo, reloj en vivo, servidor NTP, aviso de reinicio pendiente, reinicio/apagado programado y cancelable, sesiones en tablas, intentos fallidos de SSH por IP y detalle de procesador y dispositivos.
- 🧪 **Pruebas en el repositorio** — `python tests/run.py` corre todas las pruebas y auto-pruebas (Windows y Linux, nunca como root).
- 🧾 **Auditoría** — registro de quién hizo qué, cuándo y desde dónde (acciones, descargas sensibles, inicios de sesión, terminales), sin secretos, con filtros y exportación CSV; se conserva un año.
- ✉️ **Notificaciones por correo** — SMTP propio; avisos de problemas del servidor (y cuando se resuelven), despliegues, respaldos y bloqueos de inicio de sesión, con recordatorios opcionales.
- 🗄️ **Respaldos de apps** — base de datos, volúmenes y configuración de cada app desplegada a otro servidor Linux por SSH, programados (diario/semanal/6 h), con retención, verificación SHA-256 y restauración.
- 📶 **Tráfico de red** — ancho de banda por interfaz en vivo y con historial de 7 días, quién consume (equipos, servicios, procesos y conversaciones con tcpdump), capturas .pcap para Wireshark y alertas de uso y errores en la barra de estado.
- 📋 **Tablas** — filtro, orden por columna y paginador (10 por página por defecto) en las tablas del panel.
- 🐳 **Docker por proyecto** — contenedores agrupados por aplicación o proyecto de Compose (app, base de datos, Redis…), con nombres propios para grupos y contenedores.
- 🗄️ **Explorador BD para apps desplegadas** — selector «Servidor» para gestionar la base del contenedor de cada aplicación (MariaDB o PostgreSQL), con enlace desde el Resumen de la app.
- 🔀 **Nombre interno con Apache** — si Apache ocupa el puerto 80, el panel crea un sitio en Apache que reenvía el nombre interno a la app.
- 🐘 **Despliegues de PHP genérico** — tipo de proyecto «PHP» para frameworks que no son Laravel (Quetzal/Bee, PHP puro): Apache con `.htaccess`, carpeta pública, ruta del `.env`, carpetas persistentes y comando de migraciones propio. También en Docker, sin cortes.

### Seguridad (auditoría con security-review)
- Archivos: chmod y chown ya no siguen un enlace simbólico puesto entre la comprobación y el cambio (se opera sobre el descriptor abierto).
- Compartidos: la carpeta nueva de Samba/NFS se ajusta por descriptor; un enlace puesto justo tras crearla ya no desvía el chown/chmod.
- Sin sesión: se rechaza el cuerpo chunked (saltaba el tope de 64 KB) y el cuerpo se lee con tiempo máximo de 15 s; gunicorn admite 1000 conexiones.
- Login y 2FA: el intento se cuenta antes de leer el formulario (peticiones en paralelo ya no esquivan el límite).
- Webhook: una firma con caracteres no ASCII da 403 en vez de 500 (revelaba qué apps existen).
- Despliegues: claves de host de GitHub precargadas en `known_hosts`; los logs de contenedores ocultan los secretos del `.env`.
- Bases de datos: la restauración MySQL se niega si el cliente no soporta `--sandbox`.
- Despliegues: si Nginx no arranca al instalarlo, se muestra la causa (puerto 80 ocupado, `nginx -t`, journal).

## [0.4.0] - 2026-10-26

### Añadido
- 📧 **Correo** — Postfix y Dovecot: instalación, configuración de `main.cf`, cola, alias, SSL y correo de prueba.
- 🌐 **DNS** — BIND 9: zonas primarias/inversas/secundarias, registros, SOA, reenviadores, `dig`.
- 📂 **Compartidos** — Samba (recursos, usuarios, sesiones) y NFS (exports).
- 🧱 **Almacenamiento** — LVM, RAID (mdadm) y cuotas de disco.
- 🛰️ **Multi-servidor** — monitorea otros MatiPanel con tokens de solo lectura y certificado anclado.
- 📖 **Ayuda** — 30 capítulos de documentación de usuario con índice, buscador y ayuda contextual (botón ?).
- 🎨 **Apariencia** — acento, barra lateral (azul oscuro por defecto), tamaño, densidad, bordes, tipografía y secciones del dashboard, por usuario.
- 📈 **Historial persistente** — métricas en SQLite durante 7 días, rangos de 5 min a 7 días, cortes visibles cuando el servidor estuvo apagado.
- 🧱 **Firewall** — instalar UFW con un clic, accesos rápidos para servicios comunes, reglas visibles con UFW inactivo.
- 📤 **Subida de archivos** estilo Webmin: arrastrar y soltar, carpetas, sobrescribir, extraer al finalizar.
- 💙 Dedicatoria a Matías Aceituno.

### Corregido
- 2FA falla cerrado si su archivo está dañado o falta `pyotp`; desactivarlo pide el código.
- La sesión caduca tras 1 hora sin actividad.
- Editor: avisa antes de descartar cambios y abre en solo lectura archivos que no son UTF-8.
- Cron ya no muestra comentarios de ejemplo como tareas; la retención de respaldos solo borra los automáticos.
- Varios detalles en Docker, Nginx, SSL, Logs, Terminal, Servicios, Procesos y Usuarios.

## [0.3.0] - 2026-10-26

### Añadido (módulos estilo Webmin)
- 🖥️ **Sistema** — hostname, zona horaria/NTP, sesiones, hardware, reiniciar/apagar, configs clave.
- ⏰ **Cron** — crontabs por usuario: crear, editar, activar/desactivar, borrar.
- 👥 **Usuarios y grupos** — crear/borrar, contraseñas, bloqueo, shells, membresías.
- 🌐 **Servidor web** — Apache/Nginx: sitios, asistente de virtual hosts, módulos, recarga con prueba previa.
- 🔒 **SSL / Let's Encrypt** — emitir, renovar y borrar certificados con certbot.
- 🐘 **PHP** — versiones, php.ini, extensiones, PHP-FPM y pools.
- 🗄️ **Bases de datos** — MariaDB/MySQL y PostgreSQL: bases, usuarios, permisos, consola SQL, respaldo/restauración.
- 💾 **Respaldos** — tar.gz de rutas, restauración y programación.
- 🧱 **Firewall** — gestión de reglas UFW y firewalld; soporte nftables (default en Debian 12+).
- 📦 **Paquetes** — buscar, instalar, quitar, actualizar; actualizaciones automáticas.
- 📁 **Archivos** — crear, renombrar, copiar, borrar, permisos, propietario, subir, descargar, comprimir/extraer.
- Servicios: habilitar/deshabilitar al arranque y ver estado. Logs: archivos de `/var/log`.

### Cambiado
- El servicio corre como root (como Webmin). Se eliminó el archivo sudoers, que daba root al grupo `matipanel`.
- PAM con servicio propio (`/etc/pam.d/matipanel`), ejecutado sin bloquear el worker.
- `install.sh <usuario>` agrega el usuario al grupo de acceso.
- Escritura en el explorador activa por defecto (`MATIPANEL_FILE_WRITE=0` la desactiva).
- xterm.js servido localmente (el CDN anterior devolvía 404).

### Seguridad
- Bloqueo tras 5 intentos fallidos de login/2FA.
- Verificación de `Origin` contra CSRF y WebSocket hijacking; cookie `Secure`.
- Corregido XSS en varias plantillas (nombres de archivo, procesos, etc.).
- Abrir `/security/2fa/setup` ya no desactiva un 2FA activo.
- La terminal nunca cae en un shell root si falla el cambio de usuario.
- Sacar a un usuario del grupo revoca su sesión de inmediato.

## [0.2.0] - 2026-05-26

### Añadido
- 🐳 **Módulo Docker** — Listado de containers/images/volumes, start/stop/restart/rm, logs en modal.
- 🔐 **2FA con TOTP** — Compatible con Google Authenticator, Authy, FreeOTP. Incluye 8 códigos de recuperación de un solo uso.
- 📡 **Logs en vivo vía WebSocket** — `journalctl -f` streameado al navegador.
- 💻 **Terminal embebida** — xterm.js + PTY real con el shell del usuario.
- ✏️ **Editor de archivos** — Modal de edición con guardado opt-in (`MATIPANEL_FILE_WRITE=1`). Backup automático `.matipanel.bak`.
- 🌐 **Soporte multidistro** — Detección automática Debian/Ubuntu vs RHEL/Rocky/Fedora.
  - APT y DNF para paquetes
  - UFW, firewalld e iptables para firewall
  - Instalador adaptado a ambas familias
- 🛡️ Página de Seguridad con setup wizard para 2FA.

### Cambiado
- Gunicorn ahora usa worker `gevent` (necesario para WebSockets).
- Unidad systemd con timeout de 86400s para sesiones de terminal largas.
- Permisos del directorio `/var/lib/matipanel` para almacenar secretos 2FA.

## [0.1.0] - 2026-05-26

### Añadido
- 🎉 Primera versión de MatiPanel.
- Dashboard con métricas en vivo (CPU, RAM, disco, red).
- Módulos: procesos, servicios systemd, discos, usuarios, red, firewall (UFW), archivos, paquetes APT, logs.
- Login contra PAM con verificación de grupo.
- HTTPS con certificado autofirmado.
- Tema claro y oscuro automático.
