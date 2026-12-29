// Escrutes sync through /me/escrutes. Lectures keep the client-generated ids on the backend too (it stores
// the whole Lecture[] tree opaquely) - no reconciliation step after creating one offline.
import {sendWithSession} from '@/features/account/backendClient';
import type {Lecture} from './escrute';

type EscruteOut = {id: string; title: string; lectures: Lecture[]; created_at: string; updated_at: string};
type EscruteIn = {id: string; title: string; lectures: Lecture[]};

export const getEscrutes = () => sendWithSession<EscruteOut[]>('/me/escrutes');
export const replaceEscrutes = (escrutes: EscruteIn[]) => sendWithSession<EscruteOut[]>('/me/escrutes', {method: 'PUT', body: {escrutes}});
export const createEscrute = (escrute: EscruteIn) => sendWithSession<EscruteOut>('/me/escrutes', {method: 'POST', body: escrute});
export const updateEscrute = ({id, title, lectures}: EscruteIn) => sendWithSession<EscruteOut>(`/me/escrutes/${id}`, {method: 'PATCH', body: {title, lectures}});
export const deleteEscrute = (id: string) => sendWithSession<void>(`/me/escrutes/${id}`, {method: 'DELETE'});
