/** The flat version of A Web Company's globe, for small sizes. */
export function WebIcon({ className }: { className?: string }) {
  return <img className={className} src={`${import.meta.env.BASE_URL}marks/web-flat.svg`} alt="" width={32} height={32} />
}
