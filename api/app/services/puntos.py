from decimal import ROUND_FLOOR, Decimal


def calcular_puntos(litros, multiplicador: float = 1.0) -> int:
    """Puntos de una venta: litros por el multiplicador del nivel del cliente."""
    bruto = Decimal(str(litros)) * Decimal(str(multiplicador))
    puntos = int(bruto.to_integral_value(rounding=ROUND_FLOOR))
    return max(puntos, 0)
