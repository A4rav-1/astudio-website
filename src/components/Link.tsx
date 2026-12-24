import type { AnchorHTMLAttributes, MouseEvent } from 'react'
import { useRouter } from '../providers/routerContext'

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
}

/** A link to another page or section of this site. New-tab and modified clicks are left to the browser. */
export function Link({ href, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter()
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(href)
  }
  return <a href={href} onClick={follow} {...rest} />
}
