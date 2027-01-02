import {RegisterSite} from './vendor/service-worker.mjs';
try { const url=await RegisterSite(new URL('./',import.meta.url),"1.12.1-be24ae36-f0b4-4941-afcb-34ea4eb5fbd1");url.search=location.search;url.hash=location.hash;location.replace(url); }catch { document.body.textContent='Unable to start this release. Reload to retry.'; }
