'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound, LoaderCircle, Trash2 } from 'lucide-react';
import {
  API_FOOTBALL_LOCAL_KEY,
  API_FOOTBALL_LOCAL_KEY_UPDATED,
  hasApiFootballError,
} from '@/core/providers/browser-api-key';

const STATUS_URL = 'https://v3.football.api-sports.io/status';

export function ApiFootballKeyForm() {
  const [key, setKey] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [messageIsError, setMessageIsError] = useState(false);

  useEffect(() => {
    setSaved(Boolean(window.localStorage.getItem(API_FOOTBALL_LOCAL_KEY)));
  }, []);

  async function saveKey() {
    const cleanKey = key.trim();
    if (!cleanKey) {
      setMessage('Escribe la llave que copiaste de API-Football.');
      setMessageIsError(true);
      return;
    }

    setBusy(true);
    setMessage('Comprobando la llave…');
    setMessageIsError(false);
    try {
      const response = await fetch(STATUS_URL, {
        method: 'GET',
        headers: { 'x-apisports-key': cleanKey },
      });
      const body: unknown = await response.json();
      if (!response.ok || hasApiFootballError(body)) {
        throw new Error('Esa llave no ha funcionado. Comprueba que la copiaste completa.');
      }

      window.localStorage.setItem(API_FOOTBALL_LOCAL_KEY, cleanKey);
      window.dispatchEvent(new Event(API_FOOTBALL_LOCAL_KEY_UPDATED));
      setKey('');
      setSaved(true);
      setMessage('¡Listo! Ya puedes abrir “Partidos del día”.');
    } catch (error) {
      setMessage(error instanceof Error && error.message.startsWith('Esa llave')
        ? error.message
        : 'No se pudo comprobar la llave. Revisa tu conexión a internet e inténtalo otra vez.');
      setMessageIsError(true);
    } finally {
      setBusy(false);
    }
  }

  function removeKey() {
    window.localStorage.removeItem(API_FOOTBALL_LOCAL_KEY);
    window.dispatchEvent(new Event(API_FOOTBALL_LOCAL_KEY_UPDATED));
    setSaved(false);
    setMessage('Se quitó la llave de este navegador.');
    setMessageIsError(false);
  }

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0b1017] p-4 sm:p-5">
      <label htmlFor="api-football-key" className="block text-xs font-medium text-slate-200">Pega aquí tu llave</label>
      <input
        id="api-football-key"
        type="password"
        value={key}
        onChange={(event) => setKey(event.target.value)}
        autoComplete="off"
        spellCheck={false}
        placeholder="Pega aquí la llave"
        className="h-11 w-full rounded-lg border border-slate-700 bg-[#090b0f] px-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-400 focus:outline-none"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void saveKey()}
          disabled={busy || !key.trim()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-400 px-4 text-xs font-semibold text-[#07120f] transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          {busy ? 'Comprobando…' : 'Guardar y comprobar'}
        </button>
        {saved && <button type="button" onClick={removeKey} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-700 px-3 text-xs text-slate-400 transition hover:border-rose-400/40 hover:text-rose-200"><Trash2 className="h-3.5 w-3.5" />Quitar llave</button>}
      </div>
      {saved && <p className="flex items-center gap-1.5 text-[11px] text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" />Hay una llave guardada en este navegador.</p>}
      {message && <p role="status" className={`text-xs leading-5 ${messageIsError ? 'text-amber-300' : 'text-slate-300'}`}>{message}</p>}
      <p className="text-[11px] leading-5 text-slate-500">La llave se guarda en este móvil u ordenador para que QuantPitch pueda pedir los partidos a API-Football. No la compartas.</p>
    </div>
  );
}
