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
    return [telefono]


def _proveedor() -> str:
    return (settings.SMS_PROVIDER or "debug").lower()


def _enviar_local() -> None:
    logger.info("OTP local simulado; verificar con debug_codigo en la respuesta")


def _es_destino_no_registrado_vonage(exc: Exception) -> bool:
    causa = exc.__cause__ if isinstance(exc.__cause__, Exception) else exc
    respuesta = getattr(causa, "response", None)
    if respuesta is None:
        return False
    try:
        payload = respuesta.json()
    except Exception:
        return False
    if not isinstance(payload, dict):
        return False

    codigo = payload.get("code") or payload.get("error_code")
    if str(codigo or "").strip() == "1160":
        return True
    title = str(payload.get("title") or "").casefold().replace("-", " ").replace("_", " ")
    if "non white listed destination" in title:
        return True
    tipo = str(payload.get("type") or "").casefold()
    return "non-white-listed-destination" in tipo or "non_white_listed_destination" in tipo


def enviar_otp(telefono: str, codigo: str) -> str:
    proveedor = _proveedor()
    destinos = _destinos(telefono)
    if proveedor == "debug":
        for _destino in destinos:
            _enviar_local()
        return "debug"
    if proveedor in ("http", "webhook"):
        for destino in destinos:
            _enviar_http(destino, codigo)
        return "http"
    if proveedor in ("vonage", "nexmo"):
        for destino in destinos:
            try:
                _enviar_vonage(destino, codigo)
            except Exception as exc:
                if not (settings.OTP_LOCAL_FALLBACK and _es_destino_no_registrado_vonage(exc)):
                    raise
                _enviar_local()
                return "local"
        return "vonage"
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
