import { useState, useEffect } from 'react';
import { FiPlay, FiPause, FiRotateCcw, FiClock } from 'react-icons/fi';
import { useToast } from '../context/ToastContext';

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

const PomodoroWidget = () => {
  const { showToast } = useToast();
  const [mode, setMode] = useState('focus'); // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const nextMode = mode === 'focus' ? 'break' : 'focus';
          showToast(
            mode === 'focus'
              ? 'Focus session complete! Take a 5-minute break.'
              : 'Break finished! Ready to focus again.',
            'info'
          );
          setMode(nextMode);
          return nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running, mode, showToast]);

  const switchMode = (newMode) => {
    setRunning(false);
    setMode(newMode);
    setSecondsLeft(newMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="saas-card p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h2 className="h6 fw-bold mb-0 d-flex align-items-center gap-2">
            <FiClock className="text-primary" />
            Study Focus Timer
          </h2>
          <div className="btn-group btn-group-sm" role="group" aria-label="Timer mode">
            <button
              type="button"
              className={`btn ${mode === 'focus' ? 'btn-indigo' : 'btn-light border'}`}
              onClick={() => switchMode('focus')}
            >
              Focus 25m
            </button>
            <button
              type="button"
              className={`btn ${mode === 'break' ? 'btn-indigo' : 'btn-light border'}`}
              onClick={() => switchMode('break')}
            >
              Break 5m
            </button>
          </div>
        </div>

        <div
          className="text-center py-3 rounded-3 my-2"
          style={{ backgroundColor: 'var(--stm-bg-subtle)', border: '1px solid var(--stm-border)' }}
        >
          <div
            className="fw-bold brand-font"
            style={{ fontSize: '2.5rem', letterSpacing: '0.04em', color: 'var(--stm-indigo)' }}
          >
            {mins}:{secs}
          </div>
          <div className="text-muted small">
            {mode === 'focus' ? 'Deep Study Session' : 'Short Recharge Break'}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-center gap-2 mt-3">
        <button
          type="button"
          className="btn btn-indigo px-4 d-inline-flex align-items-center gap-2"
          onClick={() => setRunning((r) => !r)}
        >
          {running ? <FiPause size={16} /> : <FiPlay size={16} />}
          {running ? 'Pause' : 'Start Focus'}
        </button>
        <button
          type="button"
          className="btn btn-light border px-3"
          aria-label="Reset timer"
          onClick={handleReset}
        >
          <FiRotateCcw size={16} />
        </button>
      </div>
    </div>
  );
};

export default PomodoroWidget;
