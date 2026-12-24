interface SitePreviewProps {
  preview: string
  displayUrl: string
  alt: string
}

/** A client site's home page inside a simple browser frame. */
export function SitePreview({ preview, displayUrl, alt }: SitePreviewProps) {
  return (
    <div className="preview">
      <div className="preview__bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{displayUrl}</span>
      </div>
      <img src={import.meta.env.BASE_URL + preview} alt={alt} width={1440} height={1000} loading="lazy" decoding="async" />
    </div>
  )
}
