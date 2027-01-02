import { useState } from 'react';
import { Download } from 'lucide-react';
import { AppHeader } from '../components/header';
import {
  CARD,
  FRAME,
  GOAL_AREA,
  GOAL_FONT,
  GOAL_THEMES,
  NOTE_AREA,
  PERIOD_AREA,
  STAMP,
  TEXT_WIDTH,
  downloadGoalImage,
  fitFontSize,
} from '../components/goal/downloadGoalImage';
import { todayString } from '../utils/date';

const toCqw = (px: number) => `${(px / CARD.width) * 100}cqw`;

function currentMonthLabel() {
  const [year, month] = todayString().split('-');
  return `${year}/${Number(month)} 目標`;
}

function CardTextarea({
  value,
  onChange,
  placeholder,
  maxLength,
  area,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
  area: typeof GOAL_AREA;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      maxLength={maxLength}
      className="absolute left-1/2 -translate-x-1/2 p-0 border-none bg-transparent resize-none overflow-hidden text-center focus:outline-none placeholder:text-[#9c8b80]"
      style={{
        top: toCqw(area.top),
        width: toCqw(TEXT_WIDTH),
        height: toCqw(area.height),
        fontSize: toCqw(fitFontSize(value || placeholder, area)),
        lineHeight: area.lineHeight,
        color: area.color,
        wordBreak: 'break-all',
        alignContent: 'center',
      }}
    />
  );
}

export function GoalPage() {
  const [period, setPeriod] = useState(currentMonthLabel);
  const [goal, setGoal] = useState('');
  const [note, setNote] = useState('');
  const [themeIndex, setThemeIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const theme = GOAL_THEMES[themeIndex];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await downloadGoalImage({ period, goal, note, theme });
    } catch (e) {
      console.error('download failed:', e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7]">
      <div className="app-header">
        <AppHeader title="goal" subtitle="こうなれたらいいな" isSubPage />
        <div className="sub-toolbar">
          <div className="sub-toolbar-container gap-3">
            <div className="flex gap-2 items-center">
              {GOAL_THEMES.map((t, i) => (
                <button
                  key={t.label}
                  onClick={() => setThemeIndex(i)}
                  aria-label={`背景色: ${t.label}`}
                  aria-pressed={themeIndex === i}
                  className={`w-7 h-7 rounded-full border-2 transition-colors ${themeIndex === i ? 'border-gray-500' : 'border-gray-200'}`}
                  style={{ background: t.from }}
                />
              ))}
            </div>

            <button onClick={handleSave} disabled={isSaving} className="btn-sub-action">
              <Download className="icon-sm" />
              <span className="text-xs">{isSaving ? '処理中...' : '保存'}</span>
            </button>
          </div>
        </div>
      </div>

      <div
        className="flex items-center justify-center px-4"
        style={{
          minHeight: '100svh',
          paddingTop: 'calc(9rem + env(safe-area-inset-top))',
          paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
        }}
      >
        <div className="w-full max-w-[440px]" style={{ containerType: 'inline-size' }}>
          <div
            className="relative w-full overflow-hidden shadow-sm"
            style={{
              aspectRatio: `${CARD.width} / ${CARD.height}`,
              background: `linear-gradient(180deg, ${theme.from}, ${theme.to})`,
              borderRadius: toCqw(CARD.radius),
              fontFamily: GOAL_FONT,
            }}
          >
            <div
              className="absolute pointer-events-none"
              style={{
                inset: toCqw(FRAME.inset),
                border: `${toCqw(FRAME.width)} dashed ${theme.frame}`,
                borderRadius: toCqw(FRAME.radius),
              }}
            />

            <img
              src={STAMP.src}
              alt=""
              className="absolute left-1/2 -translate-x-1/2 max-w-none"
              style={{
                top: toCqw(STAMP.top),
                width: toCqw(STAMP.width),
                height: toCqw(STAMP.height),
              }}
            />

            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="いつの目標？"
              aria-label="いつの目標か"
              maxLength={20}
              className="absolute left-1/2 -translate-x-1/2 p-0 border-none bg-transparent text-center focus:outline-none placeholder:text-[#9c8b80]"
              style={{
                top: toCqw(PERIOD_AREA.top),
                width: toCqw(TEXT_WIDTH),
                height: toCqw(PERIOD_AREA.height),
                fontSize: toCqw(fitFontSize(period, PERIOD_AREA)),
                lineHeight: PERIOD_AREA.lineHeight,
                color: PERIOD_AREA.color,
              }}
            />
            <CardTextarea
              value={goal}
              onChange={setGoal}
              placeholder="こうなれたらいいな、と思うこと"
              maxLength={100}
              area={GOAL_AREA}
            />
            <CardTextarea
              value={note}
              onChange={setNote}
              placeholder="ひとこと（なくても大丈夫）"
              maxLength={80}
              area={NOTE_AREA}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
