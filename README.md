# libro-abierto-catalogo

Buscador de catálogo para la red de bibliotecas "Libro Abierto". Genera un catálogo de libros de prueba y responde consultas por título, autor, palabra e ISBN, con el número de comparaciones que hace cada búsqueda.

## Estructura

- `src/generador.js`: genera libros de prueba con ISBN únicos de 13 dígitos. Acepta la opción `copias` para agregar copias repetidas del mismo ISBN.
- `src/busqueda.js`: los algoritmos de búsqueda (lineal y binaria).
- `src/catalogo.js`: crea el catálogo, prepara la copia ordenada por ISBN y expone las consultas. Al ejecutarlo imprime un reporte de ejemplo.
- `src/muestra.js`: 8 libros reales para pruebas a mano.
- `pruebas.js`: comprueba que los ISBN generados no se repiten.
- `bitacora.md`: registro de mediciones, trazas y decisiones de diseño.

## Cómo ejecutarlo

Requiere Node.js.

Reporte de consultas de ejemplo (genera 10.000 libros y 20 copias repetidas):

```powershell
node src/catalogo.js
```

Comprobación de unicidad de ISBN:

```powershell
node pruebas.js
```

## Consultas soportadas

| Consulta | Función | Algoritmo | Devuelve |
| :--- | :--- | :--- | :--- |
| Por título | `porTitulo(titulo)` | Lineal | El primer libro con ese título, o `null` |
| Por autor | `porAutor(autor)` | Lineal | Todos los libros del autor |
| Por palabra en el título | `porPalabra(palabra)` | Lineal | Todos los libros que contienen la palabra |
| Por ISBN | `porIsbn(isbn)` | Binaria | Un libro con ese ISBN, o `null` |
| Copias de un ISBN | `copiasDeIsbn(isbn)` | Primera posición (binaria) y recorrido | Número de copias y la primera posición |

Las consultas de título, autor y palabra usan el catálogo en su orden original. Las de ISBN usan la copia ordenada por ISBN. Cada consulta devuelve también las comparaciones que hizo.

## Uso

```javascript
const { crearCatalogo } = require("./src/catalogo");

const cat = crearCatalogo(10000, { copias: 5 });
console.log(cat.porIsbn(cat.ordenados[0].isbn));
console.log(cat.copiasDeIsbn(cat.ordenados[0].isbn));
```
