# homr-web, as changed by the Ilya project

This folder holds the source of the browser port of homr that Ilya reads a
scanned score with, and the package built from it,
`homr-web-0.2.0-ilya.17.tgz`. Ilya's `apps/web/package.json` depends on that
file.

It is a changed copy of homr-web 0.2.0, <https://github.com/jymen/homr-web>,
at upstream commit `cb333a597ad31993d8e60a60e1279c04115533e0` (`cb333a5`). It
is not a release by homr-web's author. The changes let it read with homr's
model 465 and with the code of homr's main branch at commit `560ca5c`. In
seven places it departs from homr main: it does not regroup the staffs of a
page in a way that splits a system homr detected (`CHANGES-ilya.md`, section
0.2.0-ilya.3); a system that leaves out the voice's staff gives the voice
rests and keeps the piano in its own parts; a clef read inside a chord of
notes is written as a clef (section 0.2.0-ilya.4); a piano whose brace
homr did not find is joined into its grand staff (section 0.2.0-ilya.5); and
on a page that prints the voice above the piano and whose staffs repeat with
no period, the systems are kept as detected (section 0.2.0-ilya.6); and on
such a page a system read as a grand staff over a single staff is regrouped
as voice over piano (section 0.2.0-ilya.7); and a rest that lasts 0 is
left out, where homr main loses the page to it (section 0.2.0-ilya.8). It also reads a page in less
memory: segnet one tile at a time, and released before the transformer opens
(section 0.2.0-ilya.9), and off WebGPU it loads onnxruntime's plain WebAssembly build (section 0.2.0-ilya.10). A staff whose crop an
overlapping neighbour leaves with no height ignores that neighbour, where
homr main loses the page (section 0.2.0-ilya.12). A piano detected apart
from the voices above it is joined to them, and a system with fewer voices
keeps its piano with the piano (section 0.2.0-ilya.14). The pieces of a
system that homr detected apart are joined where the page prints the line at
their left edge, and no chorus is cut in two to make a page repeat (section
0.2.0-ilya.15). A voice that homr joined to the upper staff of
its piano, because it missed the lower one, is the voice again (section
0.2.0-ilya.16). The dark table beside a photographed page is not the line at the
left edge (section 0.2.0-ilya.17). `CHANGES-ilya.md` lists
every changed file and the homr code each follows.

homr and homr-web are licensed under the GNU Affero General Public License
version 3 (`LICENSE`, `NOTICE`). This folder is the source of the changed
copy that the licence asks to be offered with it. It is not part of the pnpm
workspace, and none of its code is used anywhere else in this repository.

The port's tests (`test/`, 22 MB of fixtures) are not copied here: the
package builds without them. The upstream tests are in homr-web's
repository at `cb333a5`.

## Rebuild the package

From this folder, with Node 22 or later:

1. `npm ci`
2. `npm run build`
3. `npm pack`

The third command writes `homr-web-0.2.0-ilya.17.tgz` here. After a rebuild,
run `pnpm install` at the repository root so the lockfile records the new
file's integrity.
