/** pdf.js's worker, in its legacy build, behind the two functions that build leaves out (`pdf-shims.ts`). It starts itself on import. */
import './pdf-shims';
import 'pdfjs-dist/legacy/build/pdf.worker.mjs';
