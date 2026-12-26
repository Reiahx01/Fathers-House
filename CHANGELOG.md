# Changelog

## 0.54.0 — 2026-12-26
- Tests: the sealed-members check no longer scans the ciphertext for words (long base64 can spell short words by chance, which failed CI once). It now checks that the data is plain base64 and not readable or gzip, and scans only the readable fields. The members content was re-sealed with a fresh salt; the words are unchanged.
- Two new members storybooks in the crayon style of the flight book. Every word lives in the sealed members content; the code holds drawings, layout and logic only.
- **☀️ The light book** (`#/members/light`, first tile on the members home): 18 pages that put two members sessions with a guest teacher into practice (breath, relaxation, a solar-plexus practice, a four-step exercise, the neteru as ways the light shows, the Seven Spirits' colours). Each quote carries a badge saying whose words they are. A care note sits above the book (never look at the sun; not a replacement for any treatment; no breath-holding). An optional "my words" box is kept only on this device.
- **🗣️ Tongues & interpretation**: a 14-page storybook that opens as a modal over the members area, like the public picture book (native `<dialog>`, transform/opacity animations, reduced motion = fade, Esc / × / backdrop close, focus returns to the opener, page scroll locked, full screen at ≤520 px). Opened by a button at the top of the members Tongues page, by a tile on the members home and by the deep link `#/members/tongues/book`. Includes a one-minute aimed-sparks round, a talk-then-listen round and an optional journal kept only on this device.
- Code: `src/members/light/`, `src/members/lightStore.ts`, `src/members/pages/LightPage.tsx`; `src/members/tbook/` (pages, pager, modal), `src/members/tbookStore.ts`. The flight book's frame now takes any storybook page (`BookPage`), so all three books share it. New route `tongues/book`.
- Saved on this device: `light:page`, `light:visited`, `light:words`, `tbook:page`, `tbook:visited`, `tbook:journal`.
- Tests: `tests/unit/light.test.ts`, `tests/unit/tbook.test.ts`; members sample content for both books (with real label keys) and new accessibility cases (the light book's steps, tiles and words box; the tongues modal opening, page turns, journal, closing back to its button, and the deep link).

## 0.53.0 — 2026-12-26
- New members page **🕊️ Breaking free from gravity** (`#/members/flight`, first tile on the members home): a 15-page crayon storybook in the style of The Path, Drawn that puts together what he teaches about flight and levitation. Each page has a drawing with something to tap or press, his words with a source badge, a short "try it" where it's safe, and a fact flag where needed. A care note sits above the book (inner focus, not a physical stunt; practise seated or lying down; no breath-holding).
- Code in `src/members/flight/` (frame, four page modules, page map, timer), pure helpers in `src/members/flightStore.ts` (tests in `tests/unit/flight.test.ts`), the page in `src/members/pages/FlightPage.tsx`. It reuses the picture book's crayon filter, child figure and motion. Every word lives in the sealed members content; the code holds drawings, layout and logic only. Saved on this device: `flight:page`, `flight:visited`.
- Members sample content and the members accessibility test now include the storybook (page turns, the balance scale and the wings).
- The Spirit of the Lord and Joseph of Cupertino pages also draw on a later teaching of his (a public video on another channel): Elijah outrunning a chariot, some of the saints' flying as ancestral (labelled his teaching), and a second telling of Joseph's saying. Fact flags added (1 Kings 18:46; neither version of Joseph's saying is traced to his writings). Content only.
- Tests: the members sample content now gives every storybook page its button labels, so the members accessibility check names every button.

## 0.52.1 — 2026-12-24
- The Cloud of Witnesses, **Samson**: new gift **Translation (moving at will)**, labelled Nelson's account from his classes (Judges 13:25; 16:3), with a fact flag that reading *pa‘am* ("stir, impel") as translation is his interpretation. Samson now shows under the Translation filter.
- **Elijah**: new scripture line **Carried by the Spirit** (1 Kings 18:12; 2 Kings 2:16). All four verses checked in the KJV. Content only, no code changes.

## 0.52.0 — 2026-12-24
- New public page **🕯️ The Cloud of Witnesses** (`#/witnesses`, `content/focus/witnesses.json`, listed in "Beside the path" after Putting it all together). The mystics Nelson J. Castille names in his public videos, in three rows: **mystics in history** (Sadhu Sundar Singh, John G. Lake, Smith Wigglesworth, Charles Finney, Francis of Assisi, Martín de Porres, Catherine of Siena, Teresa of Ávila, Mother Estella Boyd, Brother Lawrence, John Wesley, William J. Seymour, Maria Woodworth-Etter, Kathryn Kuhlman, Joseph Ayo Babalola, Paramahansa Yogananda, Nikola Tesla, Neville Goddard), **biblical mystics** (Enoch, Elijah, Moses, Daniel, Esther, Solomon, Samson, Paul) and **living teachers he mentions** (Ian Clayton, Nancy Coen, Justin Abraham, Bruce Allen: his words only, no photos or claims).
- Each card: portrait, dates and place, a two-line blurb and gift tags. "Read more" (a disclosure button, `aria-expanded`/`aria-controls`) opens his words with Watch buttons, their gifts and abilities in detail, each labelled by kind of evidence (scripture, their own account, witnesses, church record, legend, Nelson's account), a 🩺 line where fasting or healing claims come up, their story, a fact check and further reading. Opening is a short transform/opacity rise; reduced motion is instant.
- Search, plus filter chips by row and by gift. `#/witnesses/<slug>` opens that card (router: `witnessHref`, `witnessFromHash`; "Link to this card" puts the link in the address bar without a jump).
- 73 quotes from 20 public videos, each checked word for word against the captions (Ascension Codes against the YouTube transcript panel, as its saved transcript has no timestamps). Garbled caption names are kept as captioned with a note.
- 24 portraits from Wikimedia Commons (public domain, CC0, one CC BY-SA 4.0), resized to 400×500 in `public/art/witnesses/`, credited on each card and in an "Image credits" list. Biblical paintings are marked as artists' imaginings. No free portrait for Mother Estella Boyd, Joseph Ayo Babalola or the living teachers: a crayon figure instead.
- Content rules for the section (`src/content/witnessRules.ts`: rows, gifts, evidence and mark ids, https links, portrait files, living-teacher limits). The page's quotes don't open a video by default (`firstVideo` skips the section). Unit tests in `tests/unit/witnesses.test.ts`.

## 0.51.1 — 2026-12-23
- Wording: the members area is now described as being for Nelson J. Castille's **School of the Empire (SOTE) students** everywhere on the public site, matching the members lock screen (v0.50.1). The 16 members "Go further" cards in Stages 1, 3 and 4 and in the Demons, Economy, Heavens, Immortality, Prayer, Seeing, Starter, Times, Tongues and Warfare pages now start "For School of the Empire (SOTE) students:" (was "For mentorship students:"). The README says the same and how the password is given (the course's Discord server). Healing wording unchanged. No passwords or invite links anywhere.

## 0.51.0 — 2026-12-23
- **Putting it all together**: The Path, Drawn is no longer a separate page. A strong button at the very top of Home ("Putting it all together", above the Starter Pack tile) opens the whole 22-page picture book in a native modal `<dialog>`. The "Beside the path" menu entry and the Starter Pack card open the same modal in place, and `#/drawn` still works as a deep link (it opens the book over Home). Words in `site.json` (`ui.book`).
- The modal: Esc, the × button and a click on the backdrop close it; focus goes back to what opened it; the page behind doesn't scroll; full screen at ≤520 px with the book scrolling inside. Opening, closing and every page turn are transform/opacity animations only (compositor-run, so they keep up with 120 Hz screens); reduced motion gets a fade.
- Smoother drawings: the walk home, the candle's light and the field trip now move one element per frame instead of re-rendering the page; the walker and halo transforms sit outside their crayon filters. The "class is in you" room brightens by fading a light layer (opacity) instead of animating its fill.
- Fixed the inner-court lamp glows on "the way in" being clipped into squares (they now use a small blur sized for them).
- Same pages, quotes, care notes, flags and saved state (`drawn:page`, `drawn:lamps`, `drawn:visited`). Inside the book no video opens by itself (an embed loading during the opening slide would stutter it); every Watch button still works. The book page's journal prompts aren't shown in the modal.

## 0.50.1 — 2026-12-23
- The Path, Drawn, "the way in": the tiny walker now stays inside the frame at every step. At the last step it stands beside the lampstand in the inner court (steps 2 and 3 were also slightly reframed so the gate and the inner-court door show).
- Lock screens: the "How to get the password" box is now the same width and alignment as the sign-in card.
- Members lock screen intro now says it's for Nelson J. Castille's School of the Empire (SOTE) students, matching the note below it.

## 0.50.0 — 2026-12-23
- Both password screens now say how to get in, before you unlock. **Members** (`#/members`): the area is for Nelson J. Castille's School of the Empire (SOTE) students, and the password is given in the course's Discord server once you've taken the course and joined. **Healing** (`#/healing`): the same, for his Healer Course. Both link to caveofmystery.org so people can find the courses. The passwords are never shown or hinted at, and there are no Discord invite links (the servers are private). Words are in `site.json` (`ui.members.how`, `ui.healing.how`).
- The Path, Drawn: the soft glows (lamp halos, the presence glow, the inner-court lamps) were clipped into squares; the blur now has room to spread.

## 0.49.0 — 2026-12-23
- New public page beside the path: **🖍️ The Path, Drawn** (`#/drawn`), the whole sonship journey as a picture book. One small child walks every page, drawn in crayon-style SVG (no image files), from wonder to home. One page at a time with Back / Turn the page, progress dots and swipe on touch screens; the page you're on is remembered on this device (`drawn:page`). It's second in "Beside the path", and the Starter Pack's "Go further" cards link to it.
  - **The beginning (8 pages):** tap the stars and wonder · send your questions up · put down the rocks of earning · lift your hands and be picked up · sit 30 seconds in a breathing glow · ask, then listen for a minute · the dark place, with a sleeping mask (his word is "blindfold") · light one candle and the dark goes.
  - **The school of the Seven Spirits:** the adoption (the old parchment wiped clean, seven flames gather) · **the way in**: four "Step in" zooms through the outer court (body) into the inner court within (soul), where the seven lamps are already lit · the lampstand: tap each lamp to light it and read his line for that Spirit; lit lamps stay lit (`drawn:lamps`). The lamp colours (red Spirit of the Lord → violet Fear of the Lord) are the book's own colour key, and the page says they aren't his teaching · Spirit of the Lord (the chains break) · Wisdom & Understanding (the fog clears, then things get their names) · Counsel & Might (follow the sign, the boulder rolls away) · Knowledge & the Fear of the Lord (a field trip, then the glow you bring back) · unlearning (take off customs, culture and carnal stuff) · class is in you (seven lights become one white light).
  - **The four sons:** Imsety (weeds become flowers, then fruit) · Hapi (go to each neighbour under a cloud, then stand in a circle) · Duamutef (paint light, then look) · Qebehsenuef (visit or dwell), each linking to its stage · **Home**: the child walks up the path to the Father's house and the door opens.
  - 34 of his lines, all from public videos on the source list (*7 Spirits of God Excerpt*, *Esther & The Heavenly Empire*, *How to Pray*, *How to Pray Like Christ*, *Spiritual Warfare & Deliverance Course- Class 1*, *You're Trying Too Hard*, *Cave of Mystery: Body Soul Spirit*, *Kemetic Tuesday - 4 Sons of Heru & the Stages of Sonship*, *Ascension Codes*), each checked word for word against the captions with its start time. Rock, weed, costume and valley labels are marked as the book's own words; care notes and fact flags (Isaiah 11:2, Revelation 1:20 and 4:5, 2 Corinthians 3:17, Judges 15:14, Esther 2:9, Exodus 26:35) are on their pages.
  - Motion is transform and opacity (plus a few short frame-by-frame walks); with reduced motion on, every step jumps to its end state. The 30-second and one-minute timers still count in real time.
- Content rules: a page's `cards`, `practices` and `ready_when` lists may now be empty, but only when that section isn't in its `page.layout`.

## 0.48.0 — 2026-12-21
- New site-wide welcome: **"Let your mind wonder."** On a visitor's first load a modal slides up over the page (a native dialog: focus stays inside, Escape closes). It reminds people to come to sonship like a child looking up at the night sky: curious, asking questions, having fun with every step. Closing it slides it down into a slim bar fixed at the bottom of the screen, on every page; tapping the bar opens it again with another of his lines. Seen state is kept on this device only (`wonder:seen`).
  - The background is drawn in SVG (no image file): a vast starry sky with the Milky Way, twinkling stars, a shooting star, and the silhouette of a child on a hill, head tipped back, pointing up. The bar uses a thin strip of the same sky.
  - Motion uses only transform and opacity, so the browser composites it at the screen's full refresh rate (120 fps on 120 Hz displays). With reduced motion on, it simply fades and the stars hold still.
  - Six of his lines, each checked word for word against the captions with its start time: *How to Pray Like Christ - Mystical Prayer* (19:10, 19:54), *You're Trying Too Hard* (9:04), *How to Pray* (4:06) and *The 7 Heavens* (21:14, Yeshua's question "Why can't you enjoy this?", labelled as his telling). The loader now refuses welcome quotes that aren't public, confirmed and correctly timed.
  - The page reserves room at the bottom for the bar, and the floating music control and glossary pop-ups sit above it.
- Starter Pack log: the stats line now reads "Sessions logged: 1 · Days this fortnight: 1" (was "1 sessions · 1 days").

## 0.47.0 — 2026-12-19
- New public page: **🎒 Starter Pack** (`#/starter`), for people who are new. A "New here? Start here" tile now sits at the top of the home page (it shows "opened · revisit" once the page has been visited on this device), and the page is first in the "Beside the path" menu. Built from three public videos already on the source list (*Cave of Mystery: Body Soul Spirit*, *A Lifestyle of Immersion*, *You're Trying Too Hard*); 29 quotes, each checked word for word against the captions with its start time.
  - **You're three, not one:** a figure with three glowing layers; tap body, soul or spirit for its world, its court in the temple and the door it opens, or see all three. Fact check on 1 Thess 5:23 and Heb 4:12.
  - **The temple you are:** the outer, inner and innermost courts drawn as nested rooms (body, soul, spirit). Fact check on John 7:38.
  - **Filters: the web of nets:** a slider adds threads between the spirit's light and the world until it becomes a cinder-block wall; name your own filters (saved on this device as `starter:filters`).
  - **Three touches:** sort seven everyday moments into body, soul or spirit, after his seminar demonstration (labelled as written for this site).
  - **🧭 The triune exercise:** five timed steps (land in your body, notice your soul, turn toward your spirit, all three at once, come back), then a check-in saved to **My triune log** (`starter:triune`), shown as a 14-day grid of body / soul / spirit dots. Labelled as written for the site from his public teachings, not his course steps, with a pointer to his own triunion training.
  - Ten teaching cards as a path, three practices (triune check-in, three touches in a day, name one filter), signs it's growing, journal. Care note with grounding steps, 988 and findahelpline.com.

## 0.46.1 — 2026-12-19
- Economy of El walk: moving to the next step left the previous step's text on screen. The step panel now updates in place and the timer has its own wrapper.

## 0.46.0 — 2026-12-19
- New public page beside the path: **👑 The Economy of El** (`#/economy`), from his public seminar *The Economy of El - Imperial Keys for Financial Breakthrough* (`L1jvC-7Bruc`, added to the public-source list). 26 quotes, each checked word for word against the captions with its start time.
  - **Walk in, look around, thank him** (the practical illustration): his steps as a walk through an animated scene: somewhere quiet (timer), into the palace (doors open on a gold floor and the Father on the throne), look around (add what you see, or tap an idea), thank him as already given (each line rises), release the how (the "how" balloons float off), rest with him (timer). Each step carries the manifestation principle behind it. Everything thanked for goes into **My thank-you log** on this device, where you can mark "It showed up".
  - **The empire, at a glance** (emperor in rest, kings in joy, you and your assignment), **Chasing or resting** (coins run while you chase and gather when you rest), **Two ways money works** (Malachi 3, Luke 6:38, or both at once, with a fact check on tithes), **That, not how** (let go and the "how" cards fly off with the ravens), **This or that** (righteous or wicked wealth), his twelve teaching cards as a path, three practices, signs it's growing and a journal.
  - Care note first: his money stories are testimonies, not promises; not financial advice; don't quit work, skip bills, take on debt or spend money you don't have "in faith"; debt-help and crisis lines. Fact flags on Deuteronomy 32:8, the tithe passages, 1 Kings 17 and Proverbs 13:22.

## 0.45.2 — 2026-12-19
- Members, Accessing heaven: **a goat now hops up the ram's stair** in the artwork, one tread at a time, pauses at the top, turns round and hops back down, on a 16-second loop. It glows when the ram way is chosen. With reduced motion on, it just stands at the foot of the stair.

## 0.45.1 — 2026-12-19
- Warfare, the spinning shield: the person (or home) is now large (92 px, was showing at 26 px) and the rings are brighter with a soft glow. Cause: the "peel the layers" section reuses the `.w-ring` / `.w-core` class names and its later rules were overriding the shield; the shield's rules are now scoped under `.w-shield`. Shield is a bit bigger overall (260 px; 300 px around the home), with a smaller size on narrow phones.

## 0.45.0 — 2026-12-19
- Warfare, the spinning shield: a **ball of light now circles you (or your home)**, with a smaller one counter-orbiting. It drifts slowly before you start, and each ⚡ "Spin faster" tap speeds it up along with the rings.
- One more visual on each of the other side pages, built from that page's own cards and reusing their checked quotes:
  - **Heavens:** *Finish line, or starting line?* Flip the track and heaven moves from the end of the road to where you start.
  - **Immortality:** *Covered.* Mark the Passover doorpost, then let the shadow come: marked, it passes over.
  - **Demons:** *Some are made by us.* Add people sharing the same fear and a shape forms; "Think differently" dissolves it.
  - **Times:** *Two kinds of time.* A ticking chronos clock stills into one bright kairos moment.
  - **Warfare:** *Volume or authority?* Shouting louder doesn't move the shadow; speaking with authority sends it off.
- Motion respects reduced-motion settings.

## 0.44.0 — 2026-12-19
- Public pages: **the first video on every page now starts open** (stages 0–4 and every page beside the path). It's the first public video a visitor meets, in page order; the button can still hide it. Pure helper `src/pages/firstVideo.ts`, unit tested; checked that each of the 13 pages opens exactly one video, the first.
- Beside-the-path pages: the teaching cards are now a **path of glowing stones** (tap a stone or step along; opened cards stay lit on this device; "Show all cards" still lists them). Set per page with `page.sections.cards.style: "path"`.
- New visual sections, built only from what each page already teaches, reusing that page's checked quotes:
  - **Prayer:** *Pray in this manner* (three rings, innermost first: the Father, then heaven, then earth; tap a ring or let it flow outward) and *Reaching up, or being picked up* (a slider moves you from climbing a ladder to being lifted).
  - **Seeing:** *How it grew for him* (his seven steps as a lit timeline) and *Which ways happen for you?* (seven tiles with small moving pictures; mark the ones that already work for you, saved on this device).
  - **Tongues:** *Two gifts, one rhythm* (tongues and interpretation as overlapping circles, plus a one-minute-out, one-minute-in round with a wave) and *Aim it* (sparks drift without a focus and stream to your goal with one; the goal is never saved).
- Animations respect reduced motion; no newer CSS maths, so older phones get the same layout.

## 0.43.1 — 2026-12-19
- Healing home: the breathing affirmation now closes with "Ase. Let it settle." (was "Amen").

## 0.43.0 — 2026-12-19
- Healing: second half of the interactive facelift. Every Healing room is now interactive. Teaching text unchanged; everything saved stays on this device.
  - **🌅 Foundations:** the 12 teachings are a deck of cards to turn over (turned cards stay marked, or show all); the **three worlds** as tappable layers (made from, it's for, runs on); a **⚖️ power or authority?** sorter with eight cards from his examples and a score; the four principles of the mind as a **wheel**; the station teachings on a **📻 radio dial** you tune.
  - **🌿 Body:** today's work · rest · diet check-in shapes a **balance triangle** (a feeling, not a measurement); the chakras sit on a **figure** you tap, with **Descend** walking them crown to root (his descension order); **what fed me today** (the metaphysical diet as a tick grid) and a **water tally** with no target; fasting as a **length line** (under a day, past a day, over a week), each stop with its own 🩺 care line, plus a strong care note at the top (doctor first, never stop medicine, no long dry fasts); his 24-hour autophagy timing marked as his claim.
  - **📓 My practice:** a plant that grows as you tick the day's healing culture; a **before/after line chart** of the healing log with the average change; journal prompts as a **deck with shuffle**; his **blessing sealed** until seven days in a row (it can always be opened early).
  - Fix: the case-trainer emoji with skin tone showed as two glyphs on Windows; now plain.
  - New unit and interaction tests for streaks, balance, water, the sorter, the log chart, the flip deck and the blessing.

## 0.42.0 — 2026-12-19
- Healing (`#/healing`): first half of the interactive facelift. Teaching text is unchanged; everything saved stays on this device.
  - **Home:** the five rooms are now glowing doors that stay lit once visited ("You've opened 3 of 5 doors"); today's affirmation plays one line per breath inside a breathing ring (finishing ticks "I said it today"); a 14-day **garden** grows a seed, sprout, plant or flower for each day you practised.
  - **🧭 How to heal:** one question ("does the pain stay put or move?") picks the flowchart path; the path lights up step by step. New **🎯 case trainer**: five short practice scenarios with 2–3 questions each, a reason for every answer, retries and a first-try score. Labelled as written for the site from the Healer Course (not his words); every quote in them is checked against the course content; each ends with "see a doctor too". The healer's etiquette is a card deck (or show all); **🧹 clear the room** lets you tap away each "out"; the times to say no are cards.
  - **✋ Energy exercises:** a tile deck filtered by world (Natural, Soul, Spirit…), a player with step dots and an **energy ball that grows while the timer runs**, and **🎒 My session**: add exercises, reorder, and play them through in order.
  - Animations respect reduced-motion. New unit and interaction tests for the garden, session list, case scoring, clearing the room and the exercise filter.

## 0.41.1 — 2026-12-18
- Code tidy, no visible change: the ten new interactive members pages (Energies, Sons of Heru, Seven Spirits, Royal Family, Kingdom Within, Herbs, Crystals, Fabrics, Diet, Neteru) were 420–675 lines each. Each is now a short page file (70–100 lines) plus a folder of section modules (`src/members/<wing>/`, each under ~230 lines), matching the "keep modules small" rule in AGENTS.md. Rendered output checked byte-for-byte identical before and after.

## 0.41.0 — 2026-12-18
- Members: the last two wings are now interactive pages, so every members wing has its own visual page (teaching pages stay at `/N`, linked from each chapter-card map). Everything saved stays on this device.
  - **🍇 Diet, Energy & Purple Plates** (`#/members/diet`): what "diet" means (culture), the health trinity, a purple-plate builder (his view, fact check and safety kept apart), a daily water & rest tally with no targets, water and rest as taught, a fasting guide by length where every length carries its own 🩺 safety line, purple plates & BioGeometry with a fact check, the charging station. Care notes at the top and bottom: his spiritual teaching, not medical advice; check with a doctor before longer fasts, and dry fasting is dangerous.
  - **📜 Neteru Encyclopedia** (`#/members/neteru`): 71 drawn neter cards with search and filters (family, role, element, my neteru), the 🔊 pronunciation on every card, an entry panel with his view, Kemetic context and fact flags, "met / studying" saved on the device, the Deification of the Members on a tappable figure (Book of the Dead ch. 42), flashcards and a quiz.
- New pure helpers with unit tests: `dietStore`, `neteruStore`.

## 0.40.0 — 2026-12-18
- Members: the three practice-material wings are now interactive pages (teaching pages stay at `/N`, linked from each page's chapter-card map). Everything saved stays on this device; each page opens with a care note (his spiritual teaching, not medical advice; nothing here cures a disease).
  - **🌿 Herbs & Plants** (`#/members/herbs`): his stance up top (herbalism is "a course on its own" he hasn't taught), an illustrated finder of 35 plants by use and by Royal Family member / Spirit / neter, "my apothecary" (have / want), his oil numbers flagged against Tainio's chart, anointing places on a figure, incense, food plants, alcohol and mind-altering plants.
  - **💎 Crystals & Stones** (`#/members/crystals`): how they work (his view vs the fact check), a finder of 29 faceted stones by chakra colour, use and office, "my collection", a space checklist, metals, the crystalline body, stones in scripture (breastplate left unnamed, since its stones are debated).
  - **🧵 Fabrics & Garments** (`#/members/fabrics`): his fabric ranking as a ladder (his numbers, not measurements), a wardrobe check, bedding, the priests' garments on a tappable figure, the Royal Family's robes, white cloth, garments as spiritual pictures.
- New pure helpers with unit tests: `herbsStore`, `crystalsStore`, `fabricsStore`.

## 0.39.0 — 2026-12-18
- Members: the five study wings are now interactive pages (teaching pages stay at `/N`, linked from a chapter-card map on each page). Everything you save stays on this device.
  - **⚡ The Energies** (`#/members/energies`): three energies as animated rising flows, a frequency dial with today's raise/lower ticks, one tone at a time, 14 exercises filterable by world with a guided player and timer, "master all three" tubes; links to *Gathering the energies* instead of repeating it.
  - **🦅 The Four Sons of Heru** (`#/members/sons-of-heru`): the four canopic jars as a path through the stages and elements (links to the public stage pages), "where am I on the path?", walk one stage with timer, the Book of the Dead compass, organ practices (Khepra Ptah, labelled as guest).
  - **🌈 The Seven Spirits** (`#/members/seven-spirits`): tap-a-lamp menorah, colour prism, the school, an encounters tracker, a guided walk to the menorah, "run the seven".
  - **👑 The Royal Family & the Empire** (`#/members/royal-family`): creation stepper, tappable family tree, two-faces compare cards, the Empire of El, the restoration, your seat in the council, his impartation with timer, a quiz; links to *Royal Family across cultures*.
  - **🏰 The Kingdom Within & Creating Beings** (`#/members/kingdom-within`): three offices switch, inner democracy, an illustrated kingdom map, terraform checklist, kingdom vs empire, the ceiling quiz, beings gallery, the existing being workshop, guided practice.
- New pure helpers with unit tests: `energiesStore`, `heruStore`, `spiritsStore`, `royalStore`, `kingdomStore`.

## 0.38.1 — 2026-12-18
- Members Times and Warfare pages: "The full teaching" list was rendering as bulleted inline links with broken boxes. It's now a grid of numbered chapter cards (new `src/members/TeachingMap.tsx`, `.tmap` styles).

## 0.38.0 — 2026-12-18
- Members: **⏳ Times, Seasons & Prayer** is now an interactive page (`#/members/times-seasons`; teaching pages stay at `/N`): where time sits in the three worlds, "close a gap of time" (kairos and chronos bars meet as you walk the three steps), an illustrated dial of the eight watches with a live hand, what happened at his 24-hour gathering in each watch, your sleep and work hours shaded so you can see which watches fit your day and where to pray across a boundary, a week-of-watches tracker, the Mazzaroth wheel, under → with → above the principalities, Scorpio → Aquila, a guided "meet the twelve principalities", the nine stages of prayer as a stair (climb, then be picked up) with triunion above it, a triunion slider (100% → 300%) with both versions and a timer, practices and a map of the teaching. Saved on the device only.

## 0.37.0 — 2026-12-18
- New public page **⏳ Times & seasons** (`#/times`, beside the path): a live 24-hour dial of the four watches of the night and the hours of the day (tap a watch, mark the ones you keep), the twelve signs on a wheel with the Hebrew month and tribe that later tradition pairs with each (today's sign, your birth sign), and the Hebrew calendar computed on the device: today's Hebrew date, the feasts still to come (Leviticus 23 feasts, Hanukkah, Purim) with civil dates, and this year's new moons. Background text is scripture and history; six quotes from *Ascension Codes* checked against its captions. A Go further card points to the members Times, Seasons & Prayer wing.
- Spiritual warfare page: **Peel the layers** (what shows → what it might be → the strong man → the open door → who you are, plus wounded soul vs demon) and **Walk your home** (a floor plan to tap as you cleanse and anoint, home habits, "after guests").
- Demons & Nephilim page: **Under the umbrella** (tap each kind of being he files under "demon") and **Feed it or starve it** (a shadow that grows or shrinks with what you tick).
- Members: **⚔️ Spiritual Warfare** is now an interactive page (`#/members/warfare`; teaching pages stay at `#/members/warfare/N`): three worlds, the rank ladder with "where I operate from", five powers and the fears that block them, a step-by-step deliverance with a private log, cast out → invite in → shield, the tribes' ways of warfare, the Empire of Darkness, five exercises with timers, a quiz and a map of the teaching.
- The Hebrew calendar and Mazzaroth helpers moved to `src/core/` (members imports re-export them).

## 0.36.4 — 2026-12-18
- Spirit scene: tighter masks so only the smoke column and the pool surface lift (no ghost of the bowl rising).

## 0.36.3 — 2026-12-18
- Gathering the energies, spirit scene: the smoke and vapor now visibly rise. The old soft blobs blended into the painted smoke and were too faint to notice; now drifting copies of the painting's own smoke column and the pool's light lift and fade upward (three staggered layers each). Vapor shows from the start, not only after ticking.

## 0.36.2 — 2026-12-18
- Gathering the energies: the spirit scene's incense smoke now curls up from the bowl (with the vapor rising off the pool), and the natural scene has slow drifting fog over the orchard and moving light on the stream. All still under reduced motion.

## 0.36.1 — 2026-12-18
- Gathering the energies, soul scene: the astral planets he pairs with the chakras (crown → Jupiter, first eye → Saturn, throat → Venus, heart → Earth, solar plexus → Mars) now orbit their chakras on the painting, and each chakra's panel names its planet (sacral and root: "not named"). A note explains they're astral planets in natural terms. Orbits stop under reduced motion.

## 0.36.0 — 2026-12-18
- Members: **👑 Christhood** (`#/members/christhood`), interactive. Metatron's Cube drawn in code after his slide (Anu at the centre, Yeshua, YHWH, Thoth, Shango, Ninurta, Anansi): tap a member to meet them, the line to the centre lights, and meeting all seven lights the cube. **The path in**: 11 steps to mark as walked while a rainbow bar turns white (the transfiguration). Signs of Christhood to mark, a 12-question "Spot the Christhood" quiz, Christ figures, the thrones homework (journal), disagreements, care note and flags. All saved on the device only. New `ChristhoodPage.tsx`, `christStore.ts` (+ unit tests), a members tile and a Stage 4 "Go further" card.

## 0.35.3 — 2026-12-18
- Gathering the energies: the spirit scene's water vapor is now visible (it was too faint over the bright pool): larger, brighter mist blended with the painting, rising off the pool into the incense smoke.

## 0.35.2 — 2026-12-18
- Gathering the energies: new spirit painting (incense smoke rising from the altar of incense over a still pool of light). The page draws soft water vapor rising off the pool into the smoke, thicker as you tick the ways you gathered (still under reduced motion). Replaces the river scene and its drawn heart glow.

## 0.35.1 — 2026-12-18
- Timer music: smoother loop. The two copies now cross-fade over 12 s (was 8) on an equal-power curve, starting before the track's own fade-out. Measured on the file, the seam used to dip 4–7 dB below the song for about 5 s; now it stays within about 3 dB. Loudness unchanged (track ≈ −25 dBFS, default slider 40%).

## 0.35.0 — 2026-12-18
- Members: **⚡ Gathering the energies** (`#/members/energy`), an interactive page with a painted scene per world (`public/art/energy/`: orchard for the body, a prismatic figure under the cosmos for the soul, the innermost court's river of light for the spirit). Tick the ways you gathered today and the scene fills with light (`m:energy:ticks`, device only, kept two weeks). The soul scene shows all seven chakras, tappable; the spirit scene draws the heart's glow over the painting. How to gather, how it feels and a practice for each world, energy gatherers, a disagreements table, care note and flags. New `EnergyPage.tsx`, `energyStore.ts` (+ unit tests), a members tile and a Stage 3 "Go further" card.

## 0.34.0 — 2026-12-18
- "Go further" cards on every page beside the path. Prayer → Tongues, Stage 0, 🔒 Times, Seasons & Prayer · Tongues → Prayer, Stage 2, 🔒 Tongues · Seeing → Stage 3, Demons & Nephilim, 🔒 Presence · The heavens → Immortality, Stage 4, 🔒 Accessing heaven · Immortality → The heavens, Stage 4, 🔒 The Temple · Demons & Nephilim → Spiritual warfare, 🔒 Spiritual Warfare in depth. The "see the … page" sentences they replace are gone; the content test checks for them.

## 0.33.1 — 2026-12-18
- Spiritual warfare page: "Go further" cards at the end of the introduction: Demons & Nephilim (replaces the sentence pointing to it) and a 🔒 Members invite to the in-depth Spiritual Warfare study wing (`#/members/warfare`). The content test now covers focus pages too.

## 0.33.0 — 2026-12-18
- Stage intros: the "see … in the path menu" and "Mentorship students" sentences are now **"Go further" cards** at the end of each introduction (icon, title, one line, a 🔒 Members tag on members sections). Stage 0 → Prayer; 1 → Demons & Nephilim, Spiritual warfare, the nine parts of the self; 2 → Tongues & interpretation, Prayer; 3 → Seeing in the spirit, Demons & Nephilim, Spiritual warfare, Manifestation; 4 → The heavens, Immortality, Accessing heaven. New `src/features/golinks/GoLinks.tsx`, optional `intro.links_label` / `intro.links` in the content schema, and a content test that every card points to a real page.

## 0.32.2 — 2026-12-18
- Stage intros now point mentorship students to members sections: Stage 1 · Imsety → the nine parts of the self; Stage 3 · Duamutef → Manifestation; Stage 4 · Qebehsenuef → accessing heaven. Plain text lines only; no members content is shown publicly.

## 0.32.1 — 2026-12-17
- Manifestation: fixed garden cards at the "seed" stage being pinned over the top of the page (their class clashed with the journey's glowing seed). Stage classes are now `mf-st-*`. Tighter, responsive layout on phones: grids never overflow, step dots show icons only, long text wraps, the note box keeps its Add button beside it.

## 0.32.0 — 2026-12-17
- Members: **✨ Manifestation is now an interactive page** (`#/members/manifestation`, with its own tile among the interactive wings). A spirit → soul → body journey to tap through; a six-step **manifestation studio** (Decide · Behold · Capacity · Speak · Convince the soul · Release) with his teaching and words at each step, a capacity slider, an editable decree, a rest timer with the soft music, and a "Put it to work" hand-off; **My garden** of what you plant (seed → sprout → bloom, speak-again counter, notes on what you notice; device only, `m:manifest:garden`); a **"Why isn't it here yet?"** finder (his 12 reasons with what to try); a 19-card **practice deck** with step-through and timers; and a map of the 23 teaching pages (still at `#/members/manifestation/N`). Paid-course material is now included for this topic (Ahnrei's call). New `manifestStore` module with unit tests.

## 0.31.0 — 2026-12-17
- Members: new study wing **✨ Manifestation** (`#/members/manifestation`), from the vault master note (~80 notes): the three worlds, imagination as the workshop, faith as capacity and power as output, intent, decree and heka, beholding the blueprint, frequency and momentum, the soul convinced, supply, healing, why it fails, ethics, labelled Spalding and guest views, the practices, a disagreements table, safety note and fact flags. Paid-course-only lines left out. Three "Put it to work" starts.

## 0.30.3 — 2026-12-15
- Home banner: no entrance animation at all, so it's always fully visible the moment it appears (a browser that pauses animations had left it faded).

## 0.30.2 — 2026-12-15
- Home banner: appears in place with a soft fade instead of sliding down, so it's never drawn above the screen if a browser skips the animation.

## 0.30.1 — 2026-12-15
- Home page: once you scroll past Nelson's message card, the support banner slides in fixed at the top of the screen (and goes away again when the card is back in view). Its "Read his message" link scrolls back up to the card. Respects reduced motion.

## 0.30.0 — 2026-12-15
- **Soft background music on every timer:** "By the Waters" (528 Hz, Ahnrei's track) fades in when a timer starts and out when it pauses or ends; public practice sessions keep it playing from Begin to the end of the session. It loops seamlessly (two copies cross-fade over the track's own 8-second fade-out) and plays quietly by default (40%). A 🎵 control (on/off + volume, saved on the device) sits in the session dialog, beside the members' "Put it to work" timer, and floats bottom-left while any page timer runs. Web-ready copy in `public/audio/` (silence trimmed, 2-second fade-in, 128 kbps, 3.5 MB; only downloaded once a timer starts). CSP `media-src` is now `'self'`. Player in `src/core/music.ts`, unit tests in `tests/unit/music.test.ts`.

## 0.29.2 — 2026-12-14
- The support banner now sticks to the top of the screen while you scroll (solid background, a soft shadow, room for phone notches; dialogs and popups still sit above it). Smaller text on narrow phones.

## 0.29.1 — 2026-12-14
- Site-wide **support banner** under the top bar on every page except home (which has the full card): "Support Nelson's mission in Kenya, Cameroon & Pakistan." with **Donate on GoFundMe** (new tab), **Read his message** (home), and × to hide it on that device. Content in `content/site.json` → `ui.support_banner` (optional; delete it to remove the banner); component `src/layout/SupportBanner.tsx`.

## 0.29.0 — 2026-12-14
- Home page: a **message from Nelson** card under the welcome (his words as sent; preview with "Read his full message"), where the mission is (Kenya, Cameroon, Pakistan) and what it supports, a **Donate on GoFundMe** button (opens gofund.me in a new tab; the site handles no money), **Share** (the device share sheet, or copy the link), and **Hide** (saved per device; a later campaign shows again). Content in `content/stages/stage-0.json` → `page.sections.support`; component `src/features/support/SupportCard.tsx`.

## 0.28.1 — 2026-12-14
- Stage intros now point to the pages beside the path: Stage 0 → Prayer; Stage 1 → Demons & Nephilim and Spiritual warfare; Stage 2 → Prayer (beside Tongues); Stage 3 → Demons & Nephilim and Spiritual warfare (beside Seeing); Stage 4 → The heavens and Immortality.

## 0.28.0 — 2026-12-14
- New public page **🕊️ Demons & Nephilim** (`#/demons`, beside the path after Spiritual warfare, sea-green `--stage-8`): what "demon" covers (an umbrella word; lesser, not always evil; the kinds he names; entities made by collective belief; what they feed on; not people, not physical), the Nephilim with a clearly marked Genesis / Numbers / 1 Enoch background, 7 "Why you don't have to be afraid" flip cards with scripture checks, 2 practices (Set the fear down · Ask her instead of guessing), signs, journal and a care note covering anxiety and OCD. 23 caption-checked quotes, all from the public Warfare course. The Warfare page intro links to it.

## 0.27.0 — 2026-12-14
- Healing: new material from the embassy's in-person Healer Training (four 2026 sessions). Foundation: the Old Testament case against death, sin as being out of your identity, the childhood clue to your calling, "you can't die in alignment", imagination as the workshop, **Mother and Father energies** (Wuji, yin and yang, Taiji) and the three balances; three more "changing the station" cards. How to heal: the **four kinds of "demons"**, faith = capacity / power = output, demons leave by authority, three more yoke pictures, "turn yourself into a sponge", who heals easily, and less is more on the receiving end. Exercises: the **nostril test and balancing breath**, filling up in Mother's and the Father's presence, the receiving and releasing hands, the imaginary apple, "How did I train myself into this?", and an eyes-open tip for the ball of light. Body: chronic generational habits, water/salt/electrolytes, the healing temple, new chakra details and crown-first descension. Ten new fact flags, a longer care note, two journal prompts.

## 0.26.1 — 2026-12-12
- Nine parts: the wheel now sits at the top beside the detail panel on wide screens (and stays in view while you read), instead of centring low.

## 0.26.0 — 2026-12-12
- Members: new **The nine parts of the self** section (`#/members/nine`), linked from the members home. A wheel of the nine (khat, ka, ba, ib, shuyet, ren, akh, sahu, sekhem; colour by body / soul side / spirit side) with Egyptology, the Book of the Dead, his teaching and a practice for each part; his **move-awareness** practice (pick one part or hold two, guided steps, chiming stay timer, *My sessions* saved on the device); five Book of the Dead spells (25, 30B, 89, 92, 105) to speak line by line; flip cards comparing the Norse parts. Care note and fact flags. New `nineStore` module with unit tests; a11y test covers the page and a full practice.
- Dev tools: typescript-eslint 8.75.0 and vite 8.4.2 (matching the merged Dependabot PR #7).

## 0.25.0 — 2026-12-12
- Lint fix: renamed `useTpl` (a plain function, not a hook) to `tplOf` in the being workshop.
- Members: new interactive **Accessing heaven** section (`#/members/heaven`), linked from the members home. His four exercises as a guided journey: step in by faith, the eagle way, the ram way (climb heaven by heaven with a seven-heaven ladder and a stay timer) and the gates (gate, through, walkway, buildings, the building in the middle, with a place to describe each). Choose a destination, go, then save "what came" to *My journeys* (device only, with a count per way). Night-sky artwork follows you: the bands light up as you climb, the eagle's path glows, the gate opens and the middle building lights. Seven-heavens reference, focus advice, care note, fact flags, and a "Put it to work" start. Motion respects reduced-motion. New `heavenStore` module with unit tests; a11y test covers the page and a ram-way journey.

## 0.24.0 — 2026-12-10
- Kingdom Within wing, "Creating beings: step by step" page: **being workshop**. Start from six examples (Zach, Luminara, healing angel, Crimson, ball of light, partner-finder); design job/name/realm(s) with each realm's energy and caution, form or ball of light, personality, abilities; self-checks (ceiling, energy budget, calm for astral); three step lists (Summer W9, W13, Sep 2025) to tick through; then "My beings" roster with status (designed → made → blessed by Mother → sent to learn → released), fruit log and delete ("pull my energy back"). Saved on the device (`m:beings`). New optional `builder` on wings; `beingsStore.ts`, `BeingWorkshop.tsx`, `tests/unit/beings.test.ts`.

## 0.23.1 — 2026-12-10
- Mazzaroth wheel: house details now stack (label above, text full width) instead of a narrow side column.

## 0.23.0 — 2026-12-10
- Mazzaroth wheel: **Hebrew months**. The current Hebrew year's months (computed lunisolar calendar, leap years with Adar I/II) with civil start–end dates, numbered from Nisan, today's month highlighted and today's Hebrew date; tap a month to open its house. Each house shows its Hebrew month (traditional Sefer Yetzirah pairing; his Sivan–Zebulun note on Sivan). `hebrewCalendar.ts` + `tests/unit/hebrew-calendar.test.ts` (checked against Rosh Hashanah, Sukkot, Passover, Tisha B'Av and Hanukkah dates).

## 0.22.0 — 2026-12-10
- Times, Seasons & Prayer wing: **Mazzaroth wheel** on the Mazzaroth page. Twelve houses in a ring round Ophiuchus; each opens its dates, tribe, themes, Kemetic neter and cell salt (both SOTE runs' differences noted), with Aquila/Scorpio and Sivan notes. Today's house is ringed from the device date; "my birth house" saved on the device (`m:mz:birth`). New optional `wheel` on wings; `mazzaroth.ts`, `MazzarothWheel.tsx`, `tests/unit/mazzaroth.test.ts`.

## 0.21.0 — 2026-12-10
- Members wing **Times, Seasons & Prayer** (`#/members/times-seasons`, 16 sections) from the new master note: time and the three worlds, kairos/chronos, the eight watches, the 24-hour gathering, using the watches, the Mazzaroth's 12 houses, Ophiuchus and the center, governing time, the showbread, the 13-month calendar, ages and timing, the nine stages of prayer, union/triunion/baptisms, tongues through the watches, practices, disagreements. New optional `clock` on wings: a live **watch clock** on the first page (current watch from the device clock, minutes left, next watch). `watchClock.ts` + `WatchClock.tsx` + `tests/unit/watch-clock.test.ts`.

## 0.20.0 — 2026-12-10
- Public **Immortality** page (`#/immortality`, violet `--stage-7`, menu after The heavens). From *Immortality* (`LD9DYGQMtEI`, added to the allowlist) and *Pathways of Immortality* (`rZ0vPwSkliY`). New sections in `src/features/immortality/`: `courts` (the temple's three courts as three paths, with the Father's prophecy and a saved "which path" pick, `imm:path`), `reread` (10 flip cards: what many were taught vs his rereading, with a scripture/language check; `imm:reread`), `fragrance` (fear or dominion: list fears and hand each to love, with a meter; `imm:fears`). 12 cards, 3 practices (Come home · Behind the door · Trade fear for love), 38 caption-checked quotes, care note on medical care, grief and crisis lines. `immortalityStore.ts` + `tests/unit/immortality.test.ts`. Left out: body/fabric megahertz numbers, "your ailment is your fault", the pharma claim, the Jim Jones line, live-to-900.

## 0.19.0 — 2026-12-10
- Members area: **Divinity Chart** (`#/members/divinity`, card on the members home). A fill-in worksheet for the seven levels of being (Spirit/Primordial, Subconscious/Titan, Conscious/God, Quantum/Neter, Elemental/Giant, Cosmic/Celestial, Nature/Orisha), grouped spirit/soul/body. Each level: what it is, the question to ask, fields for what I am here, aspects, associated, Mother/Father/Son dimensions (tap candidate names to add), side impressions, and a dated revelation log. My chart table, copy-as-text, clear. Step-through of the October 2025 exercise, class examples, teaching notes. Answers stay on the device (`m:divinity`, `m:divinity:log`); `divinityStore.ts` + `tests/unit/divinity.test.ts`.

## 0.18.0 — 2026-12-10
- Members area: **The Royal Family across cultures** (`#/members/family`, card on the members home). A page per culture (26, grouped by region, `#/members/family/<id>`) with a flip card for each of the ten family roles: the culture's names on the front, who the role is and his teaching on the back; flip-all, prev/next culture, fact flags. The hub has "Follow one family member" (every culture's names for one role) and a "Who's who?" quiz. Data from the Royal Family Chart plus SOTE W9, Summer W8, the June 2026 workshop and the Mother teachings. New optional `cultures` field; `FamilyHub.tsx`, `CulturePage.tsx`; tests cover the hub, a culture and a missing culture.

## 0.17.0 — 2026-12-10
- **New public page: The heavens** (`#/heavens`), sky-blue accent (`--stage-6`), in "Beside the path" before Warfare. From the public 7 Heavens seminar (`ZN2sxU9Lf34`, added to the allowlist; title shortened). Two new interactive sections in `src/features/heavens/`: `heavens` (climb the seven heavens; pick a need to jump to the right one; "I've been here" familiarity map) and `storehouses` (four-gate compass; pick what's happening and it shows which storehouse to open or close). 11 cards, 3 practices (See from where you're seated · Sightsee one heaven · Speak to the right gate), 29 caption-checked quotes. The courts of heaven are left out on purpose.

## 0.16.0 — 2026-12-10
- Members area: new study wing **Spiritual Warfare** (`#/members/warfare`), the deeper treatment from all 7 course classes, the Advanced Warfare seminar, Dominion Codes, 7 Heavens and four more sources; 16 sections plus a disagreements page, with three "Put it to work" starts (self-deliverance, ask my rank, find my tribe's method).

## 0.15.1 — 2026-12-10
- Discernment flip cards: the front no longer shows through (mirrored) on the back. Faces are opaque and the turned-away face is hidden mid-flip.

## 0.15.0 — 2026-12-10
- **New public page: Spiritual warfare** (`#/warfare`), last in "Beside the path", gold accent (`--stage-5`). From the free 7-class Spiritual Warfare & Deliverance course (all 7 class videos added to the public allowlist, maintainer's call). 8 teaching cards, 3 practices (Scan the room · Water baptism · Self-deliverance), signs it's growing, journal and a strong care note (mental health first, crisis lines).
- **Five new interactive sections** in `src/features/warfare/`: `doors` (open-doors check with how to close each), `discern` (10 flip cards with score and best round), `armor` (tap to put on the six pieces; SVG figure lights up and names the gap; resets daily), `shield` (timed spinning-shield exercise with chime, speed-up and "around my home"), `rank` (rank ladder, what Holy Spirit said, faithful-in-little checklist, history). All saved on the device only; reduced-motion respected. 30 caption-checked quotes. Pure helpers in `warfareStore.ts` with tests.

## 0.14.1 — 2026-12-10
- Prayer menu emoji now uses a skin tone: 🙏🏾.

## 0.14.0 — 2026-12-10
- **New public page: Prayer** (`#/prayer`), first in the "Beside the path" menu. 11 cards (no begging, dialogue not monologue, be yourself, "do you have anything for me?", sitting in the presence, awareness not distance, the Lord's Prayer as a blueprint, start with what's given, being picked up, surrender, quality time often), 3 practices (Talk then listen · Sit in the presence · Let them pick you up), signs it's growing, journal and a care note. 21 caption-checked quotes. New public source: How to Pray Like Christ (`UHqnoxNXhoA`).

## 0.13.0 — 2026-12-10
- Members area: two new study wings, **The Royal Family & the Empire** (`#/members/royal-family`) and **The Kingdom Within & Creating Beings** (`#/members/kingdom-within`), each a master note a section per page with three "Put it to work" starts. Personal sections stripped; links to notes outside the members area shown as plain text.

## 0.12.2 — 2026-12-09
- **Path menu reworked for every screen size.** Stages and the pages beside the path are now two rows (no stray divider
  when they wrap). On screens up to 640px each row is a swipeable strip that opens scrolled to the current page, with
  soft fades at the edge that has more to see and snap scrolling. Pills grow to the 44px touch size, font scales with the
  screen, hover/focus/current states animate smoothly (off for reduced motion). The site name stays on one line and the top-bar buttons tighten on small phones.

## 0.12.1 — 2026-12-09
- Stage 0 safety line: "That’s always allowed" now adds ", however it will stop the encounter prematurely."

## 0.12.0 — 2026-12-09
- **New private Healing area** (`#/healing`), with its own 🔒 Healing button in the top bar and **its own password**, separate
  from the members area. Encrypted the same way (AES-256-GCM, PBKDF2-SHA-256 600k) in `src/healing/vault.enc.json`; the repo
  holds no readable healing text and no password.
- Five rooms: the healer's foundation (incl. a four-principles picker), how to heal (the flowchart as an injury / oppression
  step-through, notes, etiquette, outs and when to say no), energy exercises (13, each with steps, a step-by-step guide, a
  chiming timer and "I did this today"), body, chakras and diet (a chakra explorer), and my healing practice (a daily
  healing-culture checklist with a week view, a 1–10 before/after healing log, journal, inspiration, the blessing, reading).
  Everything a visitor saves stays on the device.
- `Gate` now takes optional texts and an unlock function, so both areas share one sign-in component.
  `scripts/seal-members.mjs` takes an optional output path.
- Tests: `tests/unit/healing.test.ts` (routes, storage helpers) and `tests/healing-a11y.test.tsx` (gate and every room under
  axe, the flow, the log), with made-up content in `tests/fixtures/healing-sample.ts`.

## 0.11.0 — 2026-12-05
- **New public page: Seeing in the spirit** (`#/seeing`), linked from the path menu and from Stage 3. What it's like and the
  ways it shows up: it grows in stages, start in the dark, first light and colour, peripheral sight, **seeing in memory**
  (the instant replay), feeling and sensing, awareness not imagination, the inner eye, dreams and visions, knowing, and
  "AR rather than VR". Three practices (Sit in the dark, Replay the moment, Honor what already works), signs it's growing,
  a journal and a care note (including an eye-health line). 20 caption-checked quotes.
- New public source: *Early Life of a Seer* (QYlGc_jeaM0).

## 0.10.3 — 2026-12-05
- Neteru pronunciations use Windows' built-in "Zira" voice first (starts instantly, works offline); other devices still pick their own soft female voice.

## 0.10.2 — 2026-12-05
- Neteru pronunciations: the voice now reads whole words (e.g. "Sekmet", "Ahmen") instead of hyphenated syllables, which
  some voices spelled out letter by letter. It now prefers a soft female voice (natural Aria/Jenny, Samantha, Google US
  English, Zira…), slightly slower and quieter. Speech no longer stops when the button switches to "Stop".

## 0.10.1 — 2026-12-05
- **Members: Neteru Encyclopedia pronunciations.** Every one of the 71 entries has a 🔊 "Hear it" button and a written
  respelling. It's audio only: the browser's own speech voice reads the respelling (no files, no video player). If a
  browser has no speech voice, only the respelling shows.

## 0.10.0 — 2026-12-05
- **Hear him say it:** a 🔊 button beside each Kemetic word plays the few seconds of a public video where Nelson says it
  (Kemet, neter/neteru, Heru, Set, Smai Tawi, the four Sons and each one, Tehuti, Amen/Ra/Ptah), with a rough respelling.
  It's in the tap-to-explain box and beside the stage names (Imsety, Hapi, Duamutef, Qebehsenuef). Clips are timed from
  the transcripts, use the same public-video allowlist, and play in the privacy-enhanced player only after a tap.
- **More space between bullet points** across the public pages and the members area, so lists are easier to read.
- Stage 0: the "You're Trying Too Hard" video is open by default. The a11y test skips third-party frames.

## 0.9.0 — 2026-12-05
- **New public page: Tongues & interpretation** (`#/tongues`), linked from the path menu on every stage and from Stage 2.
  Receiving the gift (intimacy, not technique), letting it grow, aiming it, interpretation as the other half, asking for
  interpretation too, and talk-then-listen. Eight teaching cards, three guided practices (Ask to receive, Tongues with a
  goal, Listen for the interpretation), signs it's growing, a journal and a care note. Public videos only; all 18 quotes
  checked word for word against the captions, with start times.
- Content can now include focus pages beside the path (`content/focus/*.json`): same parts and checks as a stage.
- The top bar no longer shows the "Preview" label.

## 0.8.0 — 2026-12-05
- **Members: six study wings**, each a master note shown one section per page (`#/members/<wing>/<n>`, so Back works):
  The Energies, The Four Sons of Heru, Herbs & Plants, Crystals & Stones, Fabrics & Garments, Diet, Energy & Purple
  Plates (with its care note), and the Neteru Encyclopedia (his entries plus labelled added context). Course material is
  left out. The Energies and the Sons of Heru have "Put it to work" sessions.
- **Pagination everywhere it helps:** a section pager (previous / next / jump list) on every wing and full note; long
  tables get a search box and 10 rows a page; long lists 10 items a page; sections with many entries (the neteru)
  become a searchable directory, 6 entries a page; the full-notes list on the members home is paged too.
- Links between notes now open the right wing, and in-note links jump to the right page.

## 0.7.0 — 2026-12-05
- **Members: The Temple.** A floor plan you can explore (the three courts and their furniture), the courts side by side,
  each court in depth, "where do I function from?", his guided walk through the temple (step by step, with a 2-minute
  stay timer and notes for each court), all the benefits by theme, practices, traditions and fact flags. "Put it to work"
  sessions start from the throne or any court. Course material (the Altars Course and the School courses) is left out.
- Five more full notes: The Temple (without course material), The Temple: Realms & Functions, Energies of the 3 Worlds,
  Understanding Altars & Ritual, and Cave of Mystery: The Temple (2022).
- **Every timer now chimes when it ends.** A new `useChimeTimer` hook unlocks sound when you press start, so the tone can
  play (browsers block audio until a tap). Used by the "Put it to work" timers, "Try them on" and the temple walk.

## 0.6.0 — 2026-12-05
- **Members: "Put it to work."** A guided four-step session for acting on an intention the way he teaches it:
  **Intend** (speak it) → **Tongues with that aim** (timer, the intention kept in view) → **Be still and interpret**
  (listening timer, "what came?", discerning of spirits) → **Release**. Sessions save to "My sessions" on this device.
  Started from every page in the wing: placing something in your presence, each of the Seven Spirits, carrying the
  anointing, asking the Father, Mom or Yeshua about glory, each face, each ring, and the aims on the Tongues page.
- **Members: Tongues & Interpretation page** (the gift, receiving it, levels, aims, praying from a Spirit, face or mix,
  talk-then-listen, the watches, ministry, when it isn't needed) plus three more full notes: Tongues, How to Pray in
  Tongues and Secrets of the Prophetic.

## 0.5.0 — 2026-12-05
- **Members area** at `#/members`, reached from a new 🔒 Members button in the top bar. Password protected: the members
  content is encrypted (AES-256-GCM, key from the password via PBKDF2-SHA-256, 600,000 rounds) and only unlocked in the
  visitor's browser. The repo holds only the encrypted file (`src/members/vault.enc.json`); the password is never stored.
- First members wing: **Presence · Anointing · Glory** (three-rings explorer, side-by-side table, "my three rings"
  worksheet; presence size slider and fill picker; Seven Spirits picker; priest → king → emperor ladder; glory trust
  tracker) and **the Eight Faces** (face wheel, "which face do I need?" finder across all eight, timed "try them on",
  "my order"), with a study page for each face and the 13 full master notes.
- Members text is rendered from a safe tree (whitelisted tags only, never HTML strings). Worksheets save on this device only.
- `scripts/seal-members.mjs` re-encrypts the members content (to update it or change the password).
- Glossary: removed a useless initial assignment.
- Tooling: `@eslint/js` stays on 9 to match ESLint 9; Dependabot now skips major ESLint, `@eslint/js` and TypeScript
  updates until typescript-eslint supports them.

## 0.4.1 — 2026-12-05
- Stage 3: the angel tag practice moved out of the public site (planned for the members area).
- README rewritten for visitors (the path, what to expect, the planned members area); developer notes moved to `docs/DEVELOPING.md`.

## 0.4.0 — 2026-12-05
- **Stages 2–4 are open:** Hapi (advocacy and community), Duamutef (energy, creativity and seeing, with a care note) and
  Qebehsenuef (purity and dwelling above). Each has six teaching cards, four practices, ready-when checks and journal prompts.
  All 48 new quotes are checked word-for-word against the videos' captions, with start times. 16 public videos added to the allowlist.
- Nine new glossary terms (Hapi, Duamutef, Qebehsenuef, Tehuti, Amen/Ra/Ptah, Perichoresis, discerning of spirits, interpretation, angels).
- **Rebuilt in React 19 + TypeScript with Vite.** One component per feature, a section registry, shared contexts, typed content,
  hash routing (`#/stage-2`) and one lazily loaded chunk per stage. Adding a stage is now one JSON file and a menu label.
- **Security:** CSP moved to `csp.ts` and added at build (now also `upgrade-insecure-requests`, no `media`/`worker`); lint bans on HTML strings,
  `eval` and network calls; sandboxed video frames; shape-checked storage; exact versions, no install scripts, `npm audit`, Dependabot for npm,
  and GitHub Actions pinned to commit SHAs. CI publishes to Pages with least-privilege permissions.
- **Accessibility:** the practice session is now a native modal dialog (focus stays inside, background inert, Escape asks first, focus returns);
  "End now?" is an on-screen choice instead of a browser popup; time-up is announced; focus moves to the heading on navigation; every input is labelled;
  "coming soon" menu labels now meet contrast; axe-core runs on every stage in CI.
- `stage-1/` now redirects to `#/stage-1`.

## 0.3.2 — 2026-12-05
- Licensed the **code** under MIT (`LICENSE`). Content in `content/` is excluded: Nelson J. Castille's quotes and videos remain his, and the guide text is all rights reserved for now (`content/NOTICE.md`).

## 0.3.1 — 2026-12-05
- Added the **nine-fruit tracker** to Stage 1.

## 0.3.0 — 2026-12-05
- Added **Stage 1 · Imsety**, page layouts from JSON, the path menu and per-stage accent colours.

## 0.2.0 — 2026-12-04
- Restructured into a modular, dependency-free codebase with schemas, an allowlist guard, a safety scan, unit tests and CI.

## 0.1.0 — 2026-12-04
- First preview: Stage 0 "Come home" as a single page.
