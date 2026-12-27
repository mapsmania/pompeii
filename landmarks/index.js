// Registry: the core builds, collides with and places the player using whatever is listed here.
// To add a landmark: create landmarks/<name>.js (see theatre.js), import it and add it to the list.
import * as amphitheatre from './amphitheatre.js';
import * as forum from './forum.js';
import * as theatre from './theatre.js';
import * as vettii from './vettii.js';
export const landmarks=[amphitheatre,forum,theatre,vettii];
export const byId=new Map(landmarks.map(l=>[l.id,l]));
