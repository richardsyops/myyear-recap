import {defineConfig} from "@playwright/test";
export default defineConfig({testDir:"./tests/e2e",fullyParallel:true,reporter:"list",use:{baseURL:"http://127.0.0.1:4173",browserName:"chromium"},webServer:{command:"node scripts/serve.mjs dist",url:"http://127.0.0.1:4173",reuseExistingServer:!process.env.CI,timeout:30000}});
