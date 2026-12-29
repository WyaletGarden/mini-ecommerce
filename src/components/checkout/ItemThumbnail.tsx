import { useState } from 'react'
import { ImageOff } from 'lucide-react'
export default function ItemThumbnail({
  src,
  title,
  compact = false,
}: {
  src: string
  title: string
  compact?: boolean
}) {
  const [failed, setFailed] = useState('')
  return (
    <div
      className={`media-stage grid shrink-0 place-items-center overflow-hidden rounded-xl ${compact ? 'size-14' : 'size-16 sm:size-20'}`}
    >
      {failed === src ? (
        <span role="img" aria-label={`Image unavailable for ${title}`} className="text-muted">
          <ImageOff aria-hidden="true" size={20} />
        </span>
      ) : (
        <img
          src={src}
          alt={compact ? '' : title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(src)}
          className="size-full object-contain"
        />
      )}
    </div>
  )
}
