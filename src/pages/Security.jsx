import { useEffect, useRef, useState } from 'react'
import { Fingerprint, Check, X, RotateCcw } from 'lucide-react'
import { ActionLink, PageIntro, Notice } from '../components/UI'
import { useToast } from '../components/Interactions'

export default function Security() {
  const [state, setState] = useState('idle')
  const timer = useRef(null)
  const notify = useToast()
  useEffect(() => () => clearTimeout(timer.current), [])
  function demonstrate(result) {
    clearTimeout(timer.current); setState('verifying')
    timer.current = setTimeout(() => { setState(result); notify(result === 'success' ? '模擬驗證成功，未進行生物辨識。' : '模擬驗證失敗，可重新播放。', result === 'success' ? 'success' : 'error') }, 1400)
  }
  function reset() { clearTimeout(timer.current); setState('idle') }
  const text = { idle: '選擇要觀看的示範結果', verifying: '正在播放模擬驗證動畫…', success: '示範狀態：驗證成功', failure: '示範狀態：驗證失敗' }[state]
  return <><PageIntro eyebrow="A CONCEPT OF TRUST" title="安全驗證概念展示" description="延伸 Finpet 海報的指紋辨識構想，體驗不同的介面狀態。" /><section className="container security-section"><Notice>這是動畫與按鈕展示，不會讀取、掃描或驗證指紋，也不會授予登入權限。結果由你選擇，不代表資料已獲得生物辨識保護。</Notice><div className={`security-demo security-${state}`}><span className="eyebrow">SIMULATION ONLY · 非真實指紋驗證</span><div className="fingerprint-stage" aria-hidden="true"><Fingerprint size={112} strokeWidth={1.2} /><span className="scan-line" />{state === 'success' && <span className="fingerprint-result"><Check /></span>}{state === 'failure' && <span className="fingerprint-result"><X /></span>}</div><h2 role="status" aria-live="polite">{text}</h2><p>{state === 'verifying' ? '正在呈現預先設定的動畫，沒有進行身份查核。' : '你可以自由播放成功或失敗狀態；兩者都不影響平台入口。'}</p><div className="security-controls"><button className="button" disabled={state === 'verifying'} onClick={() => demonstrate('success')}>示範驗證成功</button><button className="button button-secondary" disabled={state === 'verifying'} onClick={() => demonstrate('failure')}>示範驗證失敗</button><button className="text-link" onClick={reset}><RotateCcw size={15} />{state === 'verifying' ? '停止展示' : '重設展示'}</button></div><ActionLink>前往平台體驗（不需驗證）</ActionLink></div><div className="security-limits"><h2>目前版本如何保存資料？</h2><p>寵物與紀錄保存在目前瀏覽器的 LocalStorage，沒有完整加密、雲端備份或跨裝置同步。清除網站資料會移除紀錄；本機附件也有容量限制。</p><p>請使用示範資訊，不要輸入真實個人醫療資訊。正式帳號、安全授權與生物辨識 API 尚未串接。</p></div></section></>
}
