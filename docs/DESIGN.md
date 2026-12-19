# Design notes

## Direction

Second Hand sells used goods collected by time travellers. The name means both pre-owned and the hand of a clock, and the clock shapes the interface.

- **The dial is the idea.** The shop opens on a large year, a floating relic and a clock dial. Dragging the dial moves through about 3,500 years and filters the shop by era, so the showpiece is also a working control.
- **Loud colour, real objects.** Old things usually get parchment and sepia. I went the other way: one flat, bright colour per era, with museum photographs cut out and set slightly too big for their tiles.
- **Type that moves.** The year is set in Anybody, a font with adjustable width. The numerals squeeze while you travel and spread out when you arrive.
- **Variants that fit the story.** Instead of a size or colour, you choose when the relic was collected: dug up, mid-life or the day it was made.
- **Checkout drops the act.** It is white, plain and quiet, with one green button. People should not have to decode a joke while paying.

## Key decisions and trade-offs

| Decision | Why | What it costs |
| --- | --- | --- |
| The dial fills most of the first screen | It makes the shop memorable and explains it at a glance | Products start further down. Search and filters sit right below it, and stay on screen as you scroll |
| Choosing a version opens a sheet, with no product page | Adding to the bag takes two taps and you keep your place | There is less room for detail about each relic |
| Every total comes from one function | The bag, coupons, checkout and receipt cannot disagree | None worth noting |
| Delivery is judged before the coupon | Applying a coupon never takes free delivery away | Some discounted orders under ₹1,000 still ship free |
| A coupon pauses when the bag gets too small, instead of disappearing | The shopper sees what to add, and it resumes by itself | One more state to explain |
| The bag empties as soon as payment succeeds | Going Back cannot place the same order twice | The success screen has to keep its own copy of the order |
| Card details stay in memory only | They are never written to storage, even in a demo | A refresh during checkout clears the form |
| Native dropdowns for filters | They work well with touch, keyboards and screen readers | They can't be styled as freely |
| Photos are processed once and stored in the repo | The site never waits on a museum's server | Adding a relic means running a script |

## With more time

- **Test with real people,** starting with whether first-time visitors realise the dial filters the shop.
- **A page for each relic,** with zoom, its real history and a link that can be shared.
- **Show the three versions properly.** They share one photo with a colour adjustment, and only in the sheet. Each deserves its own image.
- **Load less.** All five screens arrive together in one script of about 170 KB compressed, and every screen size gets the same image files. I would split the code by screen and serve smaller images to phones.
- **Finish addresses.** You can add and choose them, but not edit or delete them.
- **Test more browsers.** The automated tests run in Chromium only. I would add Safari and Firefox.
