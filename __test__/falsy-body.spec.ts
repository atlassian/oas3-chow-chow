import ChowChow from '../src';

test('a required JSON body of false or 0 is not treated as missing', async () => {
  const chow = await ChowChow.create({
    openapi: '3.0.0',
    info: { title: 'test', version: '1' },
    paths: {
      '/a': {
        post: {
          requestBody: { required: true, content: { 'application/json': { schema: {} } } },
          responses: { '200': { description: 'ok' } },
        },
      },
    },
  } as any);
  const header = { 'content-type': 'application/json' };

  for (const body of [false, 0]) {
    expect(chow.validateRequestByPath('/a', 'post', { header, body }).body).toBe(body);
  }
  expect(() => chow.validateRequestByPath('/a', 'post', { header })).toThrow('Missing required body');
});
