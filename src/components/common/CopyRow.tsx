import { useState } from 'react'
import { Button, Typography } from '@mui/material'
import { Check, Copy } from 'lucide-react'
import { copyText } from '@/lib/clipboard'
import { notify } from '@/lib/notify'

/** One labelled value with a copy button; the value is shown in full so it can be checked by eye. */
export function CopyRow({ label, value, hint }: { label: string; value: string; hint?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await copyText(value)
      setCopied(true)
      notify.success(`${label} disalin`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      notify.error('Gagal menyalin, pilih teksnya lalu salin manual')
    }
  }
  return (
    <div className="flex flex-col gap-1.5">
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Typography
          component="code"
          className="min-w-0 flex-1 break-all rounded-lg px-3 py-2 font-mono"
          sx={{ bgcolor: 'action.hover', fontSize: 15, userSelect: 'all' }}
        >
          {value}
        </Typography>
        <Button
          variant={copied ? 'outlined' : 'contained'}
          color={copied ? 'success' : 'primary'}
          startIcon={copied ? <Check size={16} /> : <Copy size={16} />}
          onClick={copy}
          sx={{ flexShrink: 0, minWidth: 110 }}
        >
          {copied ? 'Tersalin' : 'Salin'}
        </Button>
      </div>
      {hint && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {hint}
        </Typography>
      )}
    </div>
  )
}
