import { useState } from 'react'
import { Modal } from './ui'
import { art } from '../utils/format'

export function Trailer({ onClose }: { onClose: () => void }) {
  const [failed, setFailed] = useState(false)
  return (
    <Modal title="Neon Outlaws · Concept trailer" onClose={onClose} className="video-modal">
      {failed ? (
        <p role="status">
          The trailer could not load. <a href="/art/concept-trailer.webm">Open the video file</a>
        </p>
      ) : (
        <video
          controls
          autoPlay
          playsInline
          src="/art/concept-trailer.webm"
          poster={art('hero')}
          onError={() => setFailed(true)}
          aria-label="Silent concept trailer made from original Neon Outlaws artwork"
        />
      )}
      <p className="muted small">Silent concept trailer made for the Neon Outlaws frontend demo.</p>
    </Modal>
  )
}
