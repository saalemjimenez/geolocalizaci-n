# Norte · Práctica 6.3 de geolocalización

## Abrir en la laptop

Abre la carpeta completa en VS Code. Con Live Server, haz clic derecho en index.html y selecciona Open with Live Server. Usa localhost o 127.0.0.1. Abrir el HTML con doble clic puede bloquear los módulos y el Service Worker.

Para probar en el teléfono se necesita una URL HTTPS. localhost en el celular apunta al propio celular. Si después publicas en GitHub Pages, coloca index.html en la raíz de la carpeta publicada junto con todos los recursos. Las rutas son relativas.

## Cómo se conecta el código

- index.html contiene el aviso, la espera, el formulario manual y el resultado. styles.css adapta el diseño al ancho disponible.
- geo-helper.js exporta consultarPermiso, obtenerPosicion, evaluarPrecision y explicarError. Se puede importar desde otro módulo sin copiar código ni depender de la interfaz.
- app.js consulta el estado sin pedir coordenadas. Incluso si hay permiso, la lectura solo comienza al confirmar. Si la consulta de permisos no está disponible, aún se puede intentar la lectura. En iPhone la llamada nativa ocurre en el mismo clic, sin esperar otra promesa.
- sw.js precarga la interfaz, incluido ./geo-helper.js. Usa Cache First. Cambia v1 a v2 al actualizar los recursos. La caché contiene archivos estáticos. La aplicación no persiste ni envía las coordenadas.
- manifest.json e icons definen el nombre, la apariencia y los iconos de instalación.

## Pruebas para clase

1. Abre la página. Comprueba que no aparece una solicitud nativa al cargar. Elige una zona sin dar permiso. Prueba también Otra zona.
2. Vuelve al inicio y confirma. Si ya habías concedido permiso, el navegador puede omitir su diálogo. Revisa latitud, longitud, hora y radio.
3. Compara el radio en metros en la laptop y el teléfono desde el mismo lugar. Menor radio indica mayor precisión estimada. El umbral de 50 m es una decisión de la práctica y se puede cambiar en evaluarPrecision y en los textos de la interfaz.
4. Prueba denegar el permiso. Debe aparecer el selector manual. Para repetir el diálogo, restablece el permiso del sitio. En iOS revisa por separado Safari y la PWA instalada.
5. Para simular TIMEOUT de manera reproducible, en una copia de prueba cambia temporalmente el timeout de la llamada de app.js a 0, conserva maximumAge en 0 y usa una sesión nueva con permiso concedido. Restaura los tiempos después. Los errores 1, 2 y 3 activan la alternativa manual. El tiempo para decidir el permiso puede exceder el plazo de adquisición.
6. Después de instalar el Service Worker, recarga sin conexión. La interfaz y el selector deben funcionar. La lectura real depende de los servicios de ubicación del equipo.

| Modo | enableHighAccuracy | timeout | maximumAge |
| --- | --- | --- | --- |
| Normal | false | 12 000 ms | 0 |
| Mayor precisión | true | 20 000 ms | 0 |

maximumAge en cero pide una lectura nueva. La alta precisión es una preferencia que puede consumir más energía. Si se elige una zona mientras hay una petición pendiente, se ignora la respuesta tardía.

## Defensa oral de 60 segundos

Mi aplicación consulta la ubicación una sola vez. Primero explica el uso de los datos y ofrece una alternativa manual. Cuando el usuario confirma, llamo a getCurrentPosition desde el clic para conservar la interacción en iPhone. En geo-helper.js convierto los callbacks de éxito y error en una promesa que consumo con then y catch. Así puedo reutilizar la función en otras pantallas. Si el permiso se rechaza o se agota el tiempo, muestro el selector de zona. Para comparar la laptop con el celular uso coords.accuracy, que expresa un radio estimado en metros con un 95 % de confianza. Un radio menor indica mayor precisión, aunque no revela qué sensor se utilizó. El Service Worker permite abrir la interfaz sin conexión.
