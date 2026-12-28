import { defineDocsConfig } from '@elcoosp/docs-toolkit/config';
import { defineBloodDocs } from '@elcoosp/blood-docs/config';
import config from './src/blood.config.json' with { type: 'json' };

export default await defineBloodDocs(defineDocsConfig, config);
