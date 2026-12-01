# NEXO RENTABILIDAD

Calculadora de rentabilidad por pedido para emprendimientos que venden por Instagram y WhatsApp.

## Qué hace el MVP

La herramienta estima cuánto queda de un pedido después de considerar los importes que ingresa el usuario:

- Precio de los productos antes del descuento.
- Descuento aplicado.
- Envío cobrado al cliente.
- Costo de compra o fabricación del producto.
- Empaque y materiales.
- Costo real de entrega asumido por el negocio.
- Comisión porcentual y comisión fija de cobro.
- Otros costos variables del pedido.

Muestra el total cobrado, los costos y comisiones, la utilidad estimada y el margen sobre el total cobrado. Los resultados se actualizan al cambiar los campos.

## Fórmula utilizada

1. **Productos después del descuento** = precio de productos − descuento.
2. **Total cobrado** = productos después del descuento + envío cobrado al cliente.
3. **Comisión porcentual** = total cobrado × porcentaje de comisión / 100.
4. **Comisiones totales** = comisión porcentual + comisión fija.
5. **Costos directos** = costo del producto + empaque + costo de entrega + otros costos variables.
6. **Utilidad estimada** = total cobrado − costos directos − comisiones totales.
7. **Margen estimado** = utilidad estimada / total cobrado × 100.

La comisión porcentual se aplica sobre el total cobrado al cliente (productos después del descuento más el envío que paga el cliente). Es un supuesto explícito del prototipo; debe ajustarse si el proveedor de pagos calcula su comisión sobre otra base.

## Ejecutar localmente

Necesitas un navegador moderno. Para abrir la aplicación mediante un servidor local, desde la raíz del repositorio ejecuta:

```bash
python -m http.server 8000
```

Después abre http://localhost:8000.

## Ejecutar pruebas

Se necesita Node.js 20 o superior:

```bash
npm test
```

Las pruebas cubren el ejemplo base, descuentos, envío cobrado frente al costo real de entrega, comisiones fijas, margen sin ingresos y validaciones de importes.

## Publicar gratis con GitHub Pages

El proyecto es estático y no requiere backend para esta primera versión. En GitHub abre **Settings → Pages**, elige **Deploy from a branch**, selecciona la rama `main` y la carpeta `/ (root)`, y guarda. GitHub publicará el sitio cuando termine el despliegue.

## Privacidad y límites

- Los cálculos se realizan en el navegador; esta versión no envía los campos a una API ni los guarda en una base de datos.
- No hay inicio de sesión ni sincronización entre dispositivos.
- Al recargar la página, los campos vuelven a sus valores iniciales.
- No ingresar nombres, teléfonos, direcciones, datos bancarios ni información personal de clientes.
- La utilidad mostrada es una **estimación por pedido antes de gastos fijos, impuestos, devoluciones y costos no ingresados**. No equivale a utilidad neta contable.
- No emite facturas ni sustituye un sistema contable, obligaciones tributarias o asesoría profesional.

## Estado del proyecto

**Fase:** prototipo funcional + validación comercial pendiente.

La meta de USD 300–500 mensuales es un objetivo del proyecto, no un ingreso confirmado ni garantizado. Antes de desarrollar funciones adicionales, se validará la utilidad de la herramienta con emprendedores reales.

## Estructura

```text
/
├── README.md
├── index.html
├── css/styles.css
├── js/
│   ├── app.js
│   └── calculations.js
├── tests/calculations.test.js
├── package.json
└── docs/
    ├── investigacion-mercado.md
    ├── propuesta-comercial.md
    └── plan-validacion.md
```
