// Ikon garis sederhana, digambar sendiri agar tidak menambah dependensi.
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const IkonUnggah = (p) => (
  <svg viewBox="0 0 24 24" width="26" height="26" {...base} {...p}>
    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
    <path d="M3.5 15v3.5A1.5 1.5 0 0 0 5 20h14a1.5 1.5 0 0 0 1.5-1.5V15" />
  </svg>
)

export const IkonKamera = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...p}>
    <path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2l1.3-2h7.4L17 7h2a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" />
    <circle cx="12" cy="12.5" r="3.4" />
  </svg>
)

export const IkonBerkas = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" {...base} {...p}>
    <path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5z" />
    <path d="M14 3v4.5h4.5" />
  </svg>
)

export const IkonTerang = (p) => (
  <svg viewBox="0 0 24 24" width="17" height="17" {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
  </svg>
)

export const IkonGelap = (p) => (
  <svg viewBox="0 0 24 24" width="17" height="17" {...base} {...p}>
    <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2" />
  </svg>
)

export const IkonPeringatan = (p) => (
  <svg viewBox="0 0 24 24" width="17" height="17" {...base} {...p}>
    <path d="M12 4.5 21 19.5H3z" />
    <path d="M12 10v4M12 16.8v.2" />
  </svg>
)

export const IkonKosong = (p) => (
  <svg viewBox="0 0 48 48" width="46" height="46" {...base} strokeWidth={1.4} {...p}>
    <path d="M9 15h30l-2.4 24.5A2.5 2.5 0 0 1 34.1 42H13.9a2.5 2.5 0 0 1-2.5-2.5z" />
    <path d="M6 15h36M19 15V9.5A1.5 1.5 0 0 1 20.5 8h7A1.5 1.5 0 0 1 29 9.5V15" />
    <path d="M19.5 22v13M28.5 22v13" />
  </svg>
)
