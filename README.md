# NEXO RENTABILIDAD

Una herramienta independiente para emprendedores que venden por Instagram y WhatsApp. NEXO ayuda a mirar el margen de cada pedido con una cuenta clara, antes de confundir ventas con ganancias.

## Qué puedes hacer

- Calcular lo que queda de un pedido después de descuentos y costos variables.
- Incluir costo de producto, empaque, entrega, comisiones y otros costos.
- Ver margen estimado sobre el total cobrado.
- Entender qué componente concentra el costo del pedido.
- Guardar pedidos en el navegador que estás usando.
- Consultar y eliminar movimientos guardados.
- Exportar el historial a CSV para trabajar con los datos en una hoja de cálculo.

## Cómo se calcula

1. **Productos después del descuento** = precio de productos − descuento.
2. **Total cobrado** = productos después del descuento + envío cobrado al cliente.
3. **Base de comisión** = puedes elegir total cobrado (incluido el envío) o solo productos después del descuento.\n4. **Comisión porcentual** = base de comisión × porcentaje de comisión / 100.
5. **Costos incluidos** = costo de producto + empaque + entrega asumida + comisión porcentual y fija + otros costos variables.
6. **Lo que queda** = total cobrado − costos incluidos.
7. **Margen estimado** = lo que queda / total cobrado × 100.

La base de la comisión es configurable porque cada proveedor puede calcularla de forma distinta. Comprueba las condiciones reales de tu medio de pago antes de registrar un pedido.

## Ejecutar localmente

Necesitas un navegador moderno. Desde la raíz del repositorio inicia un servidor local:

```bash
python -m http.server 8000
```

Abre http://localhost:8000.

## Ejecutar pruebas matemáticas

Necesitas Node.js 20 o superior:

```bash
npm test
```

GitHub Actions ejecuta estas pruebas al actualizar `main` o abrir un Pull Request.

## Publicación

El sitio es estático y se publica desde GitHub Pages usando la rama `main` y la carpeta raíz `/ (root)`.

## Privacidad y límites

- Los cálculos se realizan en el navegador.
- Los pedidos que guardes se almacenan en el almacenamiento local de ese navegador; no se sincronizan con otros dispositivos.
- No hay cuentas de usuario ni servidor de base de datos.
- No guardes nombres completos, teléfonos, direcciones, datos bancarios ni información privada de clientes. La referencia del pedido debe ser una etiqueta interna.
- La cifra de NEXO es una **estimación por pedido antes de gastos fijos, impuestos, devoluciones y costos no ingresados**. No equivale a utilidad neta contable.
- No emite facturas ni sustituye un sistema contable, obligaciones tributarias o asesoría profesional.

## Estado del producto

**Prototipo funcional en validación.** La meta comercial de USD 300–500 mensuales es un objetivo, no un ingreso conseguido ni garantizado. Antes de ampliar el sistema, queremos validar el problema y la disposición de pago con emprendedores reales.


## Criterios de diseño aplicados

Consulta [docs/design-principles.md](docs/design-principles.md) para ver las fuentes investigadas, los principios de jerarquía, formularios y accesibilidad, y su aplicación en la interfaz.

- Jerarquía visual: el resultado principal se destaca; los indicadores secundarios y el historial aparecen después.
- Agrupación y proximidad: los campos se organizan por dinero que entra, dinero que sale y comisiones.
- Etiquetas persistentes: cada campo mantiene su nombre visible y una ayuda breve.
- Accesibilidad: foco visible para teclado, enlace para saltar al contenido, soporte para movimiento reducido y revisión de contraste. Se toma como referencia el criterio WCAG 2.2 AA de 4,5:1 para texto normal.
- Interacción útil: resumen en vivo, explicación contextual del costo dominante, historial local y exportación CSV.
