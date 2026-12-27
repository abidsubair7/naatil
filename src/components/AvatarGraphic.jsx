export const AVATARS = [
  { id: 'avatar-1', label: 'Avatar 1', src: '/avatars/avatar-1.jpg' },
  { id: 'avatar-2', label: 'Avatar 2', src: '/avatars/avatar-2.jpg' },
  { id: 'avatar-3', label: 'Avatar 3', src: '/avatars/avatar-3.jpg' },
  { id: 'avatar-4', label: 'Avatar 4', src: '/avatars/avatar-4.jpg' },
  { id: 'avatar-5', label: 'Avatar 5', src: '/avatars/avatar-5.jpg' },
  { id: 'avatar-6', label: 'Avatar 6', src: '/avatars/avatar-6.jpg' },
  { id: 'avatar-7', label: 'Avatar 7', src: '/avatars/avatar-7.jpg' },
  { id: 'avatar-8', label: 'Avatar 8', src: '/avatars/avatar-8.jpg' },
];

export default function AvatarBadge({ avatarId, name = 'T', size = 28 }) {
  const avatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
  if (avatar) {
    return (
      <img
        src={avatar.src}
        alt={name || avatar.label}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '50%',
          objectFit: 'cover',
          display: 'block',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <span
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: 'var(--app-green)',
        color: '#fff',
        display: 'grid',
        placeItems: 'center',
        fontSize: `${Math.round(size * 0.43)}px`,
        fontWeight: 800,
        flexShrink: 0,
      }}
    >
      {(name || 'T').charAt(0).toUpperCase()}
    </span>
  );
}
