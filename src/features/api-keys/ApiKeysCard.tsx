import { useState } from 'react'
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ChevronDown, KeyRound, Plus, Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { CopyRow } from '@/components/common/CopyRow'
import { getErrorMessage } from '@/lib/axios'
import { formatDateTime } from '@/lib/format'
import { useApiKeys, useCreateApiKey, useDeleteApiKey, type ApiKey, type CreatedApiKey } from './api'

/** Name a new key, then show it once so it can be copied into the other app. */
function CreateKeyDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const theme = useTheme()
  const phone = useMediaQuery(theme.breakpoints.down('sm'))
  const create = useCreateApiKey()
  const [name, setName] = useState('')
  const [created, setCreated] = useState<CreatedApiKey | null>(null)

  const close = () => {
    onClose()
    // clear after the closing animation so the key does not flash away
    setTimeout(() => {
      setName('')
      setCreated(null)
      create.reset()
    }, 200)
  }

  return (
    <Dialog open={open} onClose={create.isPending ? undefined : close} maxWidth="sm" fullWidth fullScreen={phone}>
      <DialogTitle sx={{ fontWeight: 700 }}>{created ? 'Secret key siap dipakai' : 'Buat secret key'}</DialogTitle>
      <DialogContent className="flex flex-col gap-4">
        {created ? (
          <>
            <Alert severity="warning">
              Salin key ini sekarang. Demi keamanan, key <b>tidak akan ditampilkan lagi</b> setelah jendela ini ditutup.
            </Alert>
            <CopyRow label={`Secret key "${created.name}"`} value={created.key} />
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
              Tempel key ini di pengaturan aplikasimu (mis. Luma). Kalau hilang, hapus key ini lalu buat yang baru.
            </Typography>
          </>
        ) : (
          <>
            <Typography sx={{ lineHeight: 1.7 }}>
              Beri nama supaya mudah dikenali, misalnya nama aplikasi yang akan memakainya.
            </Typography>
            <TextField
              label="Nama key"
              placeholder="mis. Luma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && name.trim()) create.mutate(name.trim(), { onSuccess: setCreated })
              }}
              autoFocus
              fullWidth
              slotProps={{ htmlInput: { maxLength: 60 } }}
            />
            {create.error && <Alert severity="error">{getErrorMessage(create.error)}</Alert>}
          </>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        {created ? (
          <Button variant="contained" size="large" onClick={close} fullWidth={phone}>
            Sudah saya salin
          </Button>
        ) : (
          <>
            <Button onClick={close} color="inherit" disabled={create.isPending}>
              Batal
            </Button>
            <Button
              variant="contained"
              onClick={() => create.mutate(name.trim(), { onSuccess: setCreated })}
              disabled={!name.trim() || create.isPending}
              startIcon={create.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
            >
              Buat key
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}

/** Profile section: the user's secret keys for other apps (e.g. Luma). */
export function ApiKeysCard() {
  const theme = useTheme()
  const list = useApiKeys()
  const remove = useDeleteApiKey()
  const [createOpen, setCreateOpen] = useState(false)
  const [deleting, setDeleting] = useState<ApiKey | null>(null)
  const [devOpen, setDevOpen] = useState(false)

  return (
    <Card variant="outlined">
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Secret key untuk aplikasi lain
            </Typography>
            <Typography sx={{ lineHeight: 1.7, mt: 0.5 }}>
              Buat secret key, lalu tempel di aplikasi yang tersambung ke middleware ini (mis. Luma). Aplikasi itu
              langsung memakai akunmu tanpa login lagi: skill, MCP, Akun AI, memori, dan gambarmu sama persis dengan di
              sini.
            </Typography>
          </div>
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => setCreateOpen(true)}
            sx={{ flexShrink: 0 }}
          >
            Buat secret key
          </Button>
        </div>

        <Alert severity="warning">
          Perlakukan secret key seperti password: jangan dibagikan. Aplikasi yang memegangnya bisa memakai akunmu.
          Hapus key yang tidak dipakai lagi.
        </Alert>

        {list.isPending ? (
          <div className="flex justify-center py-4">
            <CircularProgress size={24} />
          </div>
        ) : list.isError ? (
          <Alert severity="error">{getErrorMessage(list.error)}</Alert>
        ) : list.data.length === 0 ? (
          <Typography sx={{ color: 'text.secondary', py: 1 }}>Belum ada secret key.</Typography>
        ) : (
          <div className="flex flex-col rounded-lg border" style={{ borderColor: theme.palette.divider }}>
            {list.data.map((k, i) => (
              <div
                key={k.id}
                className="flex items-center gap-3 px-3 py-2.5"
                style={i > 0 ? { borderTop: `1px solid ${theme.palette.divider}` } : undefined}
              >
                <KeyRound size={18} className="shrink-0 opacity-60" />
                <div className="min-w-0 flex-1">
                  <Typography noWrap sx={{ fontWeight: 600 }}>
                    {k.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }} className="break-all">
                    <code>{k.prefix}…</code> · dibuat {formatDateTime(k.created_at)} ·{' '}
                    {k.last_used_at ? `terakhir dipakai ${formatDateTime(k.last_used_at)}` : 'belum pernah dipakai'}
                  </Typography>
                </div>
                <Tooltip title="Hapus key">
                  <IconButton onClick={() => setDeleting(k)} color="error" aria-label={`Hapus key ${k.name}`}>
                    <Trash2 size={18} />
                  </IconButton>
                </Tooltip>
              </div>
            ))}
          </div>
        )}

        <Button
          color="inherit"
          onClick={() => setDevOpen((v) => !v)}
          endIcon={<ChevronDown size={16} style={{ transform: devOpen ? 'rotate(180deg)' : undefined }} />}
          sx={{ alignSelf: 'flex-start', color: 'text.secondary' }}
        >
          Untuk developer aplikasi
        </Button>
        <Collapse in={devOpen}>
          <div className="flex flex-col gap-2">
            <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
              Kirim secret key di salah satu header berikut. Untuk chat (<code>/v1/chat/completions</code>), SDK OpenAI
              cukup diisi key ini sebagai API key, ditambah header 9Router milik user. <code>X-User-Id</code> tidak
              perlu dikirim.
            </Typography>
            <Typography
              component="pre"
              className="overflow-x-auto rounded-lg px-3 py-2 font-mono"
              sx={{ bgcolor: 'action.hover', fontSize: 13, m: 0 }}
            >
              {`X-API-Key: msk_...\n# atau\nAuthorization: Bearer msk_...\n\n# khusus chat\nX-Router-URL: <alamat 9Router user>\nX-Router-Key: <key 9Router user>`}
            </Typography>
          </div>
        </Collapse>
      </CardContent>

      <CreateKeyDialog open={createOpen} onClose={() => setCreateOpen(false)} />
      <ConfirmDialog
        open={!!deleting}
        title="Hapus secret key?"
        description={
          <>
            Aplikasi yang memakai key <b>{deleting?.name}</b> (<code>{deleting?.prefix}…</code>) langsung tidak bisa
            tersambung lagi sampai diberi key baru.
          </>
        }
        confirmLabel="Hapus"
        destructive
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </Card>
  )
}
