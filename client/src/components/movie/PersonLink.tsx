import { useNavigate } from 'react-router-dom'
import type { Person } from '../../services/tmdb'

interface Props {
  person: Person
  character?: string | null
}

export function PersonLink({ person, character }: Props) {
  const navigate = useNavigate()

  return (
    <span
      onClick={(e) => { e.stopPropagation(); navigate(`/person/${person.id}`) }}
      className="tappable"
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        background: 'var(--color-bg-secondary)',
        borderRadius: 10,
        padding: '8px 12px',
        cursor: 'pointer',
        fontSize: 13,
        minWidth: 64,
        textAlign: 'center',
      }}
    >
      <span style={{ fontWeight: 500 }}>{person.name_cn}</span>
      {character && (
        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2 }}>
          饰 {character}
        </span>
      )}
      <span style={{ fontSize: 11, color: 'var(--color-accent)', marginTop: 1 }}>
        {person.role === 'director' ? '导演' : '演员'}
      </span>
    </span>
  )
}
