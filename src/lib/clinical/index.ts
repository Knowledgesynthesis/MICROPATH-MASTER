import type { SelfTest } from './types';
import { TESTS as found } from './found';
import { TESTS as stain } from './stain';
import { TESTS as plate } from './plate';
import { TESTS as gpos } from './gpos';
import { TESTS as gneg } from './gneg';
import { TESTS as myco } from './myco';
import { TESTS as fungi } from './fungi';
import { TESTS as para } from './para';
import { TESTS as viro } from './viro';
import { TESTS as molec } from './molec';
import { TESTS as ast } from './ast';
import { TESTS as clin } from './clin';
import { TESTS as ipc } from './ipc';

export type { SelfTest };
/** Hand-worked numbers every formula must reproduce; run by scripts/check-content.ts before each build. */
export const SELF_TESTS: SelfTest[] = [...found, ...stain, ...plate, ...gpos, ...gneg, ...myco, ...fungi, ...para, ...viro, ...molec, ...ast, ...clin, ...ipc];
