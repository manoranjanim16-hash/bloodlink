function locationPattern(value) {
  const compact = typeof value === 'string' ? value.trim().replace(/\s+/g, '') : '';
  if (!compact) return null;
  const expression = compact.split('').map(character => character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
  return `^\\s*${expression}\\s*$`;
}

module.exports = { locationPattern };
