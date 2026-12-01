# Investigación de diseño y dirección UX — NEXO

## Objetivo

Diseñar una herramienta financiera ligera para emprendedores que venden por Instagram y WhatsApp. Debe captar atención con una idea clara, mostrar un resultado comprensible y reducir la fricción al registrar los datos de un pedido.

No se busca llenar la página de efectos. Se busca una jerarquía que dirija la mirada a una acción y un resultado.

## Investigación consultada

### 1. Nielsen Norman Group — 5 Principles of Visual Design in UX
https://www.nngroup.com/articles/principles-visual-design/

El artículo, revisado el 1 de septiembre de 2026, recoge cinco principios: escala, jerarquía visual, balance, contraste y Gestalt. Explica que el tamaño relativo ayuda a comunicar importancia y que la composición asimétrica puede transmitir dinamismo.

### 2. Nielsen Norman Group — Visual Hierarchy in UX: Definition
https://www.nngroup.com/articles/visual-hierarchy-ux-definition/

La guía explica cómo tamaño, contraste, color, ubicación y agrupación guían la atención. Recomienda reservar los colores intensos para elementos importantes, limitar las variaciones de contraste y agrupar los campos relacionados mediante proximidad y regiones comunes. También señala que el color no debe ser el único modo de comunicar un estado.

### 3. W3C — WCAG 2.2, Contrast Minimum
https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum

El criterio WCAG 2.2 SC 1.4.3 indica una relación de contraste mínima de 4.5:1 para texto normal y 3:1 para texto grande. Se usa como referencia de legibilidad para la interfaz.

### 4. Baymard Institute — Product Page UX 2026
https://baymard.com/research-articles/current-state-ecommerce-product-page-ux

Su benchmark de páginas de producto, actualizado el 18 de marzo de 2026, indica que 62% de los sitios móviles de ecommerce evaluados tenían una experiencia mediocre o peor. Es evidencia sobre páginas de producto, no prueba de demanda ni de usabilidad de NEXO. Se toma como recordatorio de que la experiencia móvil debe probarse, no como una estadística sobre nuestro mercado.

## Principios aplicados en esta versión

- **Escala:** el mensaje principal, el botón de acción y el resultado financiero reciben el mayor peso visual. Los textos auxiliares se mantienen en segundo plano.
- **Jerarquía visual:** el hero empieza con el problema del usuario y conduce a una sola acción primaria: calcular un pedido.
- **Balance asimétrico:** mensaje editorial en una columna y una representación visual de un pedido en la otra.
- **Contraste:** verde profundo y lima para el punto focal; fondo crema para las zonas de lectura. El coral es secundario, no el color principal de todas las acciones.
- **Gestalt y proximidad:** datos que entran, costos y comisiones están agrupados en bloques con títulos y espacios diferenciados.
- **Contexto:** la tarjeta del hero muestra un ejemplo ilustrativo de USD 30 cobrados, USD 18.90 de costos y USD 11.10 estimados antes de gastos fijos e impuestos.
- **Interacción:** se conservan la actualización en vivo, el guardado local, el historial y la exportación CSV.
- **Accesibilidad:** enlaces de salto, foco visible, etiquetas para campos, estado acompañado de texto y respeto a la preferencia de movimiento reducido.
- **Honestidad visual:** no hay testimonios, números de clientes, resultados ni porcentajes de éxito inventados.

## Contraste de color

Relaciones verificadas para los pares más importantes de esta paleta:

| Texto | Fondo | Contraste |
|---|---|---:|
| #24312A | #F4F2E9 | 12.10:1 |
| #56645A | #F4F2E9 | 5.56:1 |
| #DFFF62 | #14231D | 14.46:1 |
| #FFFFFF | #14231D | 16.31:1 |

## Qué falta validar con personas

Una buena dirección visual es una hipótesis hasta que la usan personas reales. En pruebas con al menos cinco emprendedores queremos observar si pueden:

1. Entender la promesa de NEXO en pocos segundos.
2. Completar los campos sin ayuda.
3. Distinguir lo que se cobra de lo que cuesta entregar el pedido.
4. Interpretar correctamente la utilidad estimada y el margen.
5. Guardar un pedido y encontrarlo después, especialmente desde el teléfono.

La siguiente iteración debe basarse en esas observaciones, no solo en preferencias estéticas.
