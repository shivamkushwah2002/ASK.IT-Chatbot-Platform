"""add customization fields to chatbots

Revision ID: 746c8206d274
Revises: de96f62bd805
Create Date: 2026-06-03 14:30:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '746c8206d274'
down_revision: Union[str, Sequence[str], None] = 'de96f62bd805'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('chatbots', sa.Column('domain', sa.String(), nullable=True, server_default='customer_support'))
    op.add_column('chatbots', sa.Column('system_prompt', sa.String(), nullable=True))
    op.add_column('chatbots', sa.Column('temperature', sa.Float(), nullable=True, server_default='0.3'))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('chatbots', 'temperature')
    op.drop_column('chatbots', 'system_prompt')
    op.drop_column('chatbots', 'domain')
