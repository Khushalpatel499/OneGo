import { useToastContext } from '@/app/providers/ToastProvider'

export function useToast() {
  const { toast } = useToastContext()
  return {
    success: (msg: string) => toast(msg, 'success'),
    error: (msg: string) => toast(msg, 'error'),
    info: (msg: string) => toast(msg, 'info'),
  }
}
