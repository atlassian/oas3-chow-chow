import ChowChow from '../src';

const document = (paths: any) => ({
  openapi: '3.0.0',
  info: { title: 't', version: '1' },
  paths,
});

const create = (mediaType: string) =>
  ChowChow.create(
    document({
      '/r': {
        get: {
          responses: {
            '200': {
              description: 'ok',
              content: { [mediaType]: { schema: { type: 'string' } } },
            },
          },
        },
      },
    })
  );

const validate = (chow: ChowChow, body: any) =>
  chow.validateResponseByPath('/r', 'get', {
    status: 200,
    header: { 'content-type': 'application/json; charset=utf-8' },
    body,
  });

describe('response media types', () => {
  it.each(['Application/JSON', 'application/*', '*/*'])(
    'validates against %s',
    async (mediaType) => {
      const chow = await create(mediaType);
      expect(validate(chow, 'a').body).toEqual('a');
      expect(() => validate(chow, 1)).toThrow('Schema validation error');
    }
  );

  it('still rejects a media type outside the range', async () => {
    const chow = await create('text/*');
    expect(() => validate(chow, 'a')).toThrow(
      'Unsupported Response Media Type'
    );
  });
});
