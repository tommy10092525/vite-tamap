import { useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { toast } from "sonner"
import { ShareNetworkIcon, CopyIcon } from "@phosphor-icons/react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog"
import { cn } from "@/lib/utils"

const SHARE_URL = "https://codemates123.github.io/homepage/tamap.html"
const SHARE_TITLE = "たまっぷ"

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  // 古いブラウザや非HTTPS環境向け
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)
  textarea.select()
  const ok = document.execCommand("copy")
  document.body.removeChild(textarea)
  if (!ok) throw new Error("copy failed")
}

type Props = { className?: string }

// navigator.share が使える環境（主にスマホ）は共有シートを出す。
// 使えない環境（デスクトップ版Firefoxなど）はURLをコピーし、QRコードを表示する。
const ShareButton = ({ className }: Props) => {
  const [open, setOpen] = useState(false)
  const shareData = { title: SHARE_TITLE, url: SHARE_URL }

  async function copyLink() {
    try {
      await copyToClipboard(SHARE_URL)
      toast.success("リンクをコピーしました")
    } catch {
      toast.error("コピーできませんでした。URLを選択してコピーしてください")
    }
  }

  async function onShareClick() {
    if (typeof navigator.share === "function" && (!navigator.canShare || navigator.canShare(shareData))) {
      try {
        await navigator.share(shareData)
        return
      } catch (e) {
        // ユーザーが共有シートを閉じただけなら何もしない
        if (e instanceof DOMException && e.name === "AbortError") return
      }
    }
    setOpen(true)
    await copyLink()
  }

  return (
    <>
      <button type="button" className={cn(className)} onClick={onShareClick}>
        <ShareNetworkIcon size={24} />
        <p className="mx-auto text-center">アプリを共有</p>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-white/10 dark:bg-black/30 bg-white/50 dark:text-white backdrop-blur-lg rounded-md shadow-lg p-6 max-w-xs">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">たまっぷを共有</DialogTitle>
            <DialogDescription className="text-center">
              スマホのカメラで読み取ると開けます
            </DialogDescription>
          </DialogHeader>
          <div className="mx-auto rounded-lg bg-white p-3">
            <QRCodeSVG value={SHARE_URL} size={192} marginSize={0} title="たまっぷのQRコード" />
          </div>
          <p className="break-all select-all text-center text-sm">{SHARE_URL}</p>
          <button
            type="button"
            className="flex items-center justify-center gap-2 rounded-lg bg-black p-2 text-white dark:bg-white dark:text-black"
            onClick={copyLink}
          >
            <CopyIcon size={20} />
            リンクをコピー
          </button>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ShareButton
