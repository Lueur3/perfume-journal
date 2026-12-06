from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

import perfume_journal.models as mdl
import perfume_journal.orm_models as orm
from perfume_journal.errors import DuplicateNoteError
from perfume_journal.normalization import create_key
from perfume_journal.sqlalchemy_store import matches_integrity_error


async def create_note(
    session_factory: async_sessionmaker[AsyncSession],
    data: mdl.NoteCreate,
) -> mdl.Note:
    name_key = create_key(data.name)

    orm_note = orm.Note(name=data.name, name_key=name_key)

    try:
        async with session_factory.begin() as session:
            session.add(orm_note)
            await session.flush()

            mdl_note = mdl.Note.model_validate(orm_note, from_attributes=True)

            return mdl_note

    except IntegrityError as exc:
        if matches_integrity_error(exc, "23505", "uq_notes_name_key"):
            raise DuplicateNoteError("This note already exists.") from exc
        else:
            raise
