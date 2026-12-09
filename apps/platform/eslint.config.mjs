import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { createEslintConfig } from '../../eslint.config.mjs';

export default createEslintConfig({ nextVitals, nextTs });
