import pytest
from pydantic import ValidationError

from app.models import AlertContacts


def test_phone_must_be_international_format():
    assert AlertContacts(phone="+12125550123").phone == "+12125550123"
    assert AlertContacts(phone=None).phone is None
    for bad in ("2125550123", "+1 212 555 0123", "+0123456789", "+12", "<script>"):
        with pytest.raises(ValidationError):
            AlertContacts(phone=bad)
