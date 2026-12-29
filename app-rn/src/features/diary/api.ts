// Diary entries sync through /me/diary. Entries keep their client-generated id (see diaryStore.ts)
// on the backend too, so add/update/delete always target the same row whether or not it has
// reached the server yet - no reconciliation step after creating one while offline.
import {sendWithSession} from '@/features/account/backendClient';

type DiaryReference = { label: string; path: string; quote?: string };

type DiaryEntryOut = {
    id: string;
    text: string;
    reference: DiaryReference | null;
    created_at: string;
    updated_at: string;
};

type DiaryEntryIn = { id: string; text: string; reference?: DiaryReference };

export function getDiaryEntries(): Promise<DiaryEntryOut[]> {
    return sendWithSession<DiaryEntryOut[]>('/me/diary');
}




export const replaceDiary = (entries: DiaryEntryIn[]) =>
    sendWithSession<DiaryEntryOut[]>('/me/diary', {method: 'PUT', body: {entries}});

export const addDiaryEntry = (entry: DiaryEntryIn) =>
    sendWithSession<DiaryEntryOut>('/me/diary', {method: 'POST', body: entry});

export const updateDiaryEntry = (id: string, text: string) =>
    sendWithSession<DiaryEntryOut>(`/me/diary/${id}`, {method: 'PATCH', body: {text}});

export const deleteDiaryEntry = (id: string) => sendWithSession<void>(`/me/diary/${id}`, {method: 'DELETE'});
