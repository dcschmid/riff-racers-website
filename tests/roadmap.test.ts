import { describe, expect, it } from 'vitest';
import {
  ROADMAP_STATUSES,
  STATUS_META,
  phaseStatus,
  sprintLabel,
  toRoman,
} from '../src/lib/content/roadmap';
import { compareVersions } from '../src/lib/content/semver';

describe('semantic version order', () => {
  it('sorts the roadmap versions as versions, not as text', () => {
    const shuffled = [
      '1.0.0',
      '0.10.0-beta.1',
      '0.2.0-alpha.1',
      '0.16.0',
      '0.9.0-beta.1',
      '1.5.0',
      '0.17.0-preview.1',
      '0.1.0-alpha.1',
    ];
    expect([...shuffled].sort(compareVersions)).toEqual([
      '0.1.0-alpha.1',
      '0.2.0-alpha.1',
      '0.9.0-beta.1',
      '0.10.0-beta.1',
      '0.16.0',
      '0.17.0-preview.1',
      '1.0.0',
      '1.5.0',
    ]);
  });

  it('follows semver precedence for pre-releases', () => {
    expect(compareVersions('1.0.0-beta.1', '1.0.0')).toBeLessThan(0);
    expect(compareVersions('1.0.0-beta.2', '1.0.0-beta.10')).toBeLessThan(0);
    expect(compareVersions('1.0.0-alpha', '1.0.0-alpha.1')).toBeLessThan(0);
    expect(compareVersions('1.0.0-alpha.1', '1.0.0-beta.1')).toBeLessThan(0);
    expect(compareVersions('1.0.0-1', '1.0.0-alpha')).toBeLessThan(0);
    expect(compareVersions('0.2.0', '0.2.0')).toBe(0);
    expect(() => compareVersions('1.0', '1.0.0')).toThrow();
  });
});

describe('roadmap status vocabulary', () => {
  it('has a public label and an icon for every status, with the labels of the brief', () => {
    expect(Object.keys(STATUS_META).sort()).toEqual([...ROADMAP_STATUSES].sort());
    expect(Object.fromEntries(ROADMAP_STATUSES.map((s) => [s, STATUS_META[s].label]))).toEqual({
      planned: 'Planned',
      todo: 'TODO – Up Next',
      'in-development': 'In Development',
      testing: 'Testing & QA',
      'release-ready': 'Release Ready',
      released: 'Released',
      'on-hold': 'On Hold',
      postponed: 'Postponed',
      cancelled: 'Cancelled',
    });
    // Every status has its own shape, so no two statuses differ by colour alone.
    const icons = ROADMAP_STATUSES.map((s) => STATUS_META[s].icon);
    expect(new Set(icons).size).toBe(icons.length);
  });

  it('combines the statuses of a phase into one', () => {
    expect(phaseStatus(['released'])).toBe('released');
    expect(phaseStatus(['released', 'cancelled'])).toBe('released');
    expect(phaseStatus(['in-development', 'planned', 'planned'])).toBe('in-development');
    expect(phaseStatus(['released', 'planned'])).toBe('in-development');
    expect(phaseStatus(['todo', 'planned'])).toBe('todo');
    expect(phaseStatus(['planned', 'planned'])).toBe('planned');
    expect(phaseStatus(['on-hold', 'on-hold'])).toBe('on-hold');
    expect(phaseStatus(['postponed'])).toBe('postponed');
    expect(phaseStatus(['cancelled', 'cancelled'])).toBe('cancelled');
  });

  it('labels sprints and DLC numbers', () => {
    expect(sprintLabel(5)).toBe('Sprint 05');
    expect(sprintLabel(1, 4)).toBe('Sprints 01–04');
    expect(sprintLabel(36)).toBe('Sprint 36');
    expect([1, 2, 3, 4, 5, 9, 14].map(toRoman)).toEqual(['I', 'II', 'III', 'IV', 'V', 'IX', 'XIV']);
  });
});
