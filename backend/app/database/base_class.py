import re
from typing import Any
from sqlalchemy.orm import as_declarative, declared_attr

@as_declarative()
class Base:
    id: Any
    __name__: str

    # Generate __tablename__ automatically from class name:
    # e.g., User -> users, DocumentChunk -> document_chunks
    @declared_attr
    def __tablename__(cls) -> str:
        name = cls.__name__
        # Convert CamelCase to snake_case
        snake = re.sub(r'(?<!^)(?=[A-Z])', '_', name).lower()
        # Pluralize
        if snake.endswith('y'):
            return snake[:-1] + 'ies'
        elif snake.endswith('s') or snake.endswith('x'):
            return snake + 'es'
        return snake + 's'
