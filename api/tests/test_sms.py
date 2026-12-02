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

    with pytest.raises(RuntimeError, match="VONAGE_API_KEY/VONAGE_API_SECRET"):
        sms.enviar_otp("573203913984", "123456")


def test_enviar_otp_vonage_error_sdk(monkeypatch):
    monkeypatch.setattr(settings, "SMS_PROVIDER", "vonage")
    monkeypatch.setattr(settings, "VONAGE_API_KEY", "key")
    monkeypatch.setattr(settings, "VONAGE_API_SECRET", "secret")
    monkeypatch.setattr(settings, "SMS_FROM", "Vonage APIs")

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

    with pytest.raises(RuntimeError, match="Proveedor SMS no soportado"):
        sms.enviar_otp("573203913984", "123456")
