## ADDED Requirements

### Requirement: Cuánto de lo del equipo está hecho

La interfaz SHALL mostrar en la pantalla de la lista, justo encima de las filas, cuántas tareas del espacio están en «Hecho», sobre cuántas tareas tiene el espacio en total, y el porcentaje que eso supone, como un número entero, junto con una barra de progreso llena en esa misma proporción. El recuento y el porcentaje SHALL ir escritos, de modo que nada de lo que dice el indicador dependa solo de la barra ni de su color. El conjunto SHALL ser el espacio entero —las tareas pendientes, en curso y hechas, sin las que están en la papelera—, y NO SHALL depender del filtro aplicado. El indicador NO SHALL mostrarse cuando el espacio no tenga ninguna tarea, y NO SHALL desglosarse por responsable. El porcentaje NO SHALL redondearse hasta el 100 % mientras quede alguna tarea sin hacer, ni hasta el 0 % mientras haya alguna hecha.

#### Scenario: Recuento y porcentaje a la vista

- **WHEN** se entra en la lista de un espacio con 40 tareas, de las cuales 12 están hechas
- **THEN** justo encima de la lista se lee que hay 12 tareas hechas de 40 y que eso es el 30 %, y una barra aparece llena en esa proporción

#### Scenario: La barra no es lo único que lo dice

- **WHEN** se percibe el indicador sin distinguir colores, o con un lector de pantalla
- **THEN** el recuento y el porcentaje se pueden leer igualmente, porque van escritos y no solo representados en la barra

#### Scenario: El filtro no cambia los números

- **WHEN** se acota la lista por «Pendiente», por «En curso», por «Hecho» y se vuelve a la vista por defecto, sin que cambie ninguna tarea entre medias
- **THEN** el indicador muestra en todas ellas el mismo recuento y el mismo porcentaje, porque cuenta el espacio y no lo que se ve

#### Scenario: Espacio sin tareas

- **WHEN** se entra en la lista de un espacio en el que no se ha creado ninguna tarea
- **THEN** no se muestra el indicador, y solo se ve la explicación del espacio vacío

#### Scenario: La primera tarea lo hace aparecer

- **WHEN** se crea la primera tarea del espacio desde la lista
- **THEN** aparece el indicador con 0 tareas hechas de 1, y el 0 %

#### Scenario: Crear una tarea suma al total

- **WHEN** se crea una tarea desde la lista, con o sin filtro puesto
- **THEN** el total del indicador crece en una y el recuento de hechas no cambia, sin recargar la pantalla

#### Scenario: Marcar una tarea como hecha lo mueve al momento

- **WHEN** se cambia a «Hecho» una tarea desde su fila
- **THEN** el recuento de hechas crece en una y el porcentaje se recalcula en ese mismo momento, sin esperar a recargar

#### Scenario: Deshacer un «Hecho» también cuenta

- **WHEN** se cambia una tarea hecha a «Pendiente» o a «En curso»
- **THEN** el recuento de hechas baja en una y el total no cambia

#### Scenario: Un cambio que no cuela no deja el número mintiendo

- **WHEN** el cambio de estado de una fila no llega a aplicarse porque el servidor lo rechaza o no responde
- **THEN** el indicador vuelve a los números que tenía antes del intento, igual que la fila vuelve a su estado real

#### Scenario: Lo que está en la papelera no cuenta

- **WHEN** el espacio tiene tareas borradas, hechas o no
- **THEN** ninguna de ellas entra ni en el recuento de hechas ni en el total

#### Scenario: El porcentaje no exagera

- **WHEN** el espacio tiene 199 tareas hechas de 200, o 1 hecha de 300
- **THEN** el porcentaje que se muestra es 99 % en el primer caso y 1 % en el segundo; el 100 % se reserva para cuando están todas hechas y el 0 % para cuando no hay ninguna

#### Scenario: Del equipo, no de cada uno

- **WHEN** se busca en el indicador cuánto ha hecho cada persona
- **THEN** no existe ese desglose: el indicador solo da el recuento y el porcentaje del espacio entero

#### Scenario: Si no se puede contar, no se inventa

- **WHEN** no se consiguen los datos para calcular el indicador, pero la lista sí carga
- **THEN** el indicador no se muestra, la lista funciona con normalidad, y en ningún caso aparece un recuento a medias o a cero
