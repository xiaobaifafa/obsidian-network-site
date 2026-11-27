import { readSiteConfig } from '../utils/site-config'

export default defineEventHandler(async () => readSiteConfig())
