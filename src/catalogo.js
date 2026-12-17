const { generarCatalogo } = require("./generador");
const {
    ordenarPorIsbn,
    buscarPorTitulo,
    buscarPorAutor,
    buscarPorPalabra,
    buscarPorIsbn,
    contarCopias,
} = require("./busqueda");

const TAMANO = 10000;

function crearCatalogo(n = TAMANO, opciones = {}) {
    const libros = generarCatalogo(n, opciones);
    const ordenados = ordenarPorIsbn(libros);
    return {
        libros,
        ordenados,
        porTitulo: (titulo) => buscarPorTitulo(libros, titulo),
        porAutor: (autor) => buscarPorAutor(libros, autor),
        porPalabra: (palabra) => buscarPorPalabra(libros, palabra),
        porIsbn: (isbn) => buscarPorIsbn(ordenados, isbn),
        copiasDeIsbn: (isbn) => contarCopias(ordenados, isbn),
    };
}

function isbnConCopias(ordenados) {
    for (let i = 0; i < ordenados.length - 1; i++) {
        if (ordenados[i].isbn === ordenados[i + 1].isbn) {
            return ordenados[i].isbn;
        }
    }
    return null;
}

function reporte(cat) {
    const n = cat.libros.length;
    const titulo = cat.libros[0].titulo;
    const autor = cat.libros[0].autor;
    const isbnNormal = cat.ordenados[Math.floor(n / 2)].isbn;
    const isbnDup = isbnConCopias(cat.ordenados);

    const r1 = cat.porTitulo(titulo);
    const r2 = cat.porAutor(autor);
    const r3 = cat.porPalabra("sombra");
    const r4 = cat.porIsbn(isbnNormal);
    const r5 = cat.copiasDeIsbn(isbnDup);
    const r6 = cat.porIsbn("9789580000000");

    return [
        { consulta: `Título "${titulo}"`, algoritmo: "Lineal", resultado: r1.libro ? `1 libro (ISBN ${r1.libro.isbn})` : "sin resultado", comparaciones: r1.comparaciones },
        { consulta: `Autor "${autor}"`, algoritmo: "Lineal", resultado: `${r2.length} libros`, comparaciones: n },
        { consulta: `Palabra "sombra"`, algoritmo: "Lineal", resultado: `${r3.length} libros`, comparaciones: n },
        { consulta: `ISBN ${isbnNormal}`, algoritmo: "Binaria", resultado: r4.libro ? r4.libro.titulo : "no existe", comparaciones: r4.comparaciones },
        { consulta: `Copias de ISBN ${isbnDup}`, algoritmo: "Primera posición + conteo", resultado: `${r5.copias} copias desde la posición ${r5.primeraPosicion}`, comparaciones: r5.comparaciones },
        { consulta: "ISBN 9789580000000", algoritmo: "Binaria", resultado: r6.libro ? r6.libro.titulo : "no existe", comparaciones: r6.comparaciones },
    ];
}

if (require.main === module) {
    const cat = crearCatalogo(TAMANO, { copias: 20 });
    console.log(`Catálogo: ${cat.libros.length} libros (${TAMANO} generados + 20 copias repetidas)`);
    console.table(reporte(cat));
}

module.exports = { crearCatalogo, reporte, isbnConCopias, TAMANO };
