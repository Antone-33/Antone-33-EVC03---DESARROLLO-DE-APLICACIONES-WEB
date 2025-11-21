function fibonacci(cantidad) {
  const resultado = [];
  let a = 0;
  let b = 1;

  for (let i = 0; i < cantidad; i++) {
    resultado.push(a);
    const siguiente = a + b;
    a = b;
    b = siguiente;
  }

  return resultado;
}

console.log(fibonacci(10));
