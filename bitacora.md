### Verificación de unicidad de ISBN (`n = 10.000`)

* **Cómo funciona el generador:** En `src/generador.js`, `generarIsbnUnico` utiliza un conjunto (`Set`) llamado `isbnsUsados` junto con un ciclo `do...while (usados.has(isbn))` que vuelve a generar el sufijo aleatorio de 7 dígitos en caso de colisión antes de aceptarlo, garantizando por diseño que ningún código se repita.
* **Comprobación empírica (`pruebas.js`):**
  1. Se invocó `const libros = generarCatalogo(10000);` para generar un catálogo de `10.000` libros.
  2. Se extrajeron todos los códigos en un conjunto nuevo: `const isbnsUnicos = new Set(libros.map((libro) => libro.isbn));` (ya que un `Set` descarta automáticamente cualquier valor duplicado).
  3. Se comparó `libros.length` contra `isbnsUnicos.size`.
* **Resultado obtenido:** `libros.length === 10000` y `isbnsUnicos.size === 10000` (`0` duplicados), confirmando que el generador produce `10.000` ISBN únicos de 13 dígitos.
---

## Consultas de la red de bibliotecas (`libro-abierto-catalogo`)

Antes de implementar los algoritmos de búsqueda, se definen los tres tipos de consulta que soportará el catálogo y la cardinalidad esperada de sus resultados:

| Tipo de consulta | Campo evaluado | ¿Devuelve un libro o varios? | Tipo de retorno esperado | Justificación |
| :--- | :--- | :--- | :--- | :--- |
| **Por ISBN** | `libro.isbn` | **Un solo libro** (o `null` si no existe) | `Object \| null` | El ISBN es un **identificador único** por edición/título en el catálogo; no existen dos libros distintos con el mismo ISBN, por lo que la búsqueda puede detenerse apenas encuentra la coincidencia exacta. |
| **Por título** | `libro.titulo` | **Varios libros** (o arreglo vacío `[]` si no hay coincidencias) | `Array<Object>` | Distintas editoriales, reediciones o coincidencias parciales de búsqueda (por ejemplo, buscar `"años"` o títulos generados) pueden compartir el mismo título o subcadena, por lo que se deben recolectar todas las coincidencias. |
| **Por autor** | `libro.autor` | **Varios libros** (o arreglo vacío `[]` si no hay coincidencias) | `Array<Object>` | Un mismo autor puede tener múltiples obras registradas en el catálogo de la red (por ejemplo, todos los libros escritos por `"Gabriel García Márquez"` o `"Laura Restrepo"`). |

### Implicación para el diseño de búsqueda

* **Búsqueda por ISBN (`buscarPorIsbn`):** Al buscar un único identificador exacto, admite corte temprano (*early return*) en búsqueda lineal y se beneficia directamente de **búsqueda binaria** ($O(\log n)$) cuando el catálogo está ordenado por `isbn`.
* **Búsqueda por título y por autor (`buscarPorTitulo`, `buscarPorAutor`):** Al poder devolver múltiples libros, deben recorrer todas las coincidencias (o el rango completo de coincidencias si el catálogo está ordenado por ese criterio) y retornar un arreglo (`[]`).

### Por qué `buscarPorAutor` siempre recorre el catálogo completo

* **Un autor puede tener varios libros repartidos al azar.** El catálogo no está ordenado por `autor`, así que sus libros aparecen en cualquier posición del arreglo.
* **No se puede parar en la primera coincidencia.** A diferencia de `buscarPorTitulo`, que devuelve un único libro y sale en cuanto lo encuentra, aquí el resultado es la lista de todos los libros del autor. Si cortáramos al encontrar el primero, perderíamos los demás.
* **Solo sabemos que terminamos cuando revisamos el último libro.** Como las coincidencias pueden estar al principio, en medio o al final, la única forma de garantizarlas todas es mirar cada elemento.
* **Costo:** siempre se hacen `n` comparaciones, sin importar cuántos libros tenga el autor (incluso si no tiene ninguno). La complejidad es O(n).
* **Qué lo cambiaría:** si el catálogo estuviera ordenado por `autor`, los libros del mismo autor quedarían juntos y se podría buscar el primero con búsqueda binaria y recorrer solo ese rango. Sin ese orden, el recorrido completo es inevitable.

### Medición de comparaciones de `buscarPorTitulo`

Se midió el número de comparaciones devuelto por `buscarPorTitulo` en tres posiciones y en una búsqueda sin resultado. El libro objetivo recibió un título único (`"Libro de prueba unico"`) para que el resultado dependa solo de su posición y no de títulos repetidos en el generador.

| Caso | `n = 100` | `n = 1.000` | `n = 10.000` | Comparaciones |
| :--- | ---: | ---: | ---: | :--- |
| Primero (índice `0`) | 1 | 1 | 1 | `1` |
| Medio (índice `n/2`) | 51 | 501 | 5.001 | `n/2 + 1` |
| Último (índice `n − 1`) | 100 | 1.000 | 10.000 | `n` |
| No existe | 100 | 1.000 | 10.000 | `n` |

#### Relación con los casos de complejidad

* **Mejor caso, O(1):** ocurre cuando el libro buscado es el primero. Se hace 1 comparación sin importar el tamaño del catálogo. Es la única posición que da tiempo constante.
* **Peor caso, O(n):** ocurre cuando el libro está al final o no existe. Se hacen exactamente `n` comparaciones, así que el costo crece en proporción directa al catálogo.
* **Caso promedio, O(n):** si el libro buscado puede estar en cualquier posición con la misma probabilidad, el número esperado de comparaciones es `(n + 1) / 2`, que sigue siendo O(n). Las mediciones del caso medio (51, 501 y 5.001) están muy cerca de ese valor (50,5; 500,5 y 5.000,5).
* **Conclusión:** la búsqueda lineal tiene mejor caso O(1), pero el caso promedio y el peor caso son O(n). Por eso su costo sube al mismo ritmo que el catálogo.

En el catálogo real, con títulos repetidos, un libro puede encontrarse antes de su posición original. Por eso las mediciones aquí representan la posición exacta, no el comportamiento típico con títulos generados.

### Traza de `buscarPorTitulo(muestra, "Delirio")`

Catálogo de prueba: los 8 libros de `src/muestra.js`, en su orden original. El título buscado se normaliza una vez, antes del ciclo, a `"delirio"`.

| Paso | `i` | Título normalizado del libro | ¿Coincide con `"delirio"`? | `comparaciones` |
| :---: | :---: | :--- | :---: | :---: |
| 1 | 0 | `cien años de soledad` | No | 1 |
| 2 | 1 | `la vorágine` | No | 2 |
| 3 | 2 | `el olvido que seremos` | No | 3 |
| 4 | 3 | `delirio` | **Sí** | 4 |

Al coincidir en `i = 3`, la función devuelve de inmediato `{ libro: Delirio, comparaciones: 4 }`. Los libros de los índices 4 a 7 (`Rosario Tijeras`, `Los ejércitos`, `La casa de las dos palmas` y `Satanás`) nunca se revisan.

**Lectura de la traza:** la búsqueda hizo 4 comparaciones, que es la posición del libro (índice `3` → posición `4`). Como `Delirio` no está en el centro exacto de la muestra (el centro sería el índice `4`), no aplica la fórmula del caso medio `n/2 + 1`, que para `n = 8` daría 5. El número de comparaciones depende de la posición real del libro, no solo de `n`.

## Búsqueda por ISBN con búsqueda binaria

El lector de códigos de barras lee el ISBN y cada préstamo necesita encontrar el libro al instante. Por eso el catálogo se ordena **una sola vez** por ISBN y después se busca con búsqueda binaria.

* **Ordenamiento:** `ordenarPorIsbn` hace una copia con `[...libros].sort((a, b) => a.isbn.localeCompare(b.isbn))`. El arreglo original no cambia.
* **Verificación:** `buscarPorIsbn` (iterativa) y `buscarPorIsbnRecursivo` (recursiva) devuelven el mismo libro y el mismo número de comparaciones para todos los ISBN de la muestra, para un catálogo de 1.000 libros y para ISBN inexistentes.

### Traza sobre la muestra ordenada

Orden de la muestra por ISBN: `0 Rosario Tijeras`, `1 El olvido que seremos`, `2 La casa de las dos palmas`, `3 Cien años de soledad`, `4 Delirio`, `5 Satanás`, `6 La vorágine`, `7 Los ejércitos`.

**Buscar `9789587047462` (existe, Delirio):**

| Paso | `inicio` | `fin` | `medio` | `isbn[medio]` | Relación con el buscado | Acción |
| :---: | :---: | :---: | :---: | :--- | :---: | :--- |
| 1 | 0 | 7 | 3 | `9789584295125` | `<` | `inicio = 4` |
| 2 | 4 | 7 | 5 | `9789587434477` | `>` | `fin = 4` |
| 3 | 4 | 4 | 4 | `9789587047462` | `=` | encontrado |

Resultado: `{ libro: Delirio, comparaciones: 3 }`.

**Buscar `9789586000000` (no existe):**

| Paso | `inicio` | `fin` | `medio` | `isbn[medio]` | Relación con el buscado | Acción |
| :---: | :---: | :---: | :---: | :--- | :---: | :--- |
| 1 | 0 | 7 | 3 | `9789584295125` | `<` | `inicio = 4` |
| 2 | 4 | 7 | 5 | `9789587434477` | `>` | `fin = 4` |
| 3 | 4 | 4 | 4 | `9789587047462` | `>` | `fin = 3` |

Al terminar el paso 3, `inicio (4) > fin (3)`, así que el ciclo se detiene. Resultado: `{ libro: null, comparaciones: 3 }`. Son 3 comparaciones porque cada paso compara una vez; la condición de salida no cuenta como comparación.

### Lineal contra binaria

| `n` | Lineal (peor caso) | Binaria, máximo observado (2.000 búsquedas) | Binaria, máximo teórico `⌊log₂ n⌋ + 1` |
| ---: | ---: | ---: | ---: |
| 1.000 | 1.000 | 10 | 10 |
| 10.000 | 10.000 | 14 | 14 |
| 1.000.000 | 1.000.000 | 20 | 20 |

La búsqueda binaria crece con `log₂ n`, mientras que la lineal crece con `n`. Con un millón de libros, la lineal puede hacer hasta un millón de comparaciones y la binaria, como máximo, 20.

### Binaria sobre un catálogo sin ordenar

Se aplicó `buscarPorIsbn` a `src/muestra.js` en su orden original. Resultado: **3 de 8** ISBN encontrados. Los 3 que encontró cayeron por casualidad en un punto medio del recorrido; los otros 5 existen en el catálogo, pero la búsqueda dice que no están.

La binaria supone que a la izquierda de `medio` están los ISBN menores y a la derecha los mayores. Sin orden, esa suposición no se cumple y la búsqueda descarta la mitad donde estaba el libro. El resultado es una respuesta falsa sin ningún aviso, no un error de ejecución.

## Tabla de decisión por tipo de consulta

El catálogo (`src/catalogo.js`) guarda dos arreglos: el original, en el orden de generación, y una copia ordenada por ISBN. Cada consulta usa el arreglo que le conviene.

| Tipo de consulta | ¿Datos ordenados por ese campo? | Algoritmo elegido | Complejidad |
| :--- | :---: | :--- | :--- |
| ISBN (un libro) | Sí (copia por ISBN) | Búsqueda binaria | O(log n) |
| ISBN con copias (todas) | Sí (copia por ISBN) | Primera posición con binaria, luego recorrido a la derecha | O(log n + k), donde k es el número de copias |
| Título | No | Búsqueda lineal (devuelve el primero) | O(n) en el peor caso |
| Autor | No | Búsqueda lineal (recorre todo) | O(n) |
| Palabra en el título | No | Búsqueda lineal sobre las palabras de cada título | O(n), con un número fijo de palabras por título |

Por qué no se ordena el catálogo por título o por autor: ordenarlo costaría O(n log n) una vez, y eso permitiría búsqueda binaria solo para ese campo. Como el lector de códigos de barras consulta por ISBN, el ISBN es el único campo que justifica mantener una copia ordenada. Título, autor y palabra se resuelven con búsqueda lineal porque son consultas poco frecuentes frente al préstamo.

Nota sobre el reporte: en autor y palabra, la columna de comparaciones cuenta los libros revisados. Esas búsquedas siempre recorren los `n` libros, así que el número es `n` aunque haya coincidencias.