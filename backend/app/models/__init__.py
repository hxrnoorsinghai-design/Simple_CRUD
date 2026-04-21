# Import both models here so Alembic and SQLAlchemy can discover them
# when generating/running migrations.
from app.models.user import User
from app.models.transaction import Transaction

__all__ = ["User", "Transaction"]
