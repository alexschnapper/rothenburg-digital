/**
 * Das Logo (#192): Stadttor mit drei Türmen und Signalpunkt auf Weinrot. Steht
 * immer neben dem Namen, deshalb ohne Alternativtext.
 */
export default function Logo() {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG, nichts zu optimieren
    <img src="/rothenburg_digital.svg" alt="" width={56} height={56} className="h-14 w-14 shrink-0" />
  );
}
