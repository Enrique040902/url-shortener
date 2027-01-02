# URL Shortener
API REST para acortar direcciones URL, para poder poner un link corto y fácil de buscar.

## Ejemplo:

**Entrada** -> *https://www.ejemplo.com/blog/categoria/titulo-del-articulo-muy-largo?utm_source=newsletter&utm_medium=email&utm_campaign=verano*
**Salida** -> *https://www.midominio.com/1234abcd*

## ¿Qué resuelve?
Cuándo la URL es demasiado larga se necesita una forma más corta para poder compartirla y no una cadena muy larga, algo fácil de copiar y pegar ya sea en
un mensaje de texto o es las redes sociales.

## Stack 🛠️
- <img src="https://cdn.simpleicons.org/postgresql/4796FF" height="18" alt="" /> PostgreSQL
- <img src="https://cdn.simpleicons.org/javascript" height="18" alt="" /> JavaScript
- <img src="https://cdn.simpleicons.org/nodedotjs" height="18" alt="" /> Node.js
- <img src="https://cdn.simpleicons.org/express/B8B8B8" height="18" alt="" /> Express.js

## ¿Cómo correrlo? 🏃‍➡️
1. Clona el repositorio [URL Shortener](https://github.com/Enrique040902/url-shortener.git)
2. Instalar las dependencias `npm install`
3. Copiar el `.env.example` a un nuevo archivo `.env` con las credenciales necesarias
4. Crea la tabla en PostgreSQL
  4.1. Ejecuta `psql -U <usuario> -d urls -f db/schema.sql`
5. Ejecuta los test `npm test` 
6. Ejecutar `npm run dev`

**Nota** Para poder utilizar el archivo .http instala la extensión *REST Client*

## ¿Qué hace? y ¿Qué no hace?
- *¿Qué hace?* - Acorta URLs, maneja posibles colisiones y redirige al destino con el código 307
- *¿Qué no hace AÚN?* - No tiene UI, no maneja expiraciones de links y no registra clics.

## Decisiones técnicas ⚙️

### Aleatorio vs Hash
- Para este proyecto se eligió el aleatorio, se genera un código aleatorio de 6 bytes utilizando el módulo `node:crypto` y la función `randomBytes(n)`,
  para generar un código realmente aleatorio. 
- Para no validar constantemente si ya existe ese código en la base de datos, se deja que la bd rechace ese código haciendo de la columna de la tabla tenga un index `unique` para capturar el 
  código de error y reintentar no más de 5 veces.
- No se tomo la decisión de la función hash + manejo de colisiones, ya que requiere más complejidad además de que se buscaba una solución con enfoque distinto, tomando lo mejor de dos mundos.
  La aleatoriedad de un código, como la función hash y la codificación de los bytes con base 64.

### Sin relación 1 a 1
- Por el momento no se pensó en la deduplicación global, ya que estorbaría para la V2 al agregar stats, con deduplicación, no podría agregar estadísticas por link, alias personalizados expiración por  link y el factor de mantener simple la V1

### Por el código de status 307 y no el 301/308
- Debido a que con el status 307 no se cachea el destino, así que para las stats contar clics es importante. Así mismo se podría utilizar el código 302, ya que, en este caso, es irrelevante,
  porque se utiliza en método `GET` para obtener la URL y redirigir. Se utiliza 307 porque es más directo y lo entienden los clientes modernos.

### UUIDv4 vs UUIDv7
- Se opto a utilizar el UUIDv7 por la manera en la que este se genera, ya que este es más fácil de ordenar debido a la marca de tiempo que incorpora, haciendo más sencillo ordenar
  y agregar indices para optimizar consultas en la base de datos, cosa de la cual carece la v4.

### Arquitectura por capas.
- Se pensó en una arquitectura por capas para poder separar las responsabilidades.
  - **Router**: Rutas de la API
  - **Controller**: Controla las peticiones HTTP
  - **Service**: Aquí esta la lógica de negocio
  - **Model**: Esta es la persistencia de los datos, la comunicación con la base de datos

## Próximos pasos 👣
- [ ✔️ ] Migrar de JavaScript a TypeScript

### V2
- [ ] Agregar los alias para reconocer sin poner el código.
- [ ] Expiración de los links después de una cierta cantidad de tiempo.
- [ ] Agregar stats como contabilizar los clics de los links.
- [ ] Limites de peticiones en el POST
### Posibles versiones futuras
- [ ] Agregar cuentas para usuarios
- [ ] Deduplicación por usuario