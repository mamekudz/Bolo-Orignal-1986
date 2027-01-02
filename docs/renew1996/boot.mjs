import {RegisterSite} from './vendor/service-worker.mjs';
try { const url=await RegisterSite(new URL('./',import.meta.url),"1.12.0-384b2107-3fcb-4a56-aada-dff340d16ea4");url.search=location.search;url.hash=location.hash;location.replace(url); }catch { document.body.textContent='Unable to start this release. Reload to retry.'; }
