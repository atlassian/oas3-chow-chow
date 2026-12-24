import { PathItemObject } from 'openapi3-ts';
import CompiledPathItem, { OperationRegisterFunc } from './CompiledPathItem';
import { RequestMeta, ResponseMeta } from '.';
import * as XRegExp from 'xregexp';
import { ChowOptions } from '..';

interface PathParameters {
  [key: string]: string;
}

export default class CompiledPath {
  private path: string;
  private regex: RegExp;
  private compiledPathItem: CompiledPathItem;
  private paramNames: string[] = [];

  constructor(
    path: string,
    pathItemObject: PathItemObject,
    options: Partial<
      ChowOptions & { registerCompiledOperationWithId: OperationRegisterFunc }
    >
  ) {
    this.path = path;
    /**
     * Each path parameter becomes a capturing group and the rest of the path
     * is matched literally, for example /pets/{petId} => ^/pets/([^/]+)/?$
     * Parameter names are kept apart from the regex because they don't have
     * to be valid group names.
     */
    const pattern = path
      .split(/\{([^}]*)\}/)
      .map((part, i) => {
        if (i % 2 === 0) {
          return XRegExp.escape(part);
        }
        this.paramNames.push(part);
        return '([^/]+)';
      })
      .join('');
    this.regex = XRegExp('^' + pattern + '/?$');
    this.compiledPathItem = new CompiledPathItem(pathItemObject, path, options);
  }

  public getDefinedRequestBodyContentType(method: string): string[] {
    return this.compiledPathItem.getDefinedRequestBodyContentType(method);
  }

  public test(path: string): boolean {
    return XRegExp.test(path, this.regex);
  }

  public validateRequest(path: string, method: string, request: RequestMeta) {
    return this.compiledPathItem.validateRequest(method, {
      ...request,
      path: this.extractPathParams(path),
    });
  }

  public validateResponse(method: string, response: ResponseMeta) {
    return this.compiledPathItem.validateResponse(method, response);
  }

  private extractPathParams = (path: string): PathParameters => {
    const matches = XRegExp.exec(path, this.regex);

    return this.paramNames.reduce(
      (obj, name, i) => ({ ...obj, [name]: matches[i + 1] }),
      {}
    );
  };
}
