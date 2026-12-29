<div align="center">
  <img src="./public/rothenburg_digital.svg" alt="rothenburg.digital logo" width="96" height="96" style="border-radius: 20px;">

  # rothenburg.digital

  **Open data for Rothenburg ob der Tauber – checked, completed, ready to be reused.**

  *An independent civic tech initiative by Alexander Schnapper.*

  🇬🇧 English · [🇩🇪 Deutsch](./README.md)

  [![Website](https://img.shields.io/badge/Website-rothenburg.digital-c2410c?style=flat-square)](https://rothenburg.digital/)
  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=flat-square)](./LICENSE)
  [![WCAG AAA](https://img.shields.io/badge/Accessibility-WCAG%20AAA-15803d?style=flat-square)](https://www.w3.org/WAI/WCAG22/quickref/)
  [![Status](https://img.shields.io/badge/Status-In%20development%20(spring%202027)-0284c7?style=flat-square)](https://github.com/alexschnapper/rothenburg-digital/milestones)
</div>

> English version of the [German README](./README.md). The website and the documentation in `docs/` are in German for now; more languages are tracked in [#4](https://github.com/alexschnapper/rothenburg-digital/issues/4).

## What it is about

rothenburg.digital is an independent civic tech initiative, founded and developed by Alexander Schnapper. It looks after the open data of Rothenburg ob der Tauber: check, prepare, give back.

The city publishes 18 open datasets. They are maintained by the Rothenburg Tourism Service (RTS) in the RTS-Graph project and published through [bydata](https://rothenburg.bydata.de/). rothenburg.digital builds on them and does not replace any existing website.

> **Not an official offering** of the city of Rothenburg ob der Tauber or the Rothenburg Tourism Service (RTS). If you are planning a visit, go to [rothenburg-tourismus.de](https://www.rothenburg-tourismus.de/).

## What already works

Available as a preview, public from spring 2027.

| Area | What it does |
|---|---|
| **Data quality** | Checks all datasets every week: complete, up to date, plausible, correctly licensed? [Latest report](https://github.com/alexschnapper/rothenburg-digital/blob/dev/docs/datenqualitaet.md) · [How the data flows](./docs/datenfluss.md) (both German) |
| **Everyday pages** | Parking and EV charging, food and drink, shopping, sights, emergency and heat |
| **Data for reuse** | GeoJSON per topic, events as a calendar, a DCAT-AP catalogue. Every entry states its source and licence |
| **Chat** | Demonstrator: answers questions from the checked data, also in simple German. Switched off on rothenburg.digital for now |

## What is planned

Trials with sensors are planned for 2027, **none of this has been built yet** ([#73](https://github.com/alexschnapper/rothenburg-digital/issues/73)):

- **Open radio network:** LoRaWAN via [The Things Network](https://www.thethingsnetwork.org/), which schools, businesses and residents can use for their own sensors. One or two gateways at elevated points are the first step.
- **City trees:** measure soil moisture at young trees so they can be watered where it is needed. The model is "Gieß den Kiez" in Berlin.
- **Heat in the old town:** compare narrow lanes with cooler places such as Burggarten and the Tauber valley.
- **Free parking spaces:** test occupancy detection on a few spaces outside the city wall, without storing licence plates.

There are also ideas such as shaded walking routes or council information as open data. How an idea becomes a project is described in [`docs/PROJEKTE.md`](./docs/PROJEKTE.md) (German). [rothenburg-stadtrat](https://github.com/alexschnapper/rothenburg-stadtrat) is already a project of its own.

## Roadmap

- **By the end of February 2027, public launch (v1.0):** a way to report data errors ([#10](https://github.com/alexschnapper/rothenburg-digital/issues/10)), press and talks ([#111](https://github.com/alexschnapper/rothenburg-digital/issues/111)), final polish ([#163](https://github.com/alexschnapper/rothenburg-digital/issues/163))
- **2027:** sensor pilot ([#73](https://github.com/alexschnapper/rothenburg-digital/issues/73)), air quality ([#5](https://github.com/alexschnapper/rothenburg-digital/issues/5))
- **Open:** council information ([#30](https://github.com/alexschnapper/rothenburg-digital/issues/30)), events from partner sites ([#117](https://github.com/alexschnapper/rothenburg-digital/issues/117)), more languages ([#4](https://github.com/alexschnapper/rothenburg-digital/issues/4))

Finished work is listed in the [releases](https://github.com/alexschnapper/rothenburg-digital/releases), everything else in the [milestones](https://github.com/alexschnapper/rothenburg-digital/milestones).

## Principles

- **Accessibility:** WCAG AAA is the benchmark, checked automatically with every change. There is no data on step-free routes yet; it will be added once it exists.
- **Privacy:** no tracking, servers in Germany, language model in the EU.
- **Open:** source code under GPLv3, data in open formats.

## Technology and development

Next.js, Tailwind CSS, Vercel AI SDK with Mistral. Runs on its own server in Germany (Plesk, Node.js). Development happens on `dev`; `main` carries the published state.

```bash
npm install
cp .env.example .env.local   # add MISTRAL_API_KEY
npm run dev                  # http://localhost:3000
```

The detailed documentation is in German:

- **Running locally, feature flags, project structure:** [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md)
- **Environment variables and deployment:** [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
- **Dependencies and vulnerabilities:** [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md#abhängigkeiten)
- **Chat protection:** [`docs/SICHERHEIT-PROMPTS.md`](./docs/SICHERHEIT-PROMPTS.md)

## Get involved

Bug reports, ideas, code or a roof for a gateway: everything helps.

- **Idea or bug:** [GitHub issue](https://github.com/alexschnapper/rothenburg-digital/issues)
- **Press and talks:** [`docs/presse.md`](./docs/presse.md) (German)

## Licence

The source code is licensed under the [GNU General Public License v3.0](./LICENSE).
The data in the feeds under `/daten/…` is not covered by the GPLv3 but by the licence of its source dataset (CC0, CC BY 4.0 or CC BY-SA 4.0, stated in every file). Where a feed mixes datasets, the strictest licence applies.
