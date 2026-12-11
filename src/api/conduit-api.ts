import type { APIRequestContext, APIResponse } from '@playwright/test';
import type {
  ApiResponse,
  ArticleResponse,
  ArticlesListResponse,
  CreateArticleInput,
  ListArticlesParams,
  LoginUserInput,
  LoginUserResponse,
  RegisterUserInput,
  RegisterUserResponse,
} from './types';

export const DEFAULT_API_URL =
  process.env.API_URL ?? 'https://conduit-api.bondaracademy.com/api';

function wrapResponse<T>(raw: APIResponse): ApiResponse<T> {
  return {
    status: raw.status(),
    ok: raw.ok(),
    json: <R = T>() => raw.json() as Promise<R>,
  };
}

export class ConduitApi {
  private readonly baseUrl: string;

  constructor(
    private readonly request: APIRequestContext,
    baseUrl: string = DEFAULT_API_URL,
  ) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private authHeaders(token?: string): Record<string, string> {
    return token ? { Authorization: `Token ${token}` } : {};
  }

  async register(
    user: RegisterUserInput,
  ): Promise<ApiResponse<RegisterUserResponse>> {
    const raw = await this.request.post(`${this.baseUrl}/users`, {
      data: { user },
    });
    return wrapResponse<RegisterUserResponse>(raw);
  }

  async login(user: LoginUserInput): Promise<ApiResponse<LoginUserResponse>> {
    const raw = await this.request.post(`${this.baseUrl}/users/login`, {
      data: { user },
    });
    return wrapResponse<LoginUserResponse>(raw);
  }

  async createArticle(
    article: CreateArticleInput,
    token?: string,
  ): Promise<ApiResponse<ArticleResponse>> {
    const raw = await this.request.post(`${this.baseUrl}/articles`, {
      headers: this.authHeaders(token),
      data: { article },
    });
    return wrapResponse<ArticleResponse>(raw);
  }

  async getArticle(
    slug: string,
    token?: string,
  ): Promise<ApiResponse<ArticleResponse>> {
    const raw = await this.request.get(
      `${this.baseUrl}/articles/${encodeURIComponent(slug)}`,
      {
        headers: this.authHeaders(token),
      },
    );
    return wrapResponse<ArticleResponse>(raw);
  }

  async listArticles(
    params?: ListArticlesParams,
    token?: string,
  ): Promise<ApiResponse<ArticlesListResponse>> {
    const query: Record<string, string | number> = {};
    if (params?.limit !== undefined) {
      query.limit = params.limit;
    }
    const raw = await this.request.get(`${this.baseUrl}/articles`, {
      params: query,
      headers: this.authHeaders(token),
    });
    return wrapResponse<ArticlesListResponse>(raw);
  }

  async deleteArticle(
    slug: string,
    token?: string,
  ): Promise<ApiResponse<void>> {
    const raw = await this.request.delete(
      `${this.baseUrl}/articles/${encodeURIComponent(slug)}`,
      {
        headers: this.authHeaders(token),
      },
    );
    return wrapResponse<void>(raw);
  }
}
