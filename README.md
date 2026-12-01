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
3. **Comisión porcentual** = total cobrado × porcentaje de comisión / 100.
4. **Costos incluidos** = costo de producto + empaque + entrega asumida + comisión porcentual y fija + otros costos variables.
5. **Lo que queda** = total cobrado − costos incluidos.
6. **Margen estimado** = lo que queda / total cobrado × 100.

La comisión porcentual se calcula sobre productos con descuento más envío cobrado. Es un supuesto explícito del prototipo; comprueba la base que utiliza tu proveedor de pagos.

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
