import pytest
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

import perfume_journal.models as mdl
import perfume_journal.store.notes as note_store
from perfume_journal.errors import DuplicateNoteError
from perfume_journal.orm_models import Note as NoteRow


@pytest.mark.anyio
async def test_create_note(
    session_factory: async_sessionmaker[AsyncSession],
) -> None:
    data = mdl.NoteCreate(name="Bergamot")
    note = await note_store.create_note(session_factory, data)

    assert note.id > 0
    assert note.name == "Bergamot"
    assert note.is_verified is False

    async with session_factory() as session:
        stmt = select(NoteRow).where(NoteRow.id == note.id)
        result = await session.execute(stmt)
        note_row = result.scalar_one()

        assert note_row.id == note.id
        assert note_row.name == "Bergamot"
        assert note_row.name_key == "bergamot"
        assert note_row.is_verified is False


@pytest.mark.anyio
async def test_duplicate_note(
    session_factory: async_sessionmaker[AsyncSession],
) -> None:
    data = mdl.NoteCreate(name="Bergamot")
    note = await note_store.create_note(session_factory, data)
    duplicate_data = mdl.NoteCreate(name="  BERGAMOT  ")

    with pytest.raises(DuplicateNoteError):
        await note_store.create_note(session_factory, duplicate_data)

    async with session_factory() as session:
        stmt = select(NoteRow)
        result = await session.execute(stmt)
        note_row = result.scalar_one()

        assert note_row.id == note.id
        assert note_row.name == "Bergamot"
        assert note_row.name_key == "bergamot"
        assert note_row.is_verified is False


@pytest.mark.anyio
async def test_create_note_preserves_other_integrity_errors(
    session_factory: async_sessionmaker[AsyncSession], monkeypatch: pytest.MonkeyPatch
) -> None:
    def broken_key(_value: str | None) -> None:
        return None

    monkeypatch.setattr(note_store, "create_key", broken_key)

    data = mdl.NoteCreate(name="Bergamot")

    with pytest.raises(IntegrityError) as caught:
        await note_store.create_note(session_factory, data)

    assert getattr(caught.value.driver_exception, "sqlstate", None) == "23502"

    async with session_factory() as session:
        statement = select(NoteRow)
        result = await session.execute(statement)
        note_row = result.scalar_one_or_none()

        assert note_row is None
