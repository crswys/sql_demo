import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { ApiClientError, bankingApi } from '../../services/api';
import type { RecipientDTO } from '../../types/contracts';
import { formatVnd } from '../../utils/format';
import { TRANSITION_FAST } from '../../utils/motion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { useToast } from '../ui/Toast';

interface TransferModalProps {
  open: boolean;
  onClose: () => void;
  currentBalance: number;
  onSuccess: () => void;
}

const AMOUNT_SHORTCUTS = [100000, 500000, 1000000, 2000000];

export function TransferModal({
  open,
  onClose,
  currentBalance,
  onSuccess,
}: TransferModalProps) {
  const { showToast } = useToast();
  const [recipients, setRecipients] = useState<RecipientDTO[]>([]);
  const [recipientIdentifier, setRecipientIdentifier] = useState('');
  const [amount, setAmount] = useState('500000');
  const [description, setDescription] = useState('Chuyển khoản nội bộ NovaTrust');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setFormError('');
    bankingApi
      .recipients()
      .then(({ data }) => setRecipients(data.recipients))
      .catch(() => setRecipients([]));
  }, [open]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    try {
      await bankingApi.transfer({
        recipientIdentifier: recipientIdentifier.trim(),
        amount: Number(amount),
        description: description.trim(),
      });
      showToast('Chuyển khoản thành công', {
        variant: 'success',
        description: `Đã chuyển ${formatVnd(Number(amount))} tới ${recipientIdentifier.trim()}.`,
      });
      setRecipientIdentifier('');
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setFormError('Không thể thực hiện giao dịch. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chuyển khoản nội bộ"
      subtitle={`Số dư ví hiện tại: ${formatVnd(currentBalance)}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence>
          {formError && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={TRANSITION_FAST}
              className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium"
            >
              {formError}
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <Input
            label="Số tài khoản hoặc tên đăng nhập người nhận"
            placeholder="Ví dụ: 970410000002 hoặc demo02"
            value={recipientIdentifier}
            onChange={(e) => setRecipientIdentifier(e.target.value)}
            error={fieldErrors.recipientIdentifier?.[0]}
            required
          />
          {recipients.length > 0 && (
            <div className="mt-2.5">
              <p className="text-[11px] font-medium text-slate-500 mb-1.5">
                Tài khoản nội bộ gợi ý:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recipients.slice(0, 5).map((r) => {
                  const selected =
                    recipientIdentifier === r.accountNumber ||
                    recipientIdentifier === r.username;
                  return (
                    <button
                      key={r.accountNumber}
                      type="button"
                      onClick={() => setRecipientIdentifier(r.accountNumber)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-all duration-150 active:scale-[0.97] ${
                        selected
                          ? 'bg-brand-50 border-brand-600 text-brand-700 font-semibold shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {r.fullName} ({r.username})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div>
          <Input
            label="Số tiền (VND)"
            type="number"
            min={10000}
            max={100000000}
            step={1000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            error={fieldErrors.amount?.[0]}
            className="tabular-nums font-semibold"
            required
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {AMOUNT_SHORTCUTS.map((preset) => {
              const active = Number(amount) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium tabular-nums border transition-all duration-150 active:scale-[0.97] ${
                    active
                      ? 'bg-navy-900 border-navy-900 text-white'
                      : 'bg-slate-100 border-transparent hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {formatVnd(preset)}
                </button>
              );
            })}
          </div>
        </div>

        <Input
          label="Nội dung chuyển khoản"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={fieldErrors.description?.[0]}
          maxLength={140}
          required
        />

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            loading={submitting}
            icon={<Send className="w-4 h-4" />}
          >
            Xác nhận chuyển khoản
          </Button>
        </div>
      </form>
    </Modal>
  );
}
