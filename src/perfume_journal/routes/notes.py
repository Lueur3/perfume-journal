from fastapi import APIRouter, HTTPException, status

import perfume_journal.models as mdl
import perfume_journal.store.notes as sql_store
from perfume_journal.dependencies import SessionFactoryDep
from perfume_journal.errors import DuplicateNoteError

router = APIRouter(tags=["notes"])


@router.post("/notes", response_model=mdl.Note, status_code=status.HTTP_201_CREATED)
async def create_note(
    body: mdl.NoteCreate, session_factory: SessionFactoryDep
) -> mdl.Note:
    try:
        return await sql_store.create_note(session_factory, body)
    except DuplicateNoteError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail=str(exc)
        ) from exc
