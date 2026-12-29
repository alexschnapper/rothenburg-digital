<div align="center">
  <img src="./public/rothenburg_digital.svg" alt="rothenburg.digital logo" width="96" height="96" style="border-radius: 20px;">

  # rothenburg.digital

  **Open data for Rothenburg ob der Tauber – checked, completed, ready to be reused.**

  *An independent civic tech initiative by Alexander Schnapper.*

  🇬🇧 English · [🇩🇪 Deutsch](./README.md)

  [![Website](https://img.shields.io/badge/Live%20Demo-rothenburg.digital-c2410c?style=flat-square)](https://rothenburg.digital/)
  [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg?style=flat-square)](./LICENSE)
  [![WCAG AAA](https://img.shields.io/badge/Accessibility-WCAG%20AAA-15803d?style=flat-square)](https://www.w3.org/WAI/WCAG22/quickref/)
  [![Status](https://img.shields.io/badge/Status-In%20development%20(spring%202027)-0284c7?style=flat-square)](https://github.com/alexschnapper/rothenburg-digital/milestones)
</div>

> This is a short English version of the [German README](./README.md). The in-depth documentation in `docs/` and the website are in German for now; multilingual support is tracked in [#4](https://github.com/alexschnapper/rothenburg-digital/issues/4).

---

### 🧪 About the project

**rothenburg.digital** is an independent civic tech initiative, founded and developed by Alexander Schnapper. It works on the foundation that every serious digital application depends on: **a reliable data basis.**

The project is deliberately **not another island platform**. It supports existing systems and providers:

* **🔎 Making the state of the data visible:** All open datasets published by the city are checked regularly and automatically – for completeness, timeliness, licences and plausibility. The findings are public and go back to the data owners as factual feedback.
* **🔌 Giving data back:** What is prepared here (verified coordinates, readable opening hours, clean addresses) is provided in open standard formats so that existing systems can adopt it – for example the **RTS-Graph** of the Rothenburg Tourism Service (RTS), a social knowledge graph, **Land.Open.Data** or tourism platforms.
* **📡 Creating evidence where there is none:** Where no data exists, rothenburg.digital tests open LoRaWAN sensors – open, reproducible and transferable to other municipalities.

The project is **100 % open source (GPLv3)**, GDPR-compliant and runs on independent servers in Germany.

🔗 **Website:** [https://rothenburg.digital/](https://rothenburg.digital/)

> **Role:** rothenburg.digital is not an official tourism website and not a competitor to [rothenburg-tourismus.de](https://www.rothenburg-tourismus.de/). As an independent initiative, we test new open interfaces and data formats (among others for Land.Open.Data) to make accessibility, heat protection and urban sensing work in practice.

---

### 🌟 Focus areas

* **📊 Open data and data quality**
  * The city's open data is connected through [bydata](https://rothenburg.bydata.de/): parking and EV charging, restaurants, sights, shopping, defibrillators and cool places – each with licence and source per dataset.
  * The data comes from the **RTS-Graph** project of the Rothenburg Tourism Service (RTS), funded by the federal government. rothenburg.digital builds on it and adds to it: check, prepare, give back.
  * Terms: a **dataset** is a collection in the portal, for example "Restaurants" (the city has 18). Each dataset contains many **entries**, i.e. individual places or offers.
  * A weekly, automatic data quality report covers all datasets. It is public on the `/daten` page and in [`docs/datenqualitaet.md`](./docs/datenqualitaet.md) (in German, [#80](https://github.com/alexschnapper/rothenburg-digital/issues/80)).
  * Prepared data for reuse ([#81](https://github.com/alexschnapper/rothenburg-digital/issues/81)): GeoJSON per topic, events as a subscribable calendar (`/daten/termine.ics`), a DCAT-AP catalogue (`/daten/katalog.jsonld`) and schema.org markup on the topic pages. Licence and source are stated on every entry; where a feed mixes datasets, the strictest licence applies (CC BY-SA 4.0 for shopping).
  * Planned: official access to the council information system (OParl) and to event data.
* **📡 Urban sensing and climate**
  * LoRaWAN networks for soil moisture and city climate (planned, see [pilots](#-pilots-2027)).
  * Planned: official air quality values from the Federal Environment Agency, complemented by a local [Sensor.Community](https://sensor.community/) sensor as a reference.
* **♿ Real inclusion**
  * WCAG AAA as the standard for every interface: highest contrast, full keyboard and screen reader support.
  * One-click switch to **Easy Language** (short sentences, familiar words).
  * Planned: step-free routes on the old town's cobblestones and low-stimulus places to retreat (neurodivergence, sensory-friendly). Open data for this does not exist yet; it will be included as soon as it does, for example from the work of the inclusion advisory board and the building authority.
* **🔒 Sovereignty**
  * 100 % open source (GPLv3), GDPR-compliant, EU-hosted language model.
  * Open formats and interfaces instead of closed data silos.
* **💬 Chat as a demonstrator:** An accessible, multilingual chat shows how verified open data can be queried in plain language – with source and licence for every statement. It is an example of applications that can build on a clean data basis, not a product of its own.

---

### 🌱 Pilots 2027

Planned pilots – not implemented yet. All projects and their status are listed on the `/projekte` page (German).

1. **🌳 Tree sensing and city gardening (soil moisture / watering dashboard):** make drought stress on young city trees visible and optimise watering rounds, modelled on *Gieß den Kiez* (Berlin) or projects in Leipzig and Stuttgart. Capacitive soil moisture and temperature sensors via LoRaWAN.
2. **🌡️ Microclimate and heat hotspots (DIY environmental sensors):** compare the real microclimate of the narrow, sealed old town with cold-air corridors (Burggarten, Taubertal). Sensor.Community hardware or LoRaWAN weather stations. Basis for heat protection measures and a later "cool route".
3. **🅿️ Test parking occupancy (visitor guidance outside the city wall):** prototype occupancy detection for selected car parks (e.g. P1–P5) to steer traffic early and reduce search traffic in the lanes. LoRaWAN ground sensors on a few test spaces, or optical counting at entrances with local edge AI, GDPR-compliant and without storing licence plates.

#### 📶 The backbone: open LoRaWAN with The Things Network

As there is no sensor infrastructure yet, the first step is an open LoRaWAN network, integrated into [The Things Network (TTN)](https://www.thethingsnetwork.org/). Residents, schools and businesses can then connect their own sensors at no extra cost. One or two outdoor gateways at elevated points (for example near the city wall or on a private roof) often cover large parts of the old town and the car parks.

---

### 🗺️ Roadmap and milestones

Progress and details are in the [milestones](https://github.com/alexschnapper/rothenburg-digital/milestones); every item is tied to an issue.

* **Done so far** (pre-releases, latest see [releases](https://github.com/alexschnapper/rothenburg-digital/releases)): a prototype with an EU model and abuse protection, the city's open data as pages and in the chat, the data inventory and the weekly data quality report with dashboard, prepared data as open feeds, events as a calendar and GeoJSON, and a DCAT-AP catalogue that passes the EU's official validation.
* **`v1.0-release`** (end of February 2027) – *public launch:* a way to report data errors ([#10](https://github.com/alexschnapper/rothenburg-digital/issues/10)), press and talks ([#111](https://github.com/alexschnapper/rothenburg-digital/issues/111)). The chat stays a demonstrator and is off in production for now.
* **Later:** official air quality, official access to the council information system, events from partner sites, and multilingual support ([#4](https://github.com/alexschnapper/rothenburg-digital/issues/4)).
* **Sensor pilot 2027:** open LoRaWAN and first sensors ([#73](https://github.com/alexschnapper/rothenburg-digital/issues/73)).

---

### 🛠️ Tech stack

* **Framework:** Next.js (App Router, PWA)
* **AI / orchestration:** Vercel AI SDK (GDPR-compliant EU models / Mistral AI)
* **Design and accessibility:** Tailwind CSS, semantic HTML, screen reader optimised, aiming for WCAG AAA
* **Sensing (planned):** LoRaWAN via The Things Network, Sensor.Community hardware, edge evaluation
* **Hosting:** independent Linux VPS with Plesk (Nginx / Node.js runtime) in Germany

---

### 🧑‍💻 Development

Development happens on `dev`; `main` carries the published state.

```bash
npm install
cp .env.example .env.local   # add MISTRAL_API_KEY
npm run dev                  # http://localhost:3000
```

* **Running locally, feature flags, project structure:** [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md) (German)
* **Environment variables and deployment (Plesk/Passenger):** [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) (German)
* **Dependencies and security:** GitHub reports known vulnerabilities, Dependabot proposes regular updates as one pull request to `dev`. Process in [`docs/ENTWICKLUNG.md`](./docs/ENTWICKLUNG.md#abhängigkeiten), chat protection in [`docs/SICHERHEIT-PROMPTS.md`](./docs/SICHERHEIT-PROMPTS.md) (German)

---

### 🤝 Get involved

rothenburg.digital lives from participation. We welcome contributors, ideas and suggestions from residents, local initiatives, schools and open source enthusiasts – with code, sensor or gateway locations, or feedback on accessibility:

* 💡 **Suggest ideas:** open a [GitHub issue](https://github.com/alexschnapper/rothenburg-digital/issues) with the label `community-proposal`.
* 🐛 **Report bugs:** please use the [issue tracker](https://github.com/alexschnapper/rothenburg-digital/issues).

---

### ⚖️ Disclaimer and licence

rothenburg.digital is an independent open source initiative, founded and developed by **Alexander Schnapper**.
*Not an official offering of the city of Rothenburg ob der Tauber or the Rothenburg Tourism Service (RTS) – open to dialogue and cooperation.*

The source code is licensed under the [GNU General Public License v3.0 (GPLv3)](./LICENSE).
