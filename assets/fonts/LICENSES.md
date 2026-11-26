# Font licences (Art Direction v2)

All four files are licensed under the **SIL Open Font License, Version 1.1** (full text below). They are
self-hosted, latin subset only, and not sold on their own. None of the three families declares a
Reserved Font Name, so the two instanced Newsreader files may keep the name "Newsreader" (OFL
condition 3 applies only to Reserved Font Names). These four files are the only
fonts in `/assets/fonts/`; the Week 3 integration gate removed Inter, Space Grotesk and their old
`LICENSE.md` (ART-DIRECTION.md 16.3).

| File | Family | Axes in file | KB | Licence | Copyright | Source | Modified? | SHA-256 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `newsreader-opsz48-latin-wght.woff2` | Newsreader (roman), Production Type | `wght` 300–600; `opsz` pinned at 48 | 53.5 | SIL OFL 1.1 | Copyright 2020 The Newsreader Project Authors (https://github.com/productiontype/Newsreader) | npm `@fontsource-variable/newsreader@5.3.0`, `files/newsreader-latin-opsz-normal.woff2` | Yes: instanced with fontTools `varLib.instancer` (`opsz=48`, `wght=300:600`) | `330eea0d409739db3af4a591596a76ac9ed6e0adeb9a30b96fc6ab294908f51a` |
| `newsreader-opsz48-latin-italic-400.woff2` | Newsreader (italic) | static 400; `opsz` pinned at 48 | 24.6 | SIL OFL 1.1 | same | same package, `files/newsreader-latin-opsz-italic.woff2` | Yes: instanced (`opsz=48`, `wght=400`) | `25cda141802ea0796cfc11133d15da18c1053d19c07441f511f7ac3010cde7b7` |
| `libre-franklin-latin-wght.woff2` | Libre Franklin (roman), Impallari Type | `wght` 100–900 | 29.3 | SIL OFL 1.1 | Copyright 2020 The Libre Franklin Project Authors (https://github.com/googlefonts/Libre-Franklin) | npm `@fontsource-variable/libre-franklin@5.3.0`, `files/libre-franklin-latin-wght-normal.woff2` | No (renamed only) | `52e605852c72cc2df1473df1fb7f26a3a0be58e31835bc8f33f29b1918c82cbd` |
| `ibm-plex-mono-latin-400.woff2` | IBM Plex Mono Regular, IBM | static 400 | 14.7 | SIL OFL 1.1 | Copyright 2017 IBM Corp. All rights reserved. | npm `@fontsource/ibm-plex-mono@5.3.0`, `files/ibm-plex-mono-latin-400-normal.woff2` | No (renamed only) | `08949f728dc52d528e69b1667d15c89a5686a4ee9a296ff90983985f99c380f7` |

Total: 122.1 KB (budget about 150 KB). Preload the Newsreader roman and the Franklin files only.

Coverage note: the latin subsets contain `– — ’ “ ” · × ½ − °` but **not** `→` (U+2192), `↗` (U+2197) or
`▾`. Draw arrows and chevrons with `icon()` in `src/components/ui.mjs`; never type them. Libre Franklin
has no `tnum` feature: set aligned numbers in Newsreader (`font-variant-numeric: tabular-nums`) or
IBM Plex Mono.

## Regenerating the Newsreader instances

The stock `opsz` 18 cut looks clumsy at display sizes and the full optical-size variable file is about
132 KB per style, which is why the axis is pinned. In a temporary folder:

```sh
npm pack @fontsource-variable/newsreader@5.3.0 && tar xzf fontsource-variable-newsreader-5.3.0.tgz
python3 -m venv v && v/bin/pip install fonttools brotli
v/bin/python - <<'PY'
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer as I
f = 'package/files/'
t = I.instantiateVariableFont(TTFont(f + 'newsreader-latin-opsz-normal.woff2'), {'opsz': 48, 'wght': (300, 600)})
t.flavor = 'woff2'; t.save('newsreader-opsz48-latin-wght.woff2')
t = I.instantiateVariableFont(TTFont(f + 'newsreader-latin-opsz-italic.woff2'), {'opsz': 48, 'wght': 400})
t.flavor = 'woff2'; t.save('newsreader-opsz48-latin-italic-400.woff2')
PY
```

The other two files are taken as-is from their npm packages (`npm pack @fontsource-variable/libre-franklin@5.3.0`,
`npm pack @fontsource/ibm-plex-mono@5.3.0`). Check that the first four bytes of every file read `wOF2`.

## Metric-matched fallbacks

Computed from these files against local Georgia, Arial and Courier New (ART-DIRECTION.md 5.3):
Newsreader → Georgia `size-adjust: 97.4%; ascent-override: 75.5%; descent-override: 27.2%`;
Libre Franklin → Arial `104.9% / 92.1% / 23.4%`; IBM Plex Mono → Courier New `100% / 102.5% / 27.5%`;
`line-gap-override: 0%` for all three.

---

## SIL OPEN FONT LICENSE Version 1.1 (applies to all four files)

```

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```
