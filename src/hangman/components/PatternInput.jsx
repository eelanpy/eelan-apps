import { X } from 'lucide-react';
import './PatternInput.css';

/**
 * The pattern is echoed as letter tiles under the field — the same shape a
 * hangman board has, so you can check you typed what you meant at a glance.
 */
export default function PatternInput({
  pattern, onPattern, excluded, onExcluded, strictBlanks, onStrictBlanks,
}) {
  return (
    <div className="hm-inputs card">
      <div className="hm-field">
        <label className="hm-label" htmlFor="hm-pattern">Pattern</label>
        <input
          id="hm-pattern"
          className="hm-input hm-input-mono"
          value={pattern}
          onChange={(e) => onPattern(e.target.value)}
          placeholder="a.ple"
          autoFocus
          spellCheck="false"
          autoComplete="off"
          autoCapitalize="off"
        />
        <p className="hm-hint">
          Known letters where you have them, a dot for every blank. Spaces, dashes,
          underscores and <code>?</code> all count as blanks.
        </p>
      </div>

      {pattern && (
        <div className="hm-board" aria-hidden>
          {[...pattern].map((c, i) => (
            <span key={i} className={`hm-cell ${c === '.' ? 'is-blank' : ''}`}>
              {c === '.' ? '' : c}
            </span>
          ))}
        </div>
      )}

      <div className="hm-field">
        <label className="hm-label" htmlFor="hm-excluded">Letters not in the word</label>
        <input
          id="hm-excluded"
          className="hm-input hm-input-mono"
          value={excluded}
          onChange={(e) => onExcluded(e.target.value)}
          placeholder="zirk"
          spellCheck="false"
          autoComplete="off"
          autoCapitalize="off"
        />
        <p className="hm-hint">Your wrong guesses, run together — no commas needed.</p>
      </div>

      {excluded && (
        <div className="hm-chips">
          {[...excluded].map((c) => (
            <button
              key={c}
              className="hm-chip"
              onClick={() => onExcluded([...excluded].filter((x) => x !== c).join(''))}
              title={`Remove “${c}”`}
            >
              {c}
              <X size={12} aria-hidden />
            </button>
          ))}
        </div>
      )}

      <label className="hm-toggle">
        <input
          type="checkbox"
          checked={strictBlanks}
          onChange={(e) => onStrictBlanks(e.target.checked)}
        />
        <span className="hm-toggle-track"><span className="hm-toggle-knob" /></span>
        <span className="hm-toggle-text">
          Strict hangman rules
          <em>
            In a real round, guessing a letter reveals <strong>every</strong> one of them, so a
            blank can never be a letter that&apos;s already showing. With this on,{' '}
            <code>a.ple</code> drops “apple” and keeps only “ample”.
          </em>
        </span>
      </label>
    </div>
  );
}
