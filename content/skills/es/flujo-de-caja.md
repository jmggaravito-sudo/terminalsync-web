---
name: Flujo de Caja
logo: /skills/flujo-de-caja.svg
category: finance
vendors: ["claude"]
author: "TerminalSync"
status: available
tagline: "Ve tus próximas 13 semanas de plata antes de que el faltante te agarre a fin de mes"
description: "Con tus números reales —saldo en caja, cobros por semana, pagos con fecha, nómina e impuestos— arma la proyección de flujo de caja de 13 semanas, marca la semana exacta en que la plata no alcanza y cierra con un Veredicto con puntaje. Pide los datos que faltan en vez de inventarlos, no fabrica números optimistas para mostrarle al banco y te dice cuándo la conversación es con tu contador, no con la IA."
license: "proprietary"
marketplaceSource: "terminalsync"
compatibleWith: ["claude"]
---
## Cuándo usarlo

- Dijiste "vendo bien pero nunca hay plata", "¿me alcanza para contratar, comprar stock o pagar el alquiler del próximo mes?" o "cobré un pago grande y a las dos semanas otra vez no hay".
- Tienes un gasto grande que se viene (nómina, impuesto, renovación, equipo) y quieres saber en qué semana el flujo se pone incómodo.
- Vas a pedir un crédito, ofrecer facilidades de pago o decidir una contratación, y quieres la proyección de 13 semanas hecha sobre tus números, no sobre optimismo.
- Entró plata hoy y necesitas ver cuánto sobrevive de verdad después de los cobros que aún no llegan y los pagos que ya están agendados.

No lo uses para "acomodar" números frente a un banco, un inversionista o la autoridad fiscal, para decidir qué crédito tomar o dónde invertir, ni como reemplazo de tu contador: la proyección es una lectura de los datos que le diste, no un dictamen contable ni una recomendación financiera.

## Qué hace

Con tus datos —saldo de caja de hoy, cobros esperados con su semana estimada de llegada, pagos fijos y variables con fecha, nómina, impuestos y cuotas agendadas— devuelve:

- **La tabla de 13 semanas, semana por semana**: entradas, salidas, saldo acumulado y la marca exacta de la semana en que la caja se pone en rojo (si la hay).
- **Tu holgura real**: cuántas semanas de gastos fijos cubre la plata de hoy (runway) y cuánto colchón queda en la semana más baja.
- **El Veredicto**, porque proyectar caja es una decisión de negocio: un puntaje 0–100 de qué tan despejado está tu flujo con los datos que diste (🟢 80+ = despejado, puedes actuar; 🟡 50–79 = actúa, pero cierra primero estos huecos; 🔴 <50 = falta información o hay semanas bloqueantes), la única próxima acción de mayor impacto, y la advertencia honesta: el puntaje refleja lo que la IA pudo ver de tus números, no una promesa de que los cobros van a llegar — la caja real manda.
- **Los datos que faltan antes de proyectar**: si no diste el saldo inicial, las fechas de cobro o los montos de nómina e impuestos, te los pide — nunca los inventa ni los rellena con promedios "razonables".
- **La señal de cuándo hablar con un humano**: un faltante que no se cubre reprogramando fechas, impuestos con cálculo que solo tu contador puede confirmar, o un faltante estructural donde la conversación es de financiamiento, no de calendario.

Nunca fabrica cobros ni gastos que no le diste, no sugiere esconder el faltante ni inflar números frente a un banco o un inversionista, y no recomienda productos de crédito ni de inversión.

## Cómo usarlo

1. Pasa tus números: saldo de caja de hoy, cobros que esperas con su semana estimada de llegada, y pagos fijos y variables con fecha (alquiler, nómina, proveedores, cuotas, impuestos).
2. Recibe la tabla de 13 semanas con las semanas en rojo marcadas, tu runway, y el Veredicto con el puntaje y la próxima acción.
3. Verifica cada cobro y cada pago contra tu banco o tu sistema — la IA no ve tus cuentas ni tu calendario real; si una fecha cambia, actualiza el dato y vuelve a proyectar.
4. Si el Veredicto sale 🔴 o el faltante no se cierra moviendo fechas, la conversación siguiente es con tu contador o tu asesor financiero — esta skill te muestra el problema con claridad, no lo resuelve con plata que no tienes.

## Ideal para

Dueños de negocios pequeños y freelancers que venden bien pero viven al borde del faltante — los que cobran a 30/60 días y pagan nómina y alquiler todos los meses. No reemplaza la contabilidad ni al asesor financiero: su trabajo es que la pregunta "¿me alcanza?" se conteste con una tabla y una decisión, no con la ansiedad de fin de mes.
