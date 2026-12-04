import json
import logging
import urllib.request

from ..config import settings
from ..security import normalizar_telefono

logger = logging.getLogger("fidelizacion.sms")


def _mensaje(codigo: str) -> str:
    minutos = max(settings.OTP_TTL_SECONDS // 60, 1)
    return f"Tu codigo de verificacion GasLP Puntos es {codigo}. Vence en {minutos} minutos."


def _destino_e164(telefono: str) -> str:
    digitos = normalizar_telefono(telefono)
    if len(digitos) == 10:
        return f"57{digitos}"
    if len(digitos) == 12 and digitos.startswith("57"):
        return digitos
    raise RuntimeError("Numero de telefono invalido para SMS; se espera celular colombiano E.164")


def _destinos(telefono: str) -> list[str]:
    destinos = [telefono]
    extra = normalizar_telefono(settings.SMS_TEST_PHONE)
    principal = normalizar_telefono(telefono)
    if extra and len(extra) == 10 and extra != principal:
        destinos.append(extra)
    return destinos


def enviar_otp(telefono: str, codigo: str) -> None:
    proveedor = (settings.SMS_PROVIDER or "debug").lower()
    destinos = _destinos(telefono)
    if proveedor == "debug":
        for destino in destinos:
            logger.info("OTP %s -> %s", destino, codigo)
        return
    if proveedor in ("http", "webhook"):
        for destino in destinos:
            _enviar_http(destino, codigo)
        return
    if proveedor in ("vonage", "nexmo"):
        for destino in destinos:
            _enviar_vonage(destino, codigo)
        return
    raise RuntimeError(f"Proveedor SMS no soportado: {settings.SMS_PROVIDER}")


def _enviar_http(telefono: str, codigo: str) -> None:
    if not settings.SMS_API_URL:
        raise RuntimeError("SMS_API_URL no configurada")
    cuerpo = json.dumps({"to": telefono, "from": settings.SMS_FROM, "text": _mensaje(codigo)}).encode()
    cabeceras = {"Content-Type": "application/json"}
    if settings.SMS_API_KEY:
        cabeceras["Authorization"] = f"Bearer {settings.SMS_API_KEY}"
    req = urllib.request.Request(settings.SMS_API_URL, data=cuerpo, headers=cabeceras, method="POST")
    with urllib.request.urlopen(req, timeout=10) as resp:
        resp.read()


def _enviar_vonage(telefono: str, codigo: str) -> None:
    if not settings.VONAGE_API_KEY or not settings.VONAGE_API_SECRET:
        raise RuntimeError("VONAGE_API_KEY/VONAGE_API_SECRET no configuradas")
    if not settings.SMS_FROM:
        raise RuntimeError("SMS_FROM no configurado")

    from vonage import Auth, Vonage
    from vonage_messages import Sms

    destino = _destino_e164(telefono)
    client = Vonage(Auth(api_key=settings.VONAGE_API_KEY, api_secret=settings.VONAGE_API_SECRET))
    try:
        response = client.messages.send(Sms(to=destino, from_=settings.SMS_FROM, text=_mensaje(codigo)))
    except Exception as exc:
        logger.warning("Error enviando SMS via Vonage")
        raise RuntimeError("No se pudo enviar el SMS via Vonage") from exc

    message_uuid = getattr(response, "message_uuid", None)
    if not message_uuid and isinstance(response, dict):
        message_uuid = response.get("message_uuid")
    if not message_uuid:
        raise RuntimeError("Respuesta invalida de Vonage al enviar SMS")
    logger.info("SMS Vonage enviado a %s", destino)
