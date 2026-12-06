import type { NoteColour } from '@/constants/theme';

export type NoteType = 'text' | 'checklist';

export type Note = {
  id: string;
  owner_id: string;
  type: NoteType;
  title: string;
  body: string;
  colour: NoteColour;
  pinned: boolean;
  share_code: string | null;
  created_at: string;
  updated_at: string;
};

// A note in the list, with the one line shown under its title
export type NoteListItem = Note & { preview: string };

export type ChecklistItem = {
  id: string;
  note_id: string;
  text: string;
  done: boolean;
  added_by: string;
  added_by_name: string | null;
  created_at: string;
};

// idle = new note, nothing saved yet
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'offline' | 'error';