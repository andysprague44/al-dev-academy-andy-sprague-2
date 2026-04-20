"""seed categories

Revision ID: dd4ec583c2bb
Revises: 0f9ab933fe16
Create Date: 2026-04-20 11:27:35.744031

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'dd4ec583c2bb'
down_revision: Union[str, Sequence[str], None] = '0f9ab933fe16'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


_CATEGORIES: list[tuple[str, str]] = [
    ("bikes", "Bikes"),
    ("trampolines", "Trampolines"),
    ("strollers", "Strollers"),
    ("toys", "Toys"),
    ("clothing", "Clothing"),
    ("furniture", "Furniture"),
    ("sports", "Sports"),
    ("other", "Other"),
]


def upgrade() -> None:
    """Insert the v1 fixed category list."""
    categories = sa.table(
        "categories",
        sa.column("slug", sa.String),
        sa.column("name", sa.String),
    )
    op.bulk_insert(categories, [{"slug": s, "name": n} for s, n in _CATEGORIES])


def downgrade() -> None:
    """Remove seed categories."""
    slugs = tuple(s for s, _ in _CATEGORIES)
    op.execute(sa.text("DELETE FROM categories WHERE slug IN :slugs").bindparams(
        sa.bindparam("slugs", slugs, expanding=True)
    ))
