function roundComponent(command, field, fallback = 0) {
  let number;
  try {
    number = Math.round(command[field] ?? fallback);
  } catch {
    // Report conversion failures the same way as invalid numeric results.
  }
  if (!Number.isSafeInteger(number)) {
    throw Object.assign(new Error(`INPUT_COMMAND_COMPONENT_INVALID:${field}`), {code: 'INPUT_COMMAND_COMPONENT_INVALID', field});
  }
  return number;
}

export function lowerPlayerCommand(command, player, {id, tick}) {
  if (command?.type === 'move') return {
    id, tick, type: 'move-character', characterId: player.characterId,
    direction: {x: roundComponent(command, 'x'), y: 0, z: roundComponent(command, 'z')},
    speedQ: roundComponent(command, 'speedQ', 1_000_000),
  };
  if (command?.type === 'jump') return {id, tick, type: 'jump-character', characterId: player.characterId};
  if (command?.type === 'impulse') return {
    id, tick, type: 'apply-impulse', bodyId: player.bodyId,
    impulse: {x: roundComponent(command, 'x'), y: roundComponent(command, 'y'), z: roundComponent(command, 'z')},
  };
  throw new Error('ACTION_NOT_ALLOWED');
}
