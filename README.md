# Las islas del inglés

Juegos para practicar el cuaderno «Inglés desde cero» (5.º de Primaria). Cada isla es una semana del plan de recuperación del cuaderno.

## Cómo se abre

Doble clic en `index.html`. No hay que instalar nada y los juegos funcionan sin internet.

Para oír las palabras hace falta una voz en inglés. Edge y Chrome suelen traerla, pero necesitan internet. Para tenerla siempre, añádela en Windows: Configuración > Hora e idioma > Voz > Agregar voces > Inglés (Reino Unido), y reinicia el navegador.

El progreso se guarda en el navegador: si cambias de navegador o de equipo, se empieza de cero.

## Cómo añadir palabras o temas

Edita solo `js/contenido.js`. Las instrucciones están al principio del archivo. Los juegos aparecen solos:

| Si el tema tiene… | Salen estos juegos |
| --- | --- |
| `palabras` (mínimo 6) | Parejas, Escucha, Globos y Deletrea |
| `completar` | Completa |
| `frases` | Ordena la frase |

## Archivos

- `js/contenido.js`: islas, temas, palabras y frases
- `js/juegos.js`: los juegos
- `js/app.js`: pantallas y navegación
- `js/base.js`: progreso, voz, sonidos y preguntas
- `js/dibujos.js`: dibujos de las islas
- `css/estilo.css`: aspecto
