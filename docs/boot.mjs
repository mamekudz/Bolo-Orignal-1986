import {RegisterSite} from './vendor/service-worker.mjs';
try { const url=await RegisterSite(new URL('./',import.meta.url),"2.9.1-aba7fb89-d22e-439d-9e8b-c75173eed503");url.search=location.search;url.hash=location.hash;location.replace(url); }catch { document.body.textContent='Unable to start this release. Reload to retry.'; }
