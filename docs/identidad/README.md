# Identidad visual de brechas.cl

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="huella-de-alerta-negativo.svg">
  <img src="huella-de-alerta.svg" width="320" alt="brechas.cl">
</picture>

**Huella de alerta** une una huella digital, que representa la identidad de las personas, con un signo de exclamación que llama la atención sobre la exposición de sus datos. La alerta invita a informarse. La gravedad de cada caso depende de la [evaluación editorial](../metodologia.md).

Escribe **brechas.cl** en minúsculas y con el dominio completo. Cuando haga falta explicar el propósito del proyecto, usa el descriptor **Registro público de brechas de seguridad en Chile**.

## Qué archivo usar

| Recurso | Uso | Ancho mínimo |
| --- | --- | ---: |
| [Logotipo horizontal](huella-de-alerta.svg) | Símbolo rojo y nombre en tinta sobre blanco o marfil. Es la versión principal. | 160 px |
| [Logotipo negativo](huella-de-alerta-negativo.svg) | Símbolo rojo y nombre en marfil sobre fondo oscuro. | 160 px |
| [Símbolo](huella-de-alerta-simbolo.svg) | Espacios reducidos donde el nombre ya se conoce, como el [favicon](../../public/favicon.svg). | 16 px |

Deja libre alrededor de la marca al menos un cuarto de la altura del símbolo. Por ejemplo, para un símbolo de 32 px, reserva 8 px por lado. Conserva la proporción, la distancia entre las partes y el punto antes de «cl». Las letras son trazados: no vuelvas a escribirlas con una fuente ni apliques sombras, contornos o degradados. Para impresión a una tinta, usa el conjunto completo en negro o en blanco, según el fondo.

La [huella fragmentada](../../public/huella-digital.svg) ilustra la pérdida de control sobre los datos. Úsala como decoración con `alt=""`. Reserva la trama de puntos y los píxeles para ilustraciones, lejos del texto. Usa dibujos esquemáticos y evita huellas reales, datos personales o capturas de filtraciones.

## Color y contraste

La última columna indica el contraste sobre marfil. Para WCAG 2.2 AA, el texto normal requiere 4,5:1 y el texto grande, 3:1 (desde 24 px o 18,67 px en negrita).

| Color | Valor | Variable en [theme.css](../../src/styles/theme.css) | Uso | Contraste |
| --- | --- | --- | --- | ---: |
| Marfil | `#FBFAF7` | `--background` | Fondo del sitio | — |
| Negro tinta | `#191919` | `--foreground` | Títulos, navegación y fondo de la acción principal | 16,84:1 |
| Gris grafito | `#494948` | `--muted-foreground` | Bajadas y descripciones | 8,64:1 |
| Rojo alerta | `#ED3929` | `--alert` | Símbolo, ilustración, íconos y texto grande | 3,86:1 |
| Rojo profundo | `#BC271B` | `--accent` | Interacción y foco | 5,84:1 |
| Rojo suave | `#FCE1DA` | `--alert-soft` | Halo decorativo de la etiqueta de estado | — |
| Gris línea | `#DAD9D4` | `--border` | Separadores decorativos | 1,35:1 |

En la acción principal, usa texto blanco sobre tinta o rojo profundo. Mantén visible el contorno de foco al navegar con teclado. Identifica cada estado con palabras, como «Registro en preparación». En las fichas, distingue la verificación del incidente del riesgo para las personas y expresa ambos con texto. El rojo de marca no indica un nivel de riesgo.

## Tipografía y composición

Usa **DM Sans Variable** con `system-ui, sans-serif` como alternativa. Los tamaños de referencia corresponden a una raíz de 16 px. En el sitio se adaptan al espacio disponible y a las preferencias de lectura.

| Elemento | Tamaño | Peso |
| --- | ---: | ---: |
| Titular principal | 30–72 px | 700 |
| Título de sección | 26–32 px | 700 |
| Subtítulo | 20 px | 700 |
| Introducción | 18–20 px | 400 |
| Cuerpo | 17–18 px | 400 |
| Navegación y acciones | 14–16 px | 620 |
| Estado, con la fuente monoespaciada del sistema | 13 px | 600 |

Alinea el texto a la izquierda y deja un interlineado de 1,55 en los párrafos. Separa las secciones con espacio y líneas finas. Usa íconos de trazo redondeado junto a títulos visibles. En pantallas pequeñas, coloca la introducción y sus enlaces antes de la ilustración y organiza el contenido en una columna.

## Integración y mantenimiento

- [SiteLayout](../../src/layouts/SiteLayout.astro) incluye [Wordmark](../../src/components/Wordmark.astro) en la cabecera y el pie. El componente incorpora el logotipo principal con el nombre accesible «brechas.cl». En GitHub, usa `<picture>` como en el [README](../../README.md), con la versión negativa para `prefers-color-scheme: dark`.
- El logotipo horizontal y el símbolo son los originales. Si cambia la geometría del símbolo, actualiza el primer trazado del logotipo y copia el SVG del símbolo completo a `public/favicon.svg`. Para regenerar el negativo, copia el logotipo y cambia solo el relleno del grupo de letras de tinta a marfil. Los SVG deben funcionar sin CSS externo.
- Tras un cambio, revisa ambas variantes sobre sus fondos y el favicon a 16, 32 y 48 px. Con `pnpm build` y `pnpm preview`, comprueba el ajuste desde 320 px, la lectura con ampliación y el foco de cada enlace usando Tab. Repite la revisión con [fichas ficticias](../vista-previa.md) y la [muestra de componentes](../diseno.md).

Los SVG de la identidad forman parte del proyecto bajo [licencia MIT](../../LICENSE). DM Sans se sirve localmente desde `@fontsource-variable/dm-sans`. Al actualizar el paquete, revisa que [el aviso de autoría y la licencia SIL Open Font License 1.1](../../public/dm-sans-OFL.txt) coincidan con su archivo `LICENSE`.
