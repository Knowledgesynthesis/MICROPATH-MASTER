import type { Domain } from './types';
import { DOMAIN as found } from './domains/found';
import { DOMAIN as stain } from './domains/stain';
import { DOMAIN as plate } from './domains/plate';
import { DOMAIN as gpos } from './domains/gpos';
import { DOMAIN as gneg } from './domains/gneg';
import { DOMAIN as myco } from './domains/myco';
import { DOMAIN as fungi } from './domains/fungi';
import { DOMAIN as para } from './domains/para';
import { DOMAIN as viro } from './domains/viro';
import { DOMAIN as molec } from './domains/molec';
import { DOMAIN as ast } from './domains/ast';
import { DOMAIN as clin } from './domains/clin';
import { DOMAIN as ipc } from './domains/ipc';

export const DOMAINS: Domain[] = [found, stain, plate, gpos, gneg, myco, fungi, para, viro, molec, ast, clin, ipc];
export const ALL_SOURCES = DOMAINS.flatMap((d) => d.sources);
export const ALL_NOT_CONFIRMED = DOMAINS.flatMap((d) => d.notConfirmed);
