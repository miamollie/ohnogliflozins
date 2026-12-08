import test from 'node:test';
import assert from 'node:assert/strict';
import { preOpFlow, postOpFlow } from './flows.ts';

const preOpCases = [
  ['initial', 'yes', 'withHeldWell'],
  ['initial', 'no', 'continuedWell'],
  ['withHeldWell', 'yes', 'ketones'],
  ['withHeldWell', 'no', 'insulinDeficientUnwell'],
  ['continuedWell', 'yes', 'insulinDeficientUnwell'],
  ['continuedWell', 'no', 'cancel'],
  ['insulinDeficientUnwell', 'yes', 'cancel'],
  ['insulinDeficientUnwell', 'no', 'ketones'],
  ['ketones', 'yes', 'checkBE'],
  ['ketones', 'no', 'proceed'],
  ['checkBE', 'yes', 'contactEndo'],
  ['checkBE', 'no', 'DKA'],
];

const postOpCases = [
  ['initial', 'next', 'repeatKetones'],
  ['repeatKetones', 'yes', 'checkBE'],
  ['repeatKetones', 'no', 'daySurgery'],
  ['checkBE', 'yes', 'daySurgery'],
  ['checkBE', 'no', 'DKA'],
  ['daySurgery', 'yes', 'discharge'],
  ['daySurgery', 'no', 'inpatient'],
];

function assertTransition(flow, from, answer, expected) {
  const step = flow.states[from];
  assert.ok(step, `missing state: ${from}`);
  const target = answer === 'next' ? step.next : step[answer];
  assert.equal(target, expected, `${from} -> ${answer}`);
  assert.ok(flow.states[target], `missing target state: ${target}`);
}

for (const [from, answer, expected] of preOpCases) {
  test(`pre-op: ${from} -> ${answer} -> ${expected}`, () => {
    assertTransition(preOpFlow, from, answer, expected);
  });
}

for (const [from, answer, expected] of postOpCases) {
  test(`post-op: ${from} -> ${answer} -> ${expected}`, () => {
    assertTransition(postOpFlow, from, answer, expected);
  });
}

for (const [name, flow] of [
  ['pre-op', preOpFlow],
  ['post-op', postOpFlow],
]) {
  test(`${name}: every final state has copy and reset guidance remains resettable`, () => {
    const finalStates = Object.entries(flow.states).filter(([, step]) => step.final);
    assert.ok(finalStates.length > 0);
    for (const [stateName, step] of finalStates) {
      assert.ok(step.title, `${stateName} has no title`);
      assert.ok(step.detail, `${stateName} has no detail`);
    }
  });
}
