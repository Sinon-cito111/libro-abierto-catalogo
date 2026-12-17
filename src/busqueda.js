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

module.exports = {buscarPorTitulo, buscarPorAutor, buscarPorPalabra};
