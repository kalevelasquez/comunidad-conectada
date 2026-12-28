/** Dibujo de la cancha para Inicio. Es un adorno: no lleva información. */
export function Paisaje({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 390 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <circle cx="304" cy="42" r="30" fill="#ffcb2e" />
      <path d="M0 78Q80 5 160 62 250 10 390 62V130H0Z" fill="#5580f0" />
      <path d="M0 96Q90 70 195 100 300 70 390 92V130H0Z" fill="#0f3493" />
      <g fill="#0b2a78">
        <circle cx="24" cy="96" r="22" />
        <circle cx="58" cy="106" r="18" />
        <circle cx="374" cy="92" r="24" />
        <circle cx="342" cy="106" r="16" />
      </g>
      <path d="M0 118H390V200H0Z" fill="#2c62e6" />
      <path d="M40 118 0 134v28L90 118ZM140 118 60 200h60l45-82ZM195 118l-15 82h45l-8-82ZM240 118l45 82h60l-80-82ZM300 118l90 44v-28l-45-16Z" fill="#2456d6" />
      <g fill="none" stroke="#fff" strokeWidth="2.5">
        <path d="M0 118H390M118 118 78 162H312L272 118M152 118l-12 17H250l-12-17M160 162q35 22 70 0" />
        <path d="M147 77v41h96V77Z" strokeWidth="4" />
      </g>
      <path d="M159 77v41M171 77v41M183 77v41M195 77v41M207 77v41M219 77v41M231 77v41M147 87h96M147 97h96M147 107h96" stroke="#fff" strokeOpacity=".5" />
      <ellipse cx="262" cy="187" rx="17" ry="4" fill="#0f3493" />
      <circle cx="260" cy="173" r="14" fill="#fff" />
      <path d="m260 165 8 6-3 9h-10l-3-9Z" fill="#0d1f47" />
    </svg>
  );
}
