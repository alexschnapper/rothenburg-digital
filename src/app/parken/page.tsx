import type { Metadata } from "next";

import { Missing } from "@/components/CheckMark";
import DataNotice, { DataUnavailable } from "@/components/DataNotice";
import ExternalLink from "@/components/ExternalLink";
import PageShell, { SIDE_BY_SIDE } from "@/components/PageShell";
import FeedJsonLd from "@/components/FeedJsonLd";
import OpenDataSources from "@/components/OpenDataSources";
import { parkingFeed } from "@/lib/opendata/feeds";
import {
  CHARGING_OVERVIEW_URL,
  loadParkingData,
  type Place,
} from "@/lib/opendata/parking";

export const metadata: Metadata = {
  title: "Parken & E-Laden – Rothenburg Digital",
  description:
    "Parkplätze, Wohnmobilstellplätze und E-Ladesäulen in Rothenburg ob der Tauber aus den offenen Daten der Stadt.",
};

// Die Daten kommen zur Laufzeit von bydata (Zwischenspeicher im Prozess,
// `src/lib/opendata/bydata.ts`). Ohne `force-dynamic` würde Next die Seite
// beim Build einmal abrufen und den Stand dann bis zum nächsten Build
// einfrieren — und ein Build ohne Netz würde fehlschlagen.
export const dynamic = "force-dynamic";

/** Ein Platz als Zeile (#192): Tafel, Ort, Angaben. Die Tafel ist kein Link, deshalb nicht weinrot. */
function PlaceRow({ place, plate = "P" }: { place: Place; plate?: string }) {
  const sign = /^P\d+$/.test(place.label) ? place.label : plate;
  return (
    <li className="flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-[color:var(--color-border-strong)] py-4 print:break-inside-avoid">
      <span
        aria-hidden="true"
        className="w-[3.75rem] shrink-0 border-4 border-[color:var(--color-fg)] py-0.5 text-center font-display text-2xl font-bold"
      >
        {sign}
      </span>
      {/* Bei großer Schrift unter der Tafel statt daneben */}
      <div className="flex min-w-0 flex-[1_1_12rem] flex-col gap-2 text-sm">
        <div>
          <h3 className="text-xl">{place.name}</h3>
          {place.address && <p>{place.address}</p>}
          {place.camper && <p className="font-semibold">Auch für Wohnmobile</p>}
        </div>
        {place.description && <p>{place.description}</p>}
        {place.features.length > 0 && (
          <p>
            <span className="font-semibold">Ausstattung:</span> {place.features.join(", ")}
          </p>
        )}
        <p>
          {place.payment.length > 0 ? (
            <>
              <span className="font-semibold">Bezahlung:</span> {place.payment.join(", ")}
            </>
          ) : (
            <Missing>Bezahlung: keine Angabe in den Daten</Missing>
          )}
        </p>
        <p className="flex flex-wrap gap-x-5">
          <ExternalLink href={place.mapUrl} className="font-semibold text-brand underline">
            Auf der Karte zeigen
          </ExternalLink>
          {place.website && (
            <ExternalLink href={place.website} className="font-semibold text-brand underline">
              Webseite
            </ExternalLink>
          )}
        </p>
      </div>
    </li>
  );
}

/**
 * Parkplätze nach Lage zur Stadtmauer (#192). Die Lage steht nicht in den
 * Daten; zugeordnet sind nur die Plätze, die der Text der Seite nennt. Kommt
 * ein unbekannter dazu, steht er unter „Weitere Parkplätze“.
 */
function ParkingByWall({ places }: { places: Place[] }) {
  const outside = places.filter((place) => /^P[1-5]$/.test(place.label));
  const inside = places.filter((place) => place.label === "Schrannenplatz");
  const other = places.filter((place) => !outside.includes(place) && !inside.includes(place));
  const list = (items: Place[]) => (
    <ul>
      {items.map((place) => (
        <PlaceRow key={place.id} place={place} />
      ))}
    </ul>
  );
  return (
    <>
      {outside.length > 0 && (
        <div>
          <p className="py-2 font-display text-xl font-bold">Vor der Stadtmauer</p>
          {list(outside)}
        </div>
      )}
      {inside.length > 0 && (
        <div>
          <p className="border-t-8 border-[color:var(--color-fg)] py-2 font-display text-xl font-bold">
            Innerhalb der Stadtmauer
          </p>
          {list(inside)}
        </div>
      )}
      {other.length > 0 && (
        <div>
          <p className="py-2 font-display text-xl font-bold">Weitere Parkplätze</p>
          {list(other)}
        </div>
      )}
    </>
  );
}

/** Regeln für E-Autos: neben den Parkplätzen, bei einem Ausfall der Daten allein. */
function ElectricCarRules() {
  return (
    <section
      aria-labelledby="eauto-heading"
      className="flex max-w-3xl flex-col gap-2 rounded-card border border-[color:var(--color-border)] px-card py-stack text-sm"
    >
      <h2 id="eauto-heading" className="text-base font-bold">
        Parken mit dem E-Auto
      </h2>
      <ul className="list-inside list-disc">
        <li>
          Auf öffentlichen Parkplätzen parken Elektroautos in Bayern 3
          Stunden kostenlos (nicht auf Parkplätzen privater Anbieter).
        </li>
        <li>
          In der Altstadt dürfen alle Fahrzeuge höchstens 2 Stunden parken.
        </li>
      </ul>
      <p>
        Quelle:{" "}
        <ExternalLink href={CHARGING_OVERVIEW_URL}>
          rothenburg.de – E-Tankstellen
        </ExternalLink>
      </p>
    </section>
  );
}

export default async function ParkenPage() {
  const data = await loadParkingData();

  return (
    <PageShell
      title="Parken & E-Laden"
      intro={
        <>
          Wo Sie in Rothenburg ob der Tauber parken und Ihr Elektroauto laden
          können. Die Angaben stammen aus den offenen Daten der Stadt und werden
          jede Woche aktualisiert.
        </>
      }
    >
      {!data ? (
        <DataUnavailable site="rothenburg.de" />
      ) : (
        <div className={SIDE_BY_SIDE}>
          <section aria-labelledby="parken-heading" className="flex flex-col gap-3">
            <h2 id="parken-heading" className="text-2xl">
              Parkplätze{data.parking.length > 0 && ` (${data.parking.length})`}
            </h2>
            <p className="max-w-3xl text-sm text-muted">
              Die Parkplätze P1 bis P5 liegen außerhalb der Stadtmauer, von
              dort gehen Sie zu Fuß in die Altstadt. Der Schrannenplatz liegt
              innerhalb der Mauer.
            </p>
            {data.parking.length > 0 ? (
              <ParkingByWall places={data.parking} />
            ) : data.missing === "parking" ? (
              <DataUnavailable what="Die Parkplätze" site="rothenburg.de" />
            ) : (
              <DataNotice>In den offenen Daten ist derzeit kein Parkplatz eingetragen.</DataNotice>
            )}
          </section>

          <section aria-labelledby="laden-heading" className="flex flex-col gap-3">
            <h2 id="laden-heading" className="text-2xl">
              E-Ladesäulen{data.charging.length > 0 && ` (${data.charging.length})`}
            </h2>
            {data.charging.length > 0 ? (
              <ul>
                {data.charging.map((place) => (
                  <PlaceRow key={place.id} place={place} plate="E" />
                ))}
              </ul>
            ) : data.missing === "charging" ? (
              <DataNotice>
                Die Ladesäulen sind gerade nicht abrufbar. Bitte versuchen Sie es
                später noch einmal.
              </DataNotice>
            ) : (
              <DataNotice>In den offenen Daten ist derzeit keine Ladesäule eingetragen.</DataNotice>
            )}
            <p className="max-w-3xl rounded-card bg-[color:var(--color-muted)] px-card py-stack text-sm">
              Diese Liste ist nicht vollständig. Alle Ladesäulen, auch auf
              den Parkplätzen und bei Übernachtungsbetrieben, stehen in der{" "}
              <ExternalLink href={CHARGING_OVERVIEW_URL}>
                offiziellen Übersicht der Stadt
              </ExternalLink>
              . Prüfen Sie vor der Fahrt zusätzlich eine Lade-App – auch für
              deren Angaben kann keine Gewähr übernommen werden.
            </p>
            <ElectricCarRules />
          </section>
        </div>
      )}

      {!data && <ElectricCarRules />}

      <section
        aria-labelledby="fehlt-heading"
        className="flex max-w-3xl flex-col gap-2 rounded-card border border-[color:var(--color-border)] px-card py-stack text-sm"
      >
        <h2 id="fehlt-heading" className="text-base font-bold">
          Was hier (noch) fehlt
        </h2>
        <p>
          Preise, Öffnungszeiten und die Zahl der Stellplätze stehen nicht in
          den Daten. Ob gerade ein Platz frei ist, zeigt die Seite ebenfalls
          noch nicht: Eine Erkennung der Belegung für ausgewählte Parkflächen
          vor der Stadtmauer ist als Pilot geplant. Verbindlich
          sind die Angaben vor Ort und auf{" "}
          <ExternalLink href="https://www.rothenburg.de">
            rothenburg.de
          </ExternalLink>
          .
        </p>
      </section>

      {data && (
        <>
          <OpenDataSources sources={data.sources} feed="parken" />
          <FeedJsonLd feed={parkingFeed(data)} />
        </>
      )}
    </PageShell>
  );
}
