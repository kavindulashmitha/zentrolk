import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  Check,
  AlertCircle,
  Lock,
  Loader2
} from 'lucide-react';
import { generateOtpCode, sendVerificationEmail } from '../utils/emailVerification';

/**
 * Shared Email OTP Verification UI for Customer Registration & Checkout.
 * Supports both live EmailJS inbox delivery and demo fallback when EmailJS keys are unset.
 */
export default function EmailVerificationField({
  email,
  onEmailChange,
  customerName = '',
  isVerified,
  onVerified,
  onNotify,
  theme = 'light',
  label = 'Email Address *',
  confirmLabel = 'Confirm Code (තහවුරු කරන්න)'
}) {
  const [isSending, setIsSending] = useState(false);
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState('emailjs'); // 'emailjs' | 'demo'
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Reset local verification flow if parent resets email/verification state
  useEffect(() => {
    if (!email) {
      setIsCodeSent(false);
      setGeneratedCode('');
      setEnteredCode('');
      setErrorMsg('');
    }
  }, [email]);

  const isDark = theme === 'dark';

  const handleSendCode = async () => {
    const cleanEmail = (email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('කරුණාකර වලංගු ඊමේල් ලිපිනයක් ඇතුළත් කරන්න.');
      return;
    }

    setErrorMsg('');
    setIsSending(true);
    const code = generateOtpCode();

    try {
      const result = await sendVerificationEmail({
        toEmail: cleanEmail,
        toName: customerName,
        code,
      });

      setGeneratedCode(code);
      setDeliveryMode(result.mode);
      setIsCodeSent(true);
      setEnteredCode('');

      if (result.mode === 'emailjs') {
        onNotify?.(`තහවුරු කිරීමේ කේතය ${cleanEmail} වෙත යවන ලදී! කරුණාකර Inbox/Spam පරීක්ෂා කරන්න.`, 'info');
      } else {
        onNotify?.(`Demo Verification Code (${code}) generated for ${cleanEmail}.`, 'info');
      }
    } catch (err) {
      setErrorMsg(`ඊමේල් යැවීමේදී දෝෂයක් ඇති විය: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyCode = () => {
    if (!enteredCode.trim()) {
      setErrorMsg('කරුණාකර ඔබගේ ඊමේල් ලිපිනයට ලැබුණු අංක 6 කේතය ඇතුළත් කරන්න.');
      return;
    }

    if (enteredCode.trim() === generatedCode.trim() && generatedCode !== '') {
      onVerified(true);
      setErrorMsg('');
      onNotify?.(`ඊමේල් ලිපිනය (${email}) සාර්ථකව තහවුරු විය!`, 'success');
    } else {
      setErrorMsg('වැරදි කේතයකි (Invalid Code). කරුණාකර නිවැරදි කේතය ඇතුළත් කරන්න.');
    }
  };

  return (
    <div
      className={
        isDark
          ? 'bg-[#181824] p-4 rounded-2xl border border-amber-500/30 space-y-3'
          : 'bg-[#f3f9fb] p-3.5 rounded-2xl border border-sky-200 space-y-2.5'
      }
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label
          className={
            isDark
              ? 'text-xs font-bold text-amber-300 flex items-center gap-1.5'
              : 'text-xs font-bold text-slate-800 flex items-center gap-1.5'
          }
        >
          <Mail className={isDark ? 'w-4 h-4 text-amber-400' : 'w-4 h-4 text-[#008ecc]'} />
          <span>{label}</span>
        </label>

        {isVerified ? (
          <span
            className={
              isDark
                ? 'text-[11px] font-bold text-emerald-400 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1'
                : 'text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1'
            }
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Email Verified (තහවුරු විය)</span>
          </span>
        ) : (
          <span
            className={
              isDark
                ? 'text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 flex items-center gap-1'
                : 'text-[10px] font-bold text-[#008ecc] bg-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1'
            }
          >
            <Lock className="w-3 h-3" />
            <span>Verification Required</span>
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="email"
          required
          disabled={isVerified}
          placeholder="e.g. customer@gmail.com"
          value={email}
          onChange={(e) => {
            onEmailChange(e.target.value);
            onVerified(false);
            setIsCodeSent(false);
            setGeneratedCode('');
            setEnteredCode('');
            setErrorMsg('');
          }}
          className={
            isDark
              ? `flex-1 bg-[#1b1b26] text-white text-xs rounded-xl px-3.5 py-2.5 border focus:outline-none transition ${
                  isVerified
                    ? 'border-emerald-500/50 bg-emerald-950/10 text-emerald-300 cursor-not-allowed'
                    : 'border-white/15 focus:border-amber-400'
                }`
              : `flex-1 bg-white text-slate-900 text-xs rounded-xl px-3 py-2 border focus:outline-none transition ${
                  isVerified
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800 cursor-not-allowed'
                    : 'border-slate-300 focus:border-[#008ecc]'
                }`
          }
        />

        {!isVerified && (
          <button
            type="button"
            disabled={isSending}
            onClick={handleSendCode}
            className={
              isDark
                ? 'bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shrink-0 cursor-pointer shadow-md active:scale-95 disabled:opacity-60'
                : 'bg-[#008ecc] hover:bg-[#0077b0] text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60'
            }
          >
            {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>
              {isSending
                ? 'Sending...'
                : isCodeSent
                ? 'Resend Code'
                : 'Send Code (කේතය එවන්න)'}
            </span>
          </button>
        )}
      </div>

      {!isVerified && isCodeSent && (
        <div
          className={
            isDark
              ? 'bg-[#12121c] p-3.5 rounded-xl border border-amber-500/40 space-y-3 animate-in fade-in duration-200'
              : 'bg-white p-3 rounded-xl border border-slate-200 space-y-2.5 animate-in fade-in duration-200'
          }
        >
          {deliveryMode === 'emailjs' ? (
            <div
              className={
                isDark
                  ? 'bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-2.5 text-[11px] text-emerald-300'
                  : 'bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-[11px] text-emerald-800'
              }
            >
              ඔබගේ <strong>{email}</strong> ලිපිනයට අංක 6 ක තහවුරු කිරීමේ කේතයක් යවා ඇත. කරුණාකර Inbox (හෝ Spam) පරීක්ෂා කර කේතය පහතින් ඇතුළත් කරන්න.
            </div>
          ) : (
            <div
              className={
                isDark
                  ? 'bg-amber-950/40 border border-amber-500/40 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2'
                  : 'bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between gap-2 text-[11px]'
              }
            >
              <div className="space-y-0.5">
                <div className={isDark ? 'text-[11px] text-amber-300 font-semibold' : 'text-[11px] text-amber-900 font-semibold'}>
                  Email Verification Code (Demo Mode — EmailJS keys pending):
                </div>
                <div className={isDark ? 'text-[10px] text-slate-300' : 'text-[10px] text-slate-600'}>
                  Your code for <strong>{email}</strong>:{' '}
                  <span className="font-mono font-black text-xs px-1.5 py-0.5 rounded bg-black/15">
                    {generatedCode}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnteredCode(generatedCode)}
                className={
                  isDark
                    ? 'text-[10px] font-bold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1.5 rounded-lg border border-amber-500/40 cursor-pointer self-start sm:self-auto'
                    : 'text-[10px] font-bold text-[#008ecc] hover:underline cursor-pointer shrink-0'
                }
              >
                Auto-Fill ({generatedCode})
              </button>
            </div>
          )}

          <div className="space-y-1.5">
            <label className={isDark ? 'text-[11px] font-semibold text-slate-300 block' : 'text-[11px] font-semibold text-slate-700 block'}>
              ඊමේල් එකෙන් ලැබුණු අංක 6 කේතය ඇතුළත් කරන්න:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="6-digit code"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value.replace(/[^0-9]/g, ''))}
                className={
                  isDark
                    ? 'w-40 bg-[#1b1b26] text-amber-300 font-mono font-bold tracking-widest text-sm text-center px-3 py-2 rounded-xl border border-amber-500/50 focus:outline-none focus:border-amber-400'
                    : 'w-36 text-center font-mono font-bold tracking-widest text-xs px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:border-[#008ecc]'
                }
              />
              <button
                type="button"
                onClick={handleVerifyCode}
                className={
                  isDark
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md active:scale-95 cursor-pointer'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer'
                }
              >
                <Check className="w-4 h-4" />
                <span>{confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="text-xs text-red-500 flex items-center gap-1.5 pt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
