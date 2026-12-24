import ChowChow from '../src';

const document = (paths: any) => ({
  openapi: '3.0.0',
  info: { title: 't', version: '1' },
  paths,
});

const operation = (name?: string) => ({
  parameters: name
    ? [{ name, in: 'path', required: true, schema: { type: 'string' } }]
    : [],
  responses: { '200': { description: 'ok' } },
});

describe('path templates', () => {
  it.each(['pet-id', 'pet.id', 'index', 'input'])(
    'extracts a parameter named %s',
    async (name) => {
      const chow = await ChowChow.create(
        document({ [`/pets/{${name}}`]: { get: operation(name) } })
      );
      expect(chow.validateRequestByPath('/pets/5', 'get', {}).path).toEqual({
        [name]: '5',
      });
    }
  );

  it('matches the rest of the path literally', async () => {
    const chow = await ChowChow.create(
      document({
        '/a.json': { get: operation() },
        '/a+b': { get: operation() },
      })
    );
    expect(() => chow.validateRequestByPath('/a+b', 'get', {})).not.toThrow();
    expect(() => chow.validateRequestByPath('/aXjson', 'get', {})).toThrow(
      'No matches found'
    );
  });
});
