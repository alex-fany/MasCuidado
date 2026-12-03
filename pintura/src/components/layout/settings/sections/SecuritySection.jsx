import { useCallback, useEffect, useRef, useState } from 'react';
import CustomIcon from '../../../common/CustomIcon';
import SectionWrapper from '../SectionWrapper';
import Input from '../../../Input';
import { useSettings } from '../../../../context/SettingsContext';
import { securityMessages } from '../../../../constants/securityMessages';
import { validateSecurityPassword } from '../../../../utils/securityValidation';

const empty = { currentPassword: '', newPassword: '', confirmPassword: '' };

export default function SecuritySection({ onBusyChange, onLogout }) {
  const { language } = useSettings();
  const text = securityMessages(language);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const operation = useRef(false);
  const formRef = useRef(null);
  const readController = useRef(null);

  const load = useCallback(async () => {
    readController.current?.abort();
    const controller = new AbortController();
    readController.current = controller;
    setLoading(true); setFeedback('');
    try {
      const response = await fetch('/api/users/me/security', { signal: controller.signal, cache: 'no-store',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });
      const data = await response.json();
      if (!response.ok) { setFeedback(data.code === 'SESSION_REQUIRED' ? 'SESSION_REQUIRED' : 'SECURITY_UNAVAILABLE'); return; }
      if (['hasPassword', 'googleLinked', 'emailVerified'].some(key => typeof data[key] !== 'boolean')) throw new Error('Respuesta inválida');
      setAccount(data);
    } catch {
      if (!controller.signal.aborted) setFeedback('SECURITY_UNAVAILABLE');
    } finally { if (!controller.signal.aborted) setLoading(false); }
  }, []);

  useEffect(() => {
    load();
    return () => { readController.current?.abort(); onBusyChange?.(false); };
  }, [load, onBusyChange]);

  useEffect(() => {
    if (editingPassword) {
      const field = formRef.current?.querySelector('input');
      field?.focus({ preventScroll: true });
      field?.scrollIntoView({ block: 'nearest' });
    }
  }, [editingPassword]);

  const submit = async (kind, event) => {
    event?.preventDefault();
    if (operation.current) return;
    if (kind === 'password') {
      const nextErrors = validateSecurityPassword(values);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length) {
        formRef.current?.querySelector(`[name="${Object.keys(nextErrors)[0]}"]`)?.focus();
        return;
      }
    }
    operation.current = true; setBusy(true); onBusyChange?.(true); setFeedback('');
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(kind === 'password' ? '/api/users/me/password' : '/api/users/me/logout-all', {
        method: kind === 'password' ? 'PUT' : 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(kind === 'password' ? values : {}),
      });
      const data = await response.json();
      if (localStorage.getItem('token') !== token) return;
      if (!response.ok) {
        const code = typeof data.code === 'string' && Object.hasOwn(text, data.code) ? data.code : 'SECURITY_ERROR';
        if (Object.keys(empty).includes(data.field)) {
          setErrors({ [data.field]: code });
          formRef.current?.querySelector(`[name="${data.field}"]`)?.focus();
        } else setFeedback(code);
        return;
      }
      const expected = kind === 'password' ? 'PASSWORD_CHANGED' : 'SESSIONS_REVOKED';
      if (data.success !== true || data.code !== expected) throw new Error('Operación no confirmada');
      setValues(empty);
      onLogout(expected);
    } catch { setValues(empty); setFeedback('uncertain'); }
    finally { operation.current = false; setBusy(false); onBusyChange?.(false); }
  };

  const button = 'w-full min-h-11 px-4 py-3 rounded-2xl font-black text-xs transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-wait';
  const primary = `${button} bg-[var(--brand-primary)] text-[var(--brand-button-text)] shadow-sm hover:opacity-90`;
  const secondary = `${button} border border-[var(--brand-primary)]/25 bg-[var(--brand-primary)]/5 text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/10`;
  const card = 'rounded-[1.5rem] border border-[var(--brand-primary)]/15 bg-[var(--brand-surface)]/60 p-4 space-y-4';
  return <SectionWrapper compact><section data-security-section className="space-y-3 py-2 text-[var(--brand-text)]">
    {loading ? <div role="status" className="space-y-3 py-3">
      <p className="text-xs font-bold text-[var(--brand-primary)]">{text.loading}</p>
      <div aria-hidden="true" className="h-24 rounded-3xl bg-[var(--brand-primary)]/5 animate-pulse" />
      <div aria-hidden="true" className="h-36 rounded-3xl bg-[var(--brand-primary)]/5 animate-pulse" />
    </div> : <>
      {feedback && <div role="alert" className="flex items-start gap-3 p-4 rounded-2xl border border-[var(--brand-danger)]/20 bg-[var(--brand-danger-muted)] text-[var(--brand-danger)] text-xs leading-relaxed font-bold">
        <CustomIcon name="ICON-033" size={24} /><p className="min-w-0">{text[feedback] || text.SECURITY_ERROR}</p>
      </div>}
      {!account && <button type="button" className={primary} onClick={load}>{text.retry}</button>}
      {['SESSION_REQUIRED', 'ACCOUNT_CHANGED', 'uncertain'].includes(feedback) && <button type="button" className={primary} onClick={() => onLogout()}>{text.relogin}</button>}
      {account && <>
        <div data-tour-anchor="security-account" data-security-card="account" className="rounded-[1.5rem] border border-[var(--brand-primary)]/20 bg-gradient-to-br from-[var(--brand-primary)]/10 to-[var(--brand-primary)]/3 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 shrink-0 rounded-2xl bg-[var(--brand-modal-bg)]/80 flex items-center justify-center border border-[var(--brand-primary)]/10 shadow-sm"><CustomIcon name="ICON-047" size={27} /></div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[var(--brand-primary)]">{text.account}</h3>
              <p className="flex items-center gap-1.5 mt-1 text-[10px] font-bold opacity-75"><CustomIcon name={account.emailVerified ? 'ICON-017' : 'ICON-008'} size={14} />{account.emailVerified ? text.verified : text.unverified}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {account.hasPassword && <span className="px-3 py-1.5 rounded-full bg-[var(--brand-modal-bg)]/80 text-[10px] font-bold border border-[var(--brand-primary)]/10">{text.local}</span>}
            {account.googleLinked && <span className="px-3 py-1.5 rounded-full bg-[var(--brand-modal-bg)]/80 text-[10px] font-bold border border-[var(--brand-primary)]/10">{text.google}</span>}
          </div>
        </div>

        <div data-tour-anchor="security-password" data-security-card="password" className={card}>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-[var(--brand-primary)]/10 flex items-center justify-center"><CustomIcon name="ICON-068" size={22} /></div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[var(--brand-primary)]">{account.hasPassword ? text.passwordTitle : text.googleTitle}</h3>
              <p className="text-xs leading-relaxed opacity-65 mt-1">{account.hasPassword ? text.passwordIntro : text.googleInfo}</p>
            </div>
          </div>
          {account.hasPassword ? <>
            {!editingPassword ? <button data-security-action="edit-password" type="button" className={secondary} aria-expanded={false} aria-controls="security-password-form" onClick={() => { setEditingPassword(true); setFeedback(''); }}>{text.change}</button> :
            <form data-tour-window="security-password" data-tour-anchor="security-password-form" id="security-password-form" ref={formRef} onSubmit={event => submit('password', event)} noValidate className="space-y-4 border-t border-[var(--brand-primary)]/10 pt-4">
              <p className="text-[11px] leading-relaxed opacity-70">{text.policy}</p>
              {Object.keys(empty).map(field => <Input key={field} name={field} label={text[field]} type={showPasswords ? 'text' : 'password'}
                autoComplete={field === 'currentPassword' ? 'current-password' : 'new-password'} required disabled={busy}
                value={values[field]} errorMessage={errors[field] ? text[errors[field]] : ''}
                onChange={event => { setValues(previous => ({ ...previous, [field]: event.target.value })); setErrors(previous => ({ ...previous, [field]: '' })); }} />)}
              <label className="flex gap-2 items-center min-h-9 text-xs font-bold cursor-pointer"><input className="w-4 h-4 accent-[var(--brand-primary)]" type="checkbox" checked={showPasswords} disabled={busy} onChange={event => setShowPasswords(event.target.checked)} />{text.show}</label>
              <div className="flex items-start gap-2 p-3 rounded-xl bg-[var(--brand-primary)]/5 text-[11px] leading-relaxed"><CustomIcon name="ICON-047" size={18} /><p className="min-w-0 opacity-75">{text.changeInfo}</p></div>
              <button data-security-action="save-password" type="submit" className={primary} disabled={busy} aria-busy={busy}>{busy ? text.saving : text.savePassword}</button>
              <button data-security-action="cancel-password" type="button" className="w-full min-h-10 text-xs font-bold opacity-70 hover:opacity-100 disabled:opacity-40" disabled={busy} onClick={() => { setEditingPassword(false); setValues(empty); setErrors({}); setShowPasswords(false); }}>{text.cancel}</button>
            </form>}
          </> : <a href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer" className={`${secondary} flex items-center justify-center text-center`}>{text.googleLink}</a>}
        </div>
        {account.hasPassword && account.googleLinked && <a href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer" className="block text-center py-2 text-[11px] font-bold text-[var(--brand-primary)] underline underline-offset-4">{text.googleLink}</a>}

        <div data-tour-anchor="security-sessions" data-security-card="sessions" className={card}>
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-[var(--brand-danger-muted)] flex items-center justify-center"><CustomIcon name="ICON-061" size={22} /></div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[var(--brand-primary)]">{text.sessionTitle}</h3>
              <p className="text-xs leading-relaxed opacity-65 mt-1">{text.sessionIntro}</p>
            </div>
          </div>
          {confirmLogout ? <div role="group" aria-labelledby="security-logout-confirmation" className="rounded-2xl border border-[var(--brand-danger)]/20 bg-[var(--brand-danger-muted)] p-3 space-y-3">
            <p id="security-logout-confirmation" className="text-xs leading-relaxed font-bold">{text.confirmLogout}</p>
            <p className="text-[11px] leading-relaxed opacity-70">{text.sessionsInfo}</p>
            <button data-security-action="confirm-logout" type="button" disabled={busy} className={`${button} bg-[var(--brand-danger)] text-white`} onClick={() => submit('logout')}>{busy ? text.closing : text.confirm}</button>
            <button data-security-action="cancel-logout" type="button" disabled={busy} className="w-full min-h-10 text-xs font-bold opacity-70 hover:opacity-100" onClick={() => setConfirmLogout(false)}>{text.cancel}</button>
          </div> : <button data-security-action="logout-all" type="button" disabled={busy} className={`${button} border border-[var(--brand-danger)]/25 text-[var(--brand-danger)] hover:bg-[var(--brand-danger-muted)]`} onClick={() => setConfirmLogout(true)}>{text.logoutAll}</button>}
        </div>
      </>}
    </>}
  </section></SectionWrapper>;
}
