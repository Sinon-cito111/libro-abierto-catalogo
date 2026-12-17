function normalizer(texto) {
    return texto.trim().toLowerCase().replace(/\s+/g, " ");
}
function buscarPorTitulo(libros, titulo) {
    const buscado = normalizer(titulo);
    let comparaciones = 0;
    
    for(let i = 0; i < libros.length; i++){
        comparaciones++;
        if(normalizer(libros[i].titulo) === buscado) {
            return {libro: libros[i], comparaciones};
        }
    }
    return {libro: null, comparaciones};
}
function buscarPorAutor(libros, autor) {
    const buscado = normalizer(autor);
    const resultados = [];

    for (let i = 0; i < libros.length; i++) {
        if (normalizer(libros[i].autor) === buscado) {
            resultados.push(libros[i]);
        }
    }
    return resultados;
}

function buscarPorPalabra(libros, palabra) {
    const buscada = normalizer(palabra);
    const resultados = [];

    for (let i = 0; i < libros.length; i++) {
        const palabras = normalizer(libros[i].titulo).split(" ");
        for (let j = 0; j < palabras.length; j++) {
            if (palabras[j] === buscada) {
                resultados.push(libros[i]);
                break;
            }
        }
    }
    return resultados;
}

function ordenarPorIsbn(libros) {
    return [...libros].sort((a, b) => a.isbn.localeCompare(b.isbn));
}

function buscarPorIsbn(librosOrdenados, isbn) {
    let inicio = 0;
    let fin = librosOrdenados.length - 1;
    let comparaciones = 0;

    while (inicio <= fin) {
        const medio = Math.floor((inicio + fin) / 2);
        comparaciones++;
        const cmp = librosOrdenados[medio].isbn.localeCompare(isbn);
        if (cmp === 0) {
            return { libro: librosOrdenados[medio], comparaciones };
        }
        if (cmp < 0) {
            inicio = medio + 1;
        } else {
            fin = medio - 1;
        }
    }
    return { libro: null, comparaciones };
}

function buscarPorIsbnRecursivo(librosOrdenados, isbn, inicio, fin) {
    if (inicio > fin) {
        return { libro: null, comparaciones: 0 };
    }
    const medio = Math.floor((inicio + fin) / 2);
    const cmp = librosOrdenados[medio].isbn.localeCompare(isbn);
    if (cmp === 0) {
        return { libro: librosOrdenados[medio], comparaciones: 1 };
    }
    const sub = cmp < 0
        ? buscarPorIsbnRecursivo(librosOrdenados, isbn, medio + 1, fin)
        : buscarPorIsbnRecursivo(librosOrdenados, isbn, inicio, medio - 1);
    return { libro: sub.libro, comparaciones: 1 + sub.comparaciones };
}

function primeraPosicionIsbn(librosOrdenados, isbn) {
    let inicio = 0;
    let fin = librosOrdenados.length - 1;
    let comparaciones = 0;
    let posicion = -1;

    while (inicio <= fin) {
        const medio = Math.floor((inicio + fin) / 2);
        comparaciones++;
        const cmp = librosOrdenados[medio].isbn.localeCompare(isbn);
        if (cmp === 0) {
            posicion = medio;
            fin = medio - 1;
        } else if (cmp < 0) {
            inicio = medio + 1;
        } else {
            fin = medio - 1;
        }
    }
    return { posicion, comparaciones };
}

function contarCopias(librosOrdenados, isbn) {
    const { posicion, comparaciones: compBinaria } = primeraPosicionIsbn(librosOrdenados, isbn);
    if (posicion === -1) {
        return { copias: 0, primeraPosicion: -1, comparaciones: compBinaria };
    }
    let copias = 0;
    let comparaciones = compBinaria;
    for (let i = posicion; i < librosOrdenados.length; i++) {
        comparaciones++;
        if (librosOrdenados[i].isbn !== isbn) {
            break;
        }
        copias++;
    }
    return { copias, primeraPosicion: posicion, comparaciones };
}

module.exports = {
    buscarPorTitulo,
    buscarPorAutor,
    buscarPorPalabra,
    ordenarPorIsbn,
    buscarPorIsbn,
    buscarPorIsbnRecursivo,
    primeraPosicionIsbn,
    contarCopias,
};
