import {RegisterSite} from './vendor/service-worker.mjs';
try { const url=await RegisterSite(new URL('./',import.meta.url),"2.9.0-b8103503-eb03-4072-8419-ba11b82c81e2");url.search=location.search;url.hash=location.hash;location.replace(url); }catch { document.body.textContent='Unable to start this release. Reload to retry.'; }
