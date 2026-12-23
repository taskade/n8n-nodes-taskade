import { describe, expect, it } from 'vitest';

import taskadeCodex from '../nodes/Taskade/Taskade.node.json';
import triggerCodex from '../nodes/TaskadeTrigger/TaskadeTrigger.node.json';
import { Taskade } from '../nodes/Taskade/Taskade.node';
import { TaskadeTrigger } from '../nodes/TaskadeTrigger/TaskadeTrigger.node';

// The keys that n8n supports in a node codex file. The community package scanner
// does not check them, so this test does.
// https://docs.n8n.io/integrations/creating-nodes/build/reference/node-codex-files/
const SUPPORTED_KEYS = ['node', 'nodeVersion', 'codexVersion', 'categories', 'resources', 'alias'];

const CATEGORIES = [
  'Data & Storage',
  'Finance & Accounting',
  'Marketing & Content',
  'Productivity',
  'Miscellaneous',
  'Sales',
  'Development',
  'Analytics',
  'Communication',
  'Utility',
];

describe.each([
  ['Taskade', taskadeCodex, new Taskade().description],
  ['TaskadeTrigger', triggerCodex, new TaskadeTrigger().description],
])('%s codex file', (_name, codex, description) => {
  it('has only supported keys', () => {
    expect(Object.keys(codex).filter((key) => !SUPPORTED_KEYS.includes(key))).toEqual([]);
  });

  it('names the node as <package-name>.<node-name>', () => {
    expect(codex.node).toBe(`n8n-nodes-taskade.${description.name}`);
  });

  it('has the highest version of the node file', () => {
    expect(Number(codex.nodeVersion)).toBe(Math.max(...[description.version].flat()));
  });

  it('uses only the categories that n8n lists', () => {
    expect(codex.categories.filter((category) => !CATEGORIES.includes(category))).toEqual([]);
  });

  it('links to the documentation in the node repository', () => {
    const urls = [
      ...codex.resources.credentialDocumentation,
      ...codex.resources.primaryDocumentation,
    ].map((resource) => resource.url);
    for (const url of urls) {
      expect(url.startsWith('https://github.com/taskade/n8n-nodes-taskade#')).toBe(true);
    }
  });
});
