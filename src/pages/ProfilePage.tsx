import { Avatar, Card, CardContent, Chip, Divider, Typography } from '@mui/material'
import { ShieldCheck } from 'lucide-react'
import { CopyRow } from '@/components/common/CopyRow'
import { PageHeader } from '@/components/common/PageHeader'
import { ApiKeysCard } from '@/features/api-keys/ApiKeysCard'
import { useMe } from '@/features/auth/api'
import { useAuthStore } from '@/stores/authStore'

export function ProfilePage() {
  useMe()
  const user = useAuthStore((s) => s.user)
  if (!user) return null

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <PageHeader description="Data akunmu di middleware, dan secret key untuk menyambungkan aplikasi lain." />

      <Card variant="outlined">
        <CardContent className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <Avatar
              sx={{
                width: 48,
                height: 48,
                bgcolor: 'secondary.main',
                fontSize: 20,
              }}
            >
              {user.email.charAt(0).toUpperCase()}
            </Avatar>
            <div className="min-w-0">
              <Typography noWrap sx={{ fontSize: 18, fontWeight: 700 }}>
                {user.email.split('@')[0]}
              </Typography>
              <div className="flex items-center gap-1.5">
                {user.role === 'admin' ? (
                  <Chip size="small" color="primary" icon={<ShieldCheck size={12} />} label="Admin" />
                ) : (
                  <Chip size="small" variant="outlined" label="User" />
                )}
                <Typography noWrap variant="body2" sx={{ color: 'text.secondary' }}>
                  {user.email}
                </Typography>
              </div>
            </div>
          </div>
          <Divider />
          <CopyRow
            label="User ID"
            value={user.id}
            hint="Kode unik akunmu, tidak pernah berubah. Untuk aplikasi yang tersambung lewat key milik admin (header X-User-Id)."
          />
          <CopyRow label="Email" value={user.email} />
        </CardContent>
      </Card>

      <ApiKeysCard />
    </div>
  )
}
