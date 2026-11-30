import React, { useState } from 'react';
import { ClockIcon } from '../common/Icons';
import { selectPetTip, bubbleReminderLabel } from '../../utils/petBubble';
import { useSettings } from '../../context/SettingsContext';

export default function InfoBubble({ activeReminder, activePet, now }) {
  const { t, language } = useSettings();

  const [tipOffset, setTipOffset] = useState(0);
  const [showTips, setShowTips] = useState(false);
  const showReminder = Boolean(activeReminder) && !showTips;
  const tip = selectPetTip(activePet, language, now, tipOffset);
  const nextLabel = language === 'en' ? 'Another tip' : language === 'pt' ? 'Outra dica' : 'Otro consejo';
  const sourceLabel = language === 'en' ? 'Source' : language === 'pt' ? 'Fonte' : 'Fuente';
  const switchLabel = showReminder
    ? (language === 'en' ? 'View a tip' : language === 'pt' ? 'Ver uma dica' : 'Ver un consejo')
    : (language === 'en' ? 'View reminder' : language === 'pt' ? 'Ver lembrete' : 'Ver recordatorio');

  return (
    <div data-pet-bubble className="w-full max-w-[300px] xs:max-w-xs sm:max-w-sm mb-4 sm:mb-8 z-30 animate-float-gentle relative pointer-events-none">
      <div className="bg-[#e6fcfb] rounded-[1.8rem] sm:rounded-[2rem] p-3.5 sm:p-5 shadow-[0_20px_40px_-15px_rgba(45,155,150,0.4)] relative border-4 border-white pointer-events-auto">
        <div data-pet-bubble-label className="absolute -top-3.5 sm:-top-4 left-1/2 -translate-x-1/2 bg-[#2d9b96] text-white px-4 sm:px-6 py-1 sm:py-1.5 rounded-full font-black text-sm sm:text-lg shadow-md whitespace-nowrap">
          {showReminder ? t('home_reminder_label') : t('home_tip_label')}
        </div>
        
        <div className="mt-2.5 sm:mt-4 flex items-center justify-center gap-2 sm:gap-3 text-center min-h-[48px] sm:min-h-[60px]">
          {showReminder ? (
            <>
              <div className="flex-shrink-0 text-[#2d9b96] scale-90 sm:scale-100">
                <ClockIcon />
              </div>
              <p className="text-[#1a5d5a] font-bold text-sm sm:text-base md:text-lg leading-tight min-w-0 [overflow-wrap:anywhere]">
                {activeReminder.titulo}<br/>
                <span className="font-black">{bubbleReminderLabel(activeReminder, language)}</span>
              </p>
            </>
          ) : (
            <p className="text-[#1a5d5a] font-bold text-xs sm:text-sm md:text-base leading-snug sm:leading-tight italic [overflow-wrap:anywhere]">
              {tip.text}
            </p>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] sm:text-xs text-[#1a5d5a]">
          {!showReminder && tip.source && <a href={tip.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-70 focus-visible:outline focus-visible:outline-2 rounded">
            {sourceLabel}: {tip.source.name}
          </a>}
          {!showReminder && <button type="button" onClick={() => setTipOffset(offset => offset + 1)} className="ml-auto min-h-8 px-2 font-black underline underline-offset-2 hover:opacity-70 focus-visible:outline focus-visible:outline-2 rounded">
            {nextLabel}
          </button>}
          {activeReminder && <button type="button" onClick={() => setShowTips(value => !value)} className="min-h-8 px-2 font-black underline underline-offset-2 hover:opacity-70 focus-visible:outline focus-visible:outline-2 rounded">
            {switchLabel}
          </button>}
        </div>

        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[15px] border-l-transparent border-t-[25px] border-t-[#e6fcfb] border-r-[15px] border-r-transparent drop-shadow-md"></div>
        <div className="absolute -bottom-[29px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[18px] border-l-transparent border-t-[30px] border-t-white border-r-[18px] border-r-transparent -z-10"></div>
      </div>
    </div>
  );
}
