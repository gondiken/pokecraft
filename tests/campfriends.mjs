// Overnight 2026-12-05/06: the pure rules of campfriends.js (the Camp fills up). `node tests/campfriends.mjs`
import assert from 'node:assert/strict';
import { addCampFriend, CAMP_FRIENDS, friendsHome, isRescued, rescue } from '../src/campfriends.js';

const n0 = CAMP_FRIENDS.length;
addCampFriend({ id: 'testmole', key: 'pw:wobble:test:mole', species: 'rattlepup', name: 'Testy', spot: [9, 3] });
assert.throws(() => addCampFriend({ id: 'testmole', key: 'x', species: 'y' }), /twice/);
assert.throws(() => addCampFriend({ id: 'nokey' }), /needed/);
const saves = [], joins = [], cheers = [];
const game = { beaten: [], save: now => saves.push(now), ui: { celebrate: (a, b) => cheers.push(a) } };
assert.equal(isRescued(game.beaten, 'testmole'), false);
assert.equal(rescue(game, 'testmole', { join: f => joins.push(f.id) }), true);
assert.deepEqual(game.beaten, ['pw:wobble:test:mole']);
assert.deepEqual(saves, [true]);
assert.deepEqual(joins, []); // (not a join friend)
assert.deepEqual(cheers, ['Testy is free!']);
assert.equal(rescue(game, 'testmole'), false); // (a second time does nothing)
assert.deepEqual(saves, [true]);
addCampFriend({ id: 'testjoin', key: 'pw:wobble:test:join', species: 'rattlepup', join: true });
rescue(game, 'testjoin', { join: f => joins.push(f.id) });
assert.deepEqual(joins, ['testjoin']);
assert.deepEqual(friendsHome(game.beaten).map(f => f.id), ['testmole', 'testjoin']);
assert.equal(CAMP_FRIENDS.length, n0 + 2);
console.log('campfriends: all checks passed');
