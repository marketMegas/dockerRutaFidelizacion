from app.services.puntos import calcular_puntos


def test_puntos_por_litro_base():
    assert calcular_puntos(10) == 10
    assert calcular_puntos(7, 1.0) == 7


def test_multiplicador_del_nivel():
    assert calcular_puntos(100, 1.5) == 150
    assert calcular_puntos(99, 1.25) == 123
    assert calcular_puntos(300, 1.5) == 450


def test_redondea_hacia_abajo():
    assert calcular_puntos(10.4, 1.5) == 15
    assert calcular_puntos(0.9, 1.0) == 0


def test_litros_negativos_no_suman():
    assert calcular_puntos(-5, 1.0) == 0
