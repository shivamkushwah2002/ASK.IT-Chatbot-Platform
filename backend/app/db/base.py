"""SQLAlchemy ORM Base Configuration

Provides the declarative base class for all database model definitions.
All model classes must inherit from Base for SQLAlchemy to track and manage them.
"""

from sqlalchemy.orm import declarative_base

# Declarative base for all ORM models
Base = declarative_base()