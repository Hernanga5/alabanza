# Práctica de alabanza
Página para practicar los cantos de alabanza en sax alto, trompeta en Sib y trombón: digitación, reproducción con tempo y metrónomo, partituras con nombres de notas y listas para tocar en vivo.

## Equipo (repertorio, adornos, avance, errores, listas y tablero)
Pestaña **Equipo**: cada músico entra con su propio usuario. Ahí ve la próxima lista, practica los adornos grabados de su instrumento (lento, repetir, marcar inicio/fin), marca cuánto se sabe cada sección, y ve sus errores pendientes. El líder publica listas; los encargados graban adornos de su instrumento, anotan errores y confirman el avance en el ensayo.

Para activarlo en Firebase (una sola vez):
1. Authentication → Método de acceso → habilitar **Correo electrónico/contraseña**.
2. Firestore → Reglas → pegar `firestore.rules` y Publicar.
3. En la página: "Soy el administrador: entrar con Google" (en Safari/Chrome), escribir la contraseña del ministerio, y en Equipo → Personas crear las cuentas.
