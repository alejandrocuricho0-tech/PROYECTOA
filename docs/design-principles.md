# Criterios de diseño y atención — NEXO

Este documento registra las referencias consultadas y cómo se convirtieron en decisiones concretas del producto. El objetivo no es decorar la página: es ayudar a que un emprendedor entienda rápidamente qué mirar, qué dato ingresar y qué decisión puede tomar.

## Investigación consultada

### 1. Jerarquía visual — Nielsen Norman Group

Referencia: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/

NN/g explica que la jerarquía visual guía la atención mediante contraste, escala y agrupación. También advierte que cuando todo tiene el mismo peso visual el usuario no sabe dónde empezar.

**Aplicación en NEXO**
- Un titular editorial presenta el problema en una frase: "Que cada venta cuente".
- El resultado principal tiene el mayor contraste y tamaño.
- Los indicadores secundarios tienen menos peso visual.
- La calculadora está dividida en tres grupos semánticos: lo que entra, lo que sale y cómo te pagan.

### 2. Principios de diseño visual — Nielsen Norman Group

Referencia: https://www.nngroup.com/articles/principles-visual-design/

La guía organiza el diseño en escala, jerarquía, balance, contraste y principios Gestalt.

**Aplicación en NEXO**
- Escala: el importe que queda destaca sobre las cifras auxiliares.
- Balance: la entrada de datos y el panel de resultados comparten protagonismo sin competir.
- Proximidad: las etiquetas y ayudas aparecen junto a sus campos.
- Contraste: el panel de resultado usa un fondo oscuro y un acento lima reservado para la cifra principal.

### 3. Formularios — Baymard Institute

Referencia: https://baymard.com/blog/form-design

Baymard recomienda etiquetas claras y persistentes, además de descripciones útiles para evitar que la persona tenga que adivinar qué debe introducir. Un placeholder no debería ser el único nombre de un campo.

**Aplicación en NEXO**
- Cada campo conserva su etiqueta encima del control.
- La ayuda aclara si el valor es un descuento monetario, un costo real de entrega o una comisión.
- Los campos están agrupados según el flujo mental del pedido, en lugar de mostrarse como una lista indiferenciada.

### 4. Contraste y legibilidad — W3C WCAG 2.2

Referencia: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum

El criterio WCAG 1.4.3 establece una relación de contraste mínima de 4,5:1 para texto normal y 3:1 para texto grande.

**Aplicación en NEXO**
- Se oscurecieron etiquetas y textos auxiliares que antes tenían contraste débil.
- Se añadió un foco visible para navegación mediante teclado.
- Se añadió un enlace para saltar directamente al contenido.
- Se respeta la preferencia del sistema para reducir movimiento.

### 5. Interfaces de datos y paneles SaaS — referencias 2026

Referencia de patrones y ejemplos: https://adminlte.io/blog/saas-dashboard-design-examples/

La revisión de ejemplos de paneles financieros y SaaS destaca el uso de tablas legibles, superficies sobrias, tipografía cuidada y color para comunicar significado, no solo para decorar.

**Aplicación en NEXO**
- El historial es una tabla práctica que puede exportarse a CSV.
- La barra de composición explica visualmente la distribución de costos.
- El color verde/rojo se reserva para estados positivos o pérdidas.
- Los datos guardados permanecen en el navegador del usuario.

## Decisiones de producto que también afectan al diseño

- La cifra principal se denomina "lo que te queda" o "utilidad estimada", no "ganancia neta", porque no incluye gastos fijos, impuestos ni costos que no se hayan ingresado.
- La referencia del pedido es opcional y no solicita nombres, teléfonos ni direcciones de clientes.
- El historial se almacena localmente y no se sincroniza entre dispositivos.
- El sistema explica sus supuestos de cálculo junto al lugar donde se introducen las comisiones.

## Pendientes de validación

- Probar la interfaz en móvil y escritorio con emprendedores reales.
- Medir si comprenden los campos sin ayuda externa.
- Medir si identifican correctamente la diferencia entre utilidad estimada por pedido y resultado neto del negocio.
- Revisar contraste de todos los estados y combinaciones una vez se complete la prueba visual en distintos dispositivos.
