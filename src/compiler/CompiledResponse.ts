import { ResponseObject, HeaderObject, MediaTypeObject } from 'openapi3-ts';
import ChowError from '../error';
import CompiledResponseHeader from './CompiledResponseHeader';
import { ResponseMeta } from '.';
import CompiledMediaType from './CompiledMediaType';
import { ChowOptions } from '..';

export default class CompiledResponse {
  private compiledResponseHeader: CompiledResponseHeader;
  private content: {
    [key: string]: CompiledMediaType;
  } = {};

  constructor(response: ResponseObject, options: Partial<ChowOptions>) {
    this.compiledResponseHeader = new CompiledResponseHeader(
      response.headers,
      options
    );

    if (response.content) {
      this.content = Object.keys(response.content).reduce(
        (compiled: any, name: string) => {
          compiled[name.toLowerCase()] = new CompiledMediaType(
            name,
            response.content![name] as MediaTypeObject,
            options.responseBodyAjvOptions || {}
          );
          return compiled;
        },
        {}
      );
    }
  }

  public validate(response: ResponseMeta) {
    this.compiledResponseHeader.validate(response.header);

    const contentType = CompiledMediaType.extractMediaType(
      response.header ? response.header['content-type'] : undefined
    );
    /**
     * In the case where there is no Content-Type header. For example 204 status.
     */
    if (!contentType) {
      return response.body;
    }

    const mediaType = contentType.trim().toLowerCase();
    const compiledMediaType =
      this.content[mediaType] ||
      this.content[`${mediaType.split('/')[0]}/*`] ||
      this.content['*/*'];

    if (compiledMediaType) {
      return compiledMediaType.validate(response.body);
    } else {
      throw new ChowError('Unsupported Response Media Type', {
        in: 'response',
      });
    }
  }
}
