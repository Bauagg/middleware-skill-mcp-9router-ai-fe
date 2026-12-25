import { isGeminiAPI, type AIProvider } from './api'

/** How a user gets an API key for one provider. */
export interface KeyGuide {
  /** page that issues the keys */
  url: string
  linkLabel: string
  /** steps before pasting the key; the paste step is the same for all */
  steps: string[]
  placeholder: string
  /** why or how this key is used, shown next to the connect button */
  summary: string
  /** who bills it, and what it is easily confused with */
  cost: string
}

const GEMINI_API: KeyGuide = {
  url: 'https://aistudio.google.com/apikey',
  linkLabel: 'Buka Google AI Studio',
  steps: ['Buka Google AI Studio dan login dengan akun Google-mu.', 'Klik Create API key, lalu salin key yang muncul.'],
  placeholder: 'AIza...',
  summary: 'Cara resmi dan paling stabil: cukup tempel API key gratis dari Google AI Studio.',
  cost: 'Biayanya mengikuti kuota/tagihan API akunmu.',
}

/** By driver key. The two built-in API drivers of the backend. */
const BY_DRIVER: Record<string, KeyGuide> = {
  chatgpt_api: {
    url: 'https://platform.openai.com/api-keys',
    linkLabel: 'Buka halaman API keys OpenAI',
    steps: [
      'Login di platform OpenAI, lalu isi saldo di menu Billing.',
      'Buka halaman API keys, buat key baru, lalu salin key-nya.',
    ],
    placeholder: 'sk-...',
    summary: 'Cara resmi: tempel API key milikmu dari platform OpenAI.',
    cost: 'Biaya ditagih OpenAI sesuai pemakaian dan tidak termasuk dalam langganan ChatGPT Plus atau Pro.',
  },
  claude_api: {
    url: 'https://platform.claude.com/settings/keys',
    linkLabel: 'Buka halaman API keys Claude',
    steps: [
      'Login di Claude Console, lalu isi saldo di menu Billing.',
      'Buka halaman API keys, buat key baru, lalu salin key-nya.',
    ],
    placeholder: 'sk-ant-...',
    summary: 'Cara resmi: tempel API key milikmu dari Claude Console.',
    cost: 'Biaya ditagih Anthropic sesuai pemakaian dan tidak termasuk dalam langganan Claude Pro atau Max.',
  },
}

/** The guide for an API-key provider; undefined for services an admin added that we know nothing about. */
export function keyGuide(p: AIProvider): KeyGuide | undefined {
  if (p.driver_info.auth !== 'api_key') return undefined
  return BY_DRIVER[p.driver] ?? (isGeminiAPI(p) ? GEMINI_API : undefined)
}
