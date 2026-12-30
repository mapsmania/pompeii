// Registry: the core builds, collides with and places the player using whatever is listed here.
// To add a landmark: create landmarks/<name>.js (see theatre.js), import it and add it to the list.
import * as amphitheatre from './amphitheatre.js';
import * as forum from './forum.js';
import * as theatre from './theatre.js';
import * as vettii from './vettii.js';
import * as macellum from './macellum.js';
// a module exports build() to replace the generic building, or decorate() to add detail to it
export const landmarks=[amphitheatre,forum,theatre,vettii,macellum];
export const byId=new Map(landmarks.filter(l=>l.build).map(l=>[l.id,l]));
export const decorators=new Map(landmarks.filter(l=>l.decorate).map(l=>[l.id,l]));
