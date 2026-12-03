import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSettings } from '../../context/SettingsContext';
import { LEGAL_VERSION, legalContent } from '../../constants/legalContent';

export function LegalPolicies({ initialDocument = 'privacy' }) {
  const { language } = useSettings();
  const text = legalContent(language);
  const [document, setDocument] = useState(initialDocument);
  return <section data-legal-policies className="space-y-4 text-[var(--brand-text)]">
    <div data-tour-anchor="privacy-documents" className="flex flex-wrap gap-2" role="group" aria-label={`${text.privacy} / ${text.terms}`}>
      {['privacy', 'terms'].map(type => <button key={type} type="button" aria-pressed={document === type} onClick={() => setDocument(type)} className={`flex-1 min-w-0 rounded-2xl p-3 text-sm font-bold border border-[var(--brand-primary)]/20 ${document === type ? 'bg-[var(--brand-primary)] text-[var(--brand-button-text)]' : 'text-[var(--brand-primary)] bg-[var(--brand-primary)]/5'}`}>{text[type]}</button>)}
    </div>
    <p className="text-xs font-bold opacity-70">{text.version}: {LEGAL_VERSION}</p>
    <article data-tour-anchor="privacy-content" key={document} className="space-y-5 break-words">
      <h3 className="font-black text-lg text-[var(--brand-primary)]">{text[document]}</h3>
      {text[`${document}Sections`].map(([title, body]) => <section key={title}>
        <h4 className="font-bold text-sm mb-1">{title}</h4>
        <p className="text-sm leading-relaxed">{body}</p>
      </section>)}
    </article>
  </section>;
}

export function LegalPoliciesModal({ document, onClose }) {
  const dialog = useRef(null);
  const { language } = useSettings();
  const text = legalContent(language);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = window.document.activeElement;
    element.showModal();
    return () => { element.close(); previousFocus?.focus(); };
  }, []);
  // El diálogo nativo mantiene el foco y bloquea la interacción con el formulario del fondo.
  return createPortal(<dialog ref={dialog} onCancel={event => { event.preventDefault(); onClose(); }} aria-label={`${text.privacy} / ${text.terms}`} className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[85vh] supports-[height:100dvh]:max-h-[85dvh] rounded-[2rem] p-0 border border-[var(--brand-primary)]/20 bg-[var(--brand-modal-bg)] text-[var(--brand-text)] backdrop:bg-black/60">
    <div className="flex flex-col max-h-[85vh] supports-[height:100dvh]:max-h-[85dvh]">
      <div className="min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-5"><LegalPolicies initialDocument={document} /></div>
      <div className="shrink-0 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[var(--brand-primary)]/10">
        <button autoFocus type="button" onClick={onClose} className="w-full rounded-xl p-3 font-bold bg-[var(--brand-primary)] text-[var(--brand-button-text)]">{text.close}</button>
      </div>
    </div>
  </dialog>, window.document.body);
}

export function LegalAcceptance({ checked, onChange, error, disabled = false }) {
  const { language } = useSettings();
  const text = legalContent(language);
  const [document, setDocument] = useState(null);
  return <div data-tour-anchor="registration-acceptance" className="space-y-2 text-xs text-[var(--brand-text)]">
    <label className="flex items-start gap-3 leading-relaxed cursor-pointer">
      <input type="checkbox" name="acceptedPolicies" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} aria-invalid={Boolean(error)} aria-describedby={error ? 'legal-acceptance-error' : undefined} className="mt-1 shrink-0 accent-[var(--brand-primary)] w-4 h-4" />
      <span>{text.intro}</span>
    </label>
    <div className="flex flex-wrap gap-x-4 gap-y-2 pl-7">
      {['privacy', 'terms'].map(type => <button key={type} type="button" onClick={() => setDocument(type)} className="underline text-[var(--brand-primary)] font-bold">{text[type]}</button>)}
    </div>
    {error && <p id="legal-acceptance-error" role="alert" className="text-[var(--brand-danger)] font-bold">{text.required}</p>}
    {document && <LegalPoliciesModal document={document} onClose={() => setDocument(null)} />}
  </div>;
}

export function GoogleLegalConsent({ busy, onAccept, onCancel }) {
  const [accepted, setAccepted] = useState(false);
  const dialog = useRef(null);
  const { language } = useSettings();
  const text = legalContent(language);
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = window.document.activeElement;
    element.showModal();
    return () => { element.close(); previousFocus?.focus(); };
  }, []);
  return createPortal(<dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }} aria-label={text.terms} className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[2rem] border border-[var(--brand-primary)]/20 bg-[var(--brand-modal-bg)] text-[var(--brand-text)] p-5 max-h-[85vh] overflow-y-auto backdrop:bg-black/60">
    <div className="space-y-4">
      <h2 className="text-lg font-black text-[var(--brand-primary)]">{text.terms}</h2>
      <p className="text-sm leading-relaxed">{text.google}</p>
      <LegalAcceptance checked={accepted} onChange={setAccepted} disabled={busy} />
      <button type="button" disabled={!accepted || busy} onClick={onAccept} className="w-full rounded-xl p-3 font-bold bg-[var(--brand-primary)] text-[var(--brand-button-text)] disabled:opacity-40">{text.continue}</button>
      <button type="button" disabled={busy} onClick={onCancel} className="w-full p-2 text-[var(--brand-primary)] font-bold">{text.close}</button>
    </div>
  </dialog>, window.document.body);
}
