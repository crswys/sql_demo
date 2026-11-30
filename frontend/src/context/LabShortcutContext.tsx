import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

interface LabShortcutContextValue {
  isLabOpen: boolean;
  openLab: () => void;
  closeLab: () => void;
  toggleLab: () => void;
  registerCopyrightTap: () => void;
}

const LabShortcutContext = createContext<LabShortcutContextValue | null>(null);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"]'));
}

export function LabShortcutProvider({ children }: { children: ReactNode }) {
  const [isLabOpen, setIsLabOpen] = useState(false);
  const tapTimestampsRef = useRef<number[]>([]);

  const openLab = useCallback(() => setIsLabOpen(true), []);
  const closeLab = useCallback(() => setIsLabOpen(false), []);
  const toggleLab = useCallback(() => setIsLabOpen((prev) => !prev), []);

  const registerCopyrightTap = useCallback(() => {
    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((ts) => now - ts < 2500);
    recent.push(now);
    if (recent.length >= 5) {
      tapTimestampsRef.current = [];
      setIsLabOpen((prev) => !prev);
    } else {
      tapTimestampsRef.current = recent;
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isLabOpen) {
        setIsLabOpen(false);
        return;
      }

      if (event.repeat) return;

      const isShiftCaps =
        event.shiftKey &&
        (event.code === 'CapsLock' || event.key === 'CapsLock');

      if (!isShiftCaps) return;

      if (
        isEditableElement(event.target) ||
        isEditableElement(document.activeElement)
      ) {
        return;
      }

      event.preventDefault();
      setIsLabOpen((prev) => !prev);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLabOpen]);

  return (
    <LabShortcutContext.Provider
      value={{
        isLabOpen,
        openLab,
        closeLab,
        toggleLab,
        registerCopyrightTap,
      }}
    >
      {children}
    </LabShortcutContext.Provider>
  );
}

export function useLabShortcut(): LabShortcutContextValue {
  const ctx = useContext(LabShortcutContext);
  if (!ctx) {
    throw new Error('useLabShortcut must be used within LabShortcutProvider');
  }
  return ctx;
}
