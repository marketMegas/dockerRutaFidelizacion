import logging

import pytest

from app.config import settings
from app.services import sms


class _Resp:
    message_uuid = "msg-123"


class _Messages:
    def __init__(self):
        self.calls = []

    def send(self, message):
        self.calls.append(message)
        return _Resp()


class _VonageClient:
    last_auth = None
    messages_instance = None

    def __init__(self, auth):
        _VonageClient.last_auth = auth
        _VonageClient.messages_instance = _Messages()
        self.messages = _VonageClient.messages_instance


class _Auth:
    def __init__(self, **kwargs):
        self.kwargs = kwargs


class _Sms:
    def __init__(self, **kwargs):
        self.kwargs = kwargs


def test_enviar_otp_vonage_normaliza_telefono(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "VONAGE_API_KEY", "key")
    monkeypatch.setattr(settings, "VONAGE_API_SECRET", "secret")
    monkeypatch.setattr(settings, "SMS_FROM", "Vonage APIs")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", False)
    monkeypatch.setattr(settings, "OTP_TTL_SECONDS", 300)

    import vonage
    import vonage_messages

    monkeypatch.setattr(vonage, "Auth", _Auth)
    monkeypatch.setattr(vonage, "Vonage", _VonageClient)
    monkeypatch.setattr(vonage_messages, "Sms", _Sms)
    _VonageClient.last_auth = None
    _VonageClient.messages_instance = None

    sms.enviar_otp("3203913984", "123456")

    assert _VonageClient.last_auth.kwargs == {"api_key": "key", "api_secret": "secret"}
    msg = _VonageClient.messages_instance.calls[0]
    assert msg.kwargs["to"] == "573203913984"
    assert msg.kwargs["from_"] == "Vonage APIs"
    assert "123456" in msg.kwargs["text"]


def test_enviar_otp_vonage_requiere_credenciales(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "VONAGE_API_KEY", "")
    monkeypatch.setattr(settings, "VONAGE_API_SECRET", "")
    monkeypatch.setattr(settings, "SMS_FROM", "Vonage APIs")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", False)

    with pytest.raises(RuntimeError, match="VONAGE_API_KEY/VONAGE_API_SECRET"):
        sms.enviar_otp("573203913984", "123456")


def test_enviar_otp_vonage_error_sdk(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "VONAGE_API_KEY", "key")
    monkeypatch.setattr(settings, "VONAGE_API_SECRET", "secret")
    monkeypatch.setattr(settings, "SMS_FROM", "Vonage APIs")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", False)

    class _BadMessages:
        def send(self, _message):
            raise Exception("boom")

    class _BadClient:
        def __init__(self, _auth):
            self.messages = _BadMessages()

    import vonage
    import vonage_messages

    monkeypatch.setattr(vonage, "Auth", _Auth)
    monkeypatch.setattr(vonage, "Vonage", _BadClient)
    monkeypatch.setattr(vonage_messages, "Sms", _Sms)

    with pytest.raises(RuntimeError, match="No se pudo enviar el SMS via Vonage"):
        sms.enviar_otp("573203913984", "123456")


def test_enviar_otp_proveedor_no_soportado(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "desconocido")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", False)

    with pytest.raises(RuntimeError, match="Proveedor SMS no soportado"):
        sms.enviar_otp("573203913984", "123456")


def test_destinos_no_agrega_telefono_extra():
    assert sms._destinos("3001112222") == ["3001112222"]


def test_enviar_otp_local_simula_envio_sin_datos_en_logs(caplog):
    caplog.set_level(logging.INFO, logger="fidelizacion.sms")

    sms._enviar_local()

    assert "debug_codigo" in caplog.text
    assert "123456" not in caplog.text
    assert "3203913984" not in caplog.text


class _RespuestaVonage:
    def __init__(self, payload):
        self.payload = payload

    def json(self):
        return self.payload


def _error_vonage(payload):
    causa = Exception("Vonage rejected")
    causa.response = _RespuestaVonage(payload)
    error = RuntimeError("No se pudo enviar el SMS via Vonage")
    error.__cause__ = causa
    return error


def test_es_destino_no_registrado_vonage_por_codigo_1160():
    assert sms._es_destino_no_registrado_vonage(_error_vonage({"code": 1160}))
    assert sms._es_destino_no_registrado_vonage(_error_vonage({"code": "1160"}))
    assert sms._es_destino_no_registrado_vonage(_error_vonage({"error_code": 1160}))


def test_es_destino_no_registrado_vonage_por_titulo():
    assert sms._es_destino_no_registrado_vonage(_error_vonage({"title": "Non White-listed Destination"}))
    assert sms._es_destino_no_registrado_vonage(
        _error_vonage({"title": "Non White-listed Destination", "status": 403})
    )
    assert sms._es_destino_no_registrado_vonage(
        _error_vonage({"type": "https://developer.vonage.com/api-errors#non-white-listed-destination"})
    )


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"title": "Low balance", "type": "https://developer.vonage.com/api-errors#low-balance"},
        {"title": "You do not have enough credit"},
        {"code": 403},
        {"code": 401},
        {"code": 429},
        {"code": 500},
        {"code": 29},
        {"code": "Non-Whitelisted Destination - rejected"},
        {"title": "Low balance", "code": 403},
        {"detail": "Non White-listed Destination"},
    ],
)
def test_es_destino_no_registrado_vonage_no_acepta_otros_errores(payload):
    assert not sms._es_destino_no_registrado_vonage(_error_vonage(payload))


def test_1160_envia_otp_local_en_local_y_produccion(monkeypatch):
    monkeypatch.setattr(settings, "DEBUG", False)
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", True)
    monkeypatch.setattr(settings, "OTP_SHOW_ON_SMS_FAIL", False)
    local_llamados = []
    monkeypatch.setattr(sms, "_enviar_local", lambda: local_llamados.append("local"))
    monkeypatch.setattr(
        sms,
        "_enviar_vonage",
        lambda telefono, codigo: (_ for _ in ()).throw(_error_vonage({"code": 1160})),
    )

    assert sms.enviar_otp("3115556677", "123456") == "local"
    assert local_llamados == ["local"]


def test_numero_registrado_en_vonage_no_usa_local(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", True)
    local_llamados = []
    vonage_llamados = []
    monkeypatch.setattr(sms, "_enviar_local", lambda: local_llamados.append("local"))
    monkeypatch.setattr(sms, "_enviar_vonage", lambda telefono, codigo: vonage_llamados.append(telefono))

    assert sms.enviar_otp("3203913984", "123456") == "vonage"
    assert vonage_llamados == ["3203913984"]
    assert local_llamados == []


@pytest.mark.parametrize("payload", [{}, {"code": 1161}, {"title": "Low balance"}])
def test_otros_errores_no_usan_local(monkeypatch, payload):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", True)
    monkeypatch.setattr(settings, "OTP_SHOW_ON_SMS_FAIL", True)
    local_llamados = []
    monkeypatch.setattr(sms, "_enviar_local", lambda: local_llamados.append("local"))

    def _rechazar(telefono, codigo):
        raise _error_vonage(payload)

    monkeypatch.setattr(sms, "_enviar_vonage", _rechazar)

    with pytest.raises(RuntimeError, match="No se pudo enviar el SMS via Vonage"):
        sms.enviar_otp("3115556677", "123456")
    assert local_llamados == []


def test_1160_sin_otp_local_fallback_no_usa_local(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "OTP_LOCAL_FALLBACK", False)
    monkeypatch.setattr(settings, "OTP_SHOW_ON_SMS_FAIL", True)
    local_llamados = []
    monkeypatch.setattr(sms, "_enviar_local", lambda: local_llamados.append("local"))
    monkeypatch.setattr(
        sms,
        "_enviar_vonage",
        lambda telefono, codigo: (_ for _ in ()).throw(_error_vonage({"code": 1160})),
    )

    with pytest.raises(RuntimeError, match="No se pudo enviar el SMS via Vonage"):
        sms.enviar_otp("3115556677", "123456")
    assert local_llamados == []
